import { Link, usePage } from '@inertiajs/react'
import { useState } from 'react'
import {
    LayoutDashboard, Users, Clock, Calendar,
    DollarSign, Building2, Settings, ChevronDown,
    LogOut, Menu, X, ChevronRight, FileBarChart
} from 'lucide-react'
import Toast from '@/Components/Shared/Toast'

function NavItem({ item, depth = 0, onNavigate }) {
    const { url } = usePage()
    const [open, setOpen] = useState(() => {
        if (!item.children) return false
        return item.children.some(c => {
            try { return route().current(c.href) } catch { return false }
        })
    })

    if (item.children) {
        const isChildActive = item.children.some(c => {
            try { return route().current(c.href) } catch { return false }
        })

        return (
            <div>
                <button
                    onClick={() => setOpen(!open)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition
                        ${isChildActive ? 'text-indigo-700 bg-indigo-50/60' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'}`}
                >
                    {item.icon && <item.icon size={16} className="flex-shrink-0" />}
                    <span className="flex-1 text-left">{item.label}</span>
                    <ChevronDown
                        size={13}
                        className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    />
                </button>
                {open && (
                    <div className="ml-4 mt-0.5 border-l-2 border-gray-100 pl-3 space-y-0.5">
                        {item.children.map((child, i) => (
                            <NavItem key={i} item={child} depth={1} onNavigate={onNavigate} />
                        ))}
                    </div>
                )}
            </div>
        )
    }

    let active = false
    try { active = route().current(item.href) } catch {}

    return (
        <Link
            href={route(item.href)}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition
                ${active
                    ? 'bg-indigo-600 text-white font-medium shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                }`}
        >
            {item.icon && <item.icon size={16} className="flex-shrink-0" />}
            <span className="flex-1">{item.label}</span>
            {active && <ChevronRight size={12} className="opacity-60" />}
        </Link>
    )
}

export default function AppLayout({ children, title }) {
    const { auth, flash } = usePage().props
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const userRole = auth.user?.roles?.[0]?.name ?? 'staff'
    const isAdmin  = userRole === 'super_admin'
    const isHR     = userRole === 'hr_manager' || isAdmin

    const NAV = [
        { label: 'Dashboard', href: 'dashboard', icon: LayoutDashboard },
        ...(isHR ? [{
            label: 'Master Data', icon: Building2,
            children: [
                { label: 'Departemen',    href: 'master.departments.index'       },
                { label: 'Jabatan',       href: 'master.positions.index'         },
                { label: 'Tipe Cuti',     href: 'master.leave-types.index'       },
                { label: 'Komponen Gaji', href: 'master.salary-components.index' },
            ],
        }] : []),
        ...(isHR ? [{ label: 'Karyawan', href: 'employees.index', icon: Users }] : []),
        ...(isHR ? [{
            label: 'Absensi', icon: Clock,
            children: [
                { label: 'Absensi Harian', href: 'attendance.index'   },
                { label: 'Rekap Bulanan',  href: 'attendance.monthly' },
            ],
        }] : []),
        { label: 'Cuti & Izin', href: 'leaves.index', icon: Calendar },
        ...(isHR ? [{ label: 'Penggajian', href: 'payroll.index', icon: DollarSign }] : []),
        ...(isHR ? [{
            label: 'Laporan', icon: FileBarChart,
            children: [
                { label: 'Rekap Absensi', href: 'reports.attendance' },
                { label: 'Rekap Cuti',    href: 'reports.leave'      },
                { label: 'Rekap Payroll', href: 'reports.payroll'    },
            ],
        }] : []),
        ...(isAdmin ? [{
            label: 'Pengaturan', icon: Settings,
            children: [
                { label: 'Manajemen User', href: 'settings.users.index' },
                { label: 'Role & Akses',   href: 'settings.roles.index' },
            ],
        }] : []),
    ]

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className={`
                fixed inset-y-0 left-0 z-30 w-60 bg-white border-r border-gray-100 flex flex-col
                transform transition-transform duration-200 ease-in-out
                lg:translate-x-0 lg:static lg:flex
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                {/* Logo */}
                <div className="flex items-center gap-2.5 px-5 h-16 border-b border-gray-100 flex-shrink-0">
                    <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-xs font-bold">H</span>
                    </div>
                    <span className="font-semibold text-gray-800 text-sm">HRIS System</span>
                </div>

                {/* Nav */}
                <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
                    {NAV.map((item, i) => (
                        <NavItem
                            key={i}
                            item={item}
                            onNavigate={() => setSidebarOpen(false)}
                        />
                    ))}
                </nav>

                {/* User info */}
                <div className="p-3 border-t border-gray-100 flex-shrink-0">
                    <div className="flex items-center gap-3 px-2 py-1.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-semibold flex-shrink-0">
                            {auth.user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">{auth.user?.name}</p>
                            <p className="text-xs text-gray-400 truncate capitalize">
                                {auth.user?.roles?.[0]?.name?.replace('_', ' ') ?? 'staff'}
                            </p>
                        </div>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="text-gray-400 hover:text-red-500 transition p-1"
                            title="Logout"
                        >
                            <LogOut size={15} />
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/20 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Topbar */}
                <header className="h-16 bg-white border-b border-gray-100 flex items-center px-4 lg:px-6 gap-4 flex-shrink-0">
                    <button
                        className="lg:hidden text-gray-500 hover:text-gray-700 transition"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        aria-label="Toggle sidebar"
                    >
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                    {title && (
                        <h1 className="text-base font-medium text-gray-700 truncate">{title}</h1>
                    )}
                    <div className="flex-1" />
                    {/* Breadcrumb role badge */}
                    <span className="hidden sm:inline-flex text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full capitalize">
                        {auth.user?.roles?.[0]?.name?.replace('_', ' ') ?? 'staff'}
                    </span>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-auto p-4 lg:p-6">
                    {children}
                </main>
            </div>

            {/* Toast — global */}
            <Toast />
        </div>
    )
}