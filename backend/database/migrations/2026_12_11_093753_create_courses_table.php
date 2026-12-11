<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('code');
            $table->string('title');
            $table->unsignedTinyInteger('units')->default(3);
            $table->string('year')->default('1st Year');
            $table->string('instructor')->default('TBA');
            $table->string('schedule')->default('TBA');
            $table->string('room')->default('TBA');
            $table->string('color')->default('#2563EB');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};

