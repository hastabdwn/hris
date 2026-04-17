<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Carbon\Carbon;

class Employee extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'nik', 'name', 'email', 'phone', 'gender', 'birth_date', 'birth_place',
        'address', 'ktp_number', 'npwp_number', 'bpjs_kesehatan', 'bpjs_ketenagakerjaan',
        'department_id', 'position_id', 'join_date', 'resign_date', 'employment_type',
        'marital_status', 'dependents', 'ptkp_status', 'bank_name', 'bank_account',
        'photo', 'status', 'user_id',
    ];

    protected $casts = [
        'birth_date'  => 'date',
        'join_date'   => 'date',
        'resign_date' => 'date',
    ];

    public function department()        { return $this->belongsTo(Department::class); }
    public function position()          { return $this->belongsTo(Position::class); }
    public function user()              { return $this->belongsTo(User::class); }
    public function attendances()       { return $this->hasMany(Attendance::class); }
    public function leaves()            { return $this->hasMany(Leave::class); }
    public function payrollDetails()    { return $this->hasMany(PayrollDetail::class); }
    public function salaries()          { return $this->hasMany(EmployeeSalary::class); }
    public function salaryComponents()  { return $this->hasMany(EmployeeSalaryComponent::class); }

    public function activeSalary()
    {
        return $this->hasOne(EmployeeSalary::class)->where('is_active', true)->latestOfMany();
    }

    public function getAgeAttribute(): int
    {
        return Carbon::parse($this->birth_date)->age;
    }

    public function getWorkingYearsAttribute(): float
    {
        return round(Carbon::parse($this->join_date)->floatDiffInYears(), 1);
    }

    public function getPhotoUrlAttribute(): string
    {
        return $this->photo
            ? asset('storage/' . $this->photo)
            : 'https://ui-avatars.com/api/?name=' . urlencode($this->name) . '&background=6366f1&color=fff';
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }
}