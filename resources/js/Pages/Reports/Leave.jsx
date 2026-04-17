import { Head, Link, router } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import Badge from '@/Components/Shared/Badge'
import { FileDown } from 'lucide-react'

const MONTHS  = ['','Januari','Februari','Maret','April','Mei','Juni',
                 'Juli','Agustus','September','Oktober','November','Desember']
const STATUS_VARIANT = { pending: 'warning', approved: 'success', rejected: 'danger' }
const STATUS_LABEL   = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' }

const fmt = (n) => new Intl.NumberFormat('id-ID').format(n ?? 0)

export default function ReportLeave({ leaves, byType, summary, leaveTypes, filters, year }) {
    const applyFilter = (params) => {
        router.get(route('reports.leave'), { ...filters, ...params }, {
            preserveState: true, replace: true,
        })
    }

    const exportUrl = () => {
        const p = new URLSearchParams({
            year: filters.year ?? year,
            ...(filters.month  ? { month: filters.month }   : {}),
            ...(filters.status ? { status: filters.status } : {}),
        })
        return route('reports.export.leave') + '?' + p
    }

    return (
        <AppLayout title="Laporan Cuti">
            <Head title="Laporan Cuti" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Laporan Cuti</h2>
                        <p className="text-sm text-gray-500 mt-0.5">Rekap pengajuan cuti tahun {year}</p>
                    </div>
                    <a
                        href={exportUrl()}
                        className="flex items-center gap-2 bg-emerald-600 text-white text-sm px-3 py-2 rounded-lg hover:bg-emerald-700 transition"
                    >
                        <FileDown size={14} /> Export Excel
                    </a>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                        { label: 'Total Pengajuan', value: summary.total,    color: 'text-gray-700'    },
                        { label: 'Disetujui',       value: summary.approved, color: 'text-emerald-600' },
                        { label: 'Pending',         value: summary.pending,  color: 'text-amber-600'   },
                        { label: 'Ditolak',         value: summary.rejected, color: 'text-red-500'     },
                    ].map((s, i) => (
                        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className={`text-xl font-semibold mt-1 ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Rekap per tipe */}
                <div className="bg-white rounded-xl border border-gray-100 p-4">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                        Rekapitulasi per Tipe Cuti — {year}
                    </p>
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                        {byType.map(t => (
                            <div key={t.id} className="bg-gray-50 rounded-lg p-3 text-center">
                                <p className="text-xs text-gray-500 truncate">{t.name}</p>
                                <p className="text-lg font-semibold text-indigo-600 mt-0.5">
                                    {t.total_days ?? 0}
                                </p>
                                <p className="text-xs text-gray-400">hari ({t.total_approved ?? 0}x)</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Filter */}
                <div className="flex gap-3 flex-wrap">
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.year ?? year}
                        onChange={e => applyFilter({ year: e.target.value })}
                    >
                        {[2023,2024,2025,2026].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.month ?? ''}
                        onChange={e => applyFilter({ month: e.target.value })}
                    >
                        <option value="">Semua Bulan</option>
                        {MONTHS.slice(1).map((m, i) => (
                            <option key={i} value={i + 1}>{m}</option>
                        ))}
                    </select>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.status ?? ''}
                        onChange={e => applyFilter({ status: e.target.value })}
                    >
                        <option value="">Semua Status</option>
                        <option value="approved">Disetujui</option>
                        <option value="pending">Pending</option>
                        <option value="rejected">Ditolak</option>
                    </select>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.leave_type_id ?? ''}
                        onChange={e => applyFilter({ leave_type_id: e.target.value })}
                    >
                        <option value="">Semua Tipe</option>
                        {leaveTypes.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>
                </div>

                {/* Tabel */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Karyawan</th>
                                <th className="px-4 py-3 text-left">Tipe</th>
                                <th className="px-4 py-3 text-left">Periode</th>
                                <th className="px-4 py-3 text-center">Hari</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-left">Disetujui Oleh</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {leaves.data.map(leave => (
                                <tr key={leave.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-gray-800">{leave.employee?.name}</p>
                                        <p className="text-xs text-gray-400">{leave.employee?.department?.name}</p>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">{leave.leave_type?.name}</td>
                                    <td className="px-4 py-3 text-gray-600 text-xs">
                                        {new Date(leave.start_date).toLocaleDateString('id-ID', { day:'2-digit', month:'short' })}
                                        {' – '}
                                        {new Date(leave.end_date).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' })}
                                    </td>
                                    <td className="px-4 py-3 text-center font-medium text-gray-700">
                                        {leave.total_days}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={STATUS_VARIANT[leave.status]}>
                                            {STATUS_LABEL[leave.status]}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 text-xs">
                                        {leave.approver?.name ?? '—'}
                                        {leave.approved_at && (
                                            <span className="block text-gray-400">
                                                {new Date(leave.approved_at).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' })}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {leaves.data.length === 0 && (
                        <div className="text-center py-12 text-gray-400">Tidak ada data</div>
                    )}
                </div>

                <Pagination links={leaves.links} />
            </div>
        </AppLayout>
    )
}