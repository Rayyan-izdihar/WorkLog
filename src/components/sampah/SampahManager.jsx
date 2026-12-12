"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Folder, Trash2 } from "lucide-react";
import Button from "@/components/Button";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import TombolPulihkan from "@/components/sampah/TombolPulihkan";
import { useToast } from "@/components/layout/ToastProvider";
import { formatTanggal, formatWaktu } from "@/lib/date";
import { kirimJson } from "@/lib/kirimJson";

// Kolom tabel di layar lebar. Di layar kecil, tiap baris menjadi blok bertumpuk dengan label.
const KOLOM_KATEGORI = "md:grid-cols-[minmax(0,1fr)_12rem_10rem_15rem]";
const KOLOM_TUGAS = "md:grid-cols-[minmax(0,1fr)_minmax(0,11rem)_8rem_7.5rem_10rem_8rem]";

const GAYA_HEADER = "hidden gap-4 border-b border-line px-6 py-3 text-xs font-semibold tracking-wide text-ink-soft uppercase md:grid";
const GAYA_BARIS = "grid grid-cols-2 items-center gap-x-4 gap-y-3 border-b border-line px-6 py-4 last:border-b-0";

// Satu sel tabel. Labelnya hanya tampil di layar kecil (di layar lebar sudah ada header tabel).
function Sel({ label, className = "", children }) {
    return (
        <div className={`min-w-0 ${className}`}>
            <span className="mb-1 block text-xs text-ink-soft md:hidden">{label}</span>
            {children}
        </div>
    );
}

// Satu bagian halaman: judul, lalu kotak putih berisi tabel (atau pesan jika kosong).
function BagianSampah({ judul, jumlah, pesanKosong, children }) {
    return (
        <section className="space-y-3">
            <h2 className="text-lg font-semibold">
                {judul} <span className="text-ink-soft">({jumlah})</span>
            </h2>

            <div className="rounded-card bg-paper shadow-card">
                {jumlah === 0 ? <p className="px-6 py-8 text-center text-ink-soft">{pesanKosong}</p> : children}
            </div>
        </section>
    );
}

