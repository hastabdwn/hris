<?php

namespace App\Services;

class PayrollCalculator
{
    // ── PTKP 2024 (per tahun) ─────────────────────────────────────────
    const PTKP = [
        'TK0' => 54_000_000,
        'TK1' => 58_500_000,
        'TK2' => 63_000_000,
        'TK3' => 67_500_000,
        'K0'  => 58_500_000,
        'K1'  => 63_000_000,
        'K2'  => 67_500_000,
        'K3'  => 72_000_000,
    ];

    // ── Tarif PPh 21 progresif ────────────────────────────────────────
    const PPH21_BRACKETS = [
        ['min' => 0,              'max' => 60_000_000,    'rate' => 0.05],
        ['min' => 60_000_000,     'max' => 250_000_000,   'rate' => 0.15],
        ['min' => 250_000_000,    'max' => 500_000_000,   'rate' => 0.25],
        ['min' => 500_000_000,    'max' => 5_000_000_000, 'rate' => 0.30],
        ['min' => 5_000_000_000,  'max' => PHP_INT_MAX,   'rate' => 0.35],
    ];

    // ── BPJS rates ────────────────────────────────────────────────────
    const BPJS_KES_EMPLOYEE  = 0.01;
    const BPJS_KES_EMPLOYER  = 0.04;
    const BPJS_JHT_EMPLOYEE  = 0.02;
    const BPJS_JHT_EMPLOYER  = 0.037;
    const BPJS_JP_EMPLOYEE   = 0.01;
    const BPJS_JP_EMPLOYER   = 0.02;
    const BPJS_JKK_EMPLOYER  = 0.0024;
    const BPJS_JKM_EMPLOYER  = 0.003;

    // Batas upah BPJS Kesehatan (maks 9x UMP ~Rp12jt)
    const BPJS_KES_MAX = 12_000_000;
    // Batas upah BPJS JP
    const BPJS_JP_MAX  = 9_559_600;

    /**
     * Hitung seluruh komponen payroll untuk satu karyawan
     */
    public function calculate(array $data): array
    {
        $basicSalary   = (float) $data['basic_salary'];
        $allowances    = $data['allowances']      ?? [];
        $deductions    = $data['deductions']       ?? [];
        $overtimeHours = (float) ($data['overtime_hours'] ?? 0);
        $presentDays   = (int)   ($data['present_days']   ?? 0);
        $workingDays   = (int)   ($data['working_days']   ?? 0);
        $ptkpStatus    = $data['ptkp_status']      ?? 'TK0';
        $hasNpwp       = $data['has_npwp']         ?? true;

        // 1. Prorata gaji
        $proratedSalary = $workingDays > 0
            ? round(($basicSalary / $workingDays) * $presentDays)
            : $basicSalary;

        // 2. Overtime — Permenaker No.5/2021
        $overtimePay = $this->calculateOvertime($basicSalary, $overtimeHours);

        // 3. Tunjangan
        $totalAllowance  = collect($allowances)->sum('amount');
        $taxableAllowance = collect($allowances)->where('taxable', true)->sum('amount');

        // 4. Gaji bruto
        $grossSalary = $proratedSalary + $totalAllowance + $overtimePay;

        // 5. BPJS
        $bpjs = $this->calculateBpjs($basicSalary);

        // 6. PPh 21
        $annualTaxable = ($proratedSalary + $taxableAllowance + $overtimePay) * 12;
        $pph21 = $this->calculatePph21(
            annualGross:    $annualTaxable,
            ptkpStatus:     $ptkpStatus,
            bpjsJhtAnnual:  $bpjs['jht_employee'] * 12,
            hasNpwp:        $hasNpwp
        );

        // 7. Total potongan karyawan
        $extraDeductions   = collect($deductions)->sum('amount');
        $totalDeduction    = $bpjs['kes_employee']
            + $bpjs['jht_employee']
            + $bpjs['jp_employee']
            + $pph21['monthly']
            + $extraDeductions;

        // 8. Take Home Pay
        $netSalary = max(0, $grossSalary - $totalDeduction);

        // 9. Total beban perusahaan
        $employerCost = $grossSalary
            + $bpjs['kes_employer']
            + $bpjs['jht_employer']
            + $bpjs['jp_employer']
            + $bpjs['jkk']
            + $bpjs['jkm'];

        return [
            'prorated_salary'           => $proratedSalary,
            'overtime_pay'              => $overtimePay,
            'total_allowance'           => $totalAllowance,
            'gross_salary'              => $grossSalary,
            'bpjs_kesehatan_employee'   => $bpjs['kes_employee'],
            'bpjs_kesehatan_employer'   => $bpjs['kes_employer'],
            'bpjs_jht_employee'         => $bpjs['jht_employee'],
            'bpjs_jht_employer'         => $bpjs['jht_employer'],
            'bpjs_jp_employee'          => $bpjs['jp_employee'],
            'bpjs_jp_employer'          => $bpjs['jp_employer'],
            'bpjs_jkk'                  => $bpjs['jkk'],
            'bpjs_jkm'                  => $bpjs['jkm'],
            'ptkp_status'               => $ptkpStatus,
            'ptkp_amount'               => self::PTKP[$ptkpStatus] ?? 54_000_000,
            'pkp'                       => $pph21['pkp'],
            'pph21_monthly'             => $pph21['monthly'],
            'total_deduction'           => $totalDeduction,
            'net_salary'                => $netSalary,
            'employer_cost'             => $employerCost,
        ];
    }

