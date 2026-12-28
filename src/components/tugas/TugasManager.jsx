"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, Folder, FolderInput, Plus, Trash2 } from "lucide-react";
import BarAksiMassal from "@/components/BarAksiMassal";
import KontrolPilih from "@/components/KontrolPilih";
import Breadcrumb from "@/components/Breadcrumb";
import Button from "@/components/Button";
import Card from "@/components/Card";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import MenuUrutkan from "@/components/MenuUrutkan";
import Modal from "@/components/Modal";
import { useToast } from "@/components/layout/ToastProvider";
import FormPindahTugas from "@/components/tugas/FormPindahTugas";
import FormTugas from "@/components/tugas/FormTugas";
import TugasTabel from "@/components/tugas/TugasTabel";
import useModePilih from "@/hooks/useModePilih";
import useUrutan from "@/hooks/useUrutan";
import { kirimJson } from "@/lib/kirimJson";
import { urutkanDaftar } from "@/lib/urutan";

const FILTER_STATUS = ["Semua", "Belum", "Proses", "Selesai"];

const PILIHAN_URUTAN = [
    { kunci: "deadline", label: "Deadline" },
    { kunci: "judul", label: "Judul" },
    { kunci: "status", label: "Status" },
    { kunci: "dibuat", label: "Tanggal dibuat" },
];

const BAWAAN_URUTAN = { kunci: "deadline", arah: "asc" };
const KUNCI_URUTAN = PILIHAN_URUTAN.map((pilihan) => pilihan.kunci);
const URUTAN_STATUS = { Belum: 0, Proses: 1, Selesai: 2 };

// Nilai yang dibandingkan untuk tiap pilihan urutan. id_tugas dipakai sebagai urutan dibuat (makin besar makin baru).
const AMBIL_NILAI = {
    deadline: (tugas) => tugas.deadline,
    judul: (tugas) => tugas.judul,
    status: (tugas) => URUTAN_STATUS[tugas.status],
    dibuat: (tugas) => tugas.id_tugas,
};

