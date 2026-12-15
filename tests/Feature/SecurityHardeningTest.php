<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\BuyerProfile;
use App\Models\Commodity;
use App\Models\Transaction;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia;
use RuntimeException;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    public function test_repeated_submission_does_not_duplicate_an_offline_transaction(): void
    {
        [$farmer, $buyer, $commodity] = $this->participants();
        $payload = [
            'buyer_id' => $buyer->id,
            'commodity_id' => $commodity->id,
            'quantity' => '10.50',
            'transaction_date' => now()->toDateString(),
            'submission_key' => str_repeat('a', 32),
        ];

        $this->actingAs($farmer)->post(route('farmer.transactions.store'), $payload)->assertSessionHas('success');
        $this->post(route('farmer.transactions.store'), $payload)->assertSessionHas('success');
        $this->assertDatabaseCount('transactions', 1);

        $this->post(route('farmer.transactions.store'), [
            ...$payload,
            'submission_key' => str_repeat('b', 32),
        ])->assertSessionHas('success');
        $this->assertDatabaseCount('transactions', 2);
    }

    public function test_confirmation_is_applied_and_audited_only_once(): void
    {
        [$farmer, $buyer, $commodity] = $this->participants();
        $transaction = $this->pendingTransaction($farmer, $buyer, $commodity);

        $this->actingAs($buyer->user)->put(route('buyer.transactions.confirm', $transaction))->assertSessionHas('success');
        $this->put(route('buyer.transactions.confirm', $transaction))->assertSessionHas('error');
        $this->put(route('buyer.transactions.reject', $transaction), ['reason' => 'Sudah diproses'])->assertSessionHas('error');

        $this->assertSame(Transaction::STATUS_CONFIRMED, $transaction->fresh()->status);
        $this->assertDatabaseCount('audit_logs', 1);
    }

    public function test_confirmation_rolls_back_when_its_audit_entry_cannot_be_written(): void
    {
        [$farmer, $buyer, $commodity] = $this->participants();
        $transaction = $this->pendingTransaction($farmer, $buyer, $commodity);
        $failure = new RuntimeException('Simulated audit failure');
        AuditLog::creating(static fn () => throw $failure);

        $this->actingAs($buyer->user)->put(route('buyer.transactions.confirm', $transaction))->assertInternalServerError();

        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'status' => Transaction::STATUS_PENDING,
            'confirmed_at' => null,
            'responded_by' => null,
        ]);
        $this->assertDatabaseCount('audit_logs', 0);
    }

    public function test_buyer_moderation_rolls_back_when_its_audit_entry_cannot_be_written(): void
    {
        [, $buyer] = $this->participants();
        $admin = User::factory()->create()->assignRole(User::ROLE_ADMIN);
        AuditLog::creating(static fn () => throw new RuntimeException('Simulated audit failure'));

        $this->actingAs($admin)->post(route('admin.buyers.suspend', $buyer), ['reason' => 'Perlu diperiksa'])
            ->assertInternalServerError();

        $this->assertDatabaseHas('buyer_profiles', ['id' => $buyer->id, 'is_active' => true, 'suspension_status' => 'active']);
        $this->assertDatabaseCount('audit_logs', 0);
    }

    public function test_access_to_other_peoples_transactions_reviews_and_complaints_is_denied(): void
    {
        [$farmer, $buyer, $commodity] = $this->participants();
        [$otherFarmer, $otherBuyer] = $this->participants('Kakao');
        $transaction = $this->pendingTransaction($farmer, $buyer, $commodity);

        $this->putJson(route('buyer.transactions.confirm', $transaction))->assertUnauthorized();
        $this->actingAs($otherBuyer->user)->putJson(route('buyer.transactions.confirm', $transaction))->assertForbidden();
        $this->actingAs($otherFarmer)->deleteJson(route('farmer.transactions.withdraw', $transaction))->assertForbidden();
        $this->get(route('farmer.reviews.create', $transaction))->assertForbidden();
        $this->postJson(route('farmer.transactions.reports.store', $transaction), ['description' => 'Perlu ditinjau'])->assertForbidden();
        $this->assertDatabaseHas('transactions', ['id' => $transaction->id, 'status' => Transaction::STATUS_PENDING]);
        $this->assertDatabaseCount('reports', 0);
    }

    public function test_buyer_sales_payload_uses_only_farmer_display_identity(): void
    {
        [$farmer, $buyer, $commodity] = $this->participants();
        $this->pendingTransaction($farmer, $buyer, $commodity);

        $this->actingAs($buyer->user)->get(route('buyer.sales.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('pendingTransactions.0.farmer.user.name', $farmer->name)
                ->missing('pendingTransactions.0.farmer.user.email')
                ->missing('pendingTransactions.0.farmer.user.password')
                ->where('auth.user.roles.0.name', User::ROLE_BUYER)
                ->missing('auth.user.roles.0.pivot')
                ->missing('auth.user.two_factor_secret'));
    }

    public function test_login_rate_limit_key_matches_normalized_identity(): void
    {
        $limiter = RateLimiter::limiter('login');
        $unformatted = Request::create('/login', 'POST', ['email' => '  PETANI@EXAMPLE.TEST  ']);
        $formatted = Request::create('/login', 'POST', ['email' => 'petani@example.test']);

        $this->assertSame($limiter($formatted)->key, $limiter($unformatted)->key);
    }

    public function test_review_requires_confirmation_and_cannot_be_submitted_twice(): void
    {
        [$farmer, $buyer, $commodity] = $this->participants();
        $transaction = $this->pendingTransaction($farmer, $buyer, $commodity);
        $ratings = [
            'price_rating' => 4,
            'weighing_rating' => 4,
            'payment_rating' => 5,
            'service_rating' => 4,
            'overall_rating' => 4,
        ];

        $this->actingAs($farmer)->post(route('farmer.reviews.store', $transaction), $ratings)
            ->assertSessionHas('error');
        $this->assertDatabaseCount('reviews', 0);
        $this->actingAs($buyer->user)->put(route('buyer.transactions.confirm', $transaction))->assertSessionHas('success');
        $this->actingAs($farmer)->post(route('farmer.reviews.store', $transaction), $ratings)->assertSessionHas('success');
        $this->post(route('farmer.reviews.store', $transaction), $ratings)->assertSessionHas('error');
        $this->assertDatabaseCount('reviews', 1);
    }

    public function test_price_above_database_range_is_rejected_without_a_history_entry(): void
    {
        [, $buyer, $commodity] = $this->participants();
        $offer = $buyer->buyerCommodities()->create(['commodity_id' => $commodity->id]);
        $grade = $offer->grades()->create(['name' => 'Grade A']);

        $this->actingAs($buyer->user)->putJson(route('buyer.prices.update', $grade), ['price' => '10000000000.00'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('price');
        $this->assertDatabaseCount('prices', 0);
    }

    /** @return array{User, BuyerProfile, Commodity} */
    private function participants(string $name = 'Jagung'): array
    {
        $farmer = User::factory()->create()->assignRole(User::ROLE_FARMER);
        $farmer->farmerProfile()->create();
        $buyer = User::factory()->create()->assignRole(User::ROLE_BUYER);
        $profile = $buyer->buyerProfile()->create(['business_name' => $buyer->name, 'phone' => '081234567890']);
        $profile->forceFill(['verification_status' => BuyerProfile::STATUS_APPROVED])->save();
        $commodity = Commodity::create(['name' => $name, 'unit' => 'kg']);

        return [$farmer, $profile, $commodity];
    }

    private function pendingTransaction(User $farmer, BuyerProfile $buyer, Commodity $commodity): Transaction
    {
        return $farmer->farmerProfile->transactions()->create([
            'buyer_id' => $buyer->id,
            'commodity_id' => $commodity->id,
            'quantity' => 10,
            'transaction_date' => now()->toDateString(),
            'status' => Transaction::STATUS_PENDING,
        ]);
    }
}
