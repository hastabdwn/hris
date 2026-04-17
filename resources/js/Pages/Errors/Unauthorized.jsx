import { Link } from '@inertiajs/react'
import { ShieldOff } from 'lucide-react'

export default function Unauthorized() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center max-w-sm">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShieldOff size={28} className="text-red-500" />
                </div>
                <h1 className="text-xl font-semibold text-gray-800 mb-2">Akses Ditolak</h1>
                <p className="text-sm text-gray-500 mb-6">
                    Anda tidak memiliki izin untuk mengakses halaman ini.
                    Hubungi administrator jika ini adalah kesalahan.
                </p>
                <Link
                    href={route('dashboard')}
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white text-sm px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition"
                >
                    Kembali ke Dashboard
                </Link>
            </div>
        </div>
    )
}