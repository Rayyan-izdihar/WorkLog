import Link from "next/link";
import { ArrowRight, Bookmark, ChartColumn, ChartPie, ListChecks, MessageSquareText, UserCheck, UserPlus, Users } from "lucide-react";
import KartuAngka from "@/components/admin/KartuAngka";
import Card from "@/components/Card";
import { GrafikBatang } from "@/components/dashboard/Grafik";
import KartuSaran from "@/components/saran/KartuSaran";
import { wajibLogin } from "@/lib/auth";
import { ambilRincianAdmin, ambilStatistikAdmin } from "@/lib/admin";
import { DAFTAR_JENIS_SARAN } from "@/lib/daftarPilihan";
import { formatKalender } from "@/lib/date";
import { ambilDaftarSaran } from "@/lib/saran";

const persen = (bagian, total) => (total === 0 ? 0 : Math.round((bagian / total) * 100));

function Bagian({ judul, keterangan, children }) {
    return (
        <section>
            <div className="mb-4 px-1">
                <h2 className="text-xl font-semibold">{judul}</h2>
                <p className="text-sm text-ink-soft">{keterangan}</p>
            </div>
            <div className="grid gap-5 lg:grid-cols-6 lg:gap-6">{children}</div>
        </section>
    );
}

function JudulKartu({ icon: Icon, children }) {
    return (
        <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {children}
        </h3>
    );
}

// Satu baris perbandingan: label, jumlah, dan batang sepanjang persentasenya.
function BarisPersen({ label, jumlah, total, warna = "bg-brand-600", tampilkanPersen = false }) {
    return (
        <>
            <span className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate">{label}</span>
                    {tampilkanPersen && (
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                            {persen(jumlah, total)}%
                        </span>
                    )}
                </span>
                <span className="font-semibold">{jumlah}</span>
            </span>
            <span className="mt-1 block h-2 rounded-full bg-mist">
                <span className={`block h-2 rounded-full ${warna}`} style={{ width: `${persen(jumlah, total)}%` }} />
            </span>
        </>
    );
}

function TautanKartu({ href, children }) {
    return (
        <Link href={href} className="mt-auto flex items-center gap-1.5 self-start pt-4 text-sm font-semibold text-brand-600">
            {children} <ArrowRight className="size-4" />
        </Link>
    );
}

