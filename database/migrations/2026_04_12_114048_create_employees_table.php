<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->string('nik', 20)->unique()->comment('Nomor Induk Karyawan');
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone', 20)->nullable();
            $table->enum('gender', ['male', 'female']);
            $table->date('birth_date');
            $table->string('birth_place')->nullable();
            $table->text('address')->nullable();
            $table->string('ktp_number', 20)->nullable()->unique();
            $table->string('npwp_number', 20)->nullable();
            $table->string('bpjs_kesehatan', 30)->nullable();
            $table->string('bpjs_ketenagakerjaan', 30)->nullable();
            $table->foreignId('department_id')->constrained();
            $table->foreignId('position_id')->constrained();
            $table->date('join_date');
            $table->date('resign_date')->nullable();
            $table->enum('employment_type', ['permanent', 'contract', 'internship'])->default('permanent');
            $table->enum('marital_status', ['single', 'married', 'divorced'])->default('single');
            $table->tinyInteger('dependents')->default(0)->comment('Jumlah tanggungan');
            $table->enum('ptkp_status', ['TK0','TK1','TK2','TK3','K0','K1','K2','K3'])->default('TK0');
            $table->string('bank_name')->nullable();
            $table->string('bank_account', 30)->nullable();
            $table->string('photo')->nullable();
            $table->enum('status', ['active', 'inactive', 'resigned'])->default('active');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};