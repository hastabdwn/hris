import { Head, Link, useForm } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import { ArrowLeft, Save } from 'lucide-react'

export default function PositionForm({ position, departments }) {
    const isEdit = !!position

    const { data, setData, post, put, processing, errors } = useForm({
        department_id: position?.department_id ?? '',
        name:          position?.name          ?? '',
        code:          position?.code          ?? '',
        base_salary:   position?.base_salary   ?? '',
        is_active:     position?.is_active     ?? true,
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        isEdit
            ? put(route('master.positions.update', position.id))
            : post(route('master.positions.store'))
    }

    return (
        <AppLayout title={isEdit ? 'Edit Jabatan' : 'Tambah Jabatan'}>
            <Head title={isEdit ? 'Edit Jabatan' : 'Tambah Jabatan'} />

            <div className="max-w-xl">
                <Link href={route('master.positions.index')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5 transition">
                    <ArrowLeft size={15} /> Kembali ke Jabatan
                </Link>

                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-base font-semibold text-gray-800 mb-5">
                        {isEdit ? 'Edit Jabatan' : 'Tambah Jabatan Baru'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Departemen <span className="text-red-500">*</span></label>
                            <select
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white ${errors.department_id ? 'border-red-300' : 'border-gray-200'}`}
                                value={data.department_id}
                                onChange={e => setData('department_id', e.target.value)}
                            >
                                <option value="">Pilih Departemen</option>
                                {departments.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                            {errors.department_id && <p className="text-red-500 text-xs mt-1">{errors.department_id}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Jabatan <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.name ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="Contoh: Manager IT"
                                value={data.name}
                                onChange={e => setData('name', e.target.value)}
                            />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Kode <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 uppercase ${errors.code ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="Contoh: IT-MGR"
                                maxLength={10}
                                value={data.code}
                                onChange={e => setData('code', e.target.value.toUpperCase())}
                            />
                            {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Gaji Pokok <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">Rp</span>
                                <input
                                    type="number"
                                    className={`w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.base_salary ? 'border-red-300' : 'border-gray-200'}`}
                                    placeholder="0"
                                    min={0}
                                    value={data.base_salary}
                                    onChange={e => setData('base_salary', e.target.value)}
                                />
                            </div>
                            {errors.base_salary && <p className="text-red-500 text-xs mt-1">{errors.base_salary}</p>}
                        </div>

                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="is_active"
                                className="w-4 h-4 text-indigo-600 rounded border-gray-300"
                                checked={data.is_active}
                                onChange={e => setData('is_active', e.target.checked)}
                            />
                            <label htmlFor="is_active" className="text-sm text-gray-700">Jabatan aktif</label>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button type="submit" disabled={processing}
                                className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-5 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition">
                                <Save size={15} />
                                {processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                            <Link href={route('master.positions.index')}
                                className="text-sm px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition">
                                Batal
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    )
}