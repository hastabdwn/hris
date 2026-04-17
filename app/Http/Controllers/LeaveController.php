<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\Leave;
use App\Models\LeaveType;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class LeaveController extends Controller
{
    public function index(Request $request)
    {
        $leaves = Leave::with(['employee.department', 'leaveType', 'approver'])
            ->when($request->search, fn($q, $s) =>
                $q->whereHas('employee', fn($e) =>
                    $e->where('name', 'like', "%$s%")
                      ->orWhere('nik', 'like', "%$s%")
                )
            )
            ->when($request->status, fn($q, $s) =>
                $q->where('status', $s)
            )
            ->when($request->leave_type_id, fn($q, $t) =>
                $q->where('leave_type_id', $t)
            )
            ->when($request->month, fn($q, $m) =>
                $q->whereMonth('start_date', $m)
            )
            ->when($request->year, fn($q, $y) =>
                $q->whereYear('start_date', $y)
            )
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $summary = [
            'pending'  => Leave::where('status', 'pending')->count(),
            'approved' => Leave::where('status', 'approved')->count(),
            'rejected' => Leave::where('status', 'rejected')->count(),
            'total'    => Leave::count(),
        ];

        return Inertia::render('Leaves/Index', [
            'leaves'     => $leaves,
            'leaveTypes' => LeaveType::active()->get(['id', 'name']),
            'summary'    => $summary,
            'filters'    => $request->only(['search', 'status', 'leave_type_id', 'month', 'year']),
        ]);
    }

    public function create()
    {
        return Inertia::render('Leaves/Form', [
            'employees'  => Employee::active()->orderBy('name')->get(['id', 'nik', 'name']),
            'leaveTypes' => LeaveType::active()->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id'   => 'required|exists:employees,id',
            'leave_type_id' => 'required|exists:leave_types,id',
            'start_date'    => 'required|date',
            'end_date'      => 'required|date|after_or_equal:start_date',
            'reason'        => 'required|string|max:500',
            'attachment'    => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:2048',
        ]);

        // Hitung total hari kerja (exclude weekend)
        $start = Carbon::parse($validated['start_date']);
        $end   = Carbon::parse($validated['end_date']);
        $totalDays = 0;
        $current = $start->copy();
        while ($current <= $end) {
            if (!$current->isWeekend()) $totalDays++;
            $current->addDay();
        }

        if ($totalDays === 0) {
            return back()->withErrors(['start_date' => 'Tidak ada hari kerja dalam rentang tanggal tersebut.']);
        }

        // Cek sisa jatah cuti
        $leaveType = LeaveType::find($validated['leave_type_id']);
        $usedDays  = Leave::where('employee_id', $validated['employee_id'])
            ->where('leave_type_id', $validated['leave_type_id'])
            ->where('status', 'approved')
            ->whereYear('start_date', now()->year)
            ->sum('total_days');

        if (($usedDays + $totalDays) > $leaveType->max_days_per_year) {
            $remaining = $leaveType->max_days_per_year - $usedDays;
            return back()->withErrors([
                'end_date' => "Sisa jatah {$leaveType->name} hanya {$remaining} hari."
            ]);
        }

        // Upload attachment
        if ($request->hasFile('attachment')) {
            $validated['attachment'] = $request->file('attachment')
                ->store('leaves/attachments', 'public');
        }

        $validated['total_days'] = $totalDays;
        $validated['status']     = 'pending';

        Leave::create($validated);

        return redirect()->route('leaves.index')
            ->with('success', 'Pengajuan cuti berhasil disimpan.');
    }

    public function show(Leave $leave)
    {
        $leave->load(['employee.department', 'employee.position', 'leaveType', 'approver']);

        // Hitung sisa jatah
        $usedDays = Leave::where('employee_id', $leave->employee_id)
            ->where('leave_type_id', $leave->leave_type_id)
            ->where('status', 'approved')
            ->whereYear('start_date', now()->year)
            ->sum('total_days');

        return Inertia::render('Leaves/Show', [
            'leave'    => $leave,
            'usedDays' => $usedDays,
        ]);
    }

    public function approve(Request $request, Leave $leave)
    {
        if ($leave->status !== 'pending') {
            return back()->with('error', 'Hanya pengajuan dengan status pending yang bisa disetujui.');
        }

        $leave->update([
            'status'      => 'approved',
            'approved_by' => auth()->id(),
            'approved_at' => now(),
        ]);

        // Auto-fill absensi selama periode cuti (exclude weekend)
        $current = Carbon::parse($leave->start_date);
        $end     = Carbon::parse($leave->end_date);

        while ($current <= $end) {
            if (!$current->isWeekend()) {
                Attendance::updateOrCreate(
                    [
                        'employee_id' => $leave->employee_id,
                        'date'        => $current->toDateString(),
                    ],
                    [
                        'status' => 'leave',
                        'notes'  => 'Auto: ' . $leave->leaveType->name,
                    ]
                );
            }
            $current->addDay();
        }

        return back()->with('success', 'Cuti disetujui dan absensi otomatis terisi.');
    }

    public function reject(Request $request, Leave $leave)
    {
        $request->validate([
            'rejection_reason' => 'required|string|max:255',
        ]);

        if ($leave->status !== 'pending') {
            return back()->with('error', 'Hanya pengajuan dengan status pending yang bisa ditolak.');
        }

        $leave->update([
            'status'           => 'rejected',
            'approved_by'      => auth()->id(),
            'approved_at'      => now(),
            'rejection_reason' => $request->rejection_reason,
        ]);

        return back()->with('success', 'Pengajuan cuti ditolak.');
    }

    public function destroy(Leave $leave)
    {
        if ($leave->status === 'approved') {
            return back()->with('error', 'Cuti yang sudah disetujui tidak bisa dihapus.');
        }

        if ($leave->attachment) {
            Storage::disk('public')->delete($leave->attachment);
        }

        $leave->delete();

        return back()->with('success', 'Pengajuan cuti dihapus.');
    }
}