<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Attendance extends Model
{
    protected $fillable = [
        'employee_id', 'date', 'check_in', 'check_out',
        'status', 'work_hours', 'overtime_hours', 'notes',
        'location_in', 'location_out',
    ];

    protected $casts = ['date' => 'date'];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public function calculateWorkHours(): float
    {
        if (!$this->check_in || !$this->check_out) return 0;
        $in  = Carbon::parse($this->date->format('Y-m-d') . ' ' . $this->check_in);
        $out = Carbon::parse($this->date->format('Y-m-d') . ' ' . $this->check_out);
        return round($in->diffInMinutes($out) / 60, 2);
    }
}