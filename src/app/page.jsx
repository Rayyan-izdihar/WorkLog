import Image from "next/image";
import { ArrowRight, Bell, ChartColumn, CheckCheck, ChevronDown, FileDown, Flag, Folder, FolderKanban, ListChecks, ListOrdered, Search, Trash2 } from "lucide-react";
import Footer from "@/components/beranda/Footer";
import Navbar from "@/components/beranda/Navbar";
import PratinjauDashboard from "@/components/beranda/PratinjauDashboard";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { ambilPenggunaAktif } from "@/lib/auth";
import { alamatBeranda } from "@/lib/peran";

const FITUR = [
    { icon: ListOrdered, judul: "Saran urutan pengerjaan", teks: "Lima tugas teratas disusun dari deadline, prioritas, dan level kesulitan, jadi Anda tahu harus mulai dari mana.", utama: true },
    { icon: FolderKanban, judul: "Folder dan kategori", teks: "Kelompokkan tugas, beri warna tiap kategori, dan sematkan folder." },
    { icon: ListChecks, judul: "Status tugas", teks: "Tandai tugas belum, proses, atau selesai dengan cepat." },
    { icon: Flag, judul: "Prioritas dan level", teks: "Bedakan tugas yang penting dan yang sulit." },
    { icon: Bell, judul: "Notifikasi deadline", teks: "Pengingat di dalam website untuk deadline besok, hari ini, dan yang terlambat." },
    { icon: Search, judul: "Cari dan urutkan", teks: "Temukan folder, kategori, atau tugas, lalu urutkan sesuai kebutuhan." },
    { icon: CheckCheck, judul: "Pilih banyak sekaligus", teks: "Pindahkan atau hapus beberapa tugas dan kategori dalam sekali aksi." },
    { icon: FileDown, judul: "Unduh PDF", teks: "Simpan tugas yang belum selesai dari kategori pilihan, dikelompokkan per folder." },
    { icon: Trash2, judul: "Sampah & Restore", teks: "Pulihkan kategori dan tugas yang terhapus selama belum dihapus permanen." },
    { icon: ChartColumn, judul: "Dashboard statistik", teks: "Progres tugas, tugas selesai per minggu, deadline 7 hari ke depan, dan progres tiap folder.", utama: true },
];

const LANGKAH = [
    { judul: "Buat akun", teks: "Daftar dengan nama, email @gmail.com, dan password, lalu masuk." },
    { judul: "Siapkan folder dan kategori", teks: "Contohnya folder Kuliah, lalu kategori untuk tiap mata kuliah." },
    { judul: "Catat tugas", teks: "Buka kategori, tambah tugas, lalu isi judul, deadline, prioritas, dan level." },
    { judul: "Kerjakan dan pantau", teks: "Ikuti urutan pengerjaan di dashboard dan tandai tugas yang selesai." },
];

const TANYA = [
    ["Siapa yang cocok memakai WorkLog?", "Mahasiswa dan pekerja yang ingin mencatat tugas serta tahu mana yang harus dikerjakan dulu."],
    ["Apa yang dibutuhkan untuk mendaftar?", "Nama, alamat email @gmail.com, dan password minimal 8 karakter."],
    ["Apakah pengingat dikirim lewat email?", "Tidak. Pengingat muncul di ikon lonceng setelah Anda masuk."],
    ["Bisakah berbagi tugas dengan teman?", "Belum bisa. Setiap akun mengelola tugasnya sendiri."],
    ["Bagaimana kalau saya salah menghapus?", "Buka menu Sampah lalu pulihkan. Data baru hilang setelah dihapus permanen."],
];

function Judul({ children, teks }) {
    return (
        <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-brand-900">{children}</h2>
            <p className="mt-3 text-ink-soft">{teks}</p>
        </div>
    );
}

