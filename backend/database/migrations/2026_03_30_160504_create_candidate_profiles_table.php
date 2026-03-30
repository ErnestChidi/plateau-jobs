<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('candidate_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('headline')->nullable();
            $table->text('bio')->nullable();
            $table->unsignedTinyInteger('years_experience')->nullable();
            $table->string('location')->nullable();
            $table->unsignedInteger('salary_expectation_min')->nullable();
            $table->unsignedInteger('salary_expectation_max')->nullable();
            $table->string('remote_preference')->default('flexible'); // remote, onsite, hybrid, flexible
            $table->string('resume_path')->nullable();
            $table->unsignedTinyInteger('profile_completion_percent')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('candidate_profiles');
    }
};
