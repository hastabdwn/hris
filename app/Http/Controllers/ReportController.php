<?php

namespace App\Http\Controllers;

use App\Exports\AttendanceExport;
use App\Exports\LeaveExport;
use App\Exports\PayrollExport;
use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Leave;
use App\Models\LeaveType;
use App\Models\Payroll;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;

class ReportController extends Controller
{
    // ── Laporan Absensi ───────────────────────────────────────────────
    public function attendance(Request $request)
    {
        $month        = (int) ($request->month ?? now()->month);
        $year         = (int) ($request->year  ?? now()->year);
        $departmentId = $request->department_id;

        $workingDays = $this->countWorkingDays($month, $year);

        $data = Employee::active()
            ->with(['department', 'position'])
            ->when($departmentId, fn($q) => $q->where('department_id', $departmentId))
            ->orderBy('name')
            ->get()
            ->map(function ($emp) use ($month, $year, $workingDays) {
                $atts = Attendance::where('employee_id', $emp->id)
                    ->whereMonth('date', $month)
                    ->whereYear('date', $year)
                    ->get();

                $present  = $atts->whereIn('status', ['present', 'late', 'half_day'])->count();
                $absent   = $atts->where('status', 'absent')->count();

                return [
                    'id'             => $emp->id,
                    'nik'            => $emp->nik,
                    'name'           => $emp->name,
                    'department'     => $emp->department?->name,
                    'position'       => $emp->position?->name,
                    'photo_url'      => $emp->photo_url,
                    'working_days'   => $workingDays,
                    'present'        => $present,
                    'absent'         => $absent,
                    'late'           => $atts->where('status', 'late')->count(),
                    'sick'           => $atts->where('status', 'sick')->count(),
                    'leave'          => $atts->where('status', 'leave')->count(),
                    'overtime_hours' => round($atts->sum('overtime_hours'), 2),
                    'work_hours'     => round($atts->sum('work_hours'), 2),
                    'rate'           => $workingDays > 0 ? round(($present / $workingDays) * 100) : 0,
                ];
            });

        $summary = [
            'total_employees' => $data->count(),
            'avg_rate'        => $data->count() > 0 ? round($data->avg('rate')) : 0,
            'total_overtime'  => round($data->sum('overtime_hours'), 2),
            'perfect'         => $data->where('absent', 0)->where('late', 0)->count(),
        ];

        return Inertia::render('Reports/Attendance', [
            'data'        => $data->values(),
            'summary'     => $summary,
            'departments' => Department::active()->get(['id', 'name']),
            'filters'     => $request->only(['month', 'year', 'department_id']),
            'month'       => $month,
            'year'        => $year,
            'workingDays' => $workingDays,
        ]);
    }

    // ── Laporan Cuti ──────────────────────────────────────────────────
    public function leave(Request $request)
    {
        $month = $request->month;
        $year  = (int) ($request->year ?? now()->year);

        $leaves = Leave::with(['employee.department', 'leaveType', 'approver'])
            ->when($month, fn($q) => $q->whereMonth('start_date', $month))
            ->when($year,  fn($q) => $q->whereYear('start_date', $year))
            ->when($request->status, fn($q, $s) => $q->where('status', $s))
            ->when($request->leave_type_id, fn($q, $t) => $q->where('leave_type_id', $t))
            ->orderBy('start_date', 'desc')
            ->paginate(20)
            ->withQueryString();

        // Rekapitulasi per tipe cuti
        $byType = LeaveType::withCount([
            'leaves as total_approved' => fn($q) =>
            $q->where('status', 'approved')
                ->when($year, fn($q) => $q->whereYear('start_date', $year)),
        ])->withSum([
            'leaves as total_days' => fn($q) =>
            $q->where('status', 'approved')
                ->when($year, fn($q) => $q->whereYear('start_date', $year)),
        ], 'total_days')
            ->get();

        $summary = [
            'total'    => Leave::when($year, fn($q) => $q->whereYear('start_date', $year))->count(),
            'approved' => Leave::where('status', 'approved')->when($year, fn($q) => $q->whereYear('start_date', $year))->count(),
            'pending'  => Leave::where('status', 'pending')->count(),
            'rejected' => Leave::where('status', 'rejected')->when($year, fn($q) => $q->whereYear('start_date', $year))->count(),
        ];

        return Inertia::render('Reports/Leave', [
            'leaves'     => $leaves,
            'byType'     => $byType,
            'summary'    => $summary,
            'leaveTypes' => LeaveType::active()->get(['id', 'name']),
            'filters'    => $request->only(['month', 'year', 'status', 'leave_type_id']),
            'year'       => $year,
        ]);
    }