export default async function Beranda() {
    const pengguna = await ambilPenggunaAktif();
    const dashboard = pengguna ? alamatBeranda(pengguna.peran) : null;
    const tujuan = dashboard ?? "/register";
    const bagian = "mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20";

    return (
        <>
            <Navbar dashboard={dashboard} />

            <main>
                <section className="bg-brand-900 text-white">
                    <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-28 pb-14 sm:px-6 sm:pt-32 sm:pb-20 lg:grid-cols-2">
                        <div>
                            <h1 className="text-4xl leading-tight font-bold sm:text-5xl">Tahu tugas mana yang harus dikerjakan dulu.</h1>
                            <p className="mt-5 max-w-xl text-lg text-brand-100">
                                WorkLog mencatat tugas kuliah, kerja, dan pribadi, lalu menyusunnya menurut deadline,
                                prioritas, dan tingkat kesulitan.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <Button href={tujuan} variant="outline" size="lg">
                                    {dashboard ? "Buka dashboard" : "Buat akun"}
                                    <ArrowRight className="size-5" />
                                </Button>
                                <Button href="#tentang" size="lg">Kenali WorkLog</Button>
                            </div>
                        </div>
                        <PratinjauDashboard />
                    </div>
                </section>

                <section id="tentang" className={`${bagian} grid items-center gap-10 lg:grid-cols-2`}>
                    <div>
                        <Judul teks="Tugas sering tersebar di chat, buku catatan, dan ingatan. WorkLog mengumpulkannya dalam susunan yang sederhana, sehingga mudah dicari dan dipantau.">
                            Apa itu WorkLog?
                        </Judul>
                        <p className="mt-4 max-w-2xl text-ink-soft">
                            Folder menampung kategori, dan kategori menampung tugas. Tiap tugas punya deadline,
                            prioritas, level kesulitan, dan status belum, proses, atau selesai.
                        </p>
                    </div>

                    <Card>
                        <p className="flex items-center gap-2 font-heading text-lg font-semibold">
                            <Folder className="size-5 text-brand-600" aria-hidden="true" />
                            Folder: Kuliah
                        </p>
                        <div className="mt-4 ml-2 space-y-4 border-l-2 border-line pl-5">
                            {[["Sistem Operasi", "bg-brand-600", ["Laporan praktikum", "Ringkasan bab 6"]], ["Basis Data", "bg-coral", ["Rancangan basis data"]]].map(([nama, warna, tugas]) => (
                                <div key={nama}>
                                    <p className="flex items-center gap-2 font-semibold">
                                        <span className={`size-3 rounded-full ${warna}`} />
                                        Kategori: {nama}
                                    </p>
                                    <ul className="mt-2 space-y-2">
                                        {tugas.map((t) => (
                                            <li key={t} className="rounded-control bg-mist px-4 py-2 text-sm">{t}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </Card>
                </section>

                <section id="fitur" className={bagian}>
                    <Judul teks="Semua yang dibutuhkan untuk mencatat, memantau, dan merapikan tugas.">Fitur WorkLog</Judul>
                    <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {FITUR.map((f) => (
                            <li key={f.judul} className={f.utama ? "lg:col-span-2" : ""}>
                                <Card className="h-full" warna={f.utama ? "bg-brand-600 text-white" : undefined}>
                                    <div className="flex gap-3 py-2 pb-1 items-center ">
                                        <f.icon className={`size-7 ${f.utama ? "text-sun" : "text-brand-600"}`} aria-hidden="true" />
                                        <h3 className="text-lg font-semibold">{f.judul}</h3>
                                    </div>
                                    <p className={`mt-1 text-sm ${f.utama ? "text-brand-50" : "text-ink-soft"}`}>{f.teks}</p>
                                </Card>
                            </li>
                        ))}
                    </ul>
                </section>

                <section id="cara-mulai" className="scroll-mt-16 bg-mint">
                    <div className={bagian}>
                        <Judul teks="Empat langkah dari membuat akun sampai tugas pertama Anda terpantau.">
                            Cara mulai memakai WorkLog
                        </Judul>
                        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {LANGKAH.map((l, i) => (
                                <li key={l.judul}>
                                    <Card className="h-full">
                                        <span className="grid size-11 place-items-center rounded-full bg-brand-600 font-heading text-lg font-bold text-white">
                                            {i + 1}
                                        </span>
                                        <h3 className="mt-4 text-lg font-semibold">{l.judul}</h3>
                                        <p className="mt-2 text-sm text-ink-soft">{l.teks}</p>
                                    </Card>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="tanya-jawab" className={`${bagian} grid gap-8 lg:grid-cols-[1fr_1.5fr]`}>
                    <Judul teks="Hal yang biasanya ingin diketahui sebelum mendaftar.">Tanya jawab</Judul>
                    <div className="space-y-3">
                        {TANYA.map(([tanya, jawab]) => (
                            <details key={tanya} className="group rounded-card bg-paper px-6 py-4 shadow-card">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                                    {tanya}
                                    <ChevronDown className="size-5 shrink-0 group-open:rotate-180" aria-hidden="true" />
                                </summary>
                                <p className="mt-3 text-sm text-ink-soft">{jawab}</p>
                            </details>
                        ))}
                    </div>
                </section>

                <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
                    <Card className="text-center" jarak="px-6 py-12 sm:px-12">
                        <Image src="/worklog-mark.svg" alt="" width={56} height={56} className="mx-auto" />
                        <h2 className="mt-5 text-3xl font-bold text-brand-900">Siap merapikan tugas?</h2>
                        <p className="mx-auto mt-3 max-w-md text-ink-soft">
                            Mulai dari satu tugas. Catat deadline-nya, lalu pantau sampai selesai.
                        </p>
                        <div className="mt-7 flex flex-wrap justify-center gap-3">
                            <Button href={tujuan} size="lg">{dashboard ? "Buka dashboard" : "Buat akun"}</Button>
                            {!dashboard && <Button href="/login" variant="secondary" size="lg">Masuk</Button>}
                        </div>
                    </Card>
                </section>
            </main>

            <Footer dashboard={dashboard} />
        </>
    );
}