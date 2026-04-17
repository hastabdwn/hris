import { Head, Link, useForm } from '@inertiajs/react'
import { useState, useEffect } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import { ArrowLeft, Save, Calendar, Info } from 'lucide-react'

function countWorkingDays(start, end) {
    if (!start || !end) return 0
    const s = new Date(start)
    const e = new Date(end)
    if (e < s) return 0
    let count = 0
    const cur = new Date(s)
    while (cur <= e) {
        const day = cur.getDay()
        if (day !== 0 && day !== 6) count++
        cur.setDate(cur.getDate() + 1)
    }
    return count
}

export default function LeaveForm({ employees, leaveTypes }) {
    const { data, setData, post, processing, errors } = useForm({
        employee_id:   '',
        leave_type_id: '',
        start_date:    '',
        end_date:      '',
        reason:        '',
        attachment:    null,
    })

    const [totalDays, setTotalDays] = useState(0)
    const selectedType = leaveTypes.find(t => t.id == data.leave_type_id)

    useEffect(() => {
        setTotalDays(countWorkingDays(data.start_date, data.end_date))
    }, [data.start_date, data.end_date])

    const handleSubmit = (e) => {
        e.preventDefault()
        post(route('leaves.store'), { forceFormData: true })
    }

    return (
        <AppLayout title="Ajukan Cuti">
            <Head title="Ajukan Cuti" />

            <div className="max-w-2xl">
                <Link href={route('leaves.index')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5 transition">
                    <ArrowLeft size={15} /> Kembali ke Cuti & Izin
                </Link>

                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-base font-semibold text-gray-800 mb-5">Formulir Pengajuan Cuti</h2>

                    <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-4">
                        {/* Karyawan */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Karyawan <span className="text-red-500">*</span>
                            </label>
                            <select
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white ${errors.employee_id ? 'border-red-300' : 'border-gray-200'}`}
                                value={data.employee_id}
                                onChange={e => setData('employee_id', e.target.value)}
                            >
                                <option value="">Pilih Karyawan</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>{emp.name} — {emp.nik}</option>
                                ))}
                            </select>
                            {errors.employee_id && <p className="text-red-500 text-xs mt-1">{errors.employee_id}</p>}
                        </div>

                        {/* Tipe Cuti */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tipe Cuti <span className="text-red-500">*</span>
                            </label>
                            <select
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white ${errors.leave_type_id ? 'border-red-300' : 'border-gray-200'}`}
                                value={data.leave_type_id}
                                onChange={e => setData('leave_type_id', e.target.value)}
                            >
                                <option value="">Pilih Tipe Cuti</option>
                                {leaveTypes.map(t => (
                                    <option key={t.id} value={t.id}>{t.name} (maks. {t.max_days_per_year} hari/tahun)</option>
                                ))}
                            </select>
                            {errors.leave_type_id && <p className="text-red-500 text-xs mt-1">{errors.leave_type_id}</p>}
                            {selectedType && (
                                <div className="mt-2 flex items-center gap-2 text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                                    <Info size={12} />
                                    <span>
                                        {selectedType.is_paid ? 'Cuti berbayar' : 'Cuti tidak berbayar'}
                                        {selectedType.requires_attachment && ' · Wajib lampirkan bukti'}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Tanggal */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Tanggal Mulai <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.start_date ? 'border-red-300' : 'border-gray-200'}`}
                                    value={data.start_date}
                                    onChange={e => setData('start_date', e.target.value)}
                                />
                                {errors.start_date && <p className="text-red-500 text-xs mt-1">{errors.start_date}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Tanggal Selesai <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.end_date ? 'border-red-300' : 'border-gray-200'}`}
                                    min={data.start_date}
                                    value={data.end_date}
                                    onChange={e => setData('end_date', e.target.value)}
                                />
                                {errors.end_date && <p className="text-red-500 text-xs mt-1">{errors.end_date}</p>}
                            </div>
                        </div>

                        {/* Preview total hari */}
                        {totalDays > 0 && (
                            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3">
                                <Calendar size={15} className="text-indigo-500" />
                                <span className="text-sm text-indigo-700">
                                    Total: <strong>{totalDays} hari kerja</strong>
                                    {selectedType && (
                                        <span className="text-indigo-400 ml-1">
                                            (maks. {selectedType.max_days_per_year} hari/tahun)
                                        </span>
                                    )}
                                </span>
                            </div>
                        )}

                        {/* Alasan */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Alasan <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none ${errors.reason ? 'border-red-300' : 'border-gray-200'}`}
                                rows={4}
                                placeholder="Jelaskan alasan pengajuan cuti..."
                                value={data.reason}
                                onChange={e => setData('reason', e.target.value)}
                            />
                            {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason}</p>}
                        </div>

                        {/* Attachment */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Lampiran {selectedType?.requires_attachment && <span className="text-red-500">*</span>}
                                {!selectedType?.requires_attachment && <span className="text-gray-400 font-normal">(opsional)</span>}
                            </label>
                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 border border-gray-200 rounded-lg p-1"
                                onChange={e => setData('attachment', e.target.files[0])}
                            />
                            <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG — maks 2MB</p>
                            {errors.attachment && <p className="text-red-500 text-xs mt-1">{errors.attachment}</p>}
                        </div>

                        {/* Tombol */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-6 py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
                            >
                                <Save size={15} />
                                {processing ? 'Menyimpan...' : 'Ajukan Cuti'}
                            </button>
                            <Link href={route('leaves.index')}
                                className="text-sm px-6 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition">
                                Batal
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    )
}