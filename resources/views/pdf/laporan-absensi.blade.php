<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            font-size: 9px;
            color: #1a1a1a;
            padding: 16px;
        }
        .header {
            border-bottom: 2px solid #6366f1;
            padding-bottom: 10px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
        }
        .title { font-size: 14px; font-weight: bold; color: #6366f1; }
        .subtitle { font-size: 10px; color: #374151; margin-top: 2px; }
        .meta { text-align: right; font-size: 9px; color: #6b7280; }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
        }
        thead th {
            background: #6366f1;
            color: white;
            padding: 5px 6px;
            text-align: left;
            font-size: 8px;
            font-weight: bold;
        }
        tbody td {
            padding: 4px 6px;
            border-bottom: 1px solid #f3f4f6;
            font-size: 8.5px;
        }
        tbody tr:nth-child(even) { background: #f9fafb; }
        .center { text-align: center; }
        .right  { text-align: right; }
        .good   { color: #059669; font-weight: bold; }
        .warn   { color: #d97706; }
        .bad    { color: #dc2626; font-weight: bold; }
        .footer {
            margin-top: 12px;
            border-top: 1px solid #e5e7eb;
            padding-top: 8px;
            font-size: 8px;
            color: #9ca3af;
            display: flex;
            justify-content: space-between;
        }
    </style>
</head>
<body>

<div class="header">
    <div>
        <div class="title">Laporan Rekap Absensi</div>
        <div class="subtitle">Periode: {{ $monthName }} · Hari Kerja: {{ $workingDays }} hari</div>
    </div>
    <div class="meta">
        <div>HRIS System</div>
        <div>Dicetak: {{ now()->format('d/m/Y H:i') }}</div>
    </div>
</div>

<table>
    <thead>
        <tr>
            <th>No</th>
            <th>NIK</th>
            <th>Nama Karyawan</th>
            <th>Departemen</th>
            <th class="center">Hari Kerja</th>
            <th class="center">Hadir</th>
            <th class="center">Absen</th>
            <th class="center">Terlambat</th>
            <th class="center">Sakit</th>
            <th class="center">Cuti</th>
            <th class="center">Lembur (jam)</th>
            <th class="center">Kehadiran</th>
        </tr>
    </thead>
    <tbody>
        @foreach($data as $i => $row)
        <tr>
            <td class="center">{{ $i + 1 }}</td>
            <td>{{ $row['nik'] }}</td>
            <td>{{ $row['name'] }}</td>
            <td>{{ $row['department'] }}</td>
            <td class="center">{{ $row['working_days'] }}</td>
            <td class="center {{ $row['present'] == $row['working_days'] ? 'good' : '' }}">
                {{ $row['present'] }}
            </td>
            <td class="center {{ $row['absent'] > 0 ? 'bad' : '' }}">
                {{ $row['absent'] }}
            </td>
            <td class="center {{ $row['late'] > 0 ? 'warn' : '' }}">
                {{ $row['late'] }}
            </td>
            <td class="center">{{ $row['sick'] }}</td>
            <td class="center">{{ $row['leave'] }}</td>
            <td class="center {{ $row['overtime'] > 0 ? 'warn' : '' }}">
                {{ $row['overtime'] > 0 ? $row['overtime'] : '-' }}
            </td>
            <td class="center {{ $row['rate'] >= 90 ? 'good' : ($row['rate'] >= 75 ? 'warn' : 'bad') }}">
                {{ $row['rate'] }}%
            </td>
        </tr>
        @endforeach
    </tbody>
</table>

<div class="footer">
    <span>Total karyawan: {{ count($data) }}</span>
    <span>Dokumen ini digenerate otomatis oleh Sistem HRIS — tidak memerlukan tanda tangan</span>
</div>

</body>
</html>