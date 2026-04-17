import { Head, router, useForm } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import Badge from '@/Components/Shared/Badge'
import { Clock, CheckCircle, XCircle, AlertCircle, CalendarDays, ChevronLeft, ChevronRight, Pencil, Trash2, Plus } from 'lucide-react'

const STATUS_OPTS = [
    { value: 'present',  label: 'Hadir',          variant: 'success' },
    { value: 'late',     label: 'Terlambat',       variant: 'warning' },
    { value: 'absent',   label: 'Absen',           variant: 'danger'  },
    { value: 'sick',     label: 'Sakit',           variant: 'info'    },
    { value: 'leave',    label: 'Cuti',            variant: 'purple'  },
    { value: 'half_day', label: 'Setengah Hari',   variant: 'warning' },
    { value: 'holiday',  label: 'Hari Libur',      variant: 'gray'    },
]

const getVariant = (status) => STATUS_OPTS.find(s => s.value === status)?.variant ?? 'gray'
const getLabel   = (status) => STATUS_OPTS.find(s => s.value === status)?.label   ?? status

function AttendanceModal({ employee, date, existing, onClose }) {
    const { data, setData, post, put, processing, errors } = useForm({
        employee_id:    employee?.id ?? '',
        date:           date,
        check_in:       existing?.check_in  ?? '',
        check_out:      existing?.check_out ?? '',
        status:         existing?.status    ?? 'present',
        overtime_hours: existing?.overtime_hours ?? '',
        notes:          existing?.notes     ?? '',
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        if (existing) {
            put(route('attendance.update', existing.id), { onSuccess: onClose })
        } else {
            post(route('attendance.store'), { onSuccess: onClose })
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
            <div className="bg-white rounded-xl border border-gray-100 p-6 w-full max-w-md mx-4 shadow-lg" onClick={e => e.stopPropagation()}>
                <h3 className="font-semibold text-gray-800 mb-4">
                    {existing ? 'Edit Absensi' : 'Input Absensi'} — {employee?.name}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Status <span className="text-red-500">*</span></label>
                        <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
                            value={data.status} onChange={e => setData('status', e.target.value)}>
                            {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Check In</label>
                            <input type="time" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                                value={data.check_in} onChange={e => setData('check_in', e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Check Out</label>
                            <input type="time" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                                value={data.check_out} onChange={e => setData('check_out', e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Jam Lembur</label>
                        <input type="number" min={0} max={12} step={0.5}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                            placeholder="0" value={data.overtime_hours} onChange={e => setData('overtime_hours', e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Catatan</label>
                        <input type="text" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                            placeholder="Opsional..." value={data.notes} onChange={e => setData('notes', e.target.value)} />
                    </div>
                    <div className="flex gap-2 pt-1">
                        <button type="submit" disabled={processing}
                            className="flex-1 bg-indigo-600 text-white text-sm py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition">
                            {processing ? 'Menyimpan...' : 'Simpan'}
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

function BulkModal({ notYet, date, onClose }) {
    const { data, setData, post, processing } = useForm({
        date,
        status:       'present',
        employee_ids: [],
    })

    const toggleAll = (checked) => {
        setData('employee_ids', checked ? notYet.map(e => e.id) : [])
    }

    const toggleEmp = (id) => {
        setData('employee_ids', data.employee_ids.includes(id)
            ? data.employee_ids.filter(i => i !== id)
            : [...data.employee_ids, id]
        )
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        post(route('attendance.bulk'), { onSuccess: onClose })
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
            <div className="bg-white rounded-xl border border-gray-100 p-6 w-full max-w-lg mx-4 shadow-lg max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <h3 className="font-semibold text-gray-800 mb-3">Input Absensi Massal</h3>
                <p className="text-sm text-gray-500 mb-3">{notYet.length} karyawan belum diabsen</p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3 flex-1 min-h-0">
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Status untuk semua</label>
                        <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
                            value={data.status} onChange={e => setData('status', e.target.value)}>
                            {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </div>
                    <div className="border border-gray-100 rounded-lg overflow-hidden flex-1 min-h-0">
                        <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border-b border-gray-100">
                            <input type="checkbox" className="w-3.5 h-3.5 text-indigo-600 rounded"
                                checked={data.employee_ids.length === notYet.length}
                                onChange={e => toggleAll(e.target.checked)} />
                            <span className="text-xs font-medium text-gray-500">Pilih semua</span>
                        </div>
                        <div className="overflow-y-auto max-h-60">
                            {notYet.map(emp => (
                                <div key={emp.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 border-b border-gray-50 last:border-0">
                                    <input type="checkbox" className="w-3.5 h-3.5 text-indigo-600 rounded"
                                        checked={data.employee_ids.includes(emp.id)}
                                        onChange={() => toggleEmp(emp.id)} />
                                    <div>
                                        <p className="text-sm text-gray-700">{emp.name}</p>
                                        <p className="text-xs text-gray-400">{emp.nik}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button type="submit" disabled={processing || data.employee_ids.length === 0}
                            className="flex-1 bg-indigo-600 text-white text-sm py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition">
                            {processing ? 'Menyimpan...' : `Simpan (${data.employee_ids.length})`}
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

export default function AttendanceIndex({ attendances, notYet, summary, departments, filters, selectedDate }) {
    const [modal, setModal]   = useState(null)  // { type: 'single'|'bulk', employee, existing }
    const [bulkOpen, setBulkOpen] = useState(false)

    const prevDay = () => {
        const d = new Date(selectedDate)
        d.setDate(d.getDate() - 1)
        router.get(route('attendance.index'), { ...filters, date: d.toISOString().split('T')[0] }, { preserveState: true, replace: true })
    }

    const nextDay = () => {
        const d = new Date(selectedDate)
        d.setDate(d.getDate() + 1)
        router.get(route('attendance.index'), { ...filters, date: d.toISOString().split('T')[0] }, { preserveState: true, replace: true })
    }

    const applyFilter = (params) => {
        router.get(route('attendance.index'), { ...filters, ...params }, { preserveState: true, replace: true })
    }

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus absensi ini?')) return
        router.delete(route('attendance.destroy', id))
    }

    const dateObj  = new Date(selectedDate + 'T00:00:00')
    const dateLabel = dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
    const isToday   = selectedDate === new Date().toISOString().split('T')[0]

    return (
        <AppLayout title="Absensi">
            <Head title="Absensi" />

            <div className="space-y-4">
                {/* Navigasi tanggal */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <button onClick={prevDay} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                            <ChevronLeft size={16} className="text-gray-500" />
                        </button>
                        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg">
                            <CalendarDays size={15} className="text-indigo-500" />
                            <span className="text-sm font-medium text-gray-700">{dateLabel}</span>
                            {isToday && <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">Hari ini</span>}
                        </div>
                        <button onClick={nextDay} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                            <ChevronRight size={16} className="text-gray-500" />
                        </button>
                        <input type="date" value={selectedDate}
                            onChange={e => applyFilter({ date: e.target.value })}
                            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white" />
                    </div>
                    <div className="flex gap-2">
                        {notYet.length > 0 && (
                            <button onClick={() => setBulkOpen(true)}
                                className="flex items-center gap-2 border border-indigo-200 text-indigo-600 text-sm px-4 py-2 rounded-lg hover:bg-indigo-50 transition">
                                <CheckCircle size={15} /> Absen Massal ({notYet.length})
                            </button>
                        )}
                    </div>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {[
                        { label: 'Total',      value: summary.total,   color: 'text-gray-700',    bg: 'bg-gray-50'    },
                        { label: 'Hadir',      value: summary.present, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { label: 'Terlambat',  value: summary.late,    color: 'text-amber-600',   bg: 'bg-amber-50'   },
                        { label: 'Absen',      value: summary.absent,  color: 'text-red-500',     bg: 'bg-red-50'     },
                        { label: 'Sakit/Cuti', value: summary.sick + summary.leave, color: 'text-blue-600', bg: 'bg-blue-50' },
                    ].map((s, i) => (
                        <div key={i} className={`${s.bg} rounded-xl p-3`}>
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className={`text-2xl font-semibold ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Filter */}
                <div className="flex gap-3">
                    <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.department_id ?? ''}
                        onChange={e => applyFilter({ department_id: e.target.value })}>
                        <option value="">Semua Departemen</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.status ?? ''}
                        onChange={e => applyFilter({ status: e.target.value })}>
                        <option value="">Semua Status</option>
                        {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                </div>

                {/* Tabel absensi yang sudah ada */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-700">Sudah Diabsen ({attendances.total})</p>
                    </div>
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Karyawan</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Check In</th>
                                <th className="px-4 py-3 text-center">Check Out</th>
                                <th className="px-4 py-3 text-center">Jam Kerja</th>
                                <th className="px-4 py-3 text-center">Lembur</th>
                                <th className="px-4 py-3 text-left">Catatan</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {attendances.data.map(att => (
                                <tr key={att.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-gray-800">{att.employee?.name}</p>
                                        <p className="text-xs text-gray-400">{att.employee?.department?.name}</p>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={getVariant(att.status)}>{getLabel(att.status)}</Badge>
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-600 font-mono text-xs">
                                        {att.check_in ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-600 font-mono text-xs">
                                        {att.check_out ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-600 text-xs">
                                        {att.work_hours > 0 ? `${att.work_hours} jam` : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-center text-xs">
                                        {att.overtime_hours > 0
                                            ? <span className="text-amber-600 font-medium">+{att.overtime_hours} jam</span>
                                            : <span className="text-gray-300">—</span>
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">
                                        {att.notes ?? '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            <button
                                                onClick={() => setModal({ type: 'single', employee: att.employee, existing: att })}
                                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition">
                                                <Pencil size={13} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(att.id)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition">
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {attendances.data.length === 0 && (
                        <div className="text-center py-10 text-gray-400">
                            <Clock size={32} className="mx-auto mb-2 opacity-30" />
                            <p>Belum ada data absensi untuk tanggal ini</p>
                        </div>
                    )}
                </div>

                <Pagination links={attendances.links} />

                {/* Karyawan belum diabsen */}
                {notYet.length > 0 && (
                    <div className="bg-white rounded-xl border border-amber-200 overflow-hidden">
                        <div className="px-4 py-3 bg-amber-50 border-b border-amber-100">
                            <p className="text-sm font-medium text-amber-700">
                                Belum Diabsen ({notYet.length} karyawan)
                            </p>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {notYet.slice(0, 10).map(emp => (
                                <div key={emp.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50/50">
                                    <div>
                                        <p className="text-sm text-gray-700">{emp.name}</p>
                                        <p className="text-xs text-gray-400">{emp.nik}</p>
                                    </div>
                                    <button
                                        onClick={() => setModal({ type: 'single', employee: emp, existing: null })}
                                        className="flex items-center gap-1.5 text-xs text-indigo-600 hover:bg-indigo-50 px-2.5 py-1.5 rounded-lg transition">
                                        <Plus size={12} /> Input
                                    </button>
                                </div>
                            ))}
                            {notYet.length > 10 && (
                                <div className="px-4 py-2 text-xs text-gray-400 text-center">
                                    +{notYet.length - 10} karyawan lainnya — gunakan "Absen Massal"
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal input absensi */}
            {modal && (
                <AttendanceModal
                    employee={modal.employee}
                    date={selectedDate}
                    existing={modal.existing}
                    onClose={() => setModal(null)}
                />
            )}

            {/* Modal absen massal */}
            {bulkOpen && (
                <BulkModal
                    notYet={notYet}
                    date={selectedDate}
                    onClose={() => setBulkOpen(false)}
                />
            )}
        </AppLayout>
    )
}