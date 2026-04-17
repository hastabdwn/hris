import { Head, Link, useForm } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import { ArrowLeft, Save, User, Briefcase, DollarSign, CreditCard, Upload } from 'lucide-react'
import LoadingButton from '@/Components/Shared/LoadingButton'

const SECTIONS = ['Data Pribadi', 'Data Kepegawaian', 'Penggajian', 'Akun & Rekening']

function SectionTab({ sections, active, onChange }) {
    return (
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg mb-6">
            {sections.map((s, i) => (
                <button
                    key={i}
                    type="button"
                    onClick={() => onChange(i)}
                    className={`flex-1 text-xs py-2 px-3 rounded-md transition font-medium ${active === i ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    {s}
                </button>
            ))}
        </div>
    )
}

function Field({ label, error, required, children }) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {children}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    )
}

export default function EmployeeForm({ employee, departments, salaryComponents, ptkpOptions }) {
    const isEdit = !!employee
    const [section, setSection] = useState(0)
    const [preview, setPreview] = useState(employee?.photo_url ?? null)

    // Siapkan komponen gaji existing
    const existingComponents = salaryComponents.map(sc => {
        const existing = employee?.salary_components?.find(c => c.salary_component_id === sc.id)
        return {
            salary_component_id: sc.id,
            name: sc.name,
            code: sc.code,
            type: sc.type,
            amount: existing?.amount ?? sc.amount,
            enabled: !!existing,
        }
    })

    const { data, setData, post, put, processing, errors } = useForm({
        // Pribadi
        nik: employee?.nik ?? '',
        name: employee?.name ?? '',
        email: employee?.email ?? '',
        phone: employee?.phone ?? '',
        gender: employee?.gender ?? 'male',
        birth_date: employee?.birth_date ?? '',
        birth_place: employee?.birth_place ?? '',
        address: employee?.address ?? '',
        ktp_number: employee?.ktp_number ?? '',
        npwp_number: employee?.npwp_number ?? '',
        bpjs_kesehatan: employee?.bpjs_kesehatan ?? '',
        bpjs_ketenagakerjaan: employee?.bpjs_ketenagakerjaan ?? '',
        // Kepegawaian
        department_id: employee?.department_id ?? '',
        position_id: employee?.position_id ?? '',
        join_date: employee?.join_date ?? '',
        employment_type: employee?.employment_type ?? 'permanent',
        marital_status: employee?.marital_status ?? 'single',
        dependents: employee?.dependents ?? 0,
        ptkp_status: employee?.ptkp_status ?? 'TK0',
        status: employee?.status ?? 'active',
        // Gaji
        basic_salary: employee?.active_salary?.basic_salary ?? '',
        components: existingComponents,
        // Bank & Akun
        bank_name: employee?.bank_name ?? '',
        bank_account: employee?.bank_account ?? '',
        create_user: false,
        photo: null,
    })

    const [compStates, setCompStates] = useState(
        existingComponents.map(c => ({ enabled: c.enabled, amount: c.amount }))
    )

    const positions = departments.find(d => d.id == data.department_id)?.positions ?? []

    const handlePhoto = (e) => {
        const file = e.target.files[0]
        if (!file) return
        setData('photo', file)
        setPreview(URL.createObjectURL(file))
    }

    const toggleComponent = (i, enabled) => {
        const updated = [...compStates]
        updated[i].enabled = enabled
        setCompStates(updated)
        const comps = [...data.components]
        comps[i].enabled = enabled
        setData('components', comps)
    }

    const updateComponentAmount = (i, amount) => {
        const updated = [...compStates]
        updated[i].amount = amount
        setCompStates(updated)
        const comps = [...data.components]
        comps[i].amount = amount
        setData('components', comps)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        // Filter komponen yang enabled saja
        const activeComponents = data.components.filter((_, i) => compStates[i].enabled)
        setData('components', activeComponents)
        if (isEdit) {
            put(route('employees.update', employee.id), { forceFormData: true })
        } else {
            post(route('employees.store'), { forceFormData: true })
        }
    }

    const inputClass = (field) =>
        `w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors[field] ? 'border-red-300' : 'border-gray-200'}`

    return (
        <AppLayout title={isEdit ? 'Edit Karyawan' : 'Tambah Karyawan'}>
            <Head title={isEdit ? 'Edit Karyawan' : 'Tambah Karyawan'} />

            <div className="max-w-3xl">
                <Link href={route('employees.index')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5 transition">
                    <ArrowLeft size={15} /> Kembali ke Karyawan
                </Link>

                <form onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="bg-white rounded-xl border border-gray-100 p-6">
                        <div className="flex items-center gap-4 mb-6 pb-5 border-b border-gray-100">
                            {/* Foto */}
                            <div className="relative">
                                <img
                                    src={preview ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || 'K')}&background=6366f1&color=fff&size=80`}
                                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                                    alt="Foto"
                                />
                                <label className="absolute -bottom-1 -right-1 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-indigo-700 transition">
                                    <Upload size={12} className="text-white" />
                                    <input type="file" className="hidden" accept="image/*" onChange={handlePhoto} />
                                </label>
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">{data.name || 'Nama Karyawan'}</p>
                                <p className="text-sm text-gray-400">{data.nik || 'NIK'}</p>
                                {errors.photo && <p className="text-red-500 text-xs mt-1">{errors.photo}</p>}
                            </div>
                        </div>

                        <SectionTab sections={SECTIONS} active={section} onChange={setSection} />

                        {/* ── SECTION 0: Data Pribadi ── */}
                        {section === 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field label="NIK" required error={errors.nik}>
                                    <input type="text" className={inputClass('nik')} placeholder="Nomor Induk Karyawan" value={data.nik} onChange={e => setData('nik', e.target.value)} />
                                </Field>
                                <Field label="Nama Lengkap" required error={errors.name}>
                                    <input type="text" className={inputClass('name')} placeholder="Nama sesuai KTP" value={data.name} onChange={e => setData('name', e.target.value)} />
                                </Field>
                                <Field label="Email" required error={errors.email}>
                                    <input type="email" className={inputClass('email')} placeholder="email@perusahaan.com" value={data.email} onChange={e => setData('email', e.target.value)} />
                                </Field>
                                <Field label="No. HP" error={errors.phone}>
                                    <input type="text" className={inputClass('phone')} placeholder="08xxxxxxxxxx" value={data.phone} onChange={e => setData('phone', e.target.value)} />
                                </Field>
                                <Field label="Jenis Kelamin" required error={errors.gender}>
                                    <select className={inputClass('gender')} value={data.gender} onChange={e => setData('gender', e.target.value)}>
                                        <option value="male">Laki-laki</option>
                                        <option value="female">Perempuan</option>
                                    </select>
                                </Field>
                                <Field label="Tanggal Lahir" required error={errors.birth_date}>
                                    <input type="date" className={inputClass('birth_date')} value={data.birth_date} onChange={e => setData('birth_date', e.target.value)} />
                                </Field>
                                <Field label="Tempat Lahir" error={errors.birth_place}>
                                    <input type="text" className={inputClass('birth_place')} placeholder="Jakarta" value={data.birth_place} onChange={e => setData('birth_place', e.target.value)} />
                                </Field>
                                <Field label="No. KTP" error={errors.ktp_number}>
                                    <input type="text" className={inputClass('ktp_number')} placeholder="16 digit" maxLength={20} value={data.ktp_number} onChange={e => setData('ktp_number', e.target.value)} />
                                </Field>
                                <div className="md:col-span-2">
                                    <Field label="Alamat" error={errors.address}>
                                        <textarea className={inputClass('address')} rows={3} placeholder="Alamat lengkap..." value={data.address} onChange={e => setData('address', e.target.value)} />
                                    </Field>
                                </div>
                                <Field label="No. NPWP" error={errors.npwp_number}>
                                    <input type="text" className={inputClass('npwp_number')} placeholder="XX.XXX.XXX.X-XXX.XXX" value={data.npwp_number} onChange={e => setData('npwp_number', e.target.value)} />
                                </Field>
                                <Field label="BPJS Kesehatan" error={errors.bpjs_kesehatan}>
                                    <input type="text" className={inputClass('bpjs_kesehatan')} placeholder="No. BPJS Kesehatan" value={data.bpjs_kesehatan} onChange={e => setData('bpjs_kesehatan', e.target.value)} />
                                </Field>
                                <Field label="BPJS Ketenagakerjaan" error={errors.bpjs_ketenagakerjaan}>
                                    <input type="text" className={inputClass('bpjs_ketenagakerjaan')} placeholder="No. BPJS Ketenagakerjaan" value={data.bpjs_ketenagakerjaan} onChange={e => setData('bpjs_ketenagakerjaan', e.target.value)} />
                                </Field>
                            </div>
                        )}

                        {/* ── SECTION 1: Data Kepegawaian ── */}
                        {section === 1 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field label="Departemen" required error={errors.department_id}>
                                    <select className={inputClass('department_id')} value={data.department_id} onChange={e => { setData('department_id', e.target.value); setData('position_id', '') }}>
                                        <option value="">Pilih Departemen</option>
                                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                </Field>
                                <Field label="Jabatan" required error={errors.position_id}>
                                    <select className={inputClass('position_id')} value={data.position_id} onChange={e => setData('position_id', e.target.value)} disabled={!data.department_id}>
                                        <option value="">Pilih Jabatan</option>
                                        {positions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                </Field>
                                <Field label="Tanggal Bergabung" required error={errors.join_date}>
                                    <input type="date" className={inputClass('join_date')} value={data.join_date} onChange={e => setData('join_date', e.target.value)} />
                                </Field>
                                <Field label="Tipe Kepegawaian" required error={errors.employment_type}>
                                    <select className={inputClass('employment_type')} value={data.employment_type} onChange={e => setData('employment_type', e.target.value)}>
                                        <option value="permanent">Karyawan Tetap</option>
                                        <option value="contract">Kontrak</option>
                                        <option value="internship">Magang</option>
                                    </select>
                                </Field>
                                <Field label="Status Pernikahan" required error={errors.marital_status}>
                                    <select className={inputClass('marital_status')} value={data.marital_status} onChange={e => setData('marital_status', e.target.value)}>
                                        <option value="single">Belum Menikah</option>
                                        <option value="married">Menikah</option>
                                        <option value="divorced">Cerai</option>
                                    </select>
                                </Field>
                                <Field label="Jumlah Tanggungan" error={errors.dependents}>
                                    <select className={inputClass('dependents')} value={data.dependents} onChange={e => setData('dependents', e.target.value)}>
                                        {[0, 1, 2, 3].map(n => <option key={n} value={n}>{n} orang</option>)}
                                    </select>
                                </Field>
                                <Field label="Status PTKP" required error={errors.ptkp_status}>
                                    <select className={inputClass('ptkp_status')} value={data.ptkp_status} onChange={e => setData('ptkp_status', e.target.value)}>
                                        {ptkpOptions.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </Field>
                                {isEdit && (
                                    <Field label="Status Karyawan" required error={errors.status}>
                                        <select className={inputClass('status')} value={data.status} onChange={e => setData('status', e.target.value)}>
                                            <option value="active">Aktif</option>
                                            <option value="inactive">Nonaktif</option>
                                            <option value="resigned">Resign</option>
                                        </select>
                                    </Field>
                                )}
                            </div>
                        )}

                        {/* ── SECTION 2: Penggajian ── */}
                        {section === 2 && (
                            <div className="space-y-5">
                                <Field label="Gaji Pokok" required error={errors.basic_salary}>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">Rp</span>
                                        <input type="number" min={0} className={`${inputClass('basic_salary')} pl-9`} placeholder="0" value={data.basic_salary} onChange={e => setData('basic_salary', e.target.value)} />
                                    </div>
                                </Field>

                                <div>
                                    <p className="text-sm font-medium text-gray-700 mb-3">Komponen Tunjangan & Potongan</p>
                                    <div className="space-y-2">
                                        {salaryComponents.map((sc, i) => (
                                            <div key={sc.id} className={`flex items-center gap-3 p-3 rounded-lg border transition ${compStates[i].enabled ? 'border-indigo-200 bg-indigo-50/30' : 'border-gray-100 bg-gray-50'}`}>
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 text-indigo-600 rounded border-gray-300"
                                                    checked={compStates[i].enabled}
                                                    onChange={e => toggleComponent(i, e.target.checked)}
                                                />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-700">{sc.name}</p>
                                                    <p className="text-xs text-gray-400">{sc.type === 'allowance' ? 'Tunjangan' : 'Potongan'} · {sc.code}</p>
                                                </div>
                                                <div className="relative w-36">
                                                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">Rp</span>
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        className="w-full pl-7 pr-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-300 disabled:bg-gray-100 disabled:text-gray-400"
                                                        value={compStates[i].amount}
                                                        disabled={!compStates[i].enabled}
                                                        onChange={e => updateComponentAmount(i, e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── SECTION 3: Bank & Akun ── */}
                        {section === 3 && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Field label="Nama Bank" error={errors.bank_name}>
                                        <input type="text" className={inputClass('bank_name')} placeholder="BCA, Mandiri, BNI, dll" value={data.bank_name} onChange={e => setData('bank_name', e.target.value)} />
                                    </Field>
                                    <Field label="No. Rekening" error={errors.bank_account}>
                                        <input type="text" className={inputClass('bank_account')} placeholder="Nomor rekening" value={data.bank_account} onChange={e => setData('bank_account', e.target.value)} />
                                    </Field>
                                </div>

                                {!isEdit && (
                                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                                        <div className="flex items-center gap-3 mb-2">
                                            <input type="checkbox" id="create_user" className="w-4 h-4 text-indigo-600 rounded" checked={data.create_user} onChange={e => setData('create_user', e.target.checked)} />
                                            <label htmlFor="create_user" className="text-sm font-medium text-amber-800">Buat akun login untuk karyawan ini</label>
                                        </div>
                                        {data.create_user && (
                                            <p className="text-xs text-amber-700 ml-7">
                                                Akun akan dibuat dengan email <strong>{data.email || '(email karyawan)'}</strong> dan password default: <strong>password</strong>
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Tombol submit */}
                    <div className="flex gap-3 mt-4">
                        <LoadingButton
                            type="submit"
                            loading={processing}
                            className="bg-indigo-600 text-white text-sm px-6 py-2.5 rounded-lg hover:bg-indigo-700"
                        >
                            <Save size={15} />
                            {isEdit ? 'Simpan Perubahan' : 'Tambah Karyawan'}
                        </LoadingButton>
                        <Link href={route('employees.index')} className="text-sm px-6 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition">
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    )
}