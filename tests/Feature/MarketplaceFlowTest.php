<?php

namespace Tests\Feature;

use App\Mail\PriceExpiryReminder;
use App\Models\BuyerProfile;
use App\Models\Commodity;
use App\Models\Grade;
use App\Models\Report;
use App\Models\SaleRequest;
use App\Models\Transaction;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MarketplaceFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    public function test_admin_moderates_buyer_and_public_catalog_follows_status(): void
    {
        $admin = User::factory()->create()->assignRole(User::ROLE_ADMIN);
        $buyer = $this->createBuyer();

        $this->actingAs($admin)
            ->put(route('admin.verifications.update', $buyer), ['status' => 'approved', 'admin_note' => 'Profil diperiksa'])
            ->assertSessionHas('success');
        $this->assertDatabaseHas('buyer_profiles', ['id' => $buyer->id, 'verification_status' => 'approved', 'verified_by' => $admin->id]);

        $this->post(route('admin.buyers.suspend', $buyer), ['reason' => 'Profil perlu diperiksa ulang'])
            ->assertSessionHas('success');
        $this->put(route('admin.verifications.update', $buyer), ['status' => 'approved']);
        $this->assertDatabaseHas('buyer_profiles', ['id' => $buyer->id, 'is_active' => false, 'suspension_status' => 'suspended']);
        $this->assertDatabaseHas('audit_logs', ['model_id' => $buyer->id, 'action' => 'suspended']);
        $this->get(route('buyers.show', $buyer))->assertNotFound();
        $this->get(route('buyers.index'))->assertInertia(fn (Assert $page) => $page->has('buyers.data', 0));

        $this->post(route('admin.buyers.unsuspend', $buyer))->assertSessionHas('success');
        $this->get(route('buyers.show', $buyer))->assertOk();
    }

    public function test_price_updates_append_history_and_catalog_sorts_by_current_price(): void
    {
        $commodity = Commodity::create(['name' => 'Jagung', 'unit' => 'kg']);
        $cheap = $this->createBuyer();
        $expensive = $this->createBuyer();
        $unknown = $this->createBuyer();
        $grade = $this->createGrade($cheap, $commodity, 100);
        $otherGrade = $this->createGrade($expensive, $commodity, 300);
        $this->createGrade($unknown, $commodity, 10, 40);

        $this->actingAs($cheap->user)->put(route('buyer.prices.update', $grade), ['price' => 200])
            ->assertSessionHas('success');
        $this->put(route('buyer.prices.update', $otherGrade), ['price' => 1])
            ->assertForbidden();
        $this->assertSame(2, $grade->prices()->count());
        $this->assertSame('200.00', $grade->fresh()->latestPrice->price);

        foreach (['price_low' => [$cheap, $expensive], 'price_high' => [$expensive, $cheap]] as $sort => [$first, $second]) {
            $this->get(route('buyers.index', ['sort' => $sort, 'commodity' => $commodity->id]))
                ->assertInertia(fn (Assert $page) => $page
                    ->where('buyers.data.0.id', $first->id)
                    ->where('buyers.data.1.id', $second->id)
                    ->where('buyers.data.2.id', $unknown->id)
                    ->where('buyers.data.2.buyer_commodities.0.grades.0.latest_price', null));
        }
        $this->get(route('buyers.index', ['sort' => 'recent']))->assertOk();
        $this->get(route('buyers.index', ['sort' => 'rating']))->assertOk();
    }

    public function test_price_reminder_ignores_historical_prices_and_inactive_grades(): void
    {
        Mail::fake();
        $commodity = Commodity::create(['name' => 'Jagung', 'unit' => 'kg']);
        $buyer = $this->createBuyer();
        $renewed = $this->createGrade($buyer, $commodity, 100, 45);
        $renewed->prices()->create(['price' => 110, 'unit' => 'kg', 'confirmed_at' => now()]);
        $renewed->buyerCommodity->grades()->create(['name' => 'Tersedia'])->prices()
            ->create(['price' => 100, 'unit' => 'kg', 'confirmed_at' => now()->subDays(26)]);
        $renewed->buyerCommodity->grades()->create(['name' => 'Nonaktif', 'is_active' => false])->prices()
            ->create(['price' => 100, 'unit' => 'kg', 'confirmed_at' => now()->subDays(40)]);

        $this->artisan('prices:check-expiry', ['--dry-run' => true])
            ->expectsOutput("Buyer #{$buyer->id}: 1 stale, 0 expired")
            ->assertSuccessful();
        Mail::assertNothingOutgoing();

        $this->artisan('prices:check-expiry')->assertSuccessful();
        Mail::assertQueued(PriceExpiryReminder::class, fn (PriceExpiryReminder $mail) => $mail->staleCount === 1 && $mail->expiredCount === 0);
    }

    public function test_offline_sale_can_be_confirmed_reviewed_and_disputed(): void
    {
        $farmer = User::factory()->create()->assignRole(User::ROLE_FARMER);
        $farmer->farmerProfile()->create();
        $buyer = $this->createBuyer();
        $buyer->forceFill(['verification_status' => 'approved'])->save();
        $commodity = Commodity::create(['name' => 'Jagung', 'unit' => 'kg']);
        $this->createGrade($buyer, $commodity, 100);
        $details = ['buyer_id' => $buyer->id, 'commodity_id' => $commodity->id];

        $this->actingAs($farmer)
            ->withHeader('X-Inertia', 'true')
            ->post(route('sale-request.store'), [...$details, 'estimated_quantity' => '12.50'])
            ->assertStatus(409)
            ->assertHeader('X-Inertia-Location', SaleRequest::sole()->whatsapp_url);
        $this->flushHeaders();

        $saleRequest = SaleRequest::sole();
        $this->actingAs($buyer->user)
            ->put(route('buyer.sales.update', $saleRequest), ['status' => 'accepted'])
            ->assertSessionHas('success');
        $this->put(route('buyer.sales.update', $saleRequest), ['status' => 'declined', 'decline_reason' => 'Sudah diproses'])
            ->assertSessionHas('error');

        $this->actingAs($farmer)->get(route('farmer.transactions.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('recentBuyers.0.id', $buyer->id)
                ->where('saleRequests.0.status', SaleRequest::STATUS_ACCEPTED));
        $this->post(route('farmer.transactions.store'), [
            ...$details,
            'quantity' => '12.50',
            'transaction_date' => today()->toDateString(),
            'notes' => 'Diserahkan di gudang.',
        ])->assertSessionHas('success');
        $transaction = Transaction::sole();
        $this->assertSame('Diserahkan di gudang.', $transaction->notes);

        $otherFarmer = User::factory()->create()->assignRole(User::ROLE_FARMER);
        $otherFarmer->farmerProfile()->create();
        $this->actingAs($otherFarmer)->delete(route('farmer.transactions.withdraw', $transaction))
            ->assertForbidden();

        $this->actingAs($buyer->user)->put(route('buyer.transactions.confirm', $transaction))
            ->assertSessionHas('success');
        $this->actingAs($farmer)->delete(route('farmer.transactions.withdraw', $transaction))
            ->assertSessionHas('error');
        $this->post(route('farmer.reviews.store', $transaction), [
            'price_rating' => 4,
            'weighing_rating' => 4,
            'payment_rating' => 5,
            'service_rating' => 4,
            'overall_rating' => 4,
        ])->assertSessionHas('success');

        $this->post(route('farmer.transactions.reports.store', $transaction), ['description' => 'Mohon tinjau selisih pencatatan.'])
            ->assertRedirect();
        $report = Report::sole();
        $this->assertSame($farmer->id, $report->reporter_id);

        $admin = User::factory()->create()->assignRole(User::ROLE_ADMIN);
        $this->actingAs($admin)->get(route('admin.reports.show', $report))
            ->assertInertia(fn (Assert $page) => $page
                ->where('report.reporter.name', $farmer->name)
                ->where('report.transaction.commodity.name', 'Jagung'));
        $this->put(route('admin.reports.update', $report), ['status' => 'resolved'])->assertSessionHas('success');
        $this->assertNotNull($report->fresh()->resolved_at);
    }

    private function createBuyer(): BuyerProfile
    {
        $user = User::factory()->create()->assignRole(User::ROLE_BUYER);

        return $user->buyerProfile()->create(['business_name' => $user->name, 'phone' => '081234567890']);
    }

    private function createGrade(BuyerProfile $buyer, Commodity $commodity, int $price, int $age = 0): Grade
    {
        $offer = $buyer->buyerCommodities()->create(['commodity_id' => $commodity->id]);
        $grade = $offer->grades()->create(['name' => 'Grade A']);
        $grade->prices()->create(['price' => $price, 'unit' => 'kg', 'confirmed_at' => now()->subDays($age)]);

        return $grade;
    }
}
