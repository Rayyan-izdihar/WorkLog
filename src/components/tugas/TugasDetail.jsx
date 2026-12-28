"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Button from "@/components/Button";
import Card from "@/components/Card";
import ConfirmDialog from "@/components/ConfirmDialog";
import Modal from "@/components/Modal";
import { useToast } from "@/components/layout/ToastProvider";
import FormTugas from "@/components/tugas/FormTugas";
import LevelBadge from "@/components/tugas/LevelBadge";
import Linimasa from "@/components/tugas/Linimasa";
import PrioritasBadge from "@/components/tugas/PrioritasBadge";
import StatusSelect from "@/components/tugas/StatusSelect";
import { formatTanggal, formatWaktu } from "@/lib/date";
import { kirimJson } from "@/lib/kirimJson";

// Satu baris keterangan: label di kiri, isi di kanan.
function BarisInfo({ label, children }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-b-0">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="min-w-0 text-right text-sm font-medium">{children}</dd>
        </div>
    );
}

// Isi halaman /tugas/[id]: kiri berisi judul, aksi, deskripsi, dan linimasa; kanan berisi keterangan.
export default function TugasDetail({ tugas }) {
    const router = useRouter();
    const { showToast } = useToast();

    const [formOpen, setFormOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    function handleSaved(pesan) {
        setFormOpen(false);
        showToast(pesan);
        router.refresh();
    }

    async function handleHapusTugas() {
        setDeleting(true);

        const { ok, data } = await kirimJson(`/api/tugas/${tugas.id_tugas}`, "DELETE");
        setDeleting(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        showToast(data.pesan);
        router.push(`/kategori/${tugas.id_kategori}`);
    }

    return (
        <div className="space-y-6">
            <Breadcrumb
                items={[
                    { label: "Semua kategori", href: "/kategori" },
                    ...(tugas.id_folder ? [{ label: tugas.nama_folder, href: `/kategori?folder=${tugas.id_folder}` }] : []),
                    { label: tugas.nama_kategori, href: `/kategori/${tugas.id_kategori}` },
                    { label: tugas.judul },
                ]}
            />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
                <Card className="space-y-6 self-start">
                    <div>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <h2 className="min-w-0 flex-1 basis-56 text-2xl leading-tight font-semibold break-words sm:text-3xl">
                                {tugas.judul}
                            </h2>

                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" icon={Pencil} onClick={() => setFormOpen(true)}>
                                    Edit
                                </Button>
                                <Button variant="dangerGhost" size="sm" icon={Trash2} onClick={() => setConfirmOpen(true)}>
                                    Hapus
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-line pb-6">
                        <h3 className="mb-2 text-sm font-semibold tracking-wide text-ink-soft uppercase">Deskripsi</h3>
                        <p className={`whitespace-pre-wrap break-words ${tugas.deskripsi ? "" : "text-ink-soft italic"}`}>
                            {tugas.deskripsi || "Tanpa deskripsi"}
                        </p>
                    </div>

                    <Linimasa tugas={tugas} />
                </Card>

                <Card className="self-start">
                    <h3 className="text-lg font-semibold">Keterangan</h3>

                    <dl className="mt-2">
                        <BarisInfo label="Status">
                            <StatusSelect idTugas={tugas.id_tugas} status={tugas.status} />
                        </BarisInfo>

                        <BarisInfo label="Deadline">{formatTanggal(tugas.deadline)}</BarisInfo>

                        <BarisInfo label="Prioritas">
                            <PrioritasBadge prioritas={tugas.prioritas} />
                        </BarisInfo>

                        <BarisInfo label="Level">
                            <LevelBadge level={tugas.level} />
                        </BarisInfo>

                        {tugas.id_folder && (
                            <BarisInfo label="Folder">
                                <Link
                                    href={`/kategori?folder=${tugas.id_folder}`}
                                    className="block truncate hover:text-brand-600"
                                    title={tugas.nama_folder}
                                >
                                    {tugas.nama_folder}
                                </Link>
                            </BarisInfo>
                        )}

                        <BarisInfo label="Kategori">
                            <Link
                                href={`/kategori/${tugas.id_kategori}`}
                                className="inline-flex items-center gap-2 hover:text-brand-600"
                            >
                                <span
                                    className="size-3 shrink-0 rounded-full"
                                    style={{ backgroundColor: tugas.warna_kategori }}
                                />
                                <span className="truncate">{tugas.nama_kategori}</span>
                            </Link>
                        </BarisInfo>

                        <BarisInfo label="Diubah">{formatWaktu(tugas.diubah_pada)}</BarisInfo>
                    </dl>
                </Card>
            </div>

            <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Edit tugas">
                {formOpen && (
                    <FormTugas
                        tugas={tugas}
                        onSaved={handleSaved}
                        onCancel={() => setFormOpen(false)}
                    />
                )}
            </Modal>

            <ConfirmDialog
                open={confirmOpen}
                title="Hapus tugas?"
                message={`Tugas "${tugas.judul}" akan dipindahkan ke sampah. Kamu masih bisa memulihkannya dari halaman Sampah.`}
                loading={deleting}
                onConfirm={handleHapusTugas}
                onCancel={() => setConfirmOpen(false)}
            />
        </div>
    );
}