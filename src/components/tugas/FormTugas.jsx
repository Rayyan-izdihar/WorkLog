"use client";

import { useState } from "react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";
import { hariIni } from "@/lib/date";
import { kirimJson } from "@/lib/kirimJson";
import { DAFTAR_LEVEL, DAFTAR_PRIORITAS, PRIORITAS_BAWAAN } from "@/lib/daftarPilihan";

const PILIHAN_LEVEL = [{ nilai: "", label: "Tanpa level" }, ...DAFTAR_LEVEL.map((nilai) => ({ nilai, label: nilai }))];

const PILIHAN_PRIORITAS = DAFTAR_PRIORITAS.map((nilai) => ({ nilai, label: nilai }));

// Formulir tambah tugas. Mengedit dilakukan langsung di halaman detail tugas.
// idKategori: kategori tujuan. onSaved(pesan): dipanggil setelah berhasil disimpan.
export default function FormTugas({ idKategori, onSaved, onCancel }) {
    const [judul, setJudul] = useState("");
    const [deskripsi, setDeskripsi] = useState("");
    const [prioritas, setPrioritas] = useState(PRIORITAS_BAWAAN);
    const [level, setLevel] = useState("");
    const [deadline, setDeadline] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        const { ok, data } = await kirimJson("/api/tugas", "POST", {
            judul,
            deskripsi,
            id_kategori: String(idKategori),
            prioritas,
            level,
            deadline,
        });
        setLoading(false);

        if (!ok) {
            setError(data.pesan);
            return;
        }

        onSaved(data.pesan);
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <KotakPesan jenis="galat" teks={error} />

            <KolomIsian
                label="Judul tugas"
                nama="judul"
                nilai={judul}
                saatBerubah={setJudul}
                placeholder="Contoh: Laporan praktikum basis data"
                maxLength={150}
                autoFocus
            />

            <KolomIsian
                label="Deskripsi"
                nama="deskripsi"
                nilai={deskripsi}
                saatBerubah={setDeskripsi}
                placeholder="Rincian tugas, catatan, atau tautan penting"
                maxLength={2000}
                required={false}
                multiline
            />

            <KolomIsian
                label="Deadline"
                nama="deadline"
                jenis="date"
                min={hariIni()}
                nilai={deadline}
                saatBerubah={setDeadline}
            />

            <div className="grid gap-5 sm:grid-cols-2">
                <KolomIsian
                    label="Prioritas"
                    nama="prioritas"
                    nilai={prioritas}
                    saatBerubah={setPrioritas}
                    pilihan={PILIHAN_PRIORITAS}
                />

                <KolomIsian
                    label="Level"
                    nama="level"
                    nilai={level}
                    saatBerubah={setLevel}
                    pilihan={PILIHAN_LEVEL}
                    required={false}
                />
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={onCancel} disabled={loading}>
                    Batal
                </Button>
                <Button type="submit" loading={loading}>
                    Tambah tugas
                </Button>
            </div>
        </form>
    );
}
