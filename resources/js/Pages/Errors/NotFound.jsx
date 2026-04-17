import { Link } from '@inertiajs/react'
import { SearchX } from 'lucide-react'

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center max-w-sm px-4">
                <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-5">
                    <SearchX size={32} className="text-indigo-400" />
                </div>
                <h1 className="text-5xl font-bold text-indigo-600 mb-3">404</h1>
                <h2 className="text-lg font-semibold text-gray-800 mb-2">Halaman Tidak Ditemukan</h2>
                <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                    Halaman yang kamu cari tidak ada atau sudah dipindahkan.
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