import { Head, Link, useForm } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import { ArrowLeft, Save } from 'lucide-react'

const ROLE_LABEL = {
    super_admin: 'Super Admin — akses penuh ke semua fitur',
    hr_manager:  'HR Manager — kelola karyawan, absensi, cuti, payroll',
    staff:       'Staff — lihat data sendiri & ajukan cuti',
}

export default function UserForm({ user, roles }) {
    const isEdit = !!user

    const { data, setData, post, put, processing, errors } = useForm({
        name:     user?.name     ?? '',
        email:    user?.email    ?? '',
        password: '',
        role:     user?.roles?.[0]?.name ?? 'staff',
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        isEdit
            ? put(route('settings.users.update', user.id))
            : post(route('settings.users.store'))
    }

    return (
        <AppLayout title={isEdit ? 'Edit User' : 'Tambah User'}>
            <Head title={isEdit ? 'Edit User' : 'Tambah User'} />

            <div className="max-w-lg">
                <Link
                    href={route('settings.users.index')}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5 transition"
                >
                    <ArrowLeft size={15} /> Kembali ke Manajemen User
                </Link>

                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-base font-semibold text-gray-800 mb-5">
                        {isEdit ? 'Edit User' : 'Tambah User Baru'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Nama */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Nama <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.name ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="Nama lengkap"
                                value={data.name}
                                onChange={e => setData('name', e.target.value)}
                            />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.email ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="email@contoh.com"
                                value={data.email}
                                onChange={e => setData('email', e.target.value)}
                            />
                            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Password {isEdit && <span className="text-gray-400 font-normal">(kosongkan jika tidak diubah)</span>}
                                {!isEdit && <span className="text-red-500">*</span>}
                            </label>
                            <input
                                type="password"
                                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.password ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder={isEdit ? 'Biarkan kosong jika tidak diubah' : 'Min. 8 karakter'}
                                value={data.password}
                                onChange={e => setData('password', e.target.value)}
                            />
                            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                        </div>

                        {/* Role */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Role <span className="text-red-500">*</span>
                            </label>
                            <div className="space-y-2">
                                {roles.map(r => (
                                    <label
                                        key={r.id}
                                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${
                                            data.role === r.name
                                                ? 'border-indigo-300 bg-indigo-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value={r.name}
                                            checked={data.role === r.name}
                                            onChange={() => setData('role', r.name)}
                                            className="mt-0.5 text-indigo-600"
                                        />
                                        <div>
                                            <p className="text-sm font-medium text-gray-800 capitalize">
                                                {r.name.replace('_', ' ')}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {ROLE_LABEL[r.name] ?? r.name}
                                            </p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                            {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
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
                                href={route('settings.users.index')}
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