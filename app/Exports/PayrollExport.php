<?php

namespace App\Exports;

use App\Models\Payroll;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class PayrollExport implements FromCollection, WithHeadings, WithMapping, WithStyles, ShouldAutoSize
{
    public function __construct(private Payroll $payroll) {}

    public function collection()
    {
        return $this->payroll->details()->with('employee.department')->get();
    }

    public function headings(): array
    {
        return [
            'No', 'NIK', 'Nama', 'Departemen', 'PTKP',
            'Hari Kerja', 'Hadir', 'Absen', 'Lembur (jam)',
            'Gaji Pokok', 'Tunjangan', 'Lembur (Rp)', 'Gaji Bruto',
            'BPJS Kes', 'BPJS JHT', 'BPJS JP',
            'PPh 21', 'Total Potongan', 'Take Home Pay',
            'BPJS Kes (Prs)', 'BPJS JHT (Prs)', 'BPJS JP (Prs)', 'JKK', 'JKM', 'Beban Perusahaan',
        ];
    }

    public function map($detail): array
    {
        static $no = 0;
        $no++;
        return [
            $no,
            $detail->employee->nik,
            $detail->employee->name,
            $detail->employee->department?->name,
            $detail->ptkp_status,
            $detail->working_days,
            $detail->present_days,
            $detail->absent_days,
            $detail->overtime_hours,
            $detail->basic_salary,
            $detail->total_allowance,
            $detail->overtime_pay,
            $detail->gross_salary,
            $detail->bpjs_kesehatan_employee,
            $detail->bpjs_jht_employee,
            $detail->bpjs_jp_employee,
            $detail->pph21_monthly,
            $detail->total_deduction,
            $detail->net_salary,
            $detail->bpjs_kesehatan_employer,
            $detail->bpjs_jht_employer,
            $detail->bpjs_jp_employer,
            $detail->bpjs_jkk,
            $detail->bpjs_jkm,
            $detail->employer_cost,
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => ['font' => ['bold' => true], 'fill' => [
                'fillType'   => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                'startColor' => ['rgb' => '6366F1'],
            ]],
        ];
    }
}