// Mengatur seluruh isi halaman /kategori/[id]: info kategori, filter dan urutan,
// tabel tugas, pop-up tambah/edit, dan konfirmasi hapus.
// Filter dan urutan dikerjakan di sini (di browser), karena jumlah tugas per kategori kecil.
export default function TugasManager({ kategori, daftarTugas, daftarKategori, daftarFolder }) {
    const router = useRouter();
    const { showToast } = useToast();

    // null = pop-up tertutup, "new" = tambah tugas, objek tugas = edit tugas
    const [formTarget, setFormTarget] = useState(null);
    const [tugasDihapus, setTugasDihapus] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [filterStatus, setFilterStatus] = useState("Semua");

    const [pindahTerbuka, setPindahTerbuka] = useState(false);
    const [hapusMassalTerbuka, setHapusMassalTerbuka] = useState(false);
    const [memproses, setMemproses] = useState(false);
    // Pilihan urutan diingat di browser, jadi tidak kembali ke bawaan saat pindah halaman.
    const [urutan, ubahUrutan] = useUrutan("tugas", BAWAAN_URUTAN, KUNCI_URUTAN);

    function handleSaved(pesan) {
        setFormTarget(null);
        showToast(pesan);
        router.refresh();
    }

    async function handleHapusTugas() {
        setDeleting(true);

        const { ok, data } = await kirimJson(`/api/tugas/${tugasDihapus.id_tugas}`, "DELETE");
        setDeleting(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        setTugasDihapus(null);
        showToast(data.pesan);
        router.refresh();
    }

    function hitungStatus(status) {
        return status === "Semua" ? daftarTugas.length : daftarTugas.filter((tugas) => tugas.status === status).length;
    }

    const tugasTampil = urutkanDaftar(
        daftarTugas.filter((tugas) => filterStatus === "Semua" || tugas.status === filterStatus),
        AMBIL_NILAI[urutan.kunci],
        urutan.arah,
        (tugas) => tugas.judul
    );

    // Pilihan massal. Hilang sendiri saat pindah halaman.
    const mode = useModePilih(tugasTampil.map((tugas) => tugas.id_tugas));
    const idDipilih = mode.dipilih;

    // Memanggil API massal. Jika berhasil, pilihan dikosongkan dan halaman dimuat ulang.
    async function jalankanAksiMassal(method, body, tutupDialog) {
        setMemproses(true);

        const { ok, data } = await kirimJson("/api/tugas/massal", method, body);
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

    const isEditing = formTarget !== null && formTarget !== "new";

    return (
        <div className="space-y-6">
            <Breadcrumb
                items={[
                    { label: "Semua kategori", href: "/kategori" },
                    ...(kategori.id_folder
                        ? [{ label: kategori.nama_folder, href: `/kategori?folder=${kategori.id_folder}` }]
                        : []),
                    { label: kategori.nama },
                ]}
            />

            <Card className="flex flex-wrap items-center gap-5">
                <span
                    className="grid size-14 shrink-0 place-items-center rounded-2xl text-white"
                    style={{ backgroundColor: kategori.warna }}
                >
                    <Folder className="size-7" />
                </span>

                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-2xl font-semibold">{kategori.nama}</h2>
                    <p className="mt-1 line-clamp-2 text-ink-soft">{kategori.deskripsi || "Tanpa deskripsi"}</p>
                </div>

                <Button icon={Plus} onClick={() => setFormTarget("new")}>
                    Tambah tugas
                </Button>
            </Card>

            {daftarTugas.length === 0 ? (
                <EmptyState
                    icon={ClipboardList}
                    title="Belum ada tugas di kategori ini"
                    description="Catat tugas pertamamu beserta deadline-nya, supaya tidak ada yang terlewat."
                >
                    <Button icon={Plus} onClick={() => setFormTarget("new")}>
                        Tambah tugas pertama
                    </Button>
                </EmptyState>
            ) : (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div role="group" aria-label="Filter status" className="flex flex-wrap gap-2">
                            {FILTER_STATUS.map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => setFilterStatus(status)}
                                    aria-pressed={filterStatus === status}
                                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                        filterStatus === status
                                            ? "bg-brand-600 text-white"
                                            : "bg-paper text-ink-soft hover:bg-mint hover:text-brand-600"
                                    }`}
                                >
                                    {status} <span className="opacity-70">{hitungStatus(status)}</span>
                                </button>
                            ))}
                        </div>

                        {/* ml-auto menjaga Urutkan tetap di kanan saat baris turun di layar kecil */}
                        <div className="flex w-full flex-wrap items-center gap-3 sm:ml-auto sm:w-auto">
                            <KontrolPilih mode={mode} />
                            <div className="ml-auto">
                                <MenuUrutkan pilihan={PILIHAN_URUTAN} urutan={urutan} onUbah={ubahUrutan} />
                            </div>
                        </div>
                    </div>

                    {tugasTampil.length === 0 ? (
                        <EmptyState
                            icon={ClipboardList}
                            title={`Tidak ada tugas berstatus ${filterStatus}`}
                            description="Ubah filter di atas untuk melihat tugas lainnya."
                        />
                    ) : (
                        <TugasTabel
                            daftarTugas={tugasTampil}
                            mode={mode}
                            onEdit={setFormTarget}
                            onHapus={setTugasDihapus}
                        />
                    )}
                </>
            )}

            {mode.aktif && (
                <BarAksiMassal
                    teks={idDipilih.length > 0 ? `${idDipilih.length} tugas dipilih` : "Belum ada yang dipilih"}
                    onBatal={mode.keluar}
                >
                    <Button variant="secondary" size="sm" disabled={idDipilih.length === 0} icon={FolderInput} onClick={() => setPindahTerbuka(true)}>
                        Pindahkan
                    </Button>
                    <Button variant="danger" size="sm" disabled={idDipilih.length === 0} icon={Trash2} onClick={() => setHapusMassalTerbuka(true)}>
                        Hapus
                    </Button>
                </BarAksiMassal>
            )}

            <Modal
                open={formTarget !== null}
                onClose={() => setFormTarget(null)}
                title={isEditing ? "Edit tugas" : "Tambah tugas"}
            >
                {formTarget !== null && (
                    <FormTugas
                        tugas={isEditing ? formTarget : null}
                        idKategoriAwal={kategori.id_kategori}
                        daftarKategori={daftarKategori}
                        onSaved={handleSaved}
                        onCancel={() => setFormTarget(null)}
                    />
                )}
            </Modal>

            <Modal open={pindahTerbuka} onClose={() => setPindahTerbuka(false)} title="Pindahkan tugas">
                {pindahTerbuka && (
                    <FormPindahTugas
                        jumlah={idDipilih.length}
                        idKategoriAsal={kategori.id_kategori}
                        idFolderAsal={kategori.id_folder}
                        daftarFolder={daftarFolder}
                        daftarKategori={daftarKategori}
                        memproses={memproses}
                        onPindah={(idKategori) =>
                            jalankanAksiMassal("PATCH", { ids: idDipilih, id_kategori: idKategori }, () =>
                                setPindahTerbuka(false)
                            )
                        }
                        onCancel={() => setPindahTerbuka(false)}
                    />
                )}
            </Modal>

            <ConfirmDialog
                open={hapusMassalTerbuka}
                title="Hapus tugas terpilih?"
                message={`${idDipilih.length} tugas akan dipindahkan ke sampah. Kamu masih bisa memulihkannya dari halaman Sampah.`}
                loading={memproses}
                onConfirm={() => jalankanAksiMassal("DELETE", { ids: idDipilih }, () => setHapusMassalTerbuka(false))}
                onCancel={() => setHapusMassalTerbuka(false)}
            />

            <ConfirmDialog
                open={tugasDihapus !== null}
                title="Hapus tugas?"
                message={
                    tugasDihapus
                        ? `Tugas "${tugasDihapus.judul}" akan dipindahkan ke sampah. Kamu masih bisa memulihkannya dari halaman Sampah.`
                        : ""
                }
                loading={deleting}
                onConfirm={handleHapusTugas}
                onCancel={() => setTugasDihapus(null)}
            />
        </div>
    );
}