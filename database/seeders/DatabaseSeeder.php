<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            UserSeeder::class,
            MasterDataSeeder::class,
        ]);

        $this->command->info('Seeder selesai!');
        $this->command->info('   admin@hris.test  / password  → Super Admin');
        $this->command->info('   hr@hris.test     / password  → HR Manager');
        $this->command->info('   staff@hris.test  / password  → Staff');
    }
}