"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";
import { kirimJson } from "@/lib/kirimJson";
import { DAFTAR_WARNA } from "@/lib/daftarPilihan";

// Formulir tambah dan edit kategori.
// kategori: data kategori saat edit, atau null saat tambah.
// daftarFolder: semua folder milik pengguna. idFolderAwal: folder yang terpilih saat tambah kategori ("" = tanpa folder).
// onSaved(pesan): dipanggil setelah berhasil disimpan.
export default function FormKategori({ kategori, daftarFolder = [], idFolderAwal = "", onSaved, onCancel }) {
    const isEdit = Boolean(kategori);
    const warnaAwal = kategori?.warna ?? DAFTAR_WARNA[0].kode;

    const [nama, setNama] = useState(kategori?.nama ?? "");
    const [deskripsi, setDeskripsi] = useState(kategori?.deskripsi ?? "");
    const [warna, setWarna] = useState(warnaAwal);
    const [idFolder, setIdFolder] = useState(String(kategori ? (kategori.id_folder ?? "") : idFolderAwal));
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const pilihanFolder = [
        { nilai: "", label: "Tanpa folder" },
        ...daftarFolder.map((folder) => ({ nilai: String(folder.id_folder), label: folder.nama })),
    ];

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        const url = isEdit ? `/api/kategori/${kategori.id_kategori}` : "/api/kategori";
        const body = { nama, deskripsi, warna, id_folder: idFolder };
        const { ok, data } = await kirimJson(url, isEdit ? "PATCH" : "POST", body);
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
                label="Nama kategori"
                nama="nama"
                nilai={nama}
                saatBerubah={setNama}
                placeholder="Contoh: Tugas Semester 1"
                maxLength={100}
                autoFocus
            />

            <KolomIsian
                label="Deskripsi"
                nama="deskripsi"
                nilai={deskripsi}
                saatBerubah={setDeskripsi}
                placeholder="Catatan singkat tentang kategori ini"
                maxLength={255}
                required={false}
                multiline
            />

            <KolomIsian
                label="Folder"
                nama="id_folder"
                nilai={idFolder}
                saatBerubah={setIdFolder}
                pilihan={pilihanFolder}
                required={false}
            />

            <div>
                <p className="mb-2 text-sm font-medium">Warna</p>

                <div className="flex flex-wrap gap-3">
                    {DAFTAR_WARNA.map(( {kode, title}) => (
                        <button
                            key={kode}
                            type="button"
                            onClick={() => setWarna(kode)}
                            title={title}
                            aria-label={`Warna ${title}`}
                            aria-pressed={warna === kode}
                            style={{ backgroundColor: kode }}
                            className={`grid size-10 place-items-center rounded-full text-white ring-offset-2 transition-shadow ${
                                warna === kode ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line"
                            }`}
                        >
                            {warna === kode && <Check className="size-5" />}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={onCancel} disabled={loading}>
                    Batal
                </Button>
                <Button type="submit" loading={loading}>
                    {isEdit ? "Simpan perubahan" : "Buat kategori"}
                </Button>
            </div>
        </form>
    );
}
