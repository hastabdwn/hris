import { Head, Link, router, useForm } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import SearchInput from '@/Components/Shared/SearchInput'
import Badge from '@/Components/Shared/Badge'
import { Plus, Eye, Trash2, CheckCircle, XCircle, Calendar, Clock, ThumbsUp, ThumbsDown } from 'lucide-react'

const STATUS_VARIANT = { pending: 'warning', approved: 'success', rejected: 'danger' }
const STATUS_LABEL   = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' }

const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni',
                'Juli','Agustus','September','Oktober','November','Desember']

function RejectModal({ leave, onClose }) {
    const { data, setData, patch, processing, errors } = useForm({
        rejection_reason: '',
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        patch(route('leaves.reject', leave.id), { onSuccess: onClose })
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
            <div className="bg-white rounded-xl border border-gray-100 p-6 w-full max-w-md mx-4 shadow-lg" onClick={e => e.stopPropagation()}>
                <h3 className="font-semibold text-gray-800 mb-1">Tolak Pengajuan Cuti</h3>
                <p className="text-sm text-gray-500 mb-4">{leave.employee?.name} — {leave.leave_type?.name}</p>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                            Alasan Penolakan <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none ${errors.rejection_reason ? 'border-red-300' : 'border-gray-200'}`}
                            rows={3}
                            placeholder="Tuliskan alasan penolakan..."
                            value={data.rejection_reason}
                            onChange={e => setData('rejection_reason', e.target.value)}
                        />
                        {errors.rejection_reason && (
                            <p className="text-red-500 text-xs mt-1">{errors.rejection_reason}</p>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <button type="submit" disabled={processing}
                            className="flex-1 bg-red-500 text-white text-sm py-2 rounded-lg hover:bg-red-600 disabled:opacity-50 transition">
                            {processing ? 'Menyimpan...' : 'Tolak Cuti'}
                        </button>
                        <button type="button" onClick={onClose}
                            className="flex-1 border border-gray-200 text-gray-600 text-sm py-2 rounded-lg hover:bg-gray-50 transition">
                            Batal
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default function LeavesIndex({ leaves, leaveTypes, summary, filters }) {
    const [search, setSearch]     = useState(filters.search ?? '')
    const [rejectModal, setRejectModal] = useState(null)

    const applyFilter = (params) => {
        router.get(route('leaves.index'), { ...filters, ...params }, {
            preserveState: true, replace: true,
        })
    }

    const handleApprove = (id) => {
        if (!confirm('Setujui pengajuan cuti ini?')) return
        router.patch(route('leaves.approve', id))
    }

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus pengajuan cuti ini?')) return
        router.delete(route('leaves.destroy', id))
    }

    return (
        <AppLayout title="Cuti & Izin">
            <Head title="Cuti & Izin" />

            <div className="space-y-4">
                {/* Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                        { label: 'Total Pengajuan', value: summary.total,    color: 'text-gray-700'    },
                        { label: 'Menunggu',         value: summary.pending,  color: 'text-amber-600'   },
                        { label: 'Disetujui',        value: summary.approved, color: 'text-emerald-600' },
                        { label: 'Ditolak',          value: summary.rejected, color: 'text-red-500'     },
                    ].map((s, i) => (
                        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className={`text-2xl font-semibold mt-1 ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Alert pending */}
                {summary.pending > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex items-center gap-2">
                        <Clock size={15} className="text-amber-600 flex-shrink-0" />
                        <p className="text-sm text-amber-700">
                            Ada <strong>{summary.pending} pengajuan</strong> yang menunggu persetujuan.
                        </p>
                        <button
                            onClick={() => applyFilter({ status: 'pending' })}
                            className="ml-auto text-xs text-amber-700 underline hover:no-underline"
                        >
                            Lihat semua
                        </button>
                    </div>
                )}

                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                        <SearchInput
                            value={search}
                            onChange={(v) => { setSearch(v); applyFilter({ search: v }) }}
                            placeholder="Cari nama karyawan, NIK..."
                        />
                    </div>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.status ?? ''}
                        onChange={e => applyFilter({ status: e.target.value })}
                    >
                        <option value="">Semua Status</option>
                        <option value="pending">Menunggu</option>
                        <option value="approved">Disetujui</option>
                        <option value="rejected">Ditolak</option>
                    </select>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.leave_type_id ?? ''}
                        onChange={e => applyFilter({ leave_type_id: e.target.value })}
                    >
                        <option value="">Semua Tipe</option>
                        {leaveTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.month ?? ''}
                        onChange={e => applyFilter({ month: e.target.value })}
                    >
                        <option value="">Semua Bulan</option>
                        {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                    </select>
                    <Link
                        href={route('leaves.create')}
                        className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition whitespace-nowrap"
                    >
                        <Plus size={15} /> Ajukan Cuti
                    </Link>
                </div>

                {/* Tabel */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Karyawan</th>
                                <th className="px-4 py-3 text-left">Tipe Cuti</th>
                                <th className="px-4 py-3 text-left">Periode</th>
                                <th className="px-4 py-3 text-center">Hari</th>
                                <th className="px-4 py-3 text-left">Alasan</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {leaves.data.map(leave => (
                                <tr key={leave.id} className={`hover:bg-gray-50/50 transition ${leave.status === 'pending' ? 'bg-amber-50/30' : ''}`}>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-gray-800">{leave.employee?.name}</p>
                                        <p className="text-xs text-gray-400">{leave.employee?.department?.name}</p>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">{leave.leave_type?.name}</td>
                                    <td className="px-4 py-3">
                                        <p className="text-gray-700">
                                            {new Date(leave.start_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}
                                            {' – '}
                                            {new Date(leave.end_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-center font-medium text-gray-700">
                                        {leave.total_days} hari
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">
                                        {leave.reason}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={STATUS_VARIANT[leave.status]}>
                                            {STATUS_LABEL[leave.status]}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            <Link href={route('leaves.show', leave.id)}
                                                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                                                title="Detail">
                                                <Eye size={13} />
                                            </Link>
                                            {leave.status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(leave.id)}
                                                        className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition"
                                                        title="Setujui">
                                                        <ThumbsUp size={13} />
                                                    </button>
                                                    <button
                                                        onClick={() => setRejectModal(leave)}
                                                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                                                        title="Tolak">
                                                        <ThumbsDown size={13} />
                                                    </button>
                                                </>
                                            )}
                                            {leave.status === 'pending' && (
                                                <button
                                                    onClick={() => handleDelete(leave.id)}
                                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                                                    title="Hapus">
                                                    <Trash2 size={13} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {leaves.data.length === 0 && (
                        <div className="text-center py-16 text-gray-400">
                            <Calendar size={36} className="mx-auto mb-2 opacity-30" />
                            <p className="font-medium">Belum ada pengajuan cuti</p>
                        </div>
                    )}
                </div>

                <Pagination links={leaves.links} />
            </div>

            {/* Modal reject */}
            {rejectModal && (
                <RejectModal
                    leave={rejectModal}
                    onClose={() => setRejectModal(null)}
                />
            )}
        </AppLayout>
    )
}