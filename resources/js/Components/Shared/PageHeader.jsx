import { Link } from '@inertiajs/react'
import { ArrowLeft } from 'lucide-react'

export default function PageHeader({ title, description, backHref, backLabel, actions }) {
    return (
        <div className="flex items-start justify-between gap-4 mb-5">
            <div>
                {backHref && (
                    <Link
                        href={backHref}
                        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 mb-2 transition"
                    >
                        <ArrowLeft size={13} />
                        {backLabel ?? 'Kembali'}
                    </Link>
                )}
                <h1 className="text-lg font-semibold text-gray-800">{title}</h1>
                {description && (
                    <p className="text-sm text-gray-500 mt-0.5">{description}</p>
                )}
            </div>
            {actions && (
                <div className="flex items-center gap-2 flex-shrink-0">
                    {actions}
                </div>
            )}
        </div>
    )
}