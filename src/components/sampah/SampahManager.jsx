"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Folder, RotateCcw, Search, Trash2 } from "lucide-react";
import BarAksiMassal from "@/components/BarAksiMassal";
import KontrolPilih from "@/components/KontrolPilih";
import Nonaktif from "@/components/Nonaktif";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import MenuUrutkan from "@/components/MenuUrutkan";
import StatusBadge from "@/components/StatusBadge";
import TombolPulihkan from "@/components/sampah/TombolPulihkan";
import { useToast } from "@/components/layout/ToastProvider";
import useModePilih from "@/hooks/useModePilih";
import useTersimpan from "@/hooks/useTersimpan";
import { formatTanggal, formatWaktu } from "@/lib/date";
import { kirimJson } from "@/lib/kirimJson";
import { formatLetak } from "@/lib/letak";
import { cekUrutan, urutkanDaftar } from "@/lib/urutan";

const PILIHAN_URUTAN = [
    { kunci: "nama", label: "Nama" },
    { kunci: "dihapus", label: "Tanggal dihapus" },
    { kunci: "letak", label: "Letak asal" },
];

const BAWAAN_URUTAN = { kunci: "nama", arah: "asc" };
const KUNCI_URUTAN = PILIHAN_URUTAN.map((pilihan) => pilihan.kunci);

// Nilai yang dibandingkan untuk tiap pilihan urutan. Satu pilihan berlaku untuk kedua tabel sekaligus.
const NILAI_KATEGORI = {
    nama: (kategori) => kategori.nama,
    dihapus: (kategori) => kategori.dihapus_pada,
    letak: (kategori) => kategori.folder_asal,
};

const NILAI_TUGAS = {
    nama: (tugas) => tugas.judul,
    dihapus: (tugas) => tugas.dihapus_pada,
    letak: (tugas) => formatLetak(tugas.nama_folder, tugas.nama_kategori),
};

// Kolom tabel di layar lebar (xl ke atas). Di layar lebih kecil, tiap baris menjadi blok bertumpuk dengan label.
const KOLOM_KATEGORI = "xl:grid-cols-[minmax(0,1fr)_minmax(0,10rem)_11rem_10rem_17rem]";
const KOLOM_TUGAS = "xl:grid-cols-[minmax(0,1fr)_minmax(0,14rem)_7rem_7rem_9rem_7.5rem]";

const GAYA_HEADER =
    "hidden items-center gap-4 border-b border-line px-6 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-ink-soft uppercase xl:grid";
const GAYA_BARIS = "grid grid-cols-2 items-center gap-x-4 gap-y-3 border-b border-line px-6 py-4 last:border-b-0";

