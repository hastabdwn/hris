<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmployeeSalary extends Model
{
    protected $fillable = ['employee_id', 'basic_salary', 'effective_date', 'is_active'];

    protected $casts = [
        'effective_date' => 'date',
        'basic_salary'   => 'decimal:2',
        'is_active'      => 'boolean',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }
}