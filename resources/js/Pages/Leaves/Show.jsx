import { Head, Link, router, useForm } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Badge from '@/Components/Shared/Badge'
import { ArrowLeft, ThumbsUp, ThumbsDown, Calendar, User, FileText, Clock, CheckCircle, XCircle, Paperclip } from 'lucide-react'

const STATUS_VARIANT = { pending: 'warning', approved: 'success', rejected: 'danger' }
const STATUS_LABEL   = { pending: 'Menunggu Persetujuan', approved: 'Disetujui', rejected: 'Ditolak' }

const fmtDate = (d) => d
    ? new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
    : '-'

function RejectModal({ leaveId, onClose }) {
    const { data, setData, patch, processing, errors } = useForm({ rejection_reason: '' })
    const handleSubmit = (e) => {
        e.preventDefault()
        patch(route('leaves.reject', leaveId), { onSuccess: onClose })
    }
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
            <div className="bg-white rounded-xl border border-gray-100 p-6 w-full max-w-md mx-4 shadow-lg" onClick={e => e.stopPropagation()}>
                <h3 className="font-semibold text-gray-800 mb-4">Alasan Penolakan</h3>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <textarea
                        className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none ${errors.rejection_reason ? 'border-red-300' : 'border-gray-200'}`}
                        rows={3}
                        placeholder="Tuliskan alasan penolakan..."
                        value={data.rejection_reason}
                        onChange={e => setData('rejection_reason', e.target.value)}
                    />
                    {errors.rejection_reason && <p className="text-red-500 text-xs">{errors.rejection_reason}</p>}
                    <div className="flex gap-2">
                        <button type="submit" disabled={processing}
                            className="flex-1 bg-red-500 text-white text-sm py-2 rounded-lg hover:bg-red-600 disabled:opacity-50 transition">
                            {processing ? 'Menyimpan...' : 'Tolak'}
                        </button>
                        <button type="button" onClick={onClose}
                            className="flex-1 border border-gray-200 text-sm py-2 rounded-lg hover:bg-gray-50 transition">
                            Batal
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default function LeaveShow({ leave, usedDays }) {
    const [rejectOpen, setRejectOpen] = useState(false)

    const handleApprove = () => {
        if (!confirm('Setujui pengajuan cuti ini? Absensi akan otomatis terisi.')) return
        router.patch(route('leaves.approve', leave.id))
    }

    const remaining = (leave.leave_type?.max_days_per_year ?? 0) - usedDays

    return (
        <AppLayout title="Detail Cuti">
            <Head title="Detail Pengajuan Cuti" />

            <div className="max-w-2xl space-y-4">
                <div className="flex items-center justify-between">
                    <Link href={route('leaves.index')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition">
                        <ArrowLeft size={15} /> Kembali
                    </Link>
                    {leave.status === 'pending' && (
                        <div className="flex gap-2">
                            <button
                                onClick={handleApprove}
                                className="flex items-center gap-2 bg-emerald-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
                            >
                                <ThumbsUp size={14} /> Setujui
                            </button>
                            <button
                                onClick={() => setRejectOpen(true)}
                                className="flex items-center gap-2 bg-red-500 text-white text-sm px-4 py-2 rounded-lg hover:bg-red-600 transition"
                            >
                                <ThumbsDown size={14} /> Tolak
                            </button>
                        </div>
                    )}
                </div>

                {/* Status banner */}
                <div className={`rounded-xl border p-4 flex items-center gap-3 ${
                    leave.status === 'approved' ? 'bg-emerald-50 border-emerald-200' :
                    leave.status === 'rejected' ? 'bg-red-50 border-red-200' :
                    'bg-amber-50 border-amber-200'
                }`}>
                    {leave.status === 'approved' && <CheckCircle size={20} className="text-emerald-600 flex-shrink-0" />}
                    {leave.status === 'rejected' && <XCircle size={20} className="text-red-500 flex-shrink-0" />}
                    {leave.status === 'pending'  && <Clock size={20} className="text-amber-600 flex-shrink-0" />}
                    <div>
                        <p className={`font-medium text-sm ${
                            leave.status === 'approved' ? 'text-emerald-700' :
                            leave.status === 'rejected' ? 'text-red-600' : 'text-amber-700'
                        }`}>
                            {STATUS_LABEL[leave.status]}
                        </p>
                        {leave.approved_at && (
                            <p className="text-xs text-gray-500 mt-0.5">
                                oleh {leave.approver?.name} · {fmtDate(leave.approved_at)}
                            </p>
                        )}
                        {leave.status === 'rejected' && leave.rejection_reason && (
                            <p className="text-xs text-red-500 mt-1">Alasan: {leave.rejection_reason}</p>
                        )}
                    </div>
                </div>

                {/* Detail */}
                <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
                    {/* Info karyawan */}
                    <div className="p-4">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Karyawan</p>
                        <div className="flex items-center gap-3">
                            <img
                                src={leave.employee?.photo_url ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(leave.employee?.name ?? 'K')}&background=6366f1&color=fff`}
                                className="w-10 h-10 rounded-full object-cover"
                                alt={leave.employee?.name}
                            />
                            <div>
                                <p className="font-medium text-gray-800">{leave.employee?.name}</p>
                                <p className="text-xs text-gray-400">{leave.employee?.position?.name} · {leave.employee?.department?.name}</p>
                            </div>
                        </div>
                    </div>

                    {/* Detail cuti */}
                    <div className="p-4">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Detail Pengajuan</p>
                        <div className="space-y-3">
                            {[
                                { label: 'Tipe Cuti',         value: leave.leave_type?.name },
                                { label: 'Tanggal Mulai',     value: fmtDate(leave.start_date) },
                                { label: 'Tanggal Selesai',   value: fmtDate(leave.end_date) },
                                { label: 'Total Hari Kerja',  value: `${leave.total_days} hari` },
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between text-sm">
                                    <span className="text-gray-400">{item.label}</span>
                                    <span className="text-gray-700 font-medium">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sisa jatah */}
                    <div className="p-4">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Jatah Cuti {new Date().getFullYear()}</p>
                        <div className="flex items-center gap-3">
                            <div className="flex-1 bg-gray-100 rounded-full h-2">
                                <div
                                    className="h-2 rounded-full bg-indigo-500 transition-all"
                                    style={{ width: `${Math.min((usedDays / (leave.leave_type?.max_days_per_year ?? 1)) * 100, 100)}%` }}
                                />
                            </div>
                            <span className="text-xs text-gray-500 whitespace-nowrap">
                                {usedDays} / {leave.leave_type?.max_days_per_year} hari terpakai
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Sisa: <strong className="text-gray-700">{Math.max(0, remaining)} hari</strong></p>
                    </div>

                    {/* Alasan */}
                    <div className="p-4">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Alasan</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{leave.reason}</p>
                    </div>

                    {/* Lampiran */}
                    {leave.attachment && (
                        <div className="p-4">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Lampiran</p>
                            <a
                                href={`/storage/${leave.attachment}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-sm text-indigo-600 hover:underline"
                            >
                                <Paperclip size={14} />
                                Lihat Lampiran
                            </a>
                        </div>
                    )}
                </div>
            </div>

            {rejectOpen && (
                <RejectModal leaveId={leave.id} onClose={() => setRejectOpen(false)} />
            )}
        </AppLayout>
    )
}