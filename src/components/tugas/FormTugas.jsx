"use client";

import { useState } from "react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";
import { kirimJson } from "@/lib/kirimJson";

const PILIHAN_LEVEL = [
    { nilai: "", label: "Tanpa level" },
    { nilai: "Mudah", label: "Mudah" },
    { nilai: "Sedang", label: "Sedang" },
    { nilai: "Sulit", label: "Sulit" },
];

// Formulir tambah dan edit tugas.
// tugas: data tugas saat edit, atau null saat tambah.
// idKategoriAwal: kategori yang terpilih saat tambah tugas baru.
// daftarKategori: semua kategori aktif milik pengguna (untuk memindahkan tugas lewat pilihan kategori).
// onSaved(pesan): dipanggil setelah berhasil disimpan.
export default function FormTugas({ tugas, idKategoriAwal, daftarKategori, onSaved, onCancel }) {
    const isEdit = Boolean(tugas);

    const [judul, setJudul] = useState(tugas?.judul ?? "");
    const [deskripsi, setDeskripsi] = useState(tugas?.deskripsi ?? "");
    const [idKategori, setIdKategori] = useState(String(tugas?.id_kategori ?? idKategoriAwal));
    const [level, setLevel] = useState(tugas?.level ?? "");
    const [deadline, setDeadline] = useState(tugas?.deadline ?? "");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const pilihanKategori = daftarKategori.map((kategori) => ({
        nilai: String(kategori.id_kategori),
        label: kategori.nama,
    }));

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        const url = isEdit ? `/api/tugas/${tugas.id_tugas}` : "/api/tugas";
        const { ok, data } = await kirimJson(url, isEdit ? "PATCH" : "POST", {
            judul,
            deskripsi,
            id_kategori: idKategori,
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
                label="Kategori"
                nama="id_kategori"
                nilai={idKategori}
                saatBerubah={setIdKategori}
                pilihan={pilihanKategori}
            />

            <div className="grid gap-5 sm:grid-cols-2">
                <KolomIsian
                    label="Deadline"
                    nama="deadline"
                    jenis="date"
                    nilai={deadline}
                    saatBerubah={setDeadline}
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
