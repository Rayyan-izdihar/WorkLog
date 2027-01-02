import { redirect } from "next/navigation";
import { Folder } from "lucide-react";
import { query } from "@/lib/db";
import { wajibLogin } from "@/lib/auth";
import { parseId } from "@/lib/respons";
import { formatTanggal, formatWaktu } from "@/lib/format";
import Breadcrumb from "@/components/Breadcrumb";
import StatusBadge from "@/components/StatusBadge";
import LevelBadge from "@/components/tugas/LevelBadge";
import PrioritasBadge from "@/components/tugas/PrioritasBadge";
import TombolPulihkan from "@/components/sampah/TombolPulihkan";

const KOLOM = "lg:grid-cols-[minmax(0,1fr)_7rem_7rem_8rem_8rem_11rem]";

// Detail satu kategori di sampah: daftar tugas yang ikut terhapus bersamanya.
// Tugas di sini hanya bisa dilihat. Memulihkannya berarti memulihkan kategorinya.
export default async function DetailKategoriSampahPage({ params }) {
    const pengguna = await wajibLogin("user");

    const id = parseId((await params).id);

    if (!id) {
        redirect("/sampah");
    }

    // Hanya kategori milik pengguna yang memang ada di sampah.
    const hasilKategori = await query(
        `SELECT k.nama, k.deskripsi, k.warna,
                COALESCE(f.nama, k.nama_folder_asal) AS folder_asal,
                EXISTS (SELECT 1 FROM kategori a
                        WHERE a.id_pengguna = k.id_pengguna AND a.dihapus_pada IS NULL
                          AND LOWER(a.nama) = LOWER(k.nama) AND UPPER(a.warna) = UPPER(k.warna)) AS bisa_digabung,
                TO_CHAR(k.dihapus_pada, 'YYYY-MM-DD HH24:MI') AS dihapus_pada
         FROM kategori k
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE k.id_kategori = $1 AND k.id_pengguna = $2 AND k.dihapus_pada IS NOT NULL`,
        [id, pengguna.id_pengguna]
    );

    const kategori = hasilKategori.rows[0];

    if (!kategori) {
        redirect("/sampah");
    }

    const hasilTugas = await query(
        `SELECT id_tugas, judul, prioritas, level, status,
                TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline,
                TO_CHAR(dihapus_pada, 'YYYY-MM-DD HH24:MI') AS dihapus_pada
         FROM tugas
         WHERE id_kategori = $1 AND id_pengguna = $2
           AND dihapus_pada IS NOT NULL AND dihapus_bersama_kategori = TRUE
         ORDER BY deadline, id_tugas`,
        [id, pengguna.id_pengguna]
    );

    const daftarTugas = hasilTugas.rows;

    return (
        <div className="space-y-6">
            <Breadcrumb
                items={[
                    { label: "Sampah", href: "/sampah" },
                    { label: kategori.nama },
                ]}
            />

            <div className="flex flex-wrap items-center gap-4 rounded-card bg-paper p-6 shadow-card">
                <span
                    className="grid size-14 shrink-0 place-items-center rounded-2xl text-white"
                    style={{ backgroundColor: kategori.warna }}
                >
                    <Folder className="size-6" />
                </span>

                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-xl font-semibold" title={kategori.nama}>
                        {kategori.nama}
                    </h2>

                    {kategori.deskripsi && <p className="mt-1 text-ink-soft">{kategori.deskripsi}</p>}

                    <p className="mt-1 text-sm text-ink-soft">
                        Folder asal: {kategori.folder_asal ?? "Tanpa folder"} · Dihapus {formatWaktu(kategori.dihapus_pada)} ·{" "}
                        {daftarTugas.length} tugas ikut terhapus
                    </p>
                </div>

                <TombolPulihkan
                    jenis="kategori"
                    id={id}
                    gabung={kategori.bisa_digabung}
                    bukaKategori
                    label={kategori.bisa_digabung ? "Gabungkan kategori" : "Pulihkan kategori"}
                    size="md"
                />
            </div>

            <section className="space-y-3">
                <div>
                    <h2 className="text-lg font-semibold">
                        Tugas yang ikut terhapus <span className="text-ink-soft">({daftarTugas.length})</span>
                    </h2>
                    <p className="text-sm text-ink-soft">
                        Tugas ini kembali bersamaan saat kategorinya dipulihkan atau digabungkan, dan tidak bisa dipulihkan satu per satu.
                    </p>
                </div>

                <div className="rounded-card bg-paper shadow-card">
                    {daftarTugas.length === 0 ? (
                        <p className="px-6 py-8 text-center text-ink-soft">Kategori ini tidak punya tugas saat dihapus.</p>
                    ) : (
                        <>
                            <div
                                className={`hidden gap-4 border-b border-line px-6 py-3 text-xs font-semibold tracking-wide text-ink-soft uppercase lg:grid ${KOLOM}`}
                            >
                                <span>Tugas</span>
                                <span className="text-center">Prioritas</span>
                                <span className="text-center">Level</span>
                                <span>Deadline</span>
                                <span className="text-center">Status</span>
                                <span>Dihapus</span>
                            </div>

                            {daftarTugas.map((tugas) => (
                                <div
                                    key={tugas.id_tugas}
                                    className={`grid grid-cols-2 items-center gap-x-4 gap-y-3 border-b border-line px-6 py-4 last:border-b-0 ${KOLOM}`}
                                >
                                    <p className="col-span-2 truncate font-semibold lg:col-span-1" title={tugas.judul}>
                                        {tugas.judul}
                                    </p>

                                    <div className="lg:flex lg:justify-center">
                                        <PrioritasBadge prioritas={tugas.prioritas} />
                                    </div>

                                    <div className="lg:flex lg:justify-center">
                                        <LevelBadge level={tugas.level} />
                                    </div>

                                    <span className="text-sm">{formatTanggal(tugas.deadline)}</span>

                                    <div className="lg:flex lg:justify-center">
                                        <StatusBadge status={tugas.status} />
                                    </div>

                                    <span className="text-sm">{formatWaktu(tugas.dihapus_pada)}</span>
                                </div>
                            ))}
                        </>
                    )}
                </div>
            </section>
        </div>
    );
}
