<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payroll extends Model
{
    protected $fillable = [
        'period', 'month', 'year', 'status',
        'created_by', 'approved_by', 'approved_at', 'paid_at', 'notes',
    ];

    protected $casts = [
        'approved_at' => 'datetime',
        'paid_at'     => 'datetime',
    ];

    public function details()  { return $this->hasMany(PayrollDetail::class); }
    public function creator()  { return $this->belongsTo(User::class, 'created_by'); }
    public function approver() { return $this->belongsTo(User::class, 'approved_by'); }

    public function getTotalNetSalaryAttribute(): float
    {
        return $this->details->sum('net_salary');
    }

    public function getTotalGrossSalaryAttribute(): float
    {
        return $this->details->sum('gross_salary');
    }

    public function getTotalEmployerCostAttribute(): float
    {
        return $this->details->sum('employer_cost');
    }
}