"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, Folder, Plus } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Button from "@/components/Button";
import Card from "@/components/Card";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { useToast } from "@/components/layout/ToastProvider";
import FormTugas from "@/components/tugas/FormTugas";
import TugasTabel from "@/components/tugas/TugasTabel";
import { kirimJson } from "@/lib/kirimJson";

const FILTER_STATUS = ["Semua", "Belum", "Proses", "Selesai"];

// Mengatur seluruh isi halaman /kategori/[id]: info kategori, filter dan urutan,
// tabel tugas, pop-up tambah/edit, dan konfirmasi hapus.
// Filter dan urutan dikerjakan di sini (di browser), karena jumlah tugas per kategori kecil.
export default function TugasManager({ kategori, daftarTugas, daftarKategori }) {
    const router = useRouter();
    const { showToast } = useToast();

    // null = pop-up tertutup, "new" = tambah tugas, objek tugas = edit tugas
    const [formTarget, setFormTarget] = useState(null);
    const [tugasDihapus, setTugasDihapus] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [filterStatus, setFilterStatus] = useState("Semua");
    const [urutan, setUrutan] = useState("deadline");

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

    const tugasTampil = daftarTugas
        .filter((tugas) => filterStatus === "Semua" || tugas.status === filterStatus)
        .sort((a, b) =>
            urutan === "terbaru" ? b.id_tugas - a.id_tugas : a.deadline.localeCompare(b.deadline) || a.id_tugas - b.id_tugas
        );

    const isEditing = formTarget !== null && formTarget !== "new";

    return (
        <div className="space-y-6">
            <Breadcrumb
                items={[
                    { label: "Semua kategori", href: "/kategori" },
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

                        <label className="flex items-center gap-3 text-sm text-ink-soft">
                            Urutkan
                            <select
                                value={urutan}
                                onChange={(e) => setUrutan(e.target.value)}
                                className="cursor-pointer rounded-control border border-line bg-paper px-3 py-2 text-ink focus:border-brand-500 focus:outline-none"
                            >
                                <option value="deadline">Deadline terdekat</option>
                                <option value="terbaru">Terbaru dibuat</option>
                            </select>
                        </label>
                    </div>

                    {tugasTampil.length === 0 ? (
                        <EmptyState
                            icon={ClipboardList}
                            title={`Tidak ada tugas berstatus ${filterStatus}`}
                            description="Ubah filter di atas untuk melihat tugas lainnya."
                        />
                    ) : (
                        <TugasTabel daftarTugas={tugasTampil} onEdit={setFormTarget} onHapus={setTugasDihapus} />
                    )}
                </>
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