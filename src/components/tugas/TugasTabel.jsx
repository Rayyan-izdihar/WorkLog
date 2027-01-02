import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import ActionMenu from "@/components/ActionMenu";
import Checkbox from "@/components/Checkbox";
import Nonaktif from "@/components/Nonaktif";
import LevelBadge from "@/components/tugas/LevelBadge";
import PrioritasBadge from "@/components/tugas/PrioritasBadge";
import SisaHari from "@/components/tugas/SisaHari";
import StatusSelect from "@/components/tugas/StatusSelect";
import { formatTanggal } from "@/lib/format";

// Kolom tabel: judul, prioritas, level, deadline, status, menu.
// Di layar lebar tampil sebagai tabel; di layar kecil tiap tugas menjadi blok bertumpuk.
// Kolom prioritas, level, dan status rata tengah (header dan isinya); judul dan deadline rata kiri.
// mode: hasil useModePilih. Saat aktif, klik di mana saja pada baris memilih tugas.
const KOLOM = "lg:grid-cols-[minmax(0,1fr)_7rem_7rem_8rem_9rem_3rem]";

export default function TugasTabel({ daftarTugas, mode, onEdit, onHapus }) {
    return (
        <div className="rounded-card bg-paper shadow-card">
            <div
                className={`hidden gap-4 border-b border-line px-6 py-3 text-xs font-semibold tracking-wide text-ink-soft uppercase lg:grid ${KOLOM}`}
            >
                <span>Judul</span>
                <span className="text-center">Prioritas</span>
                <span className="text-center">Level</span>
                <span>Deadline</span>
                <span className="text-center">Status</span>
                <span />
            </div>

            {daftarTugas.map((tugas) => {
                const dipilih = mode.terpilih(tugas.id_tugas);

                return (
                <div
                    key={tugas.id_tugas}
                    onClick={mode.aktif ? () => mode.pilih(tugas.id_tugas, !dipilih) : undefined}
                    className={`grid grid-cols-2 items-center gap-x-4 gap-y-3 border-b border-line px-6 py-4 first:rounded-t-card last:rounded-b-card last:border-b-0 ${KOLOM} ${
                        mode.aktif ? "cursor-pointer" : ""
                    } ${dipilih ? "bg-brand-50" : ""}`}
                >
                    <div className="col-span-2 flex min-w-0 items-center gap-3 lg:col-span-1">
                        {mode.aktif && (
                            <Checkbox
                                checked={dipilih}
                                onChange={(nilai) => mode.pilih(tugas.id_tugas, nilai)}
                                label={`Pilih tugas ${tugas.judul}`}
                            />
                        )}

                        <Nonaktif aktif={mode.aktif} redup={false} className="flex min-w-0">
                            <Link
                                href={`/tugas/${tugas.id_tugas}`}
                                title={tugas.judul}
                                className={`min-w-0 truncate font-semibold hover:text-brand-600 ${
                                    tugas.status === "Selesai" ? "text-ink-soft line-through" : ""
                                }`}
                            >
                                {tugas.judul}
                            </Link>
                        </Nonaktif>
                    </div>

                    <div className="lg:flex lg:justify-center">
                        <PrioritasBadge prioritas={tugas.prioritas} />
                    </div>

                    <div className="lg:flex lg:justify-center">
                        <LevelBadge level={tugas.level} />
                    </div>

                    <div className="flex flex-col">
                        <span className="text-sm">{formatTanggal(tugas.deadline)}</span>
                        <SisaHari sisaHari={tugas.sisa_hari} status={tugas.status} />
                    </div>

                    <Nonaktif aktif={mode.aktif} className="lg:flex lg:justify-center">
                        <StatusSelect
                            idTugas={tugas.id_tugas}
                            status={tugas.status}
                            className="lg:w-28 lg:text-center lg:[text-align-last:center]"
                        />
                    </Nonaktif>

                    <Nonaktif aktif={mode.aktif} className="justify-self-end">
                        <ActionMenu
                            label={`Menu tugas ${tugas.judul}`}
                            items={[
                                { label: "Edit", icon: Pencil, onClick: () => onEdit(tugas) },
                                { label: "Hapus", icon: Trash2, onClick: () => onHapus(tugas), danger: true },
                            ]}
                        />
                    </Nonaktif>
                </div>
                );
            })}
        </div>
    );
}