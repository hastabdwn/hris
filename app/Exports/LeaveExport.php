<?php

namespace App\Exports;

use App\Models\Leave;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class LeaveExport implements FromCollection, WithHeadings, WithMapping, WithStyles, ShouldAutoSize, WithTitle
{
    public function __construct(
        private ?int $month = null,
        private ?int $year  = null,
        private ?string $status = null
    ) {}

    public function title(): string
    {
        return 'Rekap Cuti';
    }

    public function collection()
    {
        return Leave::with(['employee.department', 'leaveType', 'approver'])
            ->when($this->month, fn($q) => $q->whereMonth('start_date', $this->month))
            ->when($this->year,  fn($q) => $q->whereYear('start_date', $this->year))
            ->when($this->status, fn($q) => $q->where('status', $this->status))
            ->orderBy('start_date')
            ->get();
    }

    public function headings(): array
    {
        return [
            'NIK', 'Nama Karyawan', 'Departemen',
            'Tipe Cuti', 'Tanggal Mulai', 'Tanggal Selesai',
            'Total Hari', 'Alasan', 'Status',
            'Disetujui Oleh', 'Tanggal Disetujui',
        ];
    }

    public function map($leave): array
    {
        return [
            $leave->employee?->nik,
            $leave->employee?->name,
            $leave->employee?->department?->name,
            $leave->leaveType?->name,
            $leave->start_date?->format('d/m/Y'),
            $leave->end_date?->format('d/m/Y'),
            $leave->total_days,
            $leave->reason,
            ucfirst($leave->status),
            $leave->approver?->name ?? '-',
            $leave->approved_at?->format('d/m/Y H:i') ?? '-',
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
}