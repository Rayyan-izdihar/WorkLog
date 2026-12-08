// Tampilan saat daftar masih kosong.
// children: biasanya tombol ajakan, misalnya "Tambah kategori".
export default function EmptyState({ icon: Icon, title, description, children }) {
    return (
        <div className="flex flex-col items-center rounded-card border-2 border-dashed border-line bg-paper/60 px-6 py-16 text-center">
            {Icon && (
                <span className="grid size-16 place-items-center rounded-full bg-brand-50 text-brand-600">
                    <Icon className="size-8" />
                </span>
            )}

            <h2 className="mt-5 text-xl font-semibold">{title}</h2>

            {description && <p className="mt-2 max-w-md text-ink-soft">{description}</p>}

            {children && <div className="mt-6">{children}</div>}
        </div>
    );
}