<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    public function index(Request $request)
    {
        $date = $request->date ?? now()->toDateString();

        $attendances = Attendance::with('employee.department')
            ->whereDate('date', $date)
            ->when(
                $request->department_id,
                fn($q, $d) =>
                $q->whereHas('employee', fn($e) => $e->where('department_id', $d))
            )
            ->when(
                $request->status,
                fn($q, $s) =>
                $q->where('status', $s)
            )
            ->orderBy('created_at')
            ->paginate(20)
            ->withQueryString();

        // Karyawan aktif yang belum ada absensi di tanggal ini
        $presentIds = Attendance::whereDate('date', $date)->pluck('employee_id');
        $notYetIds  = Employee::active()
            ->whereNotIn('id', $presentIds)
            ->when($request->department_id, fn($q, $d) => $q->where('department_id', $d))
            ->with('department')
            ->get(['id', 'nik', 'name', 'department_id']);

        $summary = [
            'present' => Attendance::whereDate('date', $date)->where('status', 'present')->count(),
            'late'    => Attendance::whereDate('date', $date)->where('status', 'late')->count(),
            'absent'  => Attendance::whereDate('date', $date)->where('status', 'absent')->count(),
            'sick'    => Attendance::whereDate('date', $date)->where('status', 'sick')->count(),
            'leave'   => Attendance::whereDate('date', $date)->where('status', 'leave')->count(),
            'total'   => Employee::active()->count(),
        ];

        return Inertia::render('Attendance/Index', [
            'attendances'  => $attendances,
            'notYet'       => $notYetIds,
            'summary'      => $summary,
            'departments'  => Department::active()->get(['id', 'name']),
            'filters'      => $request->only(['date', 'department_id', 'status']),
            'selectedDate' => $date,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id'    => 'required|exists:employees,id',
            'date'           => 'required|date',
            'check_in'       => 'nullable|date_format:H:i',
            'check_out'      => 'nullable|date_format:H:i',
            'status'         => 'required|in:present,absent,late,half_day,holiday,sick,leave',
            'overtime_hours' => 'nullable|numeric|min:0|max:12',
            'notes'          => 'nullable|string|max:255',
        ]);

        // Pastikan tidak null
        $validated['overtime_hours'] = $validated['overtime_hours'] ?? 0;
        $validated['notes']          = $validated['notes'] ?? null;

        // Hitung jam kerja otomatis
        if (!empty($validated['check_in']) && !empty($validated['check_out'])) {
            $in  = Carbon::parse($validated['date'] . ' ' . $validated['check_in']);
            $out = Carbon::parse($validated['date'] . ' ' . $validated['check_out']);
            $validated['work_hours'] = round($in->diffInMinutes($out) / 60, 2);
        } else {
            $validated['work_hours'] = 0;
        }

        Attendance::updateOrCreate(
            [
                'employee_id' => $validated['employee_id'],
                'date'        => $validated['date'],
            ],
            $validated
        );

        return back()->with('success', 'Absensi berhasil disimpan.');
    }

public function update(Request $request, Attendance $attendance)
{
    $validated = $request->validate([
        'check_in'       => 'nullable|date_format:H:i',
        'check_out'      => 'nullable|date_format:H:i',
        'status'         => 'required|in:present,absent,late,half_day,holiday,sick,leave',
        'overtime_hours' => 'nullable|numeric|min:0|max:12',
        'notes'          => 'nullable|string|max:255',
    ]);

    // Pastikan tidak null
    $validated['overtime_hours'] = $validated['overtime_hours'] ?? 0;

    if (!empty($validated['check_in']) && !empty($validated['check_out'])) {
        $in  = Carbon::parse($attendance->date . ' ' . $validated['check_in']);
        $out = Carbon::parse($attendance->date . ' ' . $validated['check_out']);
        $validated['work_hours'] = round($in->diffInMinutes($out) / 60, 2);
    } else {
        $validated['work_hours'] = 0;
    }

    $attendance->update($validated);

    return back()->with('success', 'Absensi berhasil diperbarui.');
}

    public function destroy(Attendance $attendance)
    {
        $attendance->delete();
        return back()->with('success', 'Absensi berhasil dihapus.');
    }

    public function bulk(Request $request)
    {
        $request->validate([
            'date'        => 'required|date',
            'status'      => 'required|in:present,absent,late,half_day,holiday,sick,leave',
            'employee_ids' => 'required|array',
            'employee_ids.*' => 'exists:employees,id',
        ]);

        foreach ($request->employee_ids as $empId) {
            Attendance::updateOrCreate(
                ['employee_id' => $empId, 'date' => $request->date],
                ['status' => $request->status]
            );
        }

        return back()->with('success', count($request->employee_ids) . ' absensi berhasil disimpan.');
    }

    public function monthly(Request $request)
    {
        $month = (int) ($request->month ?? now()->month);
        $year  = (int) ($request->year  ?? now()->year);

        $workingDays = $this->countWorkingDays($month, $year);

        $employees = Employee::active()
            ->with(['department', 'position'])
            ->when($request->department_id, fn($q, $d) => $q->where('department_id', $d))
            ->get()
            ->map(function ($emp) use ($month, $year, $workingDays) {
                $atts = Attendance::where('employee_id', $emp->id)
                    ->whereMonth('date', $month)
                    ->whereYear('date', $year)
                    ->get();

                return [
                    'id'             => $emp->id,
                    'nik'            => $emp->nik,
                    'name'           => $emp->name,
                    'department'     => $emp->department?->name,
                    'position'       => $emp->position?->name,
                    'working_days'   => $workingDays,
                    'present'        => $atts->whereIn('status', ['present', 'late', 'half_day'])->count(),
                    'absent'         => $atts->where('status', 'absent')->count(),
                    'late'           => $atts->where('status', 'late')->count(),
                    'sick'           => $atts->where('status', 'sick')->count(),
                    'leave'          => $atts->where('status', 'leave')->count(),
                    'overtime_hours' => round($atts->sum('overtime_hours'), 2),
                    'work_hours'     => round($atts->sum('work_hours'), 2),
                ];
            });

        return Inertia::render('Attendance/Monthly', [
            'employees'   => $employees,
            'departments' => Department::active()->get(['id', 'name']),
            'filters'     => $request->only(['month', 'year', 'department_id']),
            'month'       => $month,
            'year'        => $year,
            'workingDays' => $workingDays,
        ]);
    }

    private function countWorkingDays(int $month, int $year): int
    {
        $days  = 0;
        $date  = Carbon::createFromDate($year, $month, 1);
        $end   = $date->copy()->endOfMonth();
        while ($date <= $end) {
            if (!$date->isWeekend()) $days++;
            $date->addDay();
        }
        return $days;
    }
}
