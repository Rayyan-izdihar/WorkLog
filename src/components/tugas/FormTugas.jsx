"use client";

import { useState } from "react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";
import { kirimJson } from "@/lib/kirimJson";
import { DAFTAR_LEVEL, DAFTAR_PRIORITAS, PRIORITAS_BAWAAN } from "@/lib/daftarPilihan";

const PILIHAN_LEVEL = [{ nilai: "", label: "Tanpa level" }, ...DAFTAR_LEVEL.map((nilai) => ({ nilai, label: nilai }))];

const PILIHAN_PRIORITAS = DAFTAR_PRIORITAS.map((nilai) => ({ nilai, label: nilai }));

// Formulir tambah dan edit tugas.
// tugas: data tugas saat edit, atau null saat tambah.
// idKategori: kategori tujuan saat tambah. Memindahkan tugas dilakukan lewat mode pilih, bukan di sini.
// onSaved(pesan): dipanggil setelah berhasil disimpan.
export default function FormTugas({ tugas, idKategori, onSaved, onCancel }) {
    const isEdit = Boolean(tugas);

    const [judul, setJudul] = useState(tugas?.judul ?? "");
    const [deskripsi, setDeskripsi] = useState(tugas?.deskripsi ?? "");
    const [prioritas, setPrioritas] = useState(tugas?.prioritas ?? PRIORITAS_BAWAAN);
    const [level, setLevel] = useState(tugas?.level ?? "");
    const [deadline, setDeadline] = useState(tugas?.deadline ?? "");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        const url = isEdit ? `/api/tugas/${tugas.id_tugas}` : "/api/tugas";
        const { ok, data } = await kirimJson(url, isEdit ? "PATCH" : "POST", {
            judul,
            deskripsi,
            // Saat edit, kategori tidak diubah.
            ...(isEdit ? {} : { id_kategori: String(idKategori) }),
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
                    {isEdit ? "Simpan perubahan" : "Tambah tugas"}
                </Button>
            </div>
        </form>
    );
}
