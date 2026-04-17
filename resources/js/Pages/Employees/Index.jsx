import { Head, Link, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import SearchInput from '@/Components/Shared/SearchInput'
import Badge from '@/Components/Shared/Badge'
import { Plus, Pencil, Trash2, Eye, Users } from 'lucide-react'

const STATUS_VARIANT = { active: 'success', inactive: 'gray', resigned: 'danger' }
const STATUS_LABEL   = { active: 'Aktif', inactive: 'Nonaktif', resigned: 'Resign' }
const TYPE_LABEL     = { permanent: 'Tetap', contract: 'Kontrak', internship: 'Magang' }
const TYPE_VARIANT   = { permanent: 'info', contract: 'warning', internship: 'purple' }

export default function EmployeesIndex({ employees, departments, filters, summary }) {
    const [search, setSearch] = useState(filters.search ?? '')

    const applyFilter = (params) => {
        router.get(route('employees.index'), { ...filters, ...params }, {
            preserveState: true, replace: true,
        })
    }

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus karyawan ini? Data tidak bisa dikembalikan.')) return
        router.delete(route('employees.destroy', id))
    }

    return (
        <AppLayout title="Karyawan">
            <Head title="Karyawan" />

            <div className="space-y-4">
                {/* Summary cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                        { label: 'Total Karyawan', value: summary.total,    color: 'bg-indigo-50 text-indigo-700' },
                        { label: 'Aktif',          value: summary.active,   color: 'bg-emerald-50 text-emerald-700' },
                        { label: 'Nonaktif',       value: summary.inactive, color: 'bg-gray-100 text-gray-600' },
                        { label: 'Resign',         value: summary.resigned, color: 'bg-red-50 text-red-600' },
                    ].map((s, i) => (
                        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className={`text-2xl font-semibold mt-1 ${s.color.split(' ')[1]}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                        <SearchInput
                            value={search}
                            onChange={(v) => { setSearch(v); applyFilter({ search: v }) }}
                            placeholder="Cari nama, NIK, email..."
                        />
                    </div>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.department_id ?? ''}
                        onChange={e => applyFilter({ department_id: e.target.value })}
                    >
                        <option value="">Semua Departemen</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.status ?? ''}
                        onChange={e => applyFilter({ status: e.target.value })}
                    >
                        <option value="">Semua Status</option>
                        <option value="active">Aktif</option>
                        <option value="inactive">Nonaktif</option>
                        <option value="resigned">Resign</option>
                    </select>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.employment_type ?? ''}
                        onChange={e => applyFilter({ employment_type: e.target.value })}
                    >
                        <option value="">Semua Tipe</option>
                        <option value="permanent">Tetap</option>
                        <option value="contract">Kontrak</option>
                        <option value="internship">Magang</option>
                    </select>
                    <Link
                        href={route('employees.create')}
                        className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition whitespace-nowrap"
                    >
                        <Plus size={15} /> Tambah Karyawan
                    </Link>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Karyawan</th>
                                <th className="px-4 py-3 text-left">Departemen / Jabatan</th>
                                <th className="px-4 py-3 text-left">Tipe</th>
                                <th className="px-4 py-3 text-left">Bergabung</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {employees.data.map(emp => (
                                <tr key={emp.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={emp.photo_url ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=6366f1&color=fff&size=64`}
                                                className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                                                alt={emp.name}
                                            />
                                            <div>
                                                <p className="font-medium text-gray-800">{emp.name}</p>
                                                <p className="text-xs text-gray-400">{emp.nik} · {emp.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="text-gray-700">{emp.department?.name ?? '-'}</p>
                                        <p className="text-xs text-gray-400">{emp.position?.name ?? '-'}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge variant={TYPE_VARIANT[emp.employment_type]}>
                                            {TYPE_LABEL[emp.employment_type]}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 text-xs">
                                        {new Date(emp.join_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={STATUS_VARIANT[emp.status]}>
                                            {STATUS_LABEL[emp.status]}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            <Link
                                                href={route('employees.show', emp.id)}
                                                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                                                title="Detail"
                                            >
                                                <Eye size={14} />
                                            </Link>
                                            <Link
                                                href={route('employees.edit', emp.id)}
                                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                                                title="Edit"
                                            >
                                                <Pencil size={14} />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(emp.id)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                                                title="Hapus"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {employees.data.length === 0 && (
                        <div className="text-center py-16 text-gray-400">
                            <Users size={36} className="mx-auto mb-2 opacity-30" />
                            <p className="font-medium">Belum ada karyawan</p>
                            <p className="text-xs mt-1">Klik "Tambah Karyawan" untuk mulai</p>
                        </div>
                    )}
                </div>

                {/* Info + Pagination */}
                <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>
                        Menampilkan {employees.from ?? 0}–{employees.to ?? 0} dari {employees.total} karyawan
                    </span>
                </div>
                <Pagination links={employees.links} />
            </div>
        </AppLayout>
    )
}