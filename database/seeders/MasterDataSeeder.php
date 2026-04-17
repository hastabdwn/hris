<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Position;
use App\Models\LeaveType;
use App\Models\SalaryComponent;
use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        // Departemen + Jabatan
        $departments = [
            ['name' => 'Human Resources',        'code' => 'HR',  'salary_mgr' => 12_000_000, 'salary_staff' => 6_000_000],
            ['name' => 'Information Technology', 'code' => 'IT',  'salary_mgr' => 15_000_000, 'salary_staff' => 9_000_000],
            ['name' => 'Finance & Accounting',   'code' => 'FIN', 'salary_mgr' => 13_000_000, 'salary_staff' => 7_500_000],
            ['name' => 'Marketing',              'code' => 'MKT', 'salary_mgr' => 12_000_000, 'salary_staff' => 7_000_000],
            ['name' => 'Operations',             'code' => 'OPS', 'salary_mgr' => 11_000_000, 'salary_staff' => 6_500_000],
        ];

        foreach ($departments as $dept) {
            $d = Department::firstOrCreate(
                ['code' => $dept['code']],
                ['name' => $dept['name'], 'is_active' => true]
            );

            Position::firstOrCreate(
                ['code' => $dept['code'] . '-MGR'],
                ['department_id' => $d->id, 'name' => 'Manager ' . $dept['name'], 'base_salary' => $dept['salary_mgr'], 'is_active' => true]
            );

            Position::firstOrCreate(
                ['code' => $dept['code'] . '-STAFF'],
                ['department_id' => $d->id, 'name' => 'Staff ' . $dept['name'], 'base_salary' => $dept['salary_staff'], 'is_active' => true]
            );
        }

        // Tipe Cuti
        $leaveTypes = [
            ['name' => 'Cuti Tahunan',    'max_days_per_year' => 12, 'is_paid' => true,  'requires_attachment' => false],
            ['name' => 'Sakit',           'max_days_per_year' => 30, 'is_paid' => true,  'requires_attachment' => true],
            ['name' => 'Cuti Melahirkan', 'max_days_per_year' => 90, 'is_paid' => true,  'requires_attachment' => true],
            ['name' => 'Izin',            'max_days_per_year' => 3,  'is_paid' => false, 'requires_attachment' => false],
            ['name' => 'Cuti Bersama',    'max_days_per_year' => 10, 'is_paid' => true,  'requires_attachment' => false],
        ];

        foreach ($leaveTypes as $type) {
            LeaveType::firstOrCreate(['name' => $type['name']], $type + ['is_active' => true]);
        }

        // Komponen Gaji
        $components = [
            ['name' => 'Tunjangan Makan',       'code' => 'TM',   'type' => 'allowance', 'is_taxable' => false, 'amount' => 600_000],
            ['name' => 'Tunjangan Transport',    'code' => 'TT',   'type' => 'allowance', 'is_taxable' => false, 'amount' => 400_000],
            ['name' => 'Tunjangan Jabatan',      'code' => 'TJ',   'type' => 'allowance', 'is_taxable' => true,  'amount' => 1_000_000],
            ['name' => 'Tunjangan Komunikasi',   'code' => 'TK',   'type' => 'allowance', 'is_taxable' => false, 'amount' => 300_000],
            ['name' => 'Tunjangan Kesehatan',    'code' => 'TKES', 'type' => 'allowance', 'is_taxable' => false, 'amount' => 500_000],
            ['name' => 'Potongan Kasbon',        'code' => 'KAS',  'type' => 'deduction', 'is_taxable' => false, 'amount' => 0],
            ['name' => 'Potongan Keterlambatan', 'code' => 'PKT',  'type' => 'deduction', 'is_taxable' => false, 'amount' => 0],
        ];

        foreach ($components as $comp) {
            SalaryComponent::firstOrCreate(
                ['code' => $comp['code']],
                $comp + ['is_fixed' => true, 'is_active' => true]
            );
        }
    }
}