<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $superAdmin = User::firstOrCreate(
            ['email' => 'admin@hris.test'],
            [
                'name'              => 'Super Admin',
                'password'          => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );
        $superAdmin->assignRole('super_admin');

        $hr = User::firstOrCreate(
            ['email' => 'hr@hris.test'],
            [
                'name'              => 'HR Manager',
                'password'          => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );
        $hr->assignRole('hr_manager');

        $staff = User::firstOrCreate(
            ['email' => 'staff@hris.test'],
            [
                'name'              => 'Staff Demo',
                'password'          => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );
        $staff->assignRole('staff');
    }
}