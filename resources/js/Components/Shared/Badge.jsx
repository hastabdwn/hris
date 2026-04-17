const VARIANTS = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    danger:  'bg-red-50 text-red-600 border-red-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    info:    'bg-blue-50 text-blue-700 border-blue-200',
    purple:  'bg-indigo-50 text-indigo-700 border-indigo-200',
    gray:    'bg-gray-100 text-gray-600 border-gray-200',
}

export default function Badge({ children, variant = 'gray' }) {
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${VARIANTS[variant]}`}>
            {children}
        </span>
    )
}