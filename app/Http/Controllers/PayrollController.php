<?php

namespace App\Http\Controllers;

use App\Exports\PayrollExport;
use App\Models\Employee;
use App\Models\Payroll;
use App\Models\PayrollDetail;
use App\Services\PayrollCalculator;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;

class PayrollController extends Controller
{
    public function index()
    {
        $payrolls = Payroll::with('creator')
            ->withCount('details')
            ->latest()
            ->paginate(12);

        return Inertia::render('Payroll/Index', [
            'payrolls' => $payrolls,
        ]);
    }

    public function generate(Request $request)
    {
        $request->validate([
            'month' => 'required|integer|between:1,12',
            'year'  => 'required|integer|min:2020|max:2099',
        ]);

        $month  = (int) $request->month;
        $year   = (int) $request->year;
        $period = sprintf('%d-%02d', $year, $month);

        // Cek sudah ada
        if (Payroll::where('month', $month)->where('year', $year)->exists()) {
            return back()->withErrors(['period' => "Payroll periode {$period} sudah ada."]);
        }

        $payroll = Payroll::create([
            'period'     => $period,
            'month'      => $month,
            'year'       => $year,
            'status'     => 'draft',
            'created_by' => auth()->id(),
        ]);

        $calculator  = new PayrollCalculator();
        $workingDays = $this->countWorkingDays($month, $year);

        Employee::active()
            ->with(['activeSalary', 'salaryComponents.component'])
            ->chunk(50, function ($employees) use ($payroll, $calculator, $workingDays, $month, $year) {
                foreach ($employees as $emp) {
                    $this->processEmployee($emp, $payroll, $calculator, $workingDays, $month, $year);
                }
            });

        $payroll->update(['status' => 'calculated']);

        return redirect()->route('payroll.show', $payroll)
            ->with('success', "Payroll {$period} berhasil digenerate.");
    }

    private function processEmployee($emp, $payroll, $calculator, $workingDays, $month, $year): void
    {
        $basicSalary = (float) ($emp->activeSalary?->basic_salary ?? 0);

        // Data absensi bulan ini
        $attendances = $emp->attendances()
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->get();

        $presentDays  = $attendances->whereIn('status', ['present', 'late', 'half_day'])->count();
        $absentDays   = $attendances->where('status', 'absent')->count();
        $leaveDays    = $attendances->where('status', 'leave')->count();
        $overtimeHrs  = (float) $attendances->sum('overtime_hours');

        // Komponen gaji
        $allowances = $emp->salaryComponents
            ->where('component.type', 'allowance')
            ->map(fn($c) => [
                'name'    => $c->component->name,
                'amount'  => (float) $c->amount,
                'taxable' => (bool) $c->component->is_taxable,
            ])->values()->toArray();

        $deductions = $emp->salaryComponents
            ->where('component.type', 'deduction')
            ->map(fn($c) => [
                'name'   => $c->component->name,
                'amount' => (float) $c->amount,
            ])->values()->toArray();

        $result = $calculator->calculate([
            'basic_salary'   => $basicSalary,
            'allowances'     => $allowances,
            'deductions'     => $deductions,
            'overtime_hours' => $overtimeHrs,
            'present_days'   => $presentDays,
            'working_days'   => $workingDays,
            'ptkp_status'    => $emp->ptkp_status,
            'has_npwp'       => !empty($emp->npwp_number),
        ]);

        $payroll->details()->create([
            'employee_id'               => $emp->id,
            'working_days'              => $workingDays,
            'present_days'              => $presentDays,
            'absent_days'               => $absentDays,
            'leave_days'                => $leaveDays,
            'overtime_hours'            => $overtimeHrs,
            'basic_salary'              => $basicSalary,
            'total_allowance'           => $result['total_allowance'],
            'overtime_pay'              => $result['overtime_pay'],
            'gross_salary'              => $result['gross_salary'],
            'bpjs_kesehatan_employee'   => $result['bpjs_kesehatan_employee'],
            'bpjs_kesehatan_employer'   => $result['bpjs_kesehatan_employer'],
            'bpjs_jht_employee'         => $result['bpjs_jht_employee'],
            'bpjs_jht_employer'         => $result['bpjs_jht_employer'],
            'bpjs_jp_employee'          => $result['bpjs_jp_employee'],
            'bpjs_jp_employer'          => $result['bpjs_jp_employer'],
            'bpjs_jkk'                  => $result['bpjs_jkk'],
            'bpjs_jkm'                  => $result['bpjs_jkm'],
            'ptkp_status'               => $result['ptkp_status'],
            'ptkp_amount'               => $result['ptkp_amount'],
            'pkp'                       => $result['pkp'],
            'pph21_monthly'             => $result['pph21_monthly'],
            'total_deduction'           => $result['total_deduction'],
            'net_salary'                => $result['net_salary'],
            'employer_cost'             => $result['employer_cost'],
            'components'                => array_merge($allowances, $deductions),
        ]);
    }

    public function show(Payroll $payroll)
    {
        $payroll->load(['details.employee.department', 'details.employee.position', 'creator', 'approver']);

        $summary = [
            'total_employees' => $payroll->details->count(),
            'total_gross'     => $payroll->details->sum('gross_salary'),
            'total_bpjs_emp'  => $payroll->details->sum(fn($d) =>
                $d->bpjs_kesehatan_employee + $d->bpjs_jht_employee + $d->bpjs_jp_employee
            ),
            'total_pph21'     => $payroll->details->sum('pph21_monthly'),
            'total_net'       => $payroll->details->sum('net_salary'),
            'total_employer'  => $payroll->details->sum('employer_cost'),
        ];

        return Inertia::render('Payroll/Show', [
            'payroll' => $payroll,
            'summary' => $summary,
        ]);
    }

    public function approve(Payroll $payroll)
    {
        if ($payroll->status !== 'calculated') {
            return back()->with('error', 'Hanya payroll berstatus calculated yang bisa disetujui.');
        }

        $payroll->update([
            'status'      => 'approved',
            'approved_by' => auth()->id(),
            'approved_at' => now(),
        ]);

        return back()->with('success', 'Payroll berhasil disetujui.');
    }

    public function markPaid(Payroll $payroll)
    {
        if ($payroll->status !== 'approved') {
            return back()->with('error', 'Hanya payroll berstatus approved yang bisa ditandai lunas.');
        }

        $payroll->update([
            'status'  => 'paid',
            'paid_at' => now(),
        ]);

        return back()->with('success', 'Payroll ditandai sudah dibayar.');
    }

    public function destroy(Payroll $payroll)
    {
        if ($payroll->status !== 'draft') {
            return back()->with('error', 'Hanya payroll draft yang bisa dihapus.');
        }

        $payroll->details()->delete();
        $payroll->delete();

        return redirect()->route('payroll.index')
            ->with('success', 'Payroll berhasil dihapus.');
    }

    public function slip(PayrollDetail $detail)
    {
        $detail->load(['employee.department', 'employee.position', 'payroll']);

        $pdf = Pdf::loadView('pdf.slip-gaji', compact('detail'))
            ->setPaper('a4', 'portrait');

        return $pdf->download(
            'slip-gaji-' . $detail->employee->nik . '-' . $detail->payroll->period . '.pdf'
        );
    }

    public function exportExcel(Payroll $payroll)
    {
        return Excel::download(
            new PayrollExport($payroll),
            'payroll-' . $payroll->period . '.xlsx'
        );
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