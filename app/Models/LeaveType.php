<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LeaveType extends Model
{
    protected $fillable = ['name', 'max_days_per_year', 'is_paid', 'requires_attachment', 'is_active'];

    protected $casts = [
        'is_paid'              => 'boolean',
        'requires_attachment'  => 'boolean',
        'is_active'            => 'boolean',
    ];

    public function leaves()
    {
        return $this->hasMany(Leave::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}