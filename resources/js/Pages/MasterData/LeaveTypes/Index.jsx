import { Head, Link, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import SearchInput from '@/Components/Shared/SearchInput'
import Badge from '@/Components/Shared/Badge'
import { Plus, Pencil, Trash2, Calendar } from 'lucide-react'

export default function LeaveTypesIndex({ leaveTypes, filters }) {
    const [search, setSearch] = useState(filters.search ?? '')

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus tipe cuti ini?')) return
        router.delete(route('master.leave-types.destroy', id))
    }

    return (
        <AppLayout title="Tipe Cuti">
            <Head title="Tipe Cuti" />
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Tipe Cuti</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{leaveTypes.total} tipe cuti</p>
                    </div>
                    <Link href={route('master.leave-types.create')}
                        className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                        <Plus size={15} /> Tambah Tipe Cuti
                    </Link>
                </div>

                <div className="w-64">
                    <SearchInput value={search} onChange={(v) => { setSearch(v); router.get(route('master.leave-types.index'), { search: v }, { preserveState: true, replace: true }) }} placeholder="Cari tipe cuti..." />
                </div>

                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Nama</th>
                                <th className="px-4 py-3 text-center">Maks. Hari/Tahun</th>
                                <th className="px-4 py-3 text-center">Dibayar</th>
                                <th className="px-4 py-3 text-center">Butuh Lampiran</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {leaveTypes.data.map(lt => (
                                <tr key={lt.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                                                <Calendar size={14} className="text-amber-600" />
                                            </div>
                                            <span className="font-medium text-gray-800">{lt.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center font-medium text-gray-700">{lt.max_days_per_year} hari</td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={lt.is_paid ? 'success' : 'gray'}>{lt.is_paid ? 'Ya' : 'Tidak'}</Badge>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={lt.requires_attachment ? 'info' : 'gray'}>{lt.requires_attachment ? 'Ya' : 'Tidak'}</Badge>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={lt.is_active ? 'success' : 'gray'}>{lt.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            <Link href={route('master.leave-types.edit', lt.id)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"><Pencil size={14} /></Link>
                                            <button onClick={() => handleDelete(lt.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"><Trash2 size={14} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {leaveTypes.data.length === 0 && (
                        <div className="text-center py-12 text-gray-400"><Calendar size={32} className="mx-auto mb-2 opacity-30" /><p>Belum ada tipe cuti</p></div>
                    )}
                </div>
                <Pagination links={leaveTypes.links} />
            </div>
        </AppLayout>
    )
}