<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\MasterData\DepartmentController;
use App\Http\Controllers\MasterData\PositionController;
use App\Http\Controllers\MasterData\LeaveTypeController;
use App\Http\Controllers\MasterData\SalaryComponentController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\LeaveController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\Settings\UserController;
use App\Http\Controllers\Settings\RoleController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('dashboard');
});

Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Master Data
    Route::prefix('master')->name('master.')->middleware('role:super_admin|hr_manager')->group(function () {
        Route::resource('departments',       DepartmentController::class);
        Route::resource('positions',         PositionController::class);
        Route::resource('leave-types',       LeaveTypeController::class);
        Route::resource('salary-components', SalaryComponentController::class);
    });

    // Karyawan
    Route::resource('employees', EmployeeController::class)
        ->middleware('role:super_admin|hr_manager');

    // Absensi
    Route::prefix('attendance')->name('attendance.')->middleware('role:super_admin|hr_manager')->group(function () {
        Route::get('/',        [AttendanceController::class, 'index'])->name('index');
        Route::get('/monthly', [AttendanceController::class, 'monthly'])->name('monthly');
        Route::post('/bulk',   [AttendanceController::class, 'bulk'])->name('bulk');
        Route::post('/',           [AttendanceController::class, 'store'])->name('store');
        Route::put('/{attendance}',    [AttendanceController::class, 'update'])->name('update');
        Route::delete('/{attendance}', [AttendanceController::class, 'destroy'])->name('destroy');
    });

    // Cuti
    Route::prefix('leaves')->name('leaves.')->group(function () {
        Route::get('/',         [LeaveController::class, 'index'])->name('index');
        Route::get('/create',   [LeaveController::class, 'create'])->name('create');
        Route::post('/',        [LeaveController::class, 'store'])->name('store');
        Route::get('/{leave}',  [LeaveController::class, 'show'])->name('show');
        Route::patch('/{leave}/approve', [LeaveController::class, 'approve'])
            ->name('approve')->middleware('role:super_admin|hr_manager');
        Route::patch('/{leave}/reject',  [LeaveController::class, 'reject'])
            ->name('reject')->middleware('role:super_admin|hr_manager');
        Route::delete('/{leave}', [LeaveController::class, 'destroy'])->name('destroy');
    });

    // Payroll
    Route::prefix('payroll')->name('payroll.')->middleware('role:super_admin|hr_manager')->group(function () {
        Route::get('/',              [PayrollController::class, 'index'])->name('index');
        Route::post('/generate',     [PayrollController::class, 'generate'])->name('generate');
        Route::get('/slip/{detail}', [PayrollController::class, 'slip'])->name('slip');
        Route::get('/{payroll}',             [PayrollController::class, 'show'])->name('show');
        Route::patch('/{payroll}/approve',   [PayrollController::class, 'approve'])->name('approve');
        Route::patch('/{payroll}/mark-paid', [PayrollController::class, 'markPaid'])->name('mark-paid');
        Route::delete('/{payroll}',          [PayrollController::class, 'destroy'])->name('destroy');
        Route::get('/{payroll}/export',      [PayrollController::class, 'exportExcel'])->name('export');
    });

    // Laporan
    Route::prefix('reports')->name('reports.')->middleware('role:super_admin|hr_manager')->group(function () {
        Route::get('/attendance',            [ReportController::class, 'attendance'])->name('attendance');
        Route::get('/leave',                 [ReportController::class, 'leave'])->name('leave');
        Route::get('/payroll',               [ReportController::class, 'payroll'])->name('payroll');
        Route::get('/export/attendance',     [ReportController::class, 'exportAttendance'])->name('export.attendance');
        Route::get('/export/leave',          [ReportController::class, 'exportLeave'])->name('export.leave');
        Route::get('/export/attendance-pdf', [ReportController::class, 'exportAttendancePdf'])->name('export.attendance.pdf');
    });

    // Settings
    Route::prefix('settings')->name('settings.')->middleware('role:super_admin')->group(function () {
        Route::resource('users', UserController::class)->except(['show']);
        Route::get('roles',                         [RoleController::class, 'index'])->name('roles.index');
        Route::patch('users/{user}/toggle-active',  [UserController::class, 'toggleActive'])->name('users.toggle-active');
        Route::patch('users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');
    });

    // Profile
    Route::get('/profile',    [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile',  [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__ . '/auth.php';