export default async function AdminPage() {
    await wajibLogin("admin");

    const [{ pengguna, tugas, saran }, rincian, { daftar }] = await Promise.all([
        ambilStatistikAdmin(),
        ambilRincianAdmin(),
        ambilDaftarSaran({ batas: 3 }),
    ]);
    const { bulanan, keaktifan, lamaTidakMasuk, jenisSaran } = rincian;

    const dataBulan = bulanan.map((item, i) => ({
        label: formatKalender(`${item.bulan}-01`, { month: "short" }),
        jumlah: item.jumlah,
        fill: i === bulanan.length - 1 ? "var(--color-sun)" : "var(--color-brand-600)",
    }));
    const bulanIni = bulanan.at(-1).jumlah;
    const bulanLalu = bulanan.at(-2).jumlah;

    const barisKeaktifan = [
        { label: "Login 7 hari terakhir", jumlah: keaktifan.minggu },
        { label: "Login 8–30 hari lalu", jumlah: keaktifan.bulan, warna: "bg-sun" },
        { label: "Tidak login lebih dari 30 hari", jumlah: keaktifan.lama, warna: "bg-coral" },
        { label: "Belum pernah login", jumlah: keaktifan.belum, warna: "bg-status-belum" },
        { label: "Dinonaktifkan", jumlah: keaktifan.nonaktif, warna: "bg-status-terlambat" },
    ];

    return (
        <div className="space-y-10 pb-4">
            <section className="grid gap-4 grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan">
                <KartuAngka
                    icon={Users}
                    judul="Total pengguna"
                    angka={pengguna.total}
                    keterangan={`${pengguna.aktif} aktif · ${pengguna.total - pengguna.aktif} nonaktif`}
                    href="/admin/pengguna"
                    warna="bg-brand-900 text-white shadow-card"
                />
                <KartuAngka
                    icon={UserPlus}
                    judul="Pengguna baru"
                    angka={pengguna.baru}
                    keterangan="30 hari terakhir"
                    warna="bg-sun shadow-card"
                />
                <KartuAngka
                    icon={UserCheck}
                    judul="Login minggu ini"
                    angka={keaktifan.minggu}
                    keterangan={`${persen(keaktifan.minggu, pengguna.aktif)}% dari akun aktif`}
                    warna="bg-mint shadow-card"
                />
                <KartuAngka
                    icon={ListChecks}
                    judul="Tugas aktif"
                    angka={tugas.total}
                    keterangan={`${persen(tugas.selesai, tugas.total)}% sudah selesai`}
                />
            </section>

            <Bagian judul="Pengguna" keterangan="Pertumbuhan akun dan seberapa sering dipakai.">
                <Card className="flex min-w-0 flex-col lg:col-span-3">
                    <JudulKartu icon={ChartColumn}>Pendaftaran per bulan</JudulKartu>
                    <p className="text-sm text-ink-soft">
                        Bulan ini {bulanIni} akun, bulan lalu {bulanLalu}.
                    </p>
                    <div className="relative mt-4 min-h-56 flex-1">
                        <div className="absolute inset-0">
                            <GrafikBatang data={dataBulan} warnaTeks="var(--color-ink-soft)" nama="Akun baru" />
                        </div>
                    </div>
                </Card>

                <Card className="flex min-w-0 flex-col lg:col-span-3">
                    <JudulKartu icon={ChartPie}>Keaktifan akun</JudulKartu>
                    <ul className="mt-4 space-y-4">
                        {barisKeaktifan.map((item) => (
                            <li key={item.label}>
                                <BarisPersen {...item} total={pengguna.total} />
                            </li>
                        ))}
                    </ul>

                    {lamaTidakMasuk.length > 0 && (
                        <div className="mt-5 rounded-2xl bg-coral-soft p-4">
                            <h4 className="text-sm font-semibold">Paling lama tidak masuk</h4>
                            <ul className="mt-2 space-y-1 text-sm">
                                {lamaTidakMasuk.map((akun) => (
                                    <li key={akun.id_pengguna} className="flex justify-between gap-3">
                                        <span className="truncate">{akun.nama}</span>
                                        <span className="shrink-0 text-ink-soft">
                                            {akun.belum_pernah ? "belum pernah" : `${akun.hari} hari`}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <TautanKartu href="/admin/pengguna">Kelola pengguna</TautanKartu>
                </Card>
            </Bagian>

            <Bagian judul="Saran" keterangan="Masukan dari pengguna yang perlu ditinjau.">
                <Card className="flex min-w-0 flex-col lg:col-span-4">
                    <JudulKartu icon={MessageSquareText}>Saran terbaru</JudulKartu>
                    {daftar.length === 0 && <p className="mt-4 text-sm text-ink-soft">Belum ada saran.</p>}
                    <ul className="mt-4 space-y-3">
                        {daftar.map((item) => (
                            <li key={item.id_saran}>
                                <KartuSaran saran={item} potong="line-clamp-2" warna="bg-mist" />
                            </li>
                        ))}
                    </ul>
                    <TautanKartu href="/admin/saran">Semua saran</TautanKartu>
                </Card>

                <Card warna="bg-sun-soft shadow-card" className="flex min-w-0 flex-col lg:col-span-2">
                    <JudulKartu icon={ChartPie}>Menurut jenis</JudulKartu>
                    <p className="text-sm text-ink-soft">{saran.total} saran masuk.</p>
                    <ul className="mt-4 space-y-4">
                        {DAFTAR_JENIS_SARAN.map((jenis) => (
                            <li key={jenis}>
                                <Link href={`/admin/saran?jenis=${jenis}`} className="block rounded-xl bg-paper p-3 hover:bg-mint">
                                    <BarisPersen
                                        label={jenis}
                                        jumlah={jenisSaran.find((item) => item.jenis === jenis)?.jumlah ?? 0}
                                        total={saran.total}
                                        tampilkanPersen
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-auto pt-6">
                        <Link
                            href="/admin/saran?filter=menarik"
                            className="group flex items-center gap-3 rounded-2xl bg-sun p-4 hover:opacity-90"
                        >
                            <Bookmark className="size-6 shrink-0" fill="currentColor" aria-hidden="true" />
                            <span className="min-w-0 flex-1 text-sm font-semibold">Total ditandai menarik</span>
                            <span className="text-3xl font-bold">{saran.menarik}</span>
                            <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                </Card>
            </Bagian>
        </div>
    );
}
