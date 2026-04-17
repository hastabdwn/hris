import { Head, Link } from '@inertiajs/react'
import AppLayout from '@/Layouts/AppLayout'
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
    Users, Clock, Calendar, DollarSign,
    TrendingUp, AlertCircle, UserPlus, CheckCircle,
    XCircle, ThumbsUp
} from 'lucide-react'

const fmt = (n) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(n ?? 0)

const fmtShort = (n) => {
    if (n >= 1_000_000_000) return 'Rp ' + (n / 1_000_000_000).toFixed(1) + 'M'
    if (n >= 1_000_000)     return 'Rp ' + (n / 1_000_000).toFixed(1) + 'jt'
    return fmt(n)
}

const COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6']

// ── Stat Card ──────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, href }) {
    const inner = (
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-start gap-3 hover:border-gray-200 transition h-full">
            <div className={`p-2.5 rounded-lg flex-shrink-0 ${color}`}>
                <Icon size={16} className="text-white" />
            </div>
            <div className="min-w-0">
                <p className="text-xs text-gray-500 truncate">{label}</p>
                <p className="text-xl font-semibold text-gray-800 mt-0.5">{value}</p>
                {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
            </div>
        </div>
    )
    if (href) return <Link href={href} className="block">{inner}</Link>
    return inner
}

// ── Custom Tooltip Chart ───────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null
    return (
        <div className="bg-white border border-gray-100 rounded-lg p-3 shadow-sm text-xs">
            <p className="font-medium text-gray-700 mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>
            ))}
        </div>
    )
}

function PayrollTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null
    return (
        <div className="bg-white border border-gray-100 rounded-lg p-3 shadow-sm text-xs">
            <p className="font-medium text-gray-700 mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color }}>
                    {p.name}: {typeof p.value === 'number' && p.value > 1000
                        ? fmtShort(p.value)
                        : p.value}
                </p>
            ))}
        </div>
    )
}

