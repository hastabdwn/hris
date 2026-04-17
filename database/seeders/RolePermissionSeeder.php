<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'view employees', 'create employees', 'edit employees', 'delete employees',
            'view attendance', 'manage attendance',
            'view leaves', 'create leaves', 'approve leaves',
            'view payroll', 'manage payroll', 'approve payroll',
            'view reports', 'export reports',
            'manage master data',
            'manage users',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm]);
        }

        // Super Admin — semua akses
        $superAdmin = Role::firstOrCreate(['name' => 'super_admin']);
        $superAdmin->syncPermissions(Permission::all());

        // HR Manager — operasional penuh kecuali manage users
        $hrManager = Role::firstOrCreate(['name' => 'hr_manager']);
        $hrManager->syncPermissions([
            'view employees', 'create employees', 'edit employees',
            'view attendance', 'manage attendance',
            'view leaves', 'approve leaves',
            'view payroll', 'manage payroll',
            'view reports', 'export reports',
            'manage master data',
        ]);

        // Staff — hanya lihat data sendiri & ajukan cuti
        $staff = Role::firstOrCreate(['name' => 'staff']);
        $staff->syncPermissions([
            'view attendance',
            'view leaves', 'create leaves',
            'view payroll',
        ]);
    }
}