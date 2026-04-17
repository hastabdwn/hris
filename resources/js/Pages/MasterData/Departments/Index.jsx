import { Head, Link, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import SearchInput from '@/Components/Shared/SearchInput'
import Badge from '@/Components/Shared/Badge'
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react'

export default function DepartmentsIndex({ departments, filters }) {
    const [search, setSearch] = useState(filters.search ?? '')

    const handleSearch = (value) => {
        setSearch(value)
        router.get(route('master.departments.index'), { search: value }, {
            preserveState: true,
            replace: true,
        })
    }

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus departemen ini?')) return
        router.delete(route('master.departments.destroy', id))
    }

    return (
        <AppLayout title="Departemen">
            <Head title="Departemen" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Departemen</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{departments.total} departemen terdaftar</p>
                    </div>
                    <Link
                        href={route('master.departments.create')}
                        className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                    >
                        <Plus size={15} />
                        Tambah Departemen
                    </Link>
                </div>

                {/* Filter */}
                <div className="w-72">
                    <SearchInput
                        value={search}
                        onChange={handleSearch}
                        placeholder="Cari nama atau kode..."
                    />
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Nama Departemen</th>
                                <th className="px-4 py-3 text-left">Kode</th>
                                <th className="px-4 py-3 text-left">Deskripsi</th>
                                <th className="px-4 py-3 text-center">Karyawan</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {departments.data.map(dept => (
                                <tr key={dept.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                                                <Building2 size={14} className="text-indigo-600" />
                                            </div>
                                            <span className="font-medium text-gray-800">{dept.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <code className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                                            {dept.code}
                                        </code>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">
                                        {dept.description ?? '-'}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className="text-gray-700 font-medium">{dept.employees_count}</span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={dept.is_active ? 'success' : 'gray'}>
                                            {dept.is_active ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            <Link
                                                href={route('master.departments.edit', dept.id)}
                                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                                            >
                                                <Pencil size={14} />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(dept.id)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {departments.data.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            <Building2 size={32} className="mx-auto mb-2 opacity-30" />
                            <p>Belum ada departemen</p>
                        </div>
                    )}
                </div>

                <Pagination links={departments.links} />
            </div>
        </AppLayout>
    )
}