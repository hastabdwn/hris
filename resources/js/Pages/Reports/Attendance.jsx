import { Head, router } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import { FileDown, FileText, ChevronLeft, ChevronRight } from 'lucide-react'

const MONTHS = ['','Januari','Februari','Maret','April','Mei','Juni',
                'Juli','Agustus','September','Oktober','November','Desember']

export default function ReportAttendance({ data, summary, departments, filters, month, year, workingDays }) {
    const applyFilter = (params) => {
        router.get(route('reports.attendance'), { ...filters, ...params }, {
            preserveState: true, replace: true,
        })
    }

    const prevMonth = () => {
        const d = new Date(year, month - 2, 1)
        applyFilter({ month: d.getMonth() + 1, year: d.getFullYear() })
    }

    const nextMonth = () => {
        const d = new Date(year, month, 1)
        applyFilter({ month: d.getMonth() + 1, year: d.getFullYear() })
    }

    const exportUrl = (type) => {
        const params = new URLSearchParams({
            month: filters.month ?? month,
            year:  filters.year  ?? year,
            ...(filters.department_id ? { department_id: filters.department_id } : {}),
        })
        return type === 'excel'
            ? route('reports.export.attendance') + '?' + params
            : route('reports.export.attendance.pdf') + '?' + params
    }

    return (
        <AppLayout title="Laporan Absensi">
            <Head title="Laporan Absensi" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Laporan Absensi</h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            {MONTHS[month]} {year} · {workingDays} hari kerja
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <a href={exportUrl('pdf')}
                            className="flex items-center gap-2 border border-gray-200 text-gray-600 text-sm px-3 py-2 rounded-lg hover:bg-gray-50 transition">
                            <FileText size={14} /> PDF
                        </a>
                        <a href={exportUrl('excel')}
                            className="flex items-center gap-2 bg-emerald-600 text-white text-sm px-3 py-2 rounded-lg hover:bg-emerald-700 transition">
                            <FileDown size={14} /> Export Excel
                        </a>
                    </div>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                        { label: 'Total Karyawan',       value: summary.total_employees, color: 'text-gray-700'    },
                        { label: 'Rata-rata Kehadiran',  value: summary.avg_rate + '%',  color: summary.avg_rate >= 90 ? 'text-emerald-600' : 'text-amber-600' },
                        { label: 'Total Jam Lembur',     value: summary.total_overtime + ' jam', color: 'text-amber-600' },
                        { label: 'Kehadiran Sempurna',   value: summary.perfect,         color: 'text-indigo-600'  },
                    ].map((s, i) => (
                        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className={`text-xl font-semibold mt-1 ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Filter */}
                <div className="flex gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                        <button onClick={prevMonth} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                            <ChevronLeft size={15} className="text-gray-500" />
                        </button>
                        <select
                            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                            value={month}
                            onChange={e => applyFilter({ month: e.target.value })}
                        >
                            {MONTHS.slice(1).map((m, i) => (
                                <option key={i} value={i + 1}>{m}</option>
                            ))}
                        </select>
                        <select
                            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                            value={year}
                            onChange={e => applyFilter({ year: e.target.value })}
                        >
                            {[2023,2024,2025,2026].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                        <button onClick={nextMonth} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                            <ChevronRight size={15} className="text-gray-500" />
                        </button>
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

                {/* Tabel */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-4 py-3 text-left">Karyawan</th>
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
                            {data.map(row => (
                                <tr key={row.id} className="hover:bg-gray-50/50 transition">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={row.photo_url}
                                                className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                                                alt={row.name}
                                            />
                                            <div>
                                                <p className="font-medium text-gray-800">{row.name}</p>
                                                <p className="text-xs text-gray-400">{row.department} · {row.nik}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`font-semibold ${row.present === row.working_days ? 'text-emerald-600' : 'text-gray-700'}`}>
                                            {row.present}
                                        </span>
                                        <span className="text-gray-300 text-xs">/{row.working_days}</span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        {row.absent > 0
                                            ? <span className="font-semibold text-red-500">{row.absent}</span>
                                            : <span className="text-gray-300">0</span>
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        {row.late > 0
                                            ? <span className="font-semibold text-amber-600">{row.late}</span>
                                            : <span className="text-gray-300">0</span>
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        {row.sick > 0
                                            ? <span className="text-blue-500">{row.sick}</span>
                                            : <span className="text-gray-300">0</span>
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        {row.leave > 0
                                            ? <span className="text-purple-500">{row.leave}</span>
                                            : <span className="text-gray-300">0</span>
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        {row.overtime_hours > 0
                                            ? <span className="text-amber-600 font-medium">{row.overtime_hours}j</span>
                                            : <span className="text-gray-300">—</span>
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="w-14 bg-gray-100 rounded-full h-1.5">
                                                <div
                                                    className={`h-1.5 rounded-full ${row.rate >= 90 ? 'bg-emerald-500' : row.rate >= 75 ? 'bg-amber-500' : 'bg-red-500'}`}
                                                    style={{ width: `${row.rate}%` }}
                                                />
                                            </div>
                                            <span className={`text-xs font-medium ${row.rate >= 90 ? 'text-emerald-600' : row.rate >= 75 ? 'text-amber-600' : 'text-red-500'}`}>
                                                {row.rate}%
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {data.length === 0 && (
                        <div className="text-center py-12 text-gray-400">Tidak ada data</div>
                    )}
                </div>
            </div>
        </AppLayout>
    )
}