    // ── Laporan Payroll ───────────────────────────────────────────────
    public function payroll(Request $request)
    {
        $year = (int) ($request->year ?? now()->year);

        $payrolls = Payroll::with('creator')
            ->where('year', $year)
            ->orderBy('month')
            ->get()
            ->map(fn($p) => [
                'id'             => $p->id,
                'period'         => $p->period,
                'month'          => $p->month,
                'year'           => $p->year,
                'status'         => $p->status,
                'employees'      => $p->details()->count(),
                'total_gross'    => $p->details()->sum('gross_salary'),
                'total_bpjs'     => $p->details()->sum('bpjs_kesehatan_employee')
                    + $p->details()->sum('bpjs_jht_employee')
                    + $p->details()->sum('bpjs_jp_employee'),
                'total_pph21'    => $p->details()->sum('pph21_monthly'),
                'total_net'      => $p->details()->sum('net_salary'),
                'total_employer' => $p->details()->sum('employer_cost'),
                'created_by'     => $p->creator?->name,
            ]);

        $summary = [
            'total_gross'    => $payrolls->sum('total_gross'),
            'total_net'      => $payrolls->sum('total_net'),
            'total_pph21'    => $payrolls->sum('total_pph21'),
            'total_employer' => $payrolls->sum('total_employer'),
            'periods'        => $payrolls->count(),
        ];

        return Inertia::render('Reports/Payroll', [
            'payrolls' => $payrolls->values(),
            'summary'  => $summary,
            'filters'  => $request->only('year'),
            'year'     => $year,
        ]);
    }

    // ── Export Excel Absensi ──────────────────────────────────────────
    public function exportAttendance(Request $request)
    {
        $month        = (int) ($request->month ?? now()->month);
        $year         = (int) ($request->year  ?? now()->year);
        $departmentId = $request->department_id;
        $filename     = 'rekap-absensi-' . $year . '-' . str_pad($month, 2, '0', STR_PAD_LEFT) . '.xlsx';

        return Excel::download(
            new AttendanceExport($month, $year, $departmentId),
            $filename
        );
    }

    // ── Export Excel Cuti ─────────────────────────────────────────────
    public function exportLeave(Request $request)
    {
        $filename = 'rekap-cuti-' . ($request->year ?? now()->year) . '.xlsx';

        return Excel::download(
            new LeaveExport($request->month, $request->year, $request->status),
            $filename
        );
    }

    // ── Export PDF Absensi ────────────────────────────────────────────
    public function exportAttendancePdf(Request $request)
    {
        $month        = (int) ($request->month ?? now()->month);
        $year         = (int) ($request->year  ?? now()->year);
        $departmentId = $request->department_id;
        $workingDays  = $this->countWorkingDays($month, $year);

        $data = Employee::active()
            ->with(['department'])
            ->when($departmentId, fn($q) => $q->where('department_id', $departmentId))
            ->orderBy('name')
            ->get()
            ->map(function ($emp) use ($month, $year, $workingDays) {
                $atts = Attendance::where('employee_id', $emp->id)
                    ->whereMonth('date', $month)
                    ->whereYear('date', $year)
                    ->get();

                $present = $atts->whereIn('status', ['present', 'late', 'half_day'])->count();

                return [
                    'nik'          => $emp->nik,
                    'name'         => $emp->name,
                    'department'   => $emp->department?->name,
                    'working_days' => $workingDays,
                    'present'      => $present,
                    'absent'       => $atts->where('status', 'absent')->count(),
                    'late'         => $atts->where('status', 'late')->count(),
                    'sick'         => $atts->where('status', 'sick')->count(),
                    'leave'        => $atts->where('status', 'leave')->count(),
                    'overtime'     => round($atts->sum('overtime_hours'), 2),
                    'rate'         => $workingDays > 0 ? round(($present / $workingDays) * 100) : 0,
                ];
            });

        $monthName = Carbon::createFromDate($year, $month)->translatedFormat('F Y');

        $pdf = Pdf::loadView('pdf.laporan-absensi', compact('data', 'month', 'year', 'monthName', 'workingDays'))
            ->setPaper('a4', 'landscape');

        return $pdf->download("laporan-absensi-{$year}-{$month}.pdf");
    }

    private function countWorkingDays(int $month, int $year): int
    {
        $days    = 0;
        $current = Carbon::createFromDate($year, $month, 1);
        $end     = $current->copy()->endOfMonth();
        while ($current <= $end) {
            if (!$current->isWeekend()) $days++;
            $current->addDay();
        }
        return $days;
    }
}
