import { Head, router } from '@inertiajs/react'
import { Link } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import Badge from '@/Components/Shared/Badge'
import { Eye } from 'lucide-react'

const MONTHS = ['','Januari','Februari','Maret','April','Mei','Juni',
                'Juli','Agustus','September','Oktober','November','Desember']

const STATUS_VARIANT = {
    draft: 'gray', calculated: 'info', approved: 'success', paid: 'purple'
}
const STATUS_LABEL = {
    draft: 'Draft', calculated: 'Dihitung', approved: 'Disetujui', paid: 'Dibayar'
}

const fmt = (n) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(n ?? 0)

const fmtShort = (n) => {
    if (n >= 1_000_000_000) return 'Rp ' + (n / 1_000_000_000).toFixed(2) + 'M'
    if (n >= 1_000_000)     return 'Rp ' + (n / 1_000_000).toFixed(1) + 'jt'
    return fmt(n)
}

export default function ReportPayroll({ payrolls, summary, filters, year }) {
    const applyFilter = (params) => {
        router.get(route('reports.payroll'), { ...filters, ...params }, {
            preserveState: true, replace: true,
        })
    }

    return (
        <AppLayout title="Laporan Payroll">
            <Head title="Laporan Payroll" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Laporan Payroll</h2>
                        <p className="text-sm text-gray-500 mt-0.5">Rekap penggajian tahun {year}</p>
                    </div>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.year ?? year}
                        onChange={e => applyFilter({ year: e.target.value })}
                    >
                        {[2023,2024,2025,2026].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                    {[
                        { label: 'Periode',           value: summary.periods + 'x',         color: 'text-gray-700'    },
                        { label: 'Total Bruto',       value: fmtShort(summary.total_gross),  color: 'text-gray-700'    },
                        { label: 'Total THP',         value: fmtShort(summary.total_net),    color: 'text-emerald-600' },
                        { label: 'Total PPh 21',      value: fmtShort(summary.total_pph21),  color: 'text-amber-600'   },
                        { label: 'Beban Perusahaan',  value: fmtShort(summary.total_employer), color: 'text-indigo-600' },
                    ].map((s, i) => (
                        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className={`font-semibold mt-1 text-sm ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Tabel */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Periode</th>
                                <th className="px-4 py-3 text-center">Karyawan</th>
                                <th className="px-4 py-3 text-right">Gaji Bruto</th>
                                <th className="px-4 py-3 text-right">Total BPJS</th>
                                <th className="px-4 py-3 text-right">PPh 21</th>
                                <th className="px-4 py-3 text-right">Take Home Pay</th>
                                <th className="px-4 py-3 text-right">Beban Perusahaan</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Detail</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {payrolls.map(p => (
                                <tr key={p.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-gray-800">{p.period}</p>
                                        <p className="text-xs text-gray-400">{MONTHS[p.month]} {p.year}</p>
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-700 font-medium">
                                        {p.employees}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-700 text-xs">
                                        {fmt(p.total_gross)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-red-400 text-xs">
                                        {fmt(p.total_bpjs)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-amber-500 text-xs">
                                        {fmt(p.total_pph21)}
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                                        {fmt(p.total_net)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-indigo-600 text-xs">
                                        {fmt(p.total_employer)}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={STATUS_VARIANT[p.status]}>
                                            {STATUS_LABEL[p.status]}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Link
                                            href={route('payroll.show', p.id)}
                                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition inline-flex"
                                        >
                                            <Eye size={14} />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                        {/* Footer total */}
                        {payrolls.length > 0 && (
                            <tfoot className="bg-gray-50 text-xs font-semibold">
                                <tr>
                                    <td className="px-4 py-3 text-gray-700" colSpan={2}>
                                        Total {year}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-700">
                                        {fmt(summary.total_gross)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-red-500">
                                        {fmt(payrolls.reduce((s,p) => s + p.total_bpjs, 0))}
                                    </td>
                                    <td className="px-4 py-3 text-right text-amber-600">
                                        {fmt(summary.total_pph21)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-emerald-600">
                                        {fmt(summary.total_net)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-indigo-600">
                                        {fmt(summary.total_employer)}
                                    </td>
                                    <td colSpan={2} />
                                </tr>
                            </tfoot>
                        )}
                    </table>

                    {payrolls.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            Belum ada data payroll untuk tahun {year}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    )
}