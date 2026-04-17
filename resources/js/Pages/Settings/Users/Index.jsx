import { Head, Link, router, useForm } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import SearchInput from '@/Components/Shared/SearchInput'
import Badge from '@/Components/Shared/Badge'
import { Plus, Pencil, Trash2, KeyRound, ToggleLeft, ToggleRight, Shield } from 'lucide-react'

const ROLE_VARIANT = {
    super_admin: 'danger',
    hr_manager:  'info',
    staff:       'gray',
}

const ROLE_LABEL = {
    super_admin: 'Super Admin',
    hr_manager:  'HR Manager',
    staff:       'Staff',
}

export default function UsersIndex({ users, roles, filters }) {
    const [search, setSearch] = useState(filters.search ?? '')

    const applyFilter = (params) => {
        router.get(route('settings.users.index'), { ...filters, ...params }, {
            preserveState: true, replace: true,
        })
    }

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus user ini?')) return
        router.delete(route('settings.users.destroy', id))
    }

    const handleToggle = (id) => {
        router.patch(route('settings.users.toggle-active', id))
    }

    const handleReset = (id, name) => {
        if (!confirm(`Reset password ${name} ke "password"?`)) return
        router.patch(route('settings.users.reset-password', id))
    }

    return (
        <AppLayout title="Manajemen User">
            <Head title="Manajemen User" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Manajemen User</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{users.total} user terdaftar</p>
                    </div>
                    <div className="flex gap-2">
                        <Link
                            href={route('settings.roles.index')}
                            className="flex items-center gap-2 border border-gray-200 text-gray-600 text-sm px-3 py-2 rounded-lg hover:bg-gray-50 transition"
                        >
                            <Shield size={14} /> Kelola Role
                        </Link>
                        <Link
                            href={route('settings.users.create')}
                            className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                        >
                            <Plus size={15} /> Tambah User
                        </Link>
                    </div>
                </div>

                {/* Filter */}
                <div className="flex gap-3">
                    <div className="flex-1 max-w-xs">
                        <SearchInput
                            value={search}
                            onChange={(v) => { setSearch(v); applyFilter({ search: v }) }}
                            placeholder="Cari nama atau email..."
                        />
                    </div>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.role ?? ''}
                        onChange={e => applyFilter({ role: e.target.value })}
                    >
                        <option value="">Semua Role</option>
                        {roles.map(r => (
                            <option key={r.id} value={r.name}>
                                {ROLE_LABEL[r.name] ?? r.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Tabel */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">User</th>
                                <th className="px-4 py-3 text-left">Role</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-left">Terdaftar</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {users.data.map(user => {
                                const role       = user.roles?.[0]?.name ?? 'staff'
                                const isActive   = !!user.email_verified_at
                                const isCurrentUser = user.id === users.current_user_id

                                return (
                                    <tr key={user.id} className="hover:bg-gray-50/50 transition">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-semibold flex-shrink-0">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-medium text-gray-800">{user.name}</p>
                                                        {isCurrentUser && (
                                                            <span className="text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded">
                                                                Anda
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-gray-400">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant={ROLE_VARIANT[role] ?? 'gray'}>
                                                {ROLE_LABEL[role] ?? role}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <Badge variant={isActive ? 'success' : 'gray'}>
                                                {isActive ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-gray-500 text-xs">
                                            {new Date(user.created_at).toLocaleDateString('id-ID', {
                                                day: '2-digit', month: 'short', year: 'numeric'
                                            })}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-center gap-1">
                                                <Link
                                                    href={route('settings.users.edit', user.id)}
                                                    className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                                                    title="Edit"
                                                >
                                                    <Pencil size={13} />
                                                </Link>
                                                <button
                                                    onClick={() => handleReset(user.id, user.name)}
                                                    className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded transition"
                                                    title="Reset Password"
                                                >
                                                    <KeyRound size={13} />
                                                </button>
                                                {!isCurrentUser && (
                                                    <>
                                                        <button
                                                            onClick={() => handleToggle(user.id)}
                                                            className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition"
                                                            title={isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                                        >
                                                            {isActive
                                                                ? <ToggleRight size={13} className="text-emerald-500" />
                                                                : <ToggleLeft size={13} />
                                                            }
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(user.id)}
                                                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                                                            title="Hapus"
                                                        >
                                                            <Trash2 size={13} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>

                    {users.data.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            Belum ada user
                        </div>
                    )}
                </div>

                <Pagination links={users.links} />
            </div>
        </AppLayout>
    )
}