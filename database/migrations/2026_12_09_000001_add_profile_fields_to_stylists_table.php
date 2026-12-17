<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stylists', function (Blueprint $table) {
            $table->string('specialty')->nullable()->after('name');
            $table->unsignedTinyInteger('experience_years')->nullable()->after('specialty');
            $table->string('phone')->nullable()->after('experience_years');
            $table->string('photo_url', 500)->nullable()->after('phone');
            $table->json('working_days')->nullable()->after('bio');
            $table->string('work_start', 5)->nullable()->after('working_days');
            $table->string('work_end', 5)->nullable()->after('work_start');
            $table->foreignId('user_id')->nullable()->after('is_active')->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('stylists', function (Blueprint $table) {
            $table->dropConstrainedForeignId('user_id');
            $table->dropColumn(['specialty', 'experience_years', 'phone', 'photo_url', 'working_days', 'work_start', 'work_end']);
        });
    }
};
