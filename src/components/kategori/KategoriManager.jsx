"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FolderPlus, Plus } from "lucide-react";
import Button from "@/components/Button";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { useToast } from "@/components/layout/ToastProvider";
import KategoriCard from "@/components/kategori/KategoriCard";
import FormKategori from "@/components/kategori/FromKategori";

// Mengatur seluruh isi halaman /kategori: daftar kartu, pop-up tambah/edit, dan konfirmasi hapus.
// Data kategori datang dari halaman (server). Setelah tambah, edit, atau hapus berhasil,
// router.refresh() mengambil ulang data itu.
export default function KategoriManager({ daftarKategori }) {
    const router = useRouter();
    const { showToast } = useToast();

    // null = pop-up tertutup, "new" = tambah kategori, objek kategori = edit kategori
    const [formTarget, setFormTarget] = useState(null);
    const [kategoriDihapus, setKategoriDihapus] = useState(null);
    const [deleting, setDeleting] = useState(false);

    function handleSaved(pesan) {
        setFormTarget(null);
        showToast(pesan);
        router.refresh();
    }

    async function handleHapusKategori() {
        setDeleting(true);

        try {
            const response = await fetch(`/api/kategori/${kategoriDihapus.id_kategori}`, { method: "DELETE" });
            const data = await response.json();

            if (!response.ok) {
                showToast(data.pesan, "error");
                return;
            }

            setKategoriDihapus(null);
            showToast(data.pesan);
            router.refresh();
        } catch {
            showToast("Tidak dapat terhubung ke server", "error");
        } finally {
            setDeleting(false);
        }
    }

    const isEditing = formTarget !== null && formTarget !== "new";

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-ink-soft">
                    {daftarKategori.length > 0 ? `${daftarKategori.length} kategori aktif` : "Belum ada kategori"}
                </p>

                <Button icon={Plus} onClick={() => setFormTarget("new")}>
                    Tambah kategori
                </Button>
            </div>

            {daftarKategori.length === 0 ? (
                <EmptyState
                    icon={FolderPlus}
                    title="Belum ada kategori"
                    description="Kategori adalah kelompok untuk tugas-tugasmu, misalnya Tugas Semester 1 atau Task Kantor. Buat yang pertama untuk mulai mencatat."
                >
                    <Button icon={Plus} onClick={() => setFormTarget("new")}>
                        Buat kategori pertama
                    </Button>
                </EmptyState>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {daftarKategori.map((kategori) => (
                        <KategoriCard
                            key={kategori.id_kategori}
                            kategori={kategori}
                            onEdit={setFormTarget}
                            onHapus={setKategoriDihapus}
                        />
                    ))}
                </div>
            )}

            <Modal
                open={formTarget !== null}
                onClose={() => setFormTarget(null)}
                title={isEditing ? "Edit kategori" : "Tambah kategori"}
            >
                {formTarget !== null && (
                    <FormKategori
                        kategori={isEditing ? formTarget : null}
                        onSaved={handleSaved}
                        onCancel={() => setFormTarget(null)}
                    />
                )}
            </Modal>

            <ConfirmDialog
                open={kategoriDihapus !== null}
                title="Hapus kategori?"
                message={
                    kategoriDihapus
                        ? `Kategori "${kategoriDihapus.nama}" beserta ${kategoriDihapus.total} tugas di dalamnya akan dipindahkan ke sampah. Kamu masih bisa memulihkannya dari halaman Sampah.`
                        : ""
                }
                loading={deleting}
                onConfirm={handleHapusKategori}
                onCancel={() => setKategoriDihapus(null)}
            />
        </div>
    );
}