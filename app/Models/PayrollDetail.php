<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PayrollDetail extends Model
{
    protected $fillable = [
        'payroll_id', 'employee_id', 'working_days', 'present_days',
        'absent_days', 'leave_days', 'overtime_hours', 'basic_salary',
        'total_allowance', 'overtime_pay', 'gross_salary',
        'bpjs_kesehatan_employee', 'bpjs_jht_employee', 'bpjs_jp_employee',
        'bpjs_kesehatan_employer', 'bpjs_jht_employer', 'bpjs_jp_employer',
        'bpjs_jkk', 'bpjs_jkm', 'ptkp_status', 'ptkp_amount', 'pkp',
        'pph21_monthly', 'total_deduction', 'net_salary', 'employer_cost', 'components',
    ];

    protected $casts = ['components' => 'array'];

    public function payroll()  { return $this->belongsTo(Payroll::class); }
    public function employee() { return $this->belongsTo(Employee::class); }
}