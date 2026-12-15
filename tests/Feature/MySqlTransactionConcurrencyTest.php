<?php

namespace Tests\Feature;

use App\Models\Commodity;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Tests\TestCase;

class MySqlTransactionConcurrencyTest extends TestCase
{
    public function test_two_mysql_sessions_cannot_confirm_one_pending_transaction_twice(): void
    {
        if (DB::getDriverName() !== 'mysql') {
            $this->markTestSkipped('Requires two MySQL connections.');
        }

        $this->artisan('migrate')->assertSuccessful();
        $farmer = User::factory()->create();
        $buyer = User::factory()->create();
        $commodity = Commodity::create(['name' => 'Komoditas uji paralel', 'unit' => 'kg']);

        try {
            $farmerProfile = $farmer->farmerProfile()->create();
            $buyerProfile = $buyer->buyerProfile()->create(['business_name' => $buyer->name, 'phone' => '081234567890']);
            $transaction = $farmerProfile->transactions()->create([
                'buyer_id' => $buyerProfile->id,
                'commodity_id' => $commodity->id,
                'quantity' => 10,
                'transaction_date' => now()->toDateString(),
                'status' => Transaction::STATUS_PENDING,
            ]);

            $transactionId = $transaction->id;
            $buyerId = $buyer->id;
            $database = DB::connection()->getDatabaseName();
            $confirm = static function () use ($transactionId, $buyerId, $database): bool {
                if (! app()->environment('testing') || DB::getDriverName() !== 'mysql'
                    || DB::connection()->getDatabaseName() !== $database
                    || ! in_array(config('database.connections.mysql.host'), ['127.0.0.1', 'localhost', '::1'], true)
                    || config('database.connections.mysql.url')) {
                    throw new RuntimeException('Concurrency worker must share the isolated MySQL database.');
                }

                return Transaction::query()->whereKey($transactionId)->firstOrFail()->transitionFromPending([
                    'status' => Transaction::STATUS_CONFIRMED,
                    'confirmed_at' => now(),
                    'responded_by' => $buyerId,
                ]);
            };

            $this->assertEqualsCanonicalizing([true, false], Concurrency::driver('process')->run([$confirm, $confirm]));
            $this->assertSame(Transaction::STATUS_CONFIRMED, $transaction->fresh()->status);
        } finally {
            $farmer->delete();
            $buyer->delete();
            $commodity->delete();
        }
    }
}
