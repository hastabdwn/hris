<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payrolls', function (Blueprint $table) {
            $table->id();
            $table->string('period', 7)->comment('Format: 2024-01');
            $table->tinyInteger('month');
            $table->smallInteger('year');
            $table->enum('status', ['draft', 'calculated', 'approved', 'paid'])->default('draft');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['month', 'year']);
        });

        Schema::create('payroll_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payroll_id')->constrained()->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained()->cascadeOnDelete();

            // Kehadiran
            $table->integer('working_days')->default(0);
            $table->integer('present_days')->default(0);
            $table->integer('absent_days')->default(0);
            $table->integer('leave_days')->default(0);
            $table->decimal('overtime_hours', 6, 2)->default(0);

            // Pendapatan
            $table->decimal('basic_salary', 15, 2)->default(0);
            $table->decimal('total_allowance', 15, 2)->default(0);
            $table->decimal('overtime_pay', 15, 2)->default(0);
            $table->decimal('gross_salary', 15, 2)->default(0);

            // BPJS potongan karyawan
            $table->decimal('bpjs_kesehatan_employee', 15, 2)->default(0)->comment('1%');
            $table->decimal('bpjs_jht_employee', 15, 2)->default(0)->comment('2%');
            $table->decimal('bpjs_jp_employee', 15, 2)->default(0)->comment('1%');

            // BPJS beban perusahaan
            $table->decimal('bpjs_kesehatan_employer', 15, 2)->default(0)->comment('4%');
            $table->decimal('bpjs_jht_employer', 15, 2)->default(0)->comment('3.7%');
            $table->decimal('bpjs_jp_employer', 15, 2)->default(0)->comment('2%');
            $table->decimal('bpjs_jkk', 15, 2)->default(0)->comment('0.24% employer');
            $table->decimal('bpjs_jkm', 15, 2)->default(0)->comment('0.3% employer');

            // PPh 21
            $table->string('ptkp_status', 5)->default('TK0');
            $table->decimal('ptkp_amount', 15, 2)->default(0);
            $table->decimal('pkp', 15, 2)->default(0);
            $table->decimal('pph21_monthly', 15, 2)->default(0);

            // Summary
            $table->decimal('total_deduction', 15, 2)->default(0);
            $table->decimal('net_salary', 15, 2)->default(0)->comment('Take Home Pay');
            $table->decimal('employer_cost', 15, 2)->default(0);

            $table->json('components')->nullable()->comment('Snapshot tunjangan & potongan');
            $table->timestamps();
            $table->unique(['payroll_id', 'employee_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payroll_details');
        Schema::dropIfExists('payrolls');
    }
};