// Satu sel tabel. Labelnya hanya tampil di layar kecil (di layar lebar sudah ada header tabel).
function Sel({ label, className = "", children }) {
    return (
        <div className={`min-w-0 ${className}`}>
            <span className="mb-1 block text-xs text-ink-soft xl:hidden">{label}</span>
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

// Header kolom pertama. Saat mode pilih, ada kotak "pilih semua" untuk satu tabel.
function HeaderPilihSemua({ aktif, terpilih, total, onPilihSemua, children }) {
    if (!aktif) {
        return <span>{children}</span>;
    }

    return (
        <label className="flex cursor-pointer items-center gap-3">
            <Checkbox
                checked={total > 0 && terpilih === total}
                indeterminate={terpilih > 0 && terpilih < total}
                onChange={onPilihSemua}
                label={`Pilih semua ${children.toLowerCase()}`}
            />
            {children}
        </label>
    );
}

// Isi halaman /sampah: pencarian, pengurutan, tabel kategori dan tugas terhapus, serta aksi massal.
// Pencarian dan pengurutan berlaku untuk kedua tabel sekaligus. Data datang dari halaman (server);
// setelah aksi berhasil, router.refresh() mengambilnya lagi.
export default function SampahManager({ daftarKategori, daftarTugas }) {
    const router = useRouter();
    const { showToast } = useToast();

    const [cari, setCari] = useState("");
    const [memproses, setMemproses] = useState(false);
    const [hapusTerbuka, setHapusTerbuka] = useState(false);
    const [konfirmasiKosong, setKonfirmasiKosong] = useState(false);

    // Pilihan urutan diingat di browser, jadi tidak kembali ke bawaan saat pindah halaman.
    const [urutan, ubahUrutan] = useTersimpan("urutan:sampah", BAWAAN_URUTAN, {
        cekSah: cekUrutan(KUNCI_URUTAN),
    });

    const kataKunci = cari.trim().toLowerCase();

    const kategoriTampil = urutkanDaftar(
        daftarKategori.filter((kategori) => kategori.nama.toLowerCase().includes(kataKunci)),
        NILAI_KATEGORI[urutan.kunci],
        urutan.arah,
        (kategori) => kategori.nama
    );

    const tugasTampil = urutkanDaftar(
        daftarTugas.filter((tugas) => tugas.judul.toLowerCase().includes(kataKunci)),
        NILAI_TUGAS[urutan.kunci],
        urutan.arah,
        (tugas) => tugas.judul
    );

    // Dua tabel berbagi satu mode pilih, jadi kuncinya diberi awalan agar id tidak bentrok.
    const kunciKategori = kategoriTampil.map((item) => `kategori-${item.id_kategori}`);
    const kunciTugas = tugasTampil.map((item) => `tugas-${item.id_tugas}`);
    const mode = useModePilih([...kunciKategori, ...kunciTugas]);

    const idKategoriDipilih = kategoriTampil
        .map((item) => item.id_kategori)
        .filter((id) => mode.terpilih(`kategori-${id}`));
    const idTugasDipilih = tugasTampil.map((item) => item.id_tugas).filter((id) => mode.terpilih(`tugas-${id}`));
    const jumlahDipilih = mode.dipilih.length;

    // Tugas yang ikut terhapus bersama kategori tidak ada di daftarTugas, tapi tetap ikut dihitung.
    const jumlahTugasIkut = daftarKategori.reduce((total, kategori) => total + kategori.jumlah_tugas, 0);
    const jumlahTugasTotal = daftarTugas.length + jumlahTugasIkut;

    // Pesan konfirmasi hapus permanen. Menyebut tugas lain yang ikut hilang karena kategorinya dihapus.
    function buatPesanHapus() {
        const kategoriDihapus = new Set(idKategoriDipilih);
        const tugasIkutKategori = kategoriDipilih().reduce((total, kategori) => total + kategori.jumlah_tugas, 0);
        const tugasLain = daftarTugas.filter(
            (tugas) => kategoriDihapus.has(tugas.id_kategori) && !idTugasDipilih.includes(tugas.id_tugas)
        ).length;

        const jumlahTugas = idTugasDipilih.length + tugasIkutKategori + tugasLain;
        const bagian = [];

        if (idKategoriDipilih.length > 0) {
            bagian.push(`${idKategoriDipilih.length} kategori`);
        }

        if (jumlahTugas > 0) {
            bagian.push(`${jumlahTugas} tugas`);
        }

        let pesan = `${bagian.join(" dan ")} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`;

        if (tugasLain > 0) {
            pesan += ` Termasuk ${tugasLain} tugas di "Tugas terhapus" yang tidak kamu pilih, karena tugasnya berada di kategori yang dihapus.`;
        }

        return pesan;
    }

    function kategoriDipilih() {
        return kategoriTampil.filter((kategori) => idKategoriDipilih.includes(kategori.id_kategori));
    }

    // Memanggil API massal. Jika berhasil, pilihan dikosongkan dan halaman dimuat ulang.
    async function jalankanAksiMassal(method, tutupDialog) {
        setMemproses(true);

        const { ok, data } = await kirimJson("/api/sampah/massal", method, {
            kategori: idKategoriDipilih,
            tugas: idTugasDipilih,
        });
        setMemproses(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        tutupDialog();
        mode.keluar();
        showToast(data.pesan);
        router.refresh();
    }

    async function handleKosongkan() {
        setMemproses(true);

        const { ok, data } = await kirimJson("/api/sampah", "DELETE");
        setMemproses(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        setKonfirmasiKosong(false);
        mode.keluar();
        showToast(data.pesan);
        router.refresh();
    }

    // Properti baris tabel. Saat mode pilih, klik di mana saja pada baris memilihnya.
    function propsBaris(kunci, kolom) {
        const dipilih = mode.terpilih(kunci);

        return {
            onClick: mode.aktif ? () => mode.pilih(kunci, !dipilih) : undefined,
            className: `${GAYA_BARIS} ${kolom} first:rounded-t-card last:rounded-b-card ${
                mode.aktif ? "cursor-pointer" : ""
            } ${dipilih ? "bg-brand-50" : ""}`,
        };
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

    const pesanTidakCocok = kataKunci ? "Tidak ada yang cocok dengan pencarian." : null;

    return (
        <div className="space-y-8">
            <div className="space-y-4">
                <p className="text-ink-soft">
                    {daftarKategori.length} kategori dan {jumlahTugasTotal} tugas di sampah
                </p>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative w-full sm:max-w-sm sm:flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-4 size-[1.125rem] -translate-y-1/2 text-ink-soft" />

                        <input
                            type="text"
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                            placeholder="Cari di sampah..."
                            aria-label="Cari di sampah"
                            className="w-full rounded-full border border-line bg-paper py-2.5 pr-4 pl-11 text-sm placeholder:text-ink-soft/70 focus:border-brand-500 focus:outline-none"
                        />
                    </div>

                    <div className="flex w-full flex-wrap items-center gap-3 sm:ml-auto sm:w-auto">
                        <KontrolPilih mode={mode} />

                        <div className="ml-auto flex items-center gap-3">
                            <MenuUrutkan pilihan={PILIHAN_URUTAN} urutan={urutan} onUbah={ubahUrutan} />

                            <button
                                type="button"
                                onClick={() => setKonfirmasiKosong(true)}
                                aria-label="Kosongkan sampah"
                                title="Kosongkan sampah"
                                className="inline-flex h-[2.625rem] min-w-[2.625rem] items-center justify-center gap-1.5 rounded-full border border-line bg-status-terlambat text-xs font-semibold text-white transition-colors hover:opacity-85 sm:px-3.5"
                            >
                                <Trash2 className="size-4" />
                                <span className="hidden sm:inline">Kosongkan sampah</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <BagianSampah
                judul="Kategori terhapus"
                jumlah={kategoriTampil.length}
                pesanKosong={pesanTidakCocok ?? "Tidak ada kategori di sampah."}
            >
                <div className={`${GAYA_HEADER} ${KOLOM_KATEGORI}`}>
                    <HeaderPilihSemua
                        aktif={mode.aktif}
                        terpilih={idKategoriDipilih.length}
                        total={kategoriTampil.length}
                        onPilihSemua={(nilai) => mode.pilihSemua(nilai, kunciKategori)}
                    >
                        Kategori
                    </HeaderPilihSemua>
                    <span>Folder asal</span>
                    <span>Tugas ikut terhapus</span>
                    <span>Dihapus</span>
                    <span />
                </div>

                {kategoriTampil.map((kategori) => (
                    <div key={kategori.id_kategori} {...propsBaris(`kategori-${kategori.id_kategori}`, KOLOM_KATEGORI)}>
                        <div className="col-span-2 flex min-w-0 items-center gap-3 xl:col-span-1">
                            {mode.aktif && (
                                <Checkbox
                                    checked={mode.terpilih(`kategori-${kategori.id_kategori}`)}
                                    onChange={(nilai) => mode.pilih(`kategori-${kategori.id_kategori}`, nilai)}
                                    label={`Pilih kategori ${kategori.nama}`}
                                />
                            )}

                            <span
                                className="grid size-10 shrink-0 place-items-center rounded-xl text-white"
                                style={{ backgroundColor: kategori.warna }}
                            >
                                <Folder className="size-5" />
                            </span>

                            <Nonaktif aktif={mode.aktif} redup={false} className="flex min-w-0">
                                <Link
                                    href={`/sampah/kategori/${kategori.id_kategori}`}
                                    title={kategori.nama}
                                    className="truncate font-semibold hover:text-brand-600"
                                >
                                    {kategori.nama}
                                </Link>
                            </Nonaktif>
                        </div>

                        <Sel label="Folder asal">
                            {kategori.folder_asal ? (
                                <span className="block truncate text-sm" title={kategori.folder_asal}>
                                    {kategori.folder_asal}
                                </span>
                            ) : (
                                <span className="text-sm text-ink-soft">Tanpa folder</span>
                            )}
                        </Sel>

                        <Sel label="Tugas ikut terhapus">
                            <span className="text-sm">{kategori.jumlah_tugas} tugas</span>
                        </Sel>

                        <Sel label="Dihapus">
                            <span className="text-sm">{formatWaktu(kategori.dihapus_pada)}</span>
                        </Sel>

                        <Nonaktif aktif={mode.aktif} className="col-span-2 flex items-center gap-2 xl:col-span-1 xl:justify-between">
                            <Link
                                href={`/sampah/kategori/${kategori.id_kategori}`}
                                className="inline-flex items-center gap-1 rounded-control px-3.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-mint hover:text-brand-600"
                            >
                                Lihat tugas
                                <ChevronRight className="size-4" />
                            </Link>

                            <TombolPulihkan jenis="kategori" id={kategori.id_kategori} gabung={kategori.bisa_digabung} />
                        </Nonaktif>
                    </div>
                ))}
            </BagianSampah>

            <BagianSampah
                judul="Tugas terhapus"
                jumlah={tugasTampil.length}
                pesanKosong={pesanTidakCocok ?? "Tidak ada tugas yang dihapus sendiri."}
            >
                <div className={`${GAYA_HEADER} ${KOLOM_TUGAS}`}>
                    <HeaderPilihSemua
                        aktif={mode.aktif}
                        terpilih={idTugasDipilih.length}
                        total={tugasTampil.length}
                        onPilihSemua={(nilai) => mode.pilihSemua(nilai, kunciTugas)}
                    >
                        Tugas
                    </HeaderPilihSemua>
                    <span>Letak asal</span>
                    <span>Deadline</span>
                    <span>Status</span>
                    <span>Dihapus</span>
                    <span />
                </div>

                {tugasTampil.map((tugas) => {
                    const letak = formatLetak(tugas.nama_folder, tugas.nama_kategori);

                    return (
                        <div key={tugas.id_tugas} {...propsBaris(`tugas-${tugas.id_tugas}`, KOLOM_TUGAS)}>
                            <div className="col-span-2 flex min-w-0 items-center gap-3 xl:col-span-1">
                                {mode.aktif && (
                                    <Checkbox
                                        checked={mode.terpilih(`tugas-${tugas.id_tugas}`)}
                                        onChange={(nilai) => mode.pilih(`tugas-${tugas.id_tugas}`, nilai)}
                                        label={`Pilih tugas ${tugas.judul}`}
                                    />
                                )}

                                <p className="truncate font-semibold" title={tugas.judul}>
                                    {tugas.judul}
                                </p>
                            </div>

                            <Sel label="Letak asal">
                                <div className="flex items-center gap-2">
                                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: tugas.warna }} />
                                    <span className="truncate text-sm" title={letak}>
                                        {letak}
                                    </span>
                                </div>

                                {tugas.kategori_terhapus && (
                                    <span className="mt-0.5 block pl-4.5 text-xs text-status-terlambat">Kategori di sampah</span>
                                )}
                            </Sel>

                            <Sel label="Deadline">
                                <span className="text-sm">{formatTanggal(tugas.deadline)}</span>
                            </Sel>

                            <Sel label="Status">
                                <StatusBadge status={tugas.status} />
                            </Sel>

                            <Sel label="Dihapus">
                                <span className="text-sm">{formatWaktu(tugas.dihapus_pada)}</span>
                            </Sel>

                            <Nonaktif aktif={mode.aktif} className="col-span-2 xl:col-span-1 xl:justify-self-end">
                                <TombolPulihkan jenis="tugas" id={tugas.id_tugas} />
                            </Nonaktif>
                        </div>
                    );
                })}
            </BagianSampah>

            {mode.aktif && (
                <BarAksiMassal
                    teks={
                        jumlahDipilih > 0
                            ? [
                                  idKategoriDipilih.length > 0 && `${idKategoriDipilih.length} kategori`,
                                  idTugasDipilih.length > 0 && `${idTugasDipilih.length} tugas`,
                              ]
                                  .filter(Boolean)
                                  .join(" dan ")
                                  .concat(" dipilih")
                            : "Belum ada yang dipilih"
                    }
                    onBatal={mode.keluar}
                >
                    <Button
                        variant="secondary"
                        size="sm"
                        icon={RotateCcw}
                        disabled={jumlahDipilih === 0}
                        loading={memproses}
                        onClick={() => jalankanAksiMassal("POST", () => {})}
                    >
                        Pulihkan
                    </Button>
                    <Button variant="danger" size="sm" disabled={jumlahDipilih === 0} icon={Trash2} onClick={() => setHapusTerbuka(true)}>
                        Hapus permanen
                    </Button>
                </BarAksiMassal>
            )}

            <ConfirmDialog
                open={hapusTerbuka}
                title="Hapus permanen?"
                message={hapusTerbuka ? buatPesanHapus() : ""}
                confirmLabel="Hapus permanen"
                loading={memproses}
                onConfirm={() => jalankanAksiMassal("DELETE", () => setHapusTerbuka(false))}
                onCancel={() => setHapusTerbuka(false)}
            />

            <ConfirmDialog
                open={konfirmasiKosong}
                title="Kosongkan sampah?"
                message={`${daftarKategori.length} kategori dan ${jumlahTugasTotal} tugas akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
                confirmLabel="Kosongkan"
                loading={memproses}
                onConfirm={handleKosongkan}
                onCancel={() => setKonfirmasiKosong(false)}
            />
        </div>
    );
}
