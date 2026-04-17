<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SalaryComponent extends Model
{
    protected $fillable = ['name', 'code', 'type', 'is_taxable', 'is_fixed', 'amount', 'is_active'];

    protected $casts = [
        'is_taxable' => 'boolean',
        'is_fixed'   => 'boolean',
        'is_active'  => 'boolean',
        'amount'     => 'decimal:2',
    ];

    public function scopeActive($query)     { return $query->where('is_active', true); }
    public function scopeAllowances($query) { return $query->where('type', 'allowance'); }
    public function scopeDeductions($query) { return $query->where('type', 'deduction'); }
}