// Isi halaman /sampah: tabel kategori terhapus, tabel tugas terhapus, dan tombol kosongkan sampah.
// Data datang dari halaman (server). Setelah aksi berhasil, router.refresh() mengambil ulang data itu.
export default function SampahManager({ daftarKategori, daftarTugas }) {
    const router = useRouter();
    const { showToast } = useToast();

    const [konfirmasiKosong, setKonfirmasiKosong] = useState(false);
    const [emptying, setEmptying] = useState(false);

    // Tugas yang ikut terhapus bersama kategori tidak ada di daftarTugas, tapi tetap ikut dihitung.
    const jumlahTugasIkut = daftarKategori.reduce((total, kategori) => total + kategori.jumlah_tugas, 0);
    const jumlahTugasTotal = daftarTugas.length + jumlahTugasIkut;

    async function handleKosongkan() {
        setEmptying(true);

        const { ok, data } = await kirimJson("/api/sampah", "DELETE");
        setEmptying(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        setKonfirmasiKosong(false);
        showToast(data.pesan);
        router.refresh();
    }

    if (daftarKategori.length === 0 && daftarTugas.length === 0) {
        return (
            <EmptyState
                icon={Trash2}
                title="Sampah kosong"
                description="Kategori dan tugas yang kamu hapus akan masuk ke sini dulu, jadi masih bisa dipulihkan."
            />
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-ink-soft">
                    {daftarKategori.length} kategori dan {jumlahTugasTotal} tugas di sampah
                </p>

                <Button variant="danger" icon={Trash2} onClick={() => setKonfirmasiKosong(true)}>
                    Kosongkan sampah
                </Button>
            </div>

            <BagianSampah judul="Kategori terhapus" jumlah={daftarKategori.length} pesanKosong="Tidak ada kategori di sampah.">
                <div className={`${GAYA_HEADER} ${KOLOM_KATEGORI}`}>
                    <span>Kategori</span>
                    <span className="whitespace-nowrap">Tugas ikut terhapus</span>
                    <span>Dihapus</span>
                    <span />
                </div>

                {daftarKategori.map((kategori) => (
                    <div key={kategori.id_kategori} className={`${GAYA_BARIS} ${KOLOM_KATEGORI}`}>
                        <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
                            <span
                                className="grid size-10 shrink-0 place-items-center rounded-xl text-white"
                                style={{ backgroundColor: kategori.warna }}
                            >
                                <Folder className="size-5" />
                            </span>

                            <Link
                                href={`/sampah/kategori/${kategori.id_kategori}`}
                                title={kategori.nama}
                                className="truncate font-semibold hover:text-brand-600"
                            >
                                {kategori.nama}
                            </Link>
                        </div>

                        <Sel label="Tugas ikut terhapus">
                            <span className="text-sm">{kategori.jumlah_tugas} tugas</span>
                        </Sel>

                        <Sel label="Dihapus">
                            <span className="text-sm">{formatWaktu(kategori.dihapus_pada)}</span>
                        </Sel>

                        <div className="col-span-2 flex items-center gap-2 md:col-span-1 md:justify-end">
                            <Link
                                href={`/sampah/kategori/${kategori.id_kategori}`}
                                className="inline-flex items-center gap-1 rounded-control px-3.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-mint hover:text-brand-600"
                            >
                                Lihat tugas
                                <ChevronRight className="size-4" />
                            </Link>

                            <TombolPulihkan jenis="kategori" id={kategori.id_kategori} />
                        </div>
                    </div>
                ))}
            </BagianSampah>

            <BagianSampah judul="Tugas terhapus" jumlah={daftarTugas.length} pesanKosong="Tidak ada tugas yang dihapus sendiri.">
                <div className={`${GAYA_HEADER} ${KOLOM_TUGAS}`}>
                    <span>Tugas</span>
                    <span>Kategori asal</span>
                    <span>Deadline</span>
                    <span className="text-center">Status</span>
                    <span>Dihapus</span>
                    <span />
                </div>

                {daftarTugas.map((tugas) => (
                    <div key={tugas.id_tugas} className={`${GAYA_BARIS} ${KOLOM_TUGAS}`}>
                        <p className="col-span-2 truncate font-semibold md:col-span-1" title={tugas.judul}>
                            {tugas.judul}
                        </p>

                        <Sel label="Kategori asal">
                            <div className="flex items-center gap-2">
                                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: tugas.warna }} />
                                <span className="truncate text-sm" title={tugas.nama_kategori}>
                                    {tugas.nama_kategori}
                                </span>
                            </div>

                            {tugas.kategori_terhapus && <span className="mt-0.5 block pl-4.5 text-xs text-status-terlambat">Kategori di sampah</span>}
                        </Sel>

                        <Sel label="Deadline">
                            <span className="text-sm">{formatTanggal(tugas.deadline)}</span>
                        </Sel>

                        <Sel label="Status" className="md:flex md:justify-center">
                            <StatusBadge status={tugas.status} />
                        </Sel>

                        <Sel label="Dihapus">
                            <span className="text-sm">{formatWaktu(tugas.dihapus_pada)}</span>
                        </Sel>

                        <div className="col-span-2 md:col-span-1 md:justify-self-end">
                            <TombolPulihkan jenis="tugas" id={tugas.id_tugas} />
                        </div>
                    </div>
                ))}
            </BagianSampah>

            <ConfirmDialog
                open={konfirmasiKosong}
                title="Kosongkan sampah?"
                message={`${daftarKategori.length} kategori dan ${jumlahTugasTotal} tugas akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
                confirmLabel="Kosongkan"
                loading={emptying}
                onConfirm={handleKosongkan}
                onCancel={() => setKonfirmasiKosong(false)}
            />
        </div>
    );
}