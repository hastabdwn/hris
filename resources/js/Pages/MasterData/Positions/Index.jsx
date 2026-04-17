import { Head, Link, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import SearchInput from '@/Components/Shared/SearchInput'
import Badge from '@/Components/Shared/Badge'
import { Plus, Pencil, Trash2, Briefcase } from 'lucide-react'

const fmt = (n) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(n)

export default function PositionsIndex({ positions, departments, filters }) {
    const [search, setSearch] = useState(filters.search ?? '')

    const applyFilter = (params) => {
        router.get(route('master.positions.index'), { ...filters, ...params }, {
            preserveState: true, replace: true,
        })
    }

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus jabatan ini?')) return
        router.delete(route('master.positions.destroy', id))
    }

    return (
        <AppLayout title="Jabatan">
            <Head title="Jabatan" />

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Jabatan</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{positions.total} jabatan terdaftar</p>
                    </div>
                    <Link
                        href={route('master.positions.create')}
                        className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                    >
                        <Plus size={15} />
                        Tambah Jabatan
                    </Link>
                </div>

                <div className="flex gap-3">
                    <div className="w-64">
                        <SearchInput
                            value={search}
                            onChange={(v) => { setSearch(v); applyFilter({ search: v }) }}
                            placeholder="Cari jabatan..."
                        />
                    </div>
                    <select
                        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        value={filters.department_id ?? ''}
                        onChange={e => applyFilter({ department_id: e.target.value })}
                    >
                        <option value="">Semua Departemen</option>
                        {departments.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                    </select>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Jabatan</th>
                                <th className="px-4 py-3 text-left">Departemen</th>
                                <th className="px-4 py-3 text-right">Gaji Pokok</th>
                                <th className="px-4 py-3 text-center">Karyawan</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {positions.data.map(pos => (
                                <tr key={pos.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                                                <Briefcase size={14} className="text-purple-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">{pos.name}</p>
                                                <code className="text-xs text-gray-400">{pos.code}</code>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">{pos.department?.name}</td>
                                    <td className="px-4 py-3 text-right font-medium text-gray-700">{fmt(pos.base_salary)}</td>
                                    <td className="px-4 py-3 text-center text-gray-700">{pos.employees_count}</td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={pos.is_active ? 'success' : 'gray'}>
                                            {pos.is_active ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            <Link
                                                href={route('master.positions.edit', pos.id)}
                                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                                            >
                                                <Pencil size={14} />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(pos.id)}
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
                    {positions.data.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            <Briefcase size={32} className="mx-auto mb-2 opacity-30" />
                            <p>Belum ada jabatan</p>
                        </div>
                    )}
                </div>

                <Pagination links={positions.links} />
            </div>
        </AppLayout>
    )
}