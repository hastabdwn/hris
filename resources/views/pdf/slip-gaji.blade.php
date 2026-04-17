<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            font-size: 11px;
            color: #1a1a1a;
            padding: 24px;
        }
        .header {
            border-bottom: 2px solid #6366f1;
            padding-bottom: 12px;
            margin-bottom: 16px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
        }
        .company-name { font-size: 16px; font-weight: bold; color: #6366f1; }
        .doc-title { font-size: 13px; font-weight: bold; color: #374151; text-align: right; }
        .doc-period { font-size: 11px; color: #6b7280; text-align: right; margin-top: 2px; }
        .section { margin-bottom: 14px; }
        .section-title {
            background: #f3f4f6;
            padding: 4px 8px;
            font-weight: bold;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #374151;
            margin-bottom: 6px;
        }
        table { width: 100%; border-collapse: collapse; }
        .info-table td { padding: 3px 8px; }
        .info-table td:first-child { color: #6b7280; width: 35%; }
        .info-table td:last-child { font-weight: 500; }
        .salary-table td { padding: 4px 8px; border-bottom: 1px solid #f3f4f6; }
        .salary-table td:last-child { text-align: right; }
        .salary-table .allowance { color: #059669; }
        .salary-table .deduction { color: #dc2626; }
        .total-row td {
            border-top: 2px solid #6366f1;
            border-bottom: none;
            padding: 6px 8px;
            font-weight: bold;
            font-size: 12px;
        }
        .total-row td:first-child { color: #374151; }
        .total-row td:last-child { text-align: right; color: #6366f1; }
        .bpjs-table td { padding: 3px 8px; border-bottom: 1px solid #f9fafb; }
        .bpjs-table td:last-child { text-align: right; }
        .footer {
            margin-top: 20px;
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
            text-align: center;
            font-size: 9px;
            color: #9ca3af;
        }
        .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 9px;
            font-weight: bold;
        }
        .badge-paid { background: #d1fae5; color: #065f46; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    </style>
</head>
<body>

{{-- Header --}}
<div class="header">
    <div>
        <div class="company-name">HRIS System</div>
        <div style="font-size:10px;color:#6b7280;margin-top:2px;">Sistem Informasi Sumber Daya Manusia</div>
    </div>
    <div>
        <div class="doc-title">SLIP GAJI</div>
        <div class="doc-period">Periode: {{ $detail->payroll->period }}</div>
        <div style="margin-top:4px"><span class="badge badge-paid">{{ strtoupper($detail->payroll->status) }}</span></div>
    </div>
</div>

{{-- Info Karyawan --}}
<div class="section">
    <div class="section-title">Informasi Karyawan</div>
    <div class="grid-2">
        <table class="info-table">
            <tr><td>Nama</td><td>{{ $detail->employee->name }}</td></tr>
            <tr><td>NIK</td><td>{{ $detail->employee->nik }}</td></tr>
            <tr><td>Jabatan</td><td>{{ $detail->employee->position?->name ?? '-' }}</td></tr>
            <tr><td>Departemen</td><td>{{ $detail->employee->department?->name ?? '-' }}</td></tr>
        </table>
        <table class="info-table">
            <tr><td>Status PTKP</td><td>{{ $detail->ptkp_status }}</td></tr>
            <tr><td>Hari Kerja</td><td>{{ $detail->working_days }} hari</td></tr>
            <tr><td>Hari Hadir</td><td>{{ $detail->present_days }} hari</td></tr>
            <tr><td>Jam Lembur</td><td>{{ $detail->overtime_hours }} jam</td></tr>
        </table>
    </div>
</div>

{{-- Pendapatan --}}
<div class="section">
    <div class="section-title">Pendapatan</div>
    <table class="salary-table">
        <tr>
            <td>Gaji Pokok</td>
            <td class="allowance">Rp {{ number_format($detail->basic_salary, 0, ',', '.') }}</td>
        </tr>
        @if($detail->overtime_pay > 0)
        <tr>
            <td>Uang Lembur</td>
            <td class="allowance">Rp {{ number_format($detail->overtime_pay, 0, ',', '.') }}</td>
        </tr>
        @endif
        @if(is_array($detail->components))
            @foreach($detail->components as $comp)
                @if(($comp['type'] ?? $comp['taxable'] ?? null) !== 'deduction')
                <tr>
                    <td>{{ $comp['name'] }}</td>
                    <td class="allowance">Rp {{ number_format($comp['amount'], 0, ',', '.') }}</td>
                </tr>
                @endif
            @endforeach
        @endif
        <tr style="background:#f9fafb">
            <td><strong>Total Pendapatan Bruto</strong></td>
            <td class="allowance"><strong>Rp {{ number_format($detail->gross_salary, 0, ',', '.') }}</strong></td>
        </tr>
    </table>
</div>

{{-- Potongan --}}
<div class="section">
    <div class="section-title">Potongan</div>
    <table class="salary-table">
        <tr>
            <td>BPJS Kesehatan (1%)</td>
            <td class="deduction">Rp {{ number_format($detail->bpjs_kesehatan_employee, 0, ',', '.') }}</td>
        </tr>
        <tr>
            <td>BPJS JHT (2%)</td>
            <td class="deduction">Rp {{ number_format($detail->bpjs_jht_employee, 0, ',', '.') }}</td>
        </tr>
        <tr>
            <td>BPJS JP (1%)</td>
            <td class="deduction">Rp {{ number_format($detail->bpjs_jp_employee, 0, ',', '.') }}</td>
        </tr>
        <tr>
            <td>PPh 21 (PKP: Rp {{ number_format($detail->pkp, 0, ',', '.') }}/th)</td>
            <td class="deduction">Rp {{ number_format($detail->pph21_monthly, 0, ',', '.') }}</td>
        </tr>
        @if(is_array($detail->components))
            @foreach($detail->components as $comp)
                @if(($comp['type'] ?? null) === 'deduction' && ($comp['amount'] ?? 0) > 0)
                <tr>
                    <td>{{ $comp['name'] }}</td>
                    <td class="deduction">Rp {{ number_format($comp['amount'], 0, ',', '.') }}</td>
                </tr>
                @endif
            @endforeach
        @endif
        <tr style="background:#f9fafb">
            <td><strong>Total Potongan</strong></td>
            <td class="deduction"><strong>Rp {{ number_format($detail->total_deduction, 0, ',', '.') }}</strong></td>
        </tr>
    </table>
</div>

{{-- Take Home Pay --}}
<table class="salary-table" style="margin-bottom:14px">
    <tr class="total-row">
        <td>TAKE HOME PAY</td>
        <td>Rp {{ number_format($detail->net_salary, 0, ',', '.') }}</td>
    </tr>
</table>

{{-- Beban Perusahaan --}}
<div class="section">
    <div class="section-title">Kontribusi Perusahaan (tidak dipotong dari gaji)</div>
    <table class="bpjs-table">
        <tr><td>BPJS Kesehatan Perusahaan (4%)</td><td>Rp {{ number_format($detail->bpjs_kesehatan_employer, 0, ',', '.') }}</td></tr>
        <tr><td>BPJS JHT Perusahaan (3.7%)</td><td>Rp {{ number_format($detail->bpjs_jht_employer, 0, ',', '.') }}</td></tr>
        <tr><td>BPJS JP Perusahaan (2%)</td><td>Rp {{ number_format($detail->bpjs_jp_employer, 0, ',', '.') }}</td></tr>
        <tr><td>BPJS JKK (0.24%)</td><td>Rp {{ number_format($detail->bpjs_jkk, 0, ',', '.') }}</td></tr>
        <tr><td>BPJS JKM (0.3%)</td><td>Rp {{ number_format($detail->bpjs_jkm, 0, ',', '.') }}</td></tr>
        <tr style="background:#f9fafb">
            <td><strong>Total Beban Perusahaan</strong></td>
            <td style="text-align:right"><strong>Rp {{ number_format($detail->employer_cost, 0, ',', '.') }}</strong></td>
        </tr>
    </table>
</div>

{{-- Footer --}}
<div class="footer">
    <p>Slip gaji ini dicetak secara otomatis oleh Sistem HRIS pada {{ now()->format('d/m/Y H:i') }}</p>
    <p style="margin-top:2px">Dokumen ini sah tanpa tanda tangan. Jika ada pertanyaan hubungi bagian HR.</p>
</div>

</body>
</html>