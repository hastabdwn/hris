export default function EmptyState({ icon: Icon, title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            {Icon && (
                <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Icon size={24} className="text-gray-400" />
                </div>
            )}
            <p className="font-medium text-gray-600">{title}</p>
            {description && (
                <p className="text-sm text-gray-400 mt-1 max-w-xs leading-relaxed">
                    {description}
                </p>
            )}
            {action && (
                <div className="mt-4">{action}</div>
            )}
        </div>
    )
}