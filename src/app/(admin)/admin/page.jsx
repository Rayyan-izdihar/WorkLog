import Link from "next/link";
import { ArrowRight, Bookmark, ListChecks, MessageSquareText, UserCheck, UserPlus, Users } from "lucide-react";
import KartuAngka from "@/components/admin/KartuAngka";
import Card from "@/components/Card";
import KartuSaran from "@/components/saran/KartuSaran";
import { wajibLogin } from "@/lib/auth";
import { ambilStatistikAdmin } from "@/lib/admin";
import { ambilDaftarSaran } from "@/lib/saran";

export default async function AdminPage() {
    await wajibLogin("admin");

    const [{ pengguna, tugas, saran }, { daftar }] = await Promise.all([
        ambilStatistikAdmin(),
        ambilDaftarSaran({ batas: 5 }),
    ]);
    const persenSelesai = tugas.total === 0 ? 0 : Math.round((tugas.selesai / tugas.total) * 100);

    return (
        <div className="grid items-start gap-6 pb-4 xl:grid-cols-[3fr_2fr]">
            <div className="grid gap-5 sm:grid-cols-2">
                <KartuAngka
                    icon={Users}
                    judul="Total pengguna"
                    angka={pengguna.total}
                    keterangan={`${pengguna.aktif} aktif · ${pengguna.total - pengguna.aktif} nonaktif`}
                />
                <KartuAngka icon={UserPlus} judul="Pengguna baru" angka={pengguna.baru} keterangan="30 hari terakhir" />
                <KartuAngka icon={UserCheck} judul="Pengguna masuk" angka={pengguna.masuk} keterangan="Login 7 hari terakhir" />
                <KartuAngka icon={ListChecks} judul="Tugas aktif" angka={tugas.total} keterangan={`${persenSelesai}% selesai`} />
                <KartuAngka
                    icon={MessageSquareText}
                    judul="Saran masuk"
                    angka={saran.total}
                    keterangan={
                        <span className="flex items-center gap-1">
                            <Bookmark className="size-4" fill="currentColor" aria-hidden="true" />
                            {saran.menarik} ditandai menarik
                        </span>
                    }
                    warna="bg-sun-soft shadow-card"
                    className="sm:col-span-2"
                />
            </div>

            <Card>
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">Saran terbaru</h2>
                    <Link href="/admin/saran" className="flex items-center gap-1 text-sm font-semibold text-brand-600">
                        Semua <ArrowRight className="size-4" />
                    </Link>
                </div>

                {daftar.length === 0 && <p className="mt-4 text-sm text-ink-soft">Belum ada saran.</p>}

                <ul className="mt-4 space-y-3">
                    {daftar.map((item) => (
                        <li key={item.id_saran}>
                            <KartuSaran saran={item} potong="line-clamp-2" warna="bg-mist" />
                        </li>
                    ))}
                </ul>
            </Card>
        </div>
    );
}
