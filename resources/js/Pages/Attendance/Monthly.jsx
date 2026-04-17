import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import { FileDown, ChevronLeft, ChevronRight } from 'lucide-react'

const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export default function AttendanceMonthly({ employees, departments, filters, month, year, workingDays }) {
    const applyFilter = (params) => {
        router.get(route('attendance.monthly'), { ...filters, ...params }, { preserveState: true, replace: true })
    }

    const prevMonth = () => {
        const d = new Date(year, month - 2, 1)
        applyFilter({ month: d.getMonth() + 1, year: d.getFullYear() })
    }

    const nextMonth = () => {
        const d = new Date(year, month, 1)
        applyFilter({ month: d.getMonth() + 1, year: d.getFullYear() })
    }

    const attendanceRate = (present, total) => total > 0 ? Math.round((present / total) * 100) : 0

    return (
        <AppLayout title="Rekap Absensi">
            <Head title="Rekap Absensi Bulanan" />

            <div className="space-y-4">
                {/* Header + navigasi */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2">
                        <button onClick={prevMonth} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                            <ChevronLeft size={16} className="text-gray-500" />
                        </button>
                        <div className="px-4 py-2 bg-white border border-gray-200 rounded-lg">
                            <span className="text-sm font-medium text-gray-700">{MONTHS[month - 1]} {year}</span>
                        </div>
                        <button onClick={nextMonth} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                            <ChevronRight size={16} className="text-gray-500" />
                        </button>
                        <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                            value={month} onChange={e => applyFilter({ month: e.target.value })}>
                            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                        </select>
                        <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                            value={year} onChange={e => applyFilter({ year: e.target.value })}>
                            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                            value={filters.department_id ?? ''}
                            onChange={e => applyFilter({ department_id: e.target.value })}>
                            <option value="">Semua Departemen</option>
                            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                </div>

                {/* Info hari kerja */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-2.5 flex items-center gap-2">
                    <span className="text-sm text-indigo-700">
                        Hari kerja {MONTHS[month - 1]} {year}: <strong>{workingDays} hari</strong>
                    </span>
                    <span className="text-indigo-300">·</span>
                    <span className="text-sm text-indigo-600">{employees.length} karyawan</span>
                </div>

                {/* Tabel rekap */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left sticky left-0 bg-gray-50">Karyawan</th>
                                <th className="px-4 py-3 text-center">Hadir</th>
                                <th className="px-4 py-3 text-center">Absen</th>
                                <th className="px-4 py-3 text-center">Terlambat</th>
                                <th className="px-4 py-3 text-center">Sakit</th>
                                <th className="px-4 py-3 text-center">Cuti</th>
                                <th className="px-4 py-3 text-center">Lembur</th>
                                <th className="px-4 py-3 text-center">Kehadiran</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {employees.map(emp => {
                                const rate = attendanceRate(emp.present, emp.working_days)
                                return (
                                    <tr key={emp.id} className="hover:bg-gray-50/50 transition">
                                        <td className="px-4 py-3 sticky left-0 bg-white">
                                            <p className="font-medium text-gray-800">{emp.name}</p>
                                            <p className="text-xs text-gray-400">{emp.department} · {emp.nik}</p>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="font-semibold text-emerald-600">{emp.present}</span>
                                            <span className="text-gray-300 text-xs">/{emp.working_days}</span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {emp.absent > 0
                                                ? <span className="font-semibold text-red-500">{emp.absent}</span>
                                                : <span className="text-gray-300">0</span>
                                            }
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {emp.late > 0
                                                ? <span className="font-semibold text-amber-600">{emp.late}</span>
                                                : <span className="text-gray-300">0</span>
                                            }
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {emp.sick > 0
                                                ? <span className="font-semibold text-blue-500">{emp.sick}</span>
                                                : <span className="text-gray-300">0</span>
                                            }
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {emp.leave > 0
                                                ? <span className="font-semibold text-purple-500">{emp.leave}</span>
                                                : <span className="text-gray-300">0</span>
                                            }
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {emp.overtime_hours > 0
                                                ? <span className="font-semibold text-amber-600">{emp.overtime_hours}j</span>
                                                : <span className="text-gray-300">—</span>
                                            }
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <div className="w-16 bg-gray-100 rounded-full h-1.5">
                                                    <div
                                                        className={`h-1.5 rounded-full transition-all ${rate >= 90 ? 'bg-emerald-500' : rate >= 75 ? 'bg-amber-500' : 'bg-red-500'}`}
                                                        style={{ width: `${rate}%` }}
                                                    />
                                                </div>
                                                <span className={`text-xs font-medium ${rate >= 90 ? 'text-emerald-600' : rate >= 75 ? 'text-amber-600' : 'text-red-500'}`}>
                                                    {rate}%
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                    {employees.length === 0 && (
                        <div className="text-center py-12 text-gray-400">Tidak ada data</div>
                    )}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                    <span>Warna kehadiran:</span>
                    <span className="text-emerald-600">≥90% Baik</span>
                    <span className="text-amber-600">75–89% Cukup</span>
                    <span className="text-red-500">&lt;75% Kurang</span>
                </div>
            </div>
        </AppLayout>
    )
}