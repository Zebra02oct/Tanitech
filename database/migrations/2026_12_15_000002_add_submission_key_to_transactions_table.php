<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table): void {
            $table->string('submission_key', 32)->nullable();
            $table->unique(['farmer_id', 'submission_key']);
        });
    }

    public function down(): void
    {
        // InnoDB may use the composite unique index to support the farmer foreign key.
        if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true) && ! Schema::hasIndex('transactions', ['farmer_id'])) {
            Schema::table('transactions', fn (Blueprint $table) => $table->index('farmer_id'));
        }

        Schema::table('transactions', function (Blueprint $table): void {
            $table->dropUnique(['farmer_id', 'submission_key']);
            $table->dropColumn('submission_key');
        });
    }
};
