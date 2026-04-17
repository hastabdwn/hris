import { Loader2 } from 'lucide-react'

export default function LoadingButton({
    loading = false,
    children,
    className = '',
    disabled,
    ...props
}) {
    return (
        <button
            {...props}
            disabled={loading || disabled}
            className={`flex items-center gap-2 transition disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
        >
            {loading && <Loader2 size={14} className="animate-spin flex-shrink-0" />}
            {children}
        </button>
    )
}