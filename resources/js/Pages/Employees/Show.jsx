import { Head, Link, router } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import Badge from '@/Components/Shared/Badge'
import { ArrowLeft, Pencil, Phone, Mail, MapPin, Calendar, Briefcase, DollarSign, Clock } from 'lucide-react'

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-'

const STATUS_VARIANT = { active: 'success', inactive: 'gray', resigned: 'danger' }
const ATT_STATUS     = { present: 'Hadir', absent: 'Absen', late: 'Terlambat', sick: 'Sakit', leave: 'Cuti', half_day: 'Setengah Hari' }
const ATT_COLOR      = { present: 'success', absent: 'danger', late: 'warning', sick: 'info', leave: 'purple', half_day: 'warning' }
const LEAVE_STATUS   = { pending: 'warning', approved: 'success', rejected: 'danger' }

export default function EmployeeShow({ employee }) {
    const basicSalary = employee.active_salary?.basic_salary ?? 0

    return (
        <AppLayout title="Detail Karyawan">
            <Head title={`Karyawan — ${employee.name}`} />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Link href={route('employees.index')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition">
                        <ArrowLeft size={15} /> Kembali
                    </Link>
                    <Link href={route('employees.edit', employee.id)} className="flex items-center gap-2 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                        <Pencil size={14} /> Edit Karyawan
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Kolom kiri — profil */}
                    <div className="space-y-4">
                        {/* Kartu profil */}
                        <div className="bg-white rounded-xl border border-gray-100 p-5 text-center">
                            <img
                                src={employee.photo_url}
                                className="w-20 h-20 rounded-full object-cover mx-auto border-4 border-gray-100"
                                alt={employee.name}
                            />
                            <h2 className="font-semibold text-gray-800 mt-3">{employee.name}</h2>
                            <p className="text-sm text-gray-500">{employee.position?.name}</p>
                            <p className="text-xs text-gray-400">{employee.department?.name}</p>
                            <div className="mt-3">
                                <Badge variant={STATUS_VARIANT[employee.status]}>
                                    {employee.status === 'active' ? 'Aktif' : employee.status === 'resigned' ? 'Resign' : 'Nonaktif'}
                                </Badge>
                            </div>
                        </div>

                        {/* Info kontak */}
                        <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Kontak</p>
                            {[
                                { icon: Mail,     value: employee.email },
                                { icon: Phone,    value: employee.phone ?? '-' },
                                { icon: MapPin,   value: employee.address ?? '-' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <item.icon size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-gray-600 break-all">{item.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Info kepegawaian */}
                        <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Kepegawaian</p>
                            {[
                                { label: 'NIK',           value: employee.nik },
                                { label: 'Bergabung',     value: fmtDate(employee.join_date) },
                                { label: 'Tipe',          value: employee.employment_type === 'permanent' ? 'Tetap' : employee.employment_type === 'contract' ? 'Kontrak' : 'Magang' },
                                { label: 'PTKP',          value: employee.ptkp_status },
                                { label: 'Bank',          value: employee.bank_name ?? '-' },
                                { label: 'No. Rekening',  value: employee.bank_account ?? '-' },
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between text-sm">
                                    <span className="text-gray-400">{item.label}</span>
                                    <span className="text-gray-700 font-medium text-right">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Kolom kanan — detail */}
                    <div className="lg:col-span-2 space-y-4">
                        {/* Gaji */}
                        <div className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Kompensasi</p>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-indigo-50 rounded-lg p-3">
                                    <p className="text-xs text-indigo-500">Gaji Pokok</p>
                                    <p className="font-semibold text-indigo-700 mt-0.5">{fmt(basicSalary)}</p>
                                </div>
                                <div className="bg-emerald-50 rounded-lg p-3">
                                    <p className="text-xs text-emerald-500">Total Tunjangan</p>
                                    <p className="font-semibold text-emerald-700 mt-0.5">
                                        {fmt(employee.salary_components?.filter(c => c.component?.type === 'allowance').reduce((s, c) => s + parseFloat(c.amount), 0) ?? 0)}
                                    </p>
                                </div>
                            </div>
                            {employee.salary_components?.length > 0 && (
                                <div className="space-y-1.5">
                                    {employee.salary_components.map(c => (
                                        <div key={c.id} className="flex justify-between text-sm py-1 border-b border-gray-50 last:border-0">
                                            <span className="text-gray-500">{c.component?.name}</span>
                                            <span className={`font-medium ${c.component?.type === 'allowance' ? 'text-emerald-600' : 'text-red-500'}`}>
                                                {c.component?.type === 'deduction' ? '-' : '+'}{fmt(c.amount)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Absensi terakhir */}
                        <div className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Absensi Terakhir</p>
                            {employee.attendances?.length > 0 ? (
                                <div className="space-y-2">
                                    {employee.attendances.map(att => (
                                        <div key={att.id} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                                            <span className="text-gray-500">
                                                {new Date(att.date).toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short' })}
                                            </span>
                                            <div className="flex items-center gap-3">
                                                <span className="text-gray-400 text-xs">
                                                    {att.check_in ?? '--:--'} – {att.check_out ?? '--:--'}
                                                </span>
                                                <Badge variant={ATT_COLOR[att.status]}>
                                                    {ATT_STATUS[att.status] ?? att.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400 text-center py-4">Belum ada data absensi</p>
                            )}
                        </div>

                        {/* Riwayat cuti */}
                        <div className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Riwayat Cuti</p>
                            {employee.leaves?.length > 0 ? (
                                <div className="space-y-2">
                                    {employee.leaves.map(leave => (
                                        <div key={leave.id} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                                            <div>
                                                <p className="text-gray-700 font-medium">{leave.leave_type?.name}</p>
                                                <p className="text-xs text-gray-400">
                                                    {fmtDate(leave.start_date)} – {fmtDate(leave.end_date)} ({leave.total_days} hari)
                                                </p>
                                            </div>
                                            <Badge variant={LEAVE_STATUS[leave.status]}>
                                                {leave.status === 'pending' ? 'Menunggu' : leave.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400 text-center py-4">Belum ada riwayat cuti</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    )
}