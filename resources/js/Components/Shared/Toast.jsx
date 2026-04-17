import { useEffect, useState } from 'react'
import { usePage } from '@inertiajs/react'
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react'

const ICONS = {
    success: CheckCircle,
    error:   XCircle,
    warning: AlertCircle,
}

const COLORS = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    error:   'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
}

const ICON_COLORS = {
    success: 'text-emerald-500',
    error:   'text-red-500',
    warning: 'text-amber-500',
}

function ToastItem({ message, type, onClose }) {
    const Icon = ICONS[type] ?? CheckCircle

    useEffect(() => {
        const timer = setTimeout(onClose, 4000)
        return () => clearTimeout(timer)
    }, [])

    return (
        <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-sm
            animate-in slide-in-from-right-4 duration-300
            ${COLORS[type] ?? COLORS.success}`}
        >
            <Icon size={16} className={`flex-shrink-0 mt-0.5 ${ICON_COLORS[type]}`} />
            <p className="text-sm flex-1 leading-relaxed">{message}</p>
            <button
                onClick={onClose}
                className="flex-shrink-0 opacity-50 hover:opacity-100 transition"
            >
                <X size={14} />
            </button>
        </div>
    )
}

export default function Toast() {
    const { flash } = usePage().props
    const [toasts, setToasts] = useState([])

    useEffect(() => {
        const newToasts = []
        if (flash?.success) newToasts.push({ id: Date.now(),     type: 'success', message: flash.success })
        if (flash?.error)   newToasts.push({ id: Date.now() + 1, type: 'error',   message: flash.error   })
        if (flash?.warning) newToasts.push({ id: Date.now() + 2, type: 'warning', message: flash.warning })
        if (newToasts.length > 0) setToasts(prev => [...prev, ...newToasts])
    }, [flash])

    const remove = (id) => setToasts(prev => prev.filter(t => t.id !== id))

    if (toasts.length === 0) return null

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
            {toasts.map(toast => (
                <ToastItem
                    key={toast.id}
                    message={toast.message}
                    type={toast.type}
                    onClose={() => remove(toast.id)}
                />
            ))}
        </div>
    )
}