<?php

namespace App\Exports;

use App\Models\Attendance;
use App\Models\Employee;
use Carbon\Carbon;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class AttendanceExport implements FromCollection, WithHeadings, WithMapping, WithStyles, ShouldAutoSize, WithTitle
{
    public function __construct(
        private int $month,
        private int $year,
        private ?int $departmentId = null
    ) {}

    public function title(): string
    {
        return 'Rekap Absensi ' . Carbon::createFromDate($this->year, $this->month)->format('F Y');
    }

    public function collection()
    {
        $workingDays = $this->countWorkingDays($this->month, $this->year);

        return Employee::active()
            ->with(['department', 'position'])
            ->when($this->departmentId, fn($q) => $q->where('department_id', $this->departmentId))
            ->orderBy('name')
            ->get()
            ->map(function ($emp) use ($workingDays) {
                $atts = Attendance::where('employee_id', $emp->id)
                    ->whereMonth('date', $this->month)
                    ->whereYear('date', $this->year)
                    ->get();

                return (object) [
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
    }

    public function headings(): array
    {
        return [
            'NIK', 'Nama', 'Departemen', 'Jabatan',
            'Hari Kerja', 'Hadir', 'Absen', 'Terlambat',
            'Sakit', 'Cuti', 'Jam Lembur', 'Total Jam Kerja',
        ];
    }

    public function map($row): array
    {
        return [
            $row->nik,
            $row->name,
            $row->department,
            $row->position,
            $row->working_days,
            $row->present,
            $row->absent,
            $row->late,
            $row->sick,
            $row->leave,
            $row->overtime_hours,
            $row->work_hours,
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => [
                    'fillType'   => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '6366F1'],
                ],
            ],
        ];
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