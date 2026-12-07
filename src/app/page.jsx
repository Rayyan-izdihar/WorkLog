
export default function Beranda() {
    return (
        <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-8 px-6 py-16">
            <div>
                <h1 className="text-5xl font-bold text-brand-900">WorkLog</h1>
                <p className="mt-3 text-lg text-ink-soft">
                    Fondasi proyek sudah berdiri. Halaman ini hanya untuk pengecekan.
                </p>
            </div>

            <section className="rounded-card bg-paper p-6 shadow-card">
                <h2 className="text-xl font-semibold">Koneksi database</h2>

                <p className="mt-2 text-status-selesai">Berhasil</p>
            </section>

            <section className="rounded-card bg-mint p-6">
                <h2 className="text-xl font-semibold">Palet tema</h2>

                <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
                    <span className="rounded-control bg-brand-600 px-4 py-2 text-white">Utama</span>
                    <span className="rounded-control bg-sun px-4 py-2 text-ink">Aksen</span>
                    <span className="rounded-control bg-coral px-4 py-2 text-white">Peringatan</span>
                    <span className="rounded-control bg-paper px-4 py-2">Permukaan</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
                    <span className="rounded-full bg-status-belum px-3 py-1 text-white">Belum</span>
                    <span className="rounded-full bg-status-proses px-3 py-1 text-white">Proses</span>
                    <span className="rounded-full bg-status-selesai px-3 py-1 text-white">Selesai</span>
                    <span className="rounded-full bg-status-terlambat px-3 py-1 text-white">Terlambat</span>
                </div>
            </section>
        </main>
    );
}