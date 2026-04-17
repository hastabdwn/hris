import { Head, Link, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import Pagination from '@/Components/Shared/Pagination'
import SearchInput from '@/Components/Shared/SearchInput'
import Badge from '@/Components/Shared/Badge'
import { Plus, Pencil, Trash2, DollarSign } from 'lucide-react'

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function SalaryComponentsIndex({ components, filters }) {
    const [search, setSearch] = useState(filters.search ?? '')

    const applyFilter = (params) => router.get(route('master.salary-components.index'), { ...filters, ...params }, { preserveState: true, replace: true })

    const handleDelete = (id) => {
        if (!confirm('Yakin hapus komponen gaji ini?')) return
        router.delete(route('master.salary-components.destroy', id))
    }

    return (
        <AppLayout title="Komponen Gaji">
            <Head title="Komponen Gaji" />
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Komponen Gaji</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{components.total} komponen</p>
                    </div>
                    <Link href={route('master.salary-components.create')} className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                        <Plus size={15} /> Tambah Komponen
                    </Link>
                </div>

                <div className="flex gap-3">
                    <div className="w-64">
                        <SearchInput value={search} onChange={(v) => { setSearch(v); applyFilter({ search: v }) }} placeholder="Cari komponen..." />
                    </div>
                    <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white" value={filters.type ?? ''} onChange={e => applyFilter({ type: e.target.value })}>
                        <option value="">Semua Tipe</option>
                        <option value="allowance">Tunjangan</option>
                        <option value="deduction">Potongan</option>
                    </select>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Komponen</th>
                                <th className="px-4 py-3 text-center">Tipe</th>
                                <th className="px-4 py-3 text-right">Nominal Default</th>
                                <th className="px-4 py-3 text-center">Kena PPh21</th>
                                <th className="px-4 py-3 text-center">Tetap</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {components.data.map(c => (
                                <tr key={c.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${c.type === 'allowance' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                                                <DollarSign size={14} className={c.type === 'allowance' ? 'text-emerald-600' : 'text-red-500'} />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">{c.name}</p>
                                                <code className="text-xs text-gray-400">{c.code}</code>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Badge variant={c.type === 'allowance' ? 'success' : 'danger'}>{c.type === 'allowance' ? 'Tunjangan' : 'Potongan'}</Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium text-gray-700">{fmt(c.amount)}</td>
                                    <td className="px-4 py-3 text-center"><Badge variant={c.is_taxable ? 'warning' : 'gray'}>{c.is_taxable ? 'Ya' : 'Tidak'}</Badge></td>
                                    <td className="px-4 py-3 text-center"><Badge variant={c.is_fixed ? 'info' : 'gray'}>{c.is_fixed ? 'Ya' : 'Tidak'}</Badge></td>
                                    <td className="px-4 py-3 text-center"><Badge variant={c.is_active ? 'success' : 'gray'}>{c.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            <Link href={route('master.salary-components.edit', c.id)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"><Pencil size={14} /></Link>
                                            <button onClick={() => handleDelete(c.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"><Trash2 size={14} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {components.data.length === 0 && (
                        <div className="text-center py-12 text-gray-400"><DollarSign size={32} className="mx-auto mb-2 opacity-30" /><p>Belum ada komponen gaji</p></div>
                    )}
                </div>
                <Pagination links={components.links} />
            </div>
        </AppLayout>
    )
}