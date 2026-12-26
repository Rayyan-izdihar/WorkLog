import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import ActionMenu from "@/components/ActionMenu";
import Checkbox from "@/components/Checkbox";
import LevelBadge from "@/components/tugas/LevelBadge";
import SisaHari from "@/components/tugas/SisaHari";
import StatusSelect from "@/components/tugas/StatusSelect";
import { formatTanggal } from "@/lib/date";

// Kolom tabel: judul, level, deadline, status, menu.
// Di layar lebar tampil sebagai tabel; di layar kecil tiap tugas menjadi blok bertumpuk.
// Kolom level dan status rata tengah (header dan isinya); judul dan deadline rata kiri.
// dipilih: daftar id tugas terpilih. onPilih(id, nilai) dan onPilihSemua(nilai): untuk pemilihan massal.
const KOLOM = "md:grid-cols-[minmax(0,1fr)_10rem_9rem_9rem_3rem]";

export default function TugasTabel({ daftarTugas, dipilih, onPilih, onPilihSemua, onEdit, onHapus }) {
    return (
        <div className="rounded-card bg-paper shadow-card">
            <div
                className={`hidden gap-4 border-b border-line px-6 py-3 text-xs font-semibold tracking-wide text-ink-soft uppercase md:grid ${KOLOM}`}
            >
                <label className="flex cursor-pointer items-center gap-3">
                    <Checkbox
                        checked={dipilih.length === daftarTugas.length}
                        indeterminate={dipilih.length > 0 && dipilih.length < daftarTugas.length}
                        onChange={onPilihSemua}
                        label="Pilih semua tugas"
                    />
                    Judul
                </label>
                <span className="text-center">Level</span>
                <span>Deadline</span>
                <span className="text-center">Status</span>
                <span />
            </div>

            {daftarTugas.map((tugas) => (
                <div
                    key={tugas.id_tugas}
                    className={`grid grid-cols-2 items-center gap-x-4 gap-y-3 border-b border-line px-6 py-4 last:border-b-0 ${KOLOM}`}
                >
                    <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
                        <Checkbox
                            checked={dipilih.includes(tugas.id_tugas)}
                            onChange={(nilai) => onPilih(tugas.id_tugas, nilai)}
                            label={`Pilih tugas ${tugas.judul}`}
                        />

                        <Link
                            href={`/tugas/${tugas.id_tugas}`}
                            title={tugas.judul}
                            className={`min-w-0 truncate font-semibold hover:text-brand-600 ${
                                tugas.status === "Selesai" ? "text-ink-soft line-through" : ""
                            }`}
                        >
                            {tugas.judul}
                        </Link>
                    </div>

                    <div className="md:flex md:justify-center">
                        <LevelBadge level={tugas.level} />
                    </div>

                    <div className="flex flex-col">
                        <span className="text-sm">{formatTanggal(tugas.deadline)}</span>
                        <SisaHari sisaHari={tugas.sisa_hari} status={tugas.status} />
                    </div>

                    <div className="md:flex md:justify-center">
                        <StatusSelect
                            idTugas={tugas.id_tugas}
                            status={tugas.status}
                            className="md:w-28 md:text-center md:[text-align-last:center]"
                        />
                    </div>

                    <div className="justify-self-end">
                        <ActionMenu
                            label={`Menu tugas ${tugas.judul}`}
                            items={[
                                { label: "Edit", icon: Pencil, onClick: () => onEdit(tugas) },
                                { label: "Hapus", icon: Trash2, onClick: () => onHapus(tugas), danger: true },
                            ]}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}