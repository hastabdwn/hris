import { Head, router, Link } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import Badge from '@/Components/Shared/Badge'
import { FileDown, CheckCircle, CreditCard, ArrowLeft, FileText } from 'lucide-react'

const STATUS_VARIANT = {
    draft: 'gray', calculated: 'info', approved: 'success', paid: 'purple'
}
const STATUS_LABEL = {
    draft: 'Draft', calculated: 'Dihitung', approved: 'Disetujui', paid: 'Dibayar'
}
const MONTHS = ['','Januari','Februari','Maret','April','Mei','Juni',
                'Juli','Agustus','September','Oktober','November','Desember']

const fmt = (n) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(n ?? 0)

export default function PayrollShow({ payroll, summary }) {
    const handleApprove = () => {
        if (!confirm('Setujui payroll ini?')) return
        router.patch(route('payroll.approve', payroll.id))
    }

    const handleMarkPaid = () => {
        if (!confirm('Tandai payroll ini sudah dibayar?')) return
        router.patch(route('payroll.mark-paid', payroll.id))
    }

    return (
        <AppLayout title={`Payroll ${payroll.period}`}>
            <Head title={`Payroll ${payroll.period}`} />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('payroll.index')}
                            className="text-gray-400 hover:text-gray-600 transition"
                        >
                            <ArrowLeft size={18} />
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-semibold text-gray-800">
                                    Payroll {MONTHS[payroll.month]} {payroll.year}
                                </h2>
                                <Badge variant={STATUS_VARIANT[payroll.status]}>
                                    {STATUS_LABEL[payroll.status]}
                                </Badge>
                            </div>
                            <p className="text-sm text-gray-500 mt-0.5">
                                {summary.total_employees} karyawan · Dibuat oleh {payroll.creator?.name}
                            </p>
                        </div>
                    </div>

                    {/* Tombol aksi */}
                    <div className="flex gap-2 flex-wrap">
                        <a
                            href={route('payroll.export', payroll.id)}
                            className="flex items-center gap-2 border border-gray-200 text-gray-600 text-sm px-3 py-2 rounded-lg hover:bg-gray-50 transition"
                        >
                            <FileDown size={14} />
                            Export Excel
                        </a>

                        {payroll.status === 'calculated' && (
                            <button
                                onClick={handleApprove}
                                className="flex items-center gap-2 bg-emerald-600 text-white text-sm px-3 py-2 rounded-lg hover:bg-emerald-700 transition"
                            >
                                <CheckCircle size={14} />
                                Setujui
                            </button>
                        )}

                        {payroll.status === 'approved' && (
                            <button
                                onClick={handleMarkPaid}
                                className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-3 py-2 rounded-lg hover:bg-indigo-700 transition"
                            >
                                <CreditCard size={14} />
                                Tandai Dibayar
                            </button>
                        )}
                    </div>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {[
                        { label: 'Total Gaji Bruto',       value: fmt(summary.total_gross),    color: 'text-gray-700'    },
                        { label: 'Total BPJS Karyawan',    value: fmt(summary.total_bpjs_emp), color: 'text-red-500'     },
                        { label: 'Total PPh 21',           value: fmt(summary.total_pph21),    color: 'text-amber-600'   },
                        { label: 'Total Take Home Pay',    value: fmt(summary.total_net),      color: 'text-emerald-600' },
                        { label: 'Total Beban Perusahaan', value: fmt(summary.total_employer), color: 'text-indigo-600'  },
                        { label: 'Jumlah Karyawan',        value: summary.total_employees + ' orang', color: 'text-gray-700' },
                    ].map((s, i) => (
                        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className={`font-semibold mt-1 ${s.color} ${i === 3 ? 'text-lg' : 'text-base'}`}>
                                {s.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Tabel detail */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-3 py-3 text-left">Karyawan</th>
                                <th className="px-3 py-3 text-center">Hadir</th>
                                <th className="px-3 py-3 text-right">Gaji Pokok</th>
                                <th className="px-3 py-3 text-right">Tunjangan</th>
                                <th className="px-3 py-3 text-right">Bruto</th>
                                <th className="px-3 py-3 text-right">BPJS</th>
                                <th className="px-3 py-3 text-right">PPh 21</th>
                                <th className="px-3 py-3 text-right font-semibold text-gray-700">THP</th>
                                <th className="px-3 py-3 text-center">Slip</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {payroll.details.map(d => (
                                <tr key={d.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-3 py-3">
                                        <p className="font-medium text-gray-800">{d.employee?.name}</p>
                                        <p className="text-xs text-gray-400">{d.employee?.department?.name}</p>
                                    </td>
                                    <td className="px-3 py-3 text-center text-xs text-gray-500">
                                        {d.present_days}/{d.working_days}
                                        {d.overtime_hours > 0 && (
                                            <span className="block text-amber-500">
                                                +{d.overtime_hours}j
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-3 py-3 text-right text-gray-600 text-xs">
                                        {fmt(d.basic_salary)}
                                    </td>
                                    <td className="px-3 py-3 text-right text-gray-600 text-xs">
                                        {fmt(d.total_allowance)}
                                    </td>
                                    <td className="px-3 py-3 text-right text-gray-700 font-medium text-xs">
                                        {fmt(d.gross_salary)}
                                    </td>
                                    <td className="px-3 py-3 text-right text-red-400 text-xs">
                                        -{fmt(d.bpjs_kesehatan_employee + d.bpjs_jht_employee + d.bpjs_jp_employee)}
                                    </td>
                                    <td className="px-3 py-3 text-right text-amber-500 text-xs">
                                        -{fmt(d.pph21_monthly)}
                                    </td>
                                    <td className="px-3 py-3 text-right font-semibold text-emerald-600">
                                        {fmt(d.net_salary)}
                                    </td>
                                    <td className="px-3 py-3 text-center">
                                        <a
                                            href={route('payroll.slip', d.id)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                                        >
                                            <FileText size={12} />
                                            PDF
                                        </a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {payroll.details.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            Tidak ada data payroll
                        </div>
                    )}
                </div>

                {/* Info PPh 21 */}
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-xs text-blue-700">
                    <p className="font-semibold mb-1">Catatan Perhitungan PPh 21</p>
                    <p>
                        Menggunakan tarif progresif 2024: 5% (s.d Rp60jt) · 15% (Rp60–250jt) ·
                        25% (Rp250–500jt) · 30% (Rp500jt–5M) · 35% (di atas 5M).
                        Tanpa NPWP: tarif +20%.
                    </p>
                </div>
            </div>
        </AppLayout>
    )
}