import { Head, Link, useForm } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import { ArrowLeft, Save } from 'lucide-react'

export default function SalaryComponentForm({ component }) {
    const isEdit = !!component
    const { data, setData, post, put, processing, errors } = useForm({
        name:       component?.name       ?? '',
        code:       component?.code       ?? '',
        type:       component?.type       ?? 'allowance',
        is_taxable: component?.is_taxable ?? false,
        is_fixed:   component?.is_fixed   ?? true,
        amount:     component?.amount     ?? '',
        is_active:  component?.is_active  ?? true,
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        isEdit ? put(route('master.salary-components.update', component.id)) : post(route('master.salary-components.store'))
    }

    return (
        <AppLayout title={isEdit ? 'Edit Komponen Gaji' : 'Tambah Komponen Gaji'}>
            <Head title={isEdit ? 'Edit Komponen Gaji' : 'Tambah Komponen Gaji'} />
            <div className="max-w-xl">
                <Link href={route('master.salary-components.index')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5 transition"><ArrowLeft size={15} /> Kembali</Link>
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-base font-semibold text-gray-800 mb-5">{isEdit ? 'Edit Komponen Gaji' : 'Tambah Komponen Gaji Baru'}</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nama <span className="text-red-500">*</span></label>
                            <input type="text" className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.name ? 'border-red-300' : 'border-gray-200'}`} placeholder="Contoh: Tunjangan Makan" value={data.name} onChange={e => setData('name', e.target.value)} />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Kode <span className="text-red-500">*</span></label>
                                <input type="text" className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 uppercase ${errors.code ? 'border-red-300' : 'border-gray-200'}`} placeholder="TM" maxLength={10} value={data.code} onChange={e => setData('code', e.target.value.toUpperCase())} />
                                {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tipe <span className="text-red-500">*</span></label>
                                <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" value={data.type} onChange={e => setData('type', e.target.value)}>
                                    <option value="allowance">Tunjangan</option>
                                    <option value="deduction">Potongan</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nominal Default <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">Rp</span>
                                <input type="number" min={0} className={`w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.amount ? 'border-red-300' : 'border-gray-200'}`} placeholder="0" value={data.amount} onChange={e => setData('amount', e.target.value)} />
                            </div>
                            {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
                        </div>
                        <div className="space-y-2">
                            {[
                                { key: 'is_taxable', label: 'Kena PPh 21 (masuk penghasilan bruto kena pajak)' },
                                { key: 'is_fixed',   label: 'Nominal tetap setiap bulan' },
                                { key: 'is_active',  label: 'Komponen aktif' },
                            ].map(item => (
                                <div key={item.key} className="flex items-center gap-3">
                                    <input type="checkbox" id={item.key} className="w-4 h-4 text-indigo-600 rounded border-gray-300" checked={data[item.key]} onChange={e => setData(item.key, e.target.checked)} />
                                    <label htmlFor={item.key} className="text-sm text-gray-700">{item.label}</label>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button type="submit" disabled={processing} className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-5 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"><Save size={15} />{processing ? 'Menyimpan...' : 'Simpan'}</button>
                            <Link href={route('master.salary-components.index')} className="text-sm px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition">Batal</Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    )
}