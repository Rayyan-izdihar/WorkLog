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
import SisaHari from "@/components/tugas/SisaHari";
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

// Isi halaman /tugas/[id]: judul, deskripsi lengkap, keterangan, dan aksi.
export default function TugasDetail({ tugas, daftarKategori }) {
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

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_27rem]">
                <Card className="space-y-6">
                    <div>
                        <h2 className="text-3xl leading-tight font-semibold break-words">{tugas.judul}</h2>
                    </div>

                    <div>
                        <h3 className="mb-2 text-sm font-semibold tracking-wide text-ink-soft uppercase">Deskripsi</h3>
                        <p className={`whitespace-pre-wrap break-words ${tugas.deskripsi ? "" : "text-ink-soft italic"}`}>
                            {tugas.deskripsi || "Tanpa deskripsi"}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3 border-t border-line pt-6">
                        <Button variant="outline" icon={Pencil} onClick={() => setFormOpen(true)}>
                            Edit
                        </Button>
                        <Button variant="dangerGhost" icon={Trash2} onClick={() => setConfirmOpen(true)}>
                            Hapus
                        </Button>
                    </div>
                </Card>

                <Card className="self-start">
                    <h3 className="text-lg font-semibold">Keterangan</h3>

                    <dl className="mt-2">
                        <BarisInfo label="Status">
                            <StatusSelect idTugas={tugas.id_tugas} status={tugas.status} />
                        </BarisInfo>

                        <BarisInfo label="Deadline">
                            <div className="flex flex-col items-end">
                                <span>{formatTanggal(tugas.deadline)}</span>
                                <SisaHari sisaHari={tugas.sisa_hari} status={tugas.status} />
                            </div>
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

                        <BarisInfo label="Dibuat">{formatWaktu(tugas.dibuat_pada)}</BarisInfo>
                        <BarisInfo label="Diubah">{formatWaktu(tugas.diubah_pada)}</BarisInfo>

                        {tugas.selesai_pada && <BarisInfo label="Diselesaikan">{formatWaktu(tugas.selesai_pada)}</BarisInfo>}
                    </dl>
                </Card>
            </div>

            <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Edit tugas">
                {formOpen && (
                    <FormTugas
                        tugas={tugas}
                        idKategoriAwal={tugas.id_kategori}
                        daftarKategori={daftarKategori}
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