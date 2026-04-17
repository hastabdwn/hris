import { AlertTriangle } from 'lucide-react'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Hapus', confirmVariant = 'danger', onConfirm, onCancel }) {
    if (!open) return null

    const btnClass = confirmVariant === 'danger'
        ? 'bg-red-500 hover:bg-red-600 text-white'
        : 'bg-indigo-600 hover:bg-indigo-700 text-white'

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
            onClick={onCancel}
        >
            <div
                className="bg-white rounded-xl border border-gray-100 p-6 w-full max-w-sm mx-4 shadow-lg"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-start gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                        <AlertTriangle size={16} className="text-red-500" />
                    </div>
                    <div>
                        <p className="font-semibold text-gray-800">{title}</p>
                        <p className="text-sm text-gray-500 mt-1 leading-relaxed">{message}</p>
                    </div>
                </div>
                <div className="flex gap-2 justify-end">
                    <button
                        onClick={onCancel}
                        className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
                    >
                        Batal
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`text-sm px-4 py-2 rounded-lg transition ${btnClass}`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}