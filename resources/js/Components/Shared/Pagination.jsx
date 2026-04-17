import { Link } from '@inertiajs/react'

export default function Pagination({ links }) {
    if (links.length <= 3) return null

    return (
        <div className="flex items-center justify-center gap-1 mt-4">
            {links.map((link, i) => (
                <Link
                    key={i}
                    href={link.url ?? '#'}
                    preserveScroll
                    className={`px-3 py-1.5 text-xs rounded border transition ${
                        link.active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : link.url
                                ? 'border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'
                                : 'border-gray-100 text-gray-300 cursor-not-allowed'
                    }`}
                    dangerouslySetInnerHTML={{ __html: link.label }}
                />
            ))}
        </div>
    )
}