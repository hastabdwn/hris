import { Head } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import { Shield, Users, Check } from 'lucide-react'

const ROLE_COLOR = {
    super_admin: 'bg-red-50 border-red-200 text-red-700',
    hr_manager:  'bg-blue-50 border-blue-200 text-blue-700',
    staff:       'bg-gray-50 border-gray-200 text-gray-600',
}

const ROLE_LABEL = {
    super_admin: 'Super Admin',
    hr_manager:  'HR Manager',
    staff:       'Staff',
}

const ROLE_DESC = {
    super_admin: 'Akses penuh ke semua fitur termasuk manajemen user dan role.',
    hr_manager:  'Kelola karyawan, absensi, cuti, payroll, dan laporan.',
    staff:       'Hanya bisa melihat data sendiri dan mengajukan cuti.',
}

const PERMISSION_GROUP_LABEL = {
    employees:    'Karyawan',
    attendance:   'Absensi',
    leaves:       'Cuti & Izin',
    payroll:      'Penggajian',
    reports:      'Laporan',
    'master data':'Master Data',
    users:        'Manajemen User',
    roles:        'Manajemen Role',
}

export default function RolesIndex({ roles, permissions }) {
    return (
        <AppLayout title="Role & Permission">
            <Head title="Role & Permission" />

            <div className="space-y-5">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800">Role & Permission</h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Daftar role dan hak akses yang tersedia di sistem
                    </p>
                </div>

                {/* Kartu role */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {roles.map(role => (
                        <div key={role.id} className="bg-white rounded-xl border border-gray-100 p-5">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                                        <Shield size={15} className="text-indigo-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">
                                            {ROLE_LABEL[role.name] ?? role.name}
                                        </p>
                                        <p className="text-xs text-gray-400">{role.users_count} user</p>
                                    </div>
                                </div>
                                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${ROLE_COLOR[role.name] ?? 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                                    {role.name}
                                </span>
                            </div>

                            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                                {ROLE_DESC[role.name] ?? 'Role kustom'}
                            </p>

                            <div className="border-t border-gray-50 pt-3">
                                <p className="text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                                    Permissions ({role.permissions.length})
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {role.permissions.map((perm, i) => (
                                        <span
                                            key={i}
                                            className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
                                        >
                                            <Check size={10} className="text-emerald-500" />
                                            {perm}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Tabel matriks permission */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
                    <div className="px-5 py-4 border-b border-gray-50">
                        <p className="font-medium text-gray-700 text-sm">Matriks Akses</p>
                        <p className="text-xs text-gray-400 mt-0.5">Perbandingan hak akses per role</p>
                    </div>
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500">
                            <tr>
                                <th className="px-4 py-3 text-left">Permission</th>
                                {roles.map(r => (
                                    <th key={r.id} className="px-4 py-3 text-center">
                                        {ROLE_LABEL[r.name] ?? r.name}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {Object.entries(permissions).map(([group, perms]) => (
                                <>
                                    {/* Group header */}
                                    <tr key={`group-${group}`} className="bg-gray-50/50">
                                        <td colSpan={roles.length + 1} className="px-4 py-2">
                                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                                {PERMISSION_GROUP_LABEL[group] ?? group}
                                            </span>
                                        </td>
                                    </tr>
                                    {perms.map(perm => (
                                        <tr key={perm.id} className="hover:bg-gray-50/50">
                                            <td className="px-4 py-2.5 text-gray-600 text-xs">
                                                {perm.name}
                                            </td>
                                            {roles.map(r => (
                                                <td key={r.id} className="px-4 py-2.5 text-center">
                                                    {r.permissions.includes(perm.name)
                                                        ? <span className="inline-flex items-center justify-center w-5 h-5 bg-emerald-100 rounded-full">
                                                              <Check size={11} className="text-emerald-600" />
                                                          </span>
                                                        : <span className="inline-flex items-center justify-center w-5 h-5">
                                                              <span className="w-1.5 h-1.5 bg-gray-200 rounded-full" />
                                                          </span>
                                                    }
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    )
}