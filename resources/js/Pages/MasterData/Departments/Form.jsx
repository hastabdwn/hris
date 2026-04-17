import { Head, Link, useForm } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import { ArrowLeft, Save } from 'lucide-react'

export default function DepartmentForm({ department }) {
    const isEdit = !!department

    const { data, setData, post, put, processing, errors } = useForm({
        name:        department?.name        ?? '',
        code:        department?.code        ?? '',
        description: department?.description ?? '',
        is_active:   department?.is_active   ?? true,
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        if (isEdit) {
            put(route('master.departments.update', department.id))
        } else {
            post(route('master.departments.store'))
        }
    }

    return (
        <AppLayout title={isEdit ? 'Edit Departemen' : 'Tambah Departemen'}>
            <Head title={isEdit ? 'Edit Departemen' : 'Tambah Departemen'} />

            <div className="max-w-xl">
                <Link
                    href={route('master.departments.index')}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5 transition"
                >
                    <ArrowLeft size={15} />
                    Kembali ke Departemen
                </Link>

                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-base font-semibold text-gray-800 mb-5">
                        {isEdit ? 'Edit Departemen' : 'Tambah Departemen Baru'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Nama */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Nama Departemen <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.name ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="Contoh: Human Resources"
                                value={data.name}
                                onChange={e => setData('name', e.target.value)}
                            />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>

                        {/* Kode */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Kode <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 uppercase ${errors.code ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="Contoh: HR"
                                maxLength={10}
                                value={data.code}
                                onChange={e => setData('code', e.target.value.toUpperCase())}
                            />
                            {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code}</p>}
                        </div>

                        {/* Deskripsi */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Deskripsi
                            </label>
                            <textarea
                                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                                rows={3}
                                placeholder="Deskripsi singkat departemen..."
                                value={data.description}
                                onChange={e => setData('description', e.target.value)}
                            />
                        </div>

                        {/* Status */}
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="is_active"
                                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-300"
                                checked={data.is_active}
                                onChange={e => setData('is_active', e.target.checked)}
                            />
                            <label htmlFor="is_active" className="text-sm text-gray-700">
                                Departemen aktif
                            </label>
                        </div>

                        {/* Tombol */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-5 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
                            >
                                <Save size={15} />
                                {processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                            <Link
                                href={route('master.departments.index')}
                                className="text-sm px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
                            >
                                Batal
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    )
}