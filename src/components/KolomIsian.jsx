// Satu kolom isian formulir: label di atas, kotak isian di bawah.
export default function KolomIsian({ label, nama, jenis = "text", nilai, saatBerubah, placeholder, autoComplete }) {
    return (
        <div>
            <label htmlFor={nama} className="mb-2 block text-sm font-medium text-ink">
                {label}
            </label>

            <input
                id={nama}
                name={nama}
                type={jenis}
                value={nilai}
                onChange={(event) => saatBerubah(event.target.value)}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required
                className="w-full rounded-control border border-line bg-mist px-4 py-3 text-ink placeholder:text-ink-soft/60 focus:border-brand-500 focus:bg-paper focus:outline-none"
            />
        </div>
    );
}