import { Head, Link, useForm } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import { ArrowLeft, Save } from 'lucide-react'

export default function LeaveTypeForm({ leaveType }) {
    const isEdit = !!leaveType
    const { data, setData, post, put, processing, errors } = useForm({
        name:                leaveType?.name                ?? '',
        max_days_per_year:   leaveType?.max_days_per_year   ?? 12,
        is_paid:             leaveType?.is_paid             ?? true,
        requires_attachment: leaveType?.requires_attachment ?? false,
        is_active:           leaveType?.is_active           ?? true,
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        isEdit ? put(route('master.leave-types.update', leaveType.id)) : post(route('master.leave-types.store'))
    }

    return (
        <AppLayout title={isEdit ? 'Edit Tipe Cuti' : 'Tambah Tipe Cuti'}>
            <Head title={isEdit ? 'Edit Tipe Cuti' : 'Tambah Tipe Cuti'} />
            <div className="max-w-xl">
                <Link href={route('master.leave-types.index')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5 transition"><ArrowLeft size={15} /> Kembali</Link>
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-base font-semibold text-gray-800 mb-5">{isEdit ? 'Edit Tipe Cuti' : 'Tambah Tipe Cuti Baru'}</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Tipe Cuti <span className="text-red-500">*</span></label>
                            <input type="text" className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.name ? 'border-red-300' : 'border-gray-200'}`} placeholder="Contoh: Cuti Tahunan" value={data.name} onChange={e => setData('name', e.target.value)} />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Maksimal Hari per Tahun <span className="text-red-500">*</span></label>
                            <input type="number" min={1} max={365} className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.max_days_per_year ? 'border-red-300' : 'border-gray-200'}`} value={data.max_days_per_year} onChange={e => setData('max_days_per_year', e.target.value)} />
                            {errors.max_days_per_year && <p className="text-red-500 text-xs mt-1">{errors.max_days_per_year}</p>}
                        </div>
                        <div className="space-y-2">
                            {[
                                { key: 'is_paid',             label: 'Cuti berbayar (gaji tetap berjalan)' },
                                { key: 'requires_attachment', label: 'Wajib lampirkan bukti' },
                                { key: 'is_active',           label: 'Tipe cuti aktif' },
                            ].map(item => (
                                <div key={item.key} className="flex items-center gap-3">
                                    <input type="checkbox" id={item.key} className="w-4 h-4 text-indigo-600 rounded border-gray-300" checked={data[item.key]} onChange={e => setData(item.key, e.target.checked)} />
                                    <label htmlFor={item.key} className="text-sm text-gray-700">{item.label}</label>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button type="submit" disabled={processing} className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-5 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"><Save size={15} />{processing ? 'Menyimpan...' : 'Simpan'}</button>
                            <Link href={route('master.leave-types.index')} className="text-sm px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition">Batal</Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    )
}