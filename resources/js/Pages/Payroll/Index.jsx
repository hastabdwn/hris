import { Head, router, useForm } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import Badge from '@/Components/Shared/Badge'
import { Plus, Eye, Trash2, DollarSign, RefreshCw } from 'lucide-react'

const STATUS_VARIANT = {
    draft:      'gray',
    calculated: 'info',
    approved:   'success',
    paid:       'purple',
}
const STATUS_LABEL = {
    draft:      'Draft',
    calculated: 'Dihitung',
    approved:   'Disetujui',
    paid:       'Dibayar',
}

const MONTHS = ['','Januari','Februari','Maret','April','Mei','Juni',
                'Juli','Agustus','September','Oktober','November','Desember']

const fmt = (n) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(n)

function GenerateModal({ onClose }) {
    const { data, setData, post, processing, errors } = useForm({
        month: new Date().getMonth() + 1,
        year:  new Date().getFullYear(),
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        post(route('payroll.generate'), { onSuccess: onClose })
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
            <div className="bg-white rounded-xl border border-gray-100 p-6 w-full max-w-sm mx-4 shadow-lg" onClick={e => e.stopPropagation()}>
                <h3 className="font-semibold text-gray-800 mb-1">Generate Payroll</h3>
                <p className="text-sm text-gray-500 mb-4">Pilih periode yang akan digenerate</p>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Bulan</label>
                            <select
                                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
                                value={data.month}
                                onChange={e => setData('month', e.target.value)}
                            >
                                {MONTHS.slice(1).map((m, i) => (
                                    <option key={i} value={i + 1}>{m}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Tahun</label>
                            <select
                                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
                                value={data.year}
                                onChange={e => setData('year', e.target.value)}
                            >
                                {[2023,2024,2025,2026].map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {errors.period && (
                        <p className="text-red-500 text-xs">{errors.period}</p>
                    )}
                    <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-xs text-amber-700">
                        Sistem akan menghitung otomatis: gaji pokok, tunjangan, lembur, BPJS, dan PPh 21 untuk semua karyawan aktif.
                    </div>
                    <div className="flex gap-2 pt-1">
                        <button type="submit" disabled={processing}
                            className="flex-1 bg-indigo-600 text-white text-sm py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition flex items-center justify-center gap-2">
                            {processing ? <><RefreshCw size={13} className="animate-spin" /> Memproses...</> : 'Generate'}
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

export default function PayrollIndex({ payrolls }) {
    const [generateOpen, setGenerateOpen] = useState(false)

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus payroll ini? Hanya payroll draft yang bisa dihapus.')) return
        router.delete(route('payroll.destroy', id))
    }

    return (
        <AppLayout title="Penggajian">
            <Head title="Penggajian" />

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Penggajian</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{payrolls.total} periode payroll</p>
                    </div>
                    <button
                        onClick={() => setGenerateOpen(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                    >
                        <Plus size={15} /> Generate Payroll
                    </button>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Periode</th>
                                <th className="px-4 py-3 text-center">Karyawan</th>
                                <th className="px-4 py-3 text-right">Total Bruto</th>
                                <th className="px-4 py-3 text-right">Total THP</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-left">Dibuat</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {payrolls.data.map(p => (
                                <tr key={p.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-gray-800">{p.period}</p>
                                        <p className="text-xs text-gray-400">{MONTHS[p.month]} {p.year}</p>
                                    </td>
                                    <td className="px-4 py-3 text-center font-medium text-gray-700">
                                        {p.details_count}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-700">
                                        {p.total_gross_salary ? fmt(p.total_gross_salary) : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                                        {p.total_net_salary ? fmt(p.total_net_salary) : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={STATUS_VARIANT[p.status]}>
                                            {STATUS_LABEL[p.status]}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 text-xs">
                                        {new Date(p.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        <br />
                                        {p.creator?.name}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            <a href={route('payroll.show', p.id)}
                                                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition">
                                                <Eye size={14} />
                                            </a>
                                            {p.status === 'draft' && (
                                                <button onClick={() => handleDelete(p.id)}
                                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition">
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {payrolls.data.length === 0 && (
                        <div className="text-center py-16 text-gray-400">
                            <DollarSign size={36} className="mx-auto mb-2 opacity-30" />
                            <p className="font-medium">Belum ada payroll</p>
                            <p className="text-xs mt-1">Klik "Generate Payroll" untuk mulai</p>
                        </div>
                    )}
                </div>

                <Pagination links={payrolls.links} />
            </div>

            {generateOpen && (
                <GenerateModal onClose={() => setGenerateOpen(false)} />
            )}
        </AppLayout>
    )
}