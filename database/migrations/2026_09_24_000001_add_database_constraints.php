<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // The original table migrations already constrain these columns.
        foreach ($this->uniqueIndexes() as [$table, $columns, $index]) {
            if (! Schema::hasIndex($table, $columns, 'unique')) {
                Schema::table($table, function (Blueprint $blueprint) use ($columns, $index) {
                    $blueprint->unique($columns, $index);
                });
            }
        }

        // Add index on transactions.status for better query performance
        Schema::table('transactions', function (Blueprint $table) {
            $table->index('status', 'transactions_status_index');
        });

        // Add index on prices.confirmed_at for expiry queries
        Schema::table('prices', function (Blueprint $table) {
            $table->index('confirmed_at', 'prices_confirmed_at_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        foreach ($this->uniqueIndexes() as [$table, , $index]) {
            if (Schema::hasIndex($table, $index, 'unique')) {
                Schema::table($table, fn (Blueprint $blueprint) => $blueprint->dropUnique($index));
            }
        }

        Schema::table('transactions', function (Blueprint $table) {
            $table->dropIndex('transactions_status_index');
        });

        Schema::table('prices', function (Blueprint $table) {
            $table->dropIndex('prices_confirmed_at_index');
        });
    }

    /** @return list<array{string, list<string>, string}> */
    private function uniqueIndexes(): array
    {
        return [
            ['favorites', ['farmer_id', 'buyer_id'], 'favorites_farmer_buyer_unique'],
            ['buyer_commodities', ['buyer_profile_id', 'commodity_id'], 'buyer_commodities_profile_commodity_unique'],
            ['reviews', ['transaction_id'], 'reviews_transaction_unique'],
        ];
    }
};
