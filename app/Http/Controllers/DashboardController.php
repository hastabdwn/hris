<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Leave;
use App\Models\Payroll;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $today = now()->toDateString();
        $month = now()->month;
        $year  = now()->year;

        // ── Stat cards ───────────────────────────────────────────────
        $stats = [
            'total_employees'   => Employee::count(),
            'active_employees'  => Employee::where('status', 'active')->count(),
            'new_this_month'    => Employee::whereMonth('join_date', $month)
                                           ->whereYear('join_date', $year)->count(),
            'resigned_this_year'=> Employee::whereYear('resign_date', $year)->count(),

            'present_today'     => Attendance::whereDate('date', $today)
                                             ->whereIn('status', ['present', 'late'])->count(),
            'absent_today'      => Attendance::whereDate('date', $today)
                                             ->where('status', 'absent')->count(),
            'late_today'        => Attendance::whereDate('date', $today)
                                             ->where('status', 'late')->count(),
            'not_yet_today'     => Employee::where('status', 'active')->count()
                                  - Attendance::whereDate('date', $today)->count(),

            'pending_leaves'    => Leave::where('status', 'pending')->count(),
            'approved_leaves'   => Leave::where('status', 'approved')
                                        ->whereMonth('start_date', $month)
                                        ->whereYear('start_date', $year)->count(),

            'payroll_period'    => sprintf('%d-%02d', $year, $month),
            'total_payroll'     => optional(
                Payroll::where('month', $month)->where('year', $year)->first()
            )?->details()->sum('net_salary') ?? 0,
            'payroll_status'    => optional(
                Payroll::where('month', $month)->where('year', $year)->first()
            )?->status ?? null,
        ];

        // ── Chart kehadiran 14 hari terakhir ─────────────────────────
        $attendanceChart = collect(range(13, 0))->map(function ($daysAgo) {
            $date  = Carbon::today()->subDays($daysAgo);
            $atts  = Attendance::whereDate('date', $date->toDateString())->get();

            return [
                'date'   => $date->format('d/m'),
                'hadir'  => $atts->whereIn('status', ['present', 'late'])->count(),
                'absen'  => $atts->where('status', 'absent')->count(),
                'cuti'   => $atts->whereIn('status', ['leave', 'sick'])->count(),
            ];
        })->values();

        // ── Distribusi karyawan per departemen ────────────────────────
        $departmentChart = Department::withCount(['employees' => fn($q) =>
            $q->where('status', 'active')
        ])->get()->map(fn($d) => [
            'name'  => $d->name,
            'total' => $d->employees_count,
        ])->filter(fn($d) => $d['total'] > 0)->values();

        // ── Tren payroll 6 bulan terakhir ─────────────────────────────
        $payrollChart = collect(range(5, 0))->map(function ($monthsAgo) {
            $date    = Carbon::today()->subMonths($monthsAgo);
            $payroll = Payroll::where('month', $date->month)
                              ->where('year', $date->year)
                              ->first();
            return [
                'period'    => $date->format('M Y'),
                'total_net' => $payroll ? $payroll->details()->sum('net_salary') : 0,
                'employees' => $payroll ? $payroll->details()->count() : 0,
            ];
        })->values();

        // ── Distribusi employment type ─────────────────────────────────
        $employmentChart = [
            ['name' => 'Tetap',   'total' => Employee::where('employment_type', 'permanent')->where('status','active')->count()],
            ['name' => 'Kontrak', 'total' => Employee::where('employment_type', 'contract')->where('status','active')->count()],
            ['name' => 'Magang',  'total' => Employee::where('employment_type', 'internship')->where('status','active')->count()],
        ];

        // ── Karyawan baru bulan ini ───────────────────────────────────
        $newEmployees = Employee::with(['department', 'position'])
            ->whereMonth('join_date', $month)
            ->whereYear('join_date', $year)
            ->latest('join_date')
            ->limit(5)
            ->get();

        // ── Cuti pending perlu persetujuan ────────────────────────────
        $pendingLeaves = Leave::with(['employee.department', 'leaveType'])
            ->where('status', 'pending')
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('Dashboard', [
            'stats'           => $stats,
            'attendanceChart' => $attendanceChart,
            'departmentChart' => $departmentChart,
            'payrollChart'    => $payrollChart,
            'employmentChart' => $employmentChart,
            'newEmployees'    => $newEmployees,
            'pendingLeaves'   => $pendingLeaves,
        ]);
    }
}