export default function Dashboard({
    stats,
    attendanceChart,
    departmentChart,
    payrollChart,
    employmentChart,
    newEmployees,
    pendingLeaves,
}) {
    const attendanceRate = stats.active_employees > 0
        ? Math.round((stats.present_today / stats.active_employees) * 100)
        : 0

    return (
        <AppLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="space-y-5">

                {/* ── Baris 1: Karyawan ── */}
                <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Karyawan</p>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <StatCard
                            icon={Users}
                            label="Total Karyawan"
                            value={stats.total_employees}
                            sub={`${stats.active_employees} aktif`}
                            color="bg-indigo-500"
                            href={route('employees.index')}
                        />
                        <StatCard
                            icon={UserPlus}
                            label="Bergabung Bulan Ini"
                            value={stats.new_this_month}
                            sub="karyawan baru"
                            color="bg-emerald-500"
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Hadir Hari Ini"
                            value={stats.present_today}
                            sub={`${attendanceRate}% dari total aktif`}
                            color="bg-cyan-500"
                            href={route('attendance.index')}
                        />
                        <StatCard
                            icon={AlertCircle}
                            label="Belum Absen"
                            value={stats.not_yet_today > 0 ? stats.not_yet_today : 0}
                            sub="karyawan aktif"
                            color="bg-amber-500"
                            href={route('attendance.index')}
                        />
                    </div>
                </div>

                {/* ── Baris 2: Cuti & Payroll ── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <StatCard
                        icon={Clock}
                        label="Terlambat Hari Ini"
                        value={stats.late_today}
                        sub="perlu perhatian"
                        color="bg-orange-400"
                    />
                    <StatCard
                        icon={Calendar}
                        label="Cuti Pending"
                        value={stats.pending_leaves}
                        sub="perlu persetujuan"
                        color="bg-purple-500"
                        href={route('leaves.index')}
                    />
                    <StatCard
                        icon={DollarSign}
                        label="Payroll Bulan Ini"
                        value={fmtShort(stats.total_payroll)}
                        sub={stats.payroll_status
                            ? `Status: ${stats.payroll_status}`
                            : 'Belum digenerate'}
                        color="bg-rose-500"
                        href={route('payroll.index')}
                    />
                    <StatCard
                        icon={CheckCircle}
                        label="Cuti Disetujui"
                        value={stats.approved_leaves}
                        sub="bulan ini"
                        color="bg-teal-500"
                    />
                </div>

                {/* ── Baris 3: Chart Kehadiran + Departemen ── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Chart kehadiran 14 hari */}
                    <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="font-medium text-gray-700 text-sm">Kehadiran 14 Hari Terakhir</p>
                                <p className="text-xs text-gray-400 mt-0.5">Hadir, absen, dan cuti harian</p>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={attendanceChart} barSize={8} barGap={2}>
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={24}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend
                                    iconSize={8}
                                    wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                                />
                                <Bar dataKey="hadir" name="Hadir"  fill="#6366f1" radius={[3,3,0,0]} />
                                <Bar dataKey="absen" name="Absen"  fill="#f43f5e" radius={[3,3,0,0]} />
                                <Bar dataKey="cuti"  name="Cuti"   fill="#f59e0b" radius={[3,3,0,0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Chart departemen */}
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <p className="font-medium text-gray-700 text-sm mb-1">Karyawan per Departemen</p>
                        <p className="text-xs text-gray-400 mb-4">Distribusi karyawan aktif</p>
                        <ResponsiveContainer width="100%" height={180}>
                            <PieChart>
                                <Pie
                                    data={departmentChart}
                                    dataKey="total"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={70}
                                    innerRadius={35}
                                >
                                    {departmentChart.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value, name) => [value + ' orang', name]}
                                    contentStyle={{ fontSize: '11px' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="space-y-1.5 mt-2">
                            {departmentChart.map((d, i) => (
                                <div key={i} className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2">
                                        <div
                                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                            style={{ background: COLORS[i % COLORS.length] }}
                                        />
                                        <span className="text-gray-600 truncate max-w-28">{d.name}</span>
                                    </div>
                                    <span className="font-medium text-gray-700">{d.total}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Baris 4: Tren Payroll + Employment Type ── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Tren payroll */}
                    <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
                        <p className="font-medium text-gray-700 text-sm mb-1">Tren Payroll 6 Bulan Terakhir</p>
                        <p className="text-xs text-gray-400 mb-4">Total take home pay per periode</p>
                        <ResponsiveContainer width="100%" height={200}>
                            <LineChart data={payrollChart}>
                                <XAxis
                                    dataKey="period"
                                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={40}
                                    tickFormatter={(v) => v >= 1_000_000 ? (v/1_000_000).toFixed(0)+'jt' : v}
                                />
                                <Tooltip content={<PayrollTooltip />} />
                                <Line
                                    type="monotone"
                                    dataKey="total_net"
                                    name="Total THP"
                                    stroke="#6366f1"
                                    strokeWidth={2}
                                    dot={{ fill: '#6366f1', r: 3 }}
                                    activeDot={{ r: 5 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Employment type */}
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <p className="font-medium text-gray-700 text-sm mb-1">Tipe Kepegawaian</p>
                        <p className="text-xs text-gray-400 mb-4">Karyawan aktif</p>
                        <div className="space-y-3">
                            {employmentChart.map((e, i) => {
                                const total = employmentChart.reduce((s, x) => s + x.total, 0)
                                const pct   = total > 0 ? Math.round((e.total / total) * 100) : 0
                                return (
                                    <div key={i}>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-gray-600">{e.name}</span>
                                            <span className="font-medium text-gray-700">
                                                {e.total} <span className="text-gray-400">({pct}%)</span>
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                                            <div
                                                className="h-1.5 rounded-full transition-all"
                                                style={{
                                                    width: `${pct}%`,
                                                    background: COLORS[i],
                                                }}
                                            />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Ringkasan absensi hari ini */}
                        <div className="mt-5 pt-4 border-t border-gray-50">
                            <p className="text-xs font-medium text-gray-500 mb-3">Absensi Hari Ini</p>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { label: 'Hadir',     value: stats.present_today, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                                    { label: 'Terlambat', value: stats.late_today,    color: 'text-amber-600',   bg: 'bg-amber-50'   },
                                    { label: 'Absen',     value: stats.absent_today,  color: 'text-red-500',     bg: 'bg-red-50'     },
                                    { label: 'Belum',     value: Math.max(0, stats.not_yet_today), color: 'text-gray-500', bg: 'bg-gray-50' },
                                ].map((item, i) => (
                                    <div key={i} className={`${item.bg} rounded-lg p-2 text-center`}>
                                        <p className={`text-lg font-semibold ${item.color}`}>{item.value}</p>
                                        <p className="text-xs text-gray-400">{item.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Baris 5: Karyawan Baru + Cuti Pending ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Karyawan baru */}
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <p className="font-medium text-gray-700 text-sm">Karyawan Baru Bulan Ini</p>
                            <Link
                                href={route('employees.index')}
                                className="text-xs text-indigo-600 hover:underline"
                            >
                                Lihat semua
                            </Link>
                        </div>
                        {newEmployees.length > 0 ? (
                            <div className="space-y-3">
                                {newEmployees.map(emp => (
                                    <div key={emp.id} className="flex items-center gap-3">
                                        <img
                                            src={emp.photo_url ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=6366f1&color=fff&size=64`}
                                            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                                            alt={emp.name}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-800 truncate">{emp.name}</p>
                                            <p className="text-xs text-gray-400 truncate">
                                                {emp.position?.name} · {emp.department?.name}
                                            </p>
                                        </div>
                                        <p className="text-xs text-gray-400 flex-shrink-0">
                                            {new Date(emp.join_date).toLocaleDateString('id-ID', {
                                                day: '2-digit', month: 'short'
                                            })}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-400">
                                <UserPlus size={28} className="mx-auto mb-2 opacity-30" />
                                <p className="text-sm">Belum ada karyawan baru bulan ini</p>
                            </div>
                        )}
                    </div>

                    {/* Cuti pending */}
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <p className="font-medium text-gray-700 text-sm">Cuti Perlu Persetujuan</p>
                                {stats.pending_leaves > 0 && (
                                    <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-medium">
                                        {stats.pending_leaves}
                                    </span>
                                )}
                            </div>
                            <Link
                                href={route('leaves.index') + '?status=pending'}
                                className="text-xs text-indigo-600 hover:underline"
                            >
                                Lihat semua
                            </Link>
                        </div>
                        {pendingLeaves.length > 0 ? (
                            <div className="space-y-3">
                                {pendingLeaves.map(leave => (
                                    <div key={leave.id} className="flex items-start justify-between gap-3 p-2.5 bg-amber-50 rounded-lg border border-amber-100">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-gray-800 truncate">
                                                {leave.employee?.name}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {leave.leave_type?.name} · {leave.total_days} hari
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {new Date(leave.start_date).toLocaleDateString('id-ID', {
                                                    day: '2-digit', month: 'short'
                                                })}
                                                {' – '}
                                                {new Date(leave.end_date).toLocaleDateString('id-ID', {
                                                    day: '2-digit', month: 'short', year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <Link
                                            href={route('leaves.show', leave.id)}
                                            className="flex items-center gap-1 text-xs text-indigo-600 hover:bg-indigo-50 px-2 py-1.5 rounded-lg transition flex-shrink-0"
                                        >
                                            <ThumbsUp size={12} />
                                            Review
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-400">
                                <CheckCircle size={28} className="mx-auto mb-2 opacity-30" />
                                <p className="text-sm">Tidak ada pengajuan cuti pending</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </AppLayout>
    )
}