    /**
     * Lembur sesuai Permenaker No.5/2021
     * Jam 1: 1.5x, jam 2–dst: 2x
     */
    public function calculateOvertime(float $basicSalary, float $hours): float
    {
        if ($hours <= 0) return 0;
        $hourly = $basicSalary / 173;
        $pay    = 0;
        if ($hours >= 1) $pay += 1.5 * $hourly;
        if ($hours > 1)  $pay += (min($hours, 11) - 1) * 2 * $hourly;
        return round($pay);
    }

    /**
     * Hitung BPJS
     */
    public function calculateBpjs(float $salary): array
    {
        $baseKes = min($salary, self::BPJS_KES_MAX);
        $baseJp  = min($salary, self::BPJS_JP_MAX);

        return [
            'kes_employee' => round($baseKes * self::BPJS_KES_EMPLOYEE),
            'kes_employer' => round($baseKes * self::BPJS_KES_EMPLOYER),
            'jht_employee' => round($salary   * self::BPJS_JHT_EMPLOYEE),
            'jht_employer' => round($salary   * self::BPJS_JHT_EMPLOYER),
            'jp_employee'  => round($baseJp   * self::BPJS_JP_EMPLOYEE),
            'jp_employer'  => round($baseJp   * self::BPJS_JP_EMPLOYER),
            'jkk'          => round($salary   * self::BPJS_JKK_EMPLOYER),
            'jkm'          => round($salary   * self::BPJS_JKM_EMPLOYER),
        ];
    }

    /**
     * Hitung PPh 21 tarif progresif
     */
    public function calculatePph21(
        float  $annualGross,
        string $ptkpStatus,
        float  $bpjsJhtAnnual = 0,
        bool   $hasNpwp = true
    ): array {
        $ptkp = self::PTKP[$ptkpStatus] ?? self::PTKP['TK0'];

        // Biaya jabatan 5% maks Rp6jt/tahun
        $biayaJabatan = min($annualGross * 0.05, 6_000_000);

        // Penghasilan neto
        $neto = $annualGross - $biayaJabatan - $bpjsJhtAnnual;

        // PKP — bulatkan ke bawah ribuan
        $pkp = max(0, $neto - $ptkp);
        $pkp = floor($pkp / 1000) * 1000;

        // Pajak progresif
        $annual = $this->progressiveTax($pkp);

        // Tanpa NPWP naik 20%
        if (!$hasNpwp) $annual *= 1.2;

        return [
            'pkp'     => $pkp,
            'annual'  => round($annual),
            'monthly' => round($annual / 12),
        ];
    }

    private function progressiveTax(float $pkp): float
    {
        $tax = 0;
        foreach (self::PPH21_BRACKETS as $bracket) {
            if ($pkp <= 0) break;
            $taxable = min($pkp, $bracket['max'] - $bracket['min']);
            $tax    += $taxable * $bracket['rate'];
            $pkp    -= $taxable;
        }
        return $tax;
    }
}