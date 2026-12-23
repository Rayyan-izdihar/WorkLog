"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";

const DAFTAR_WARNA = ["#006766", "#4F46E5", "#0D9488", "#F59E0B", "#EC4899", "#8B5CF6", "#EF4444", "#3B82F6", "#84CC16", "#64748B"];

// Formulir tambah dan edit kategori.
// kategori: data kategori saat edit, atau null saat tambah.
// daftarFolder: semua folder milik pengguna. idFolderAwal: folder yang terpilih saat tambah kategori ("" = tanpa folder).
// onSaved(pesan): dipanggil setelah berhasil disimpan.
export default function FormKategori({ kategori, daftarFolder = [], idFolderAwal = "", onSaved, onCancel }) {
    const isEdit = Boolean(kategori);
    const warnaAwal = kategori?.warna ?? DAFTAR_WARNA[0];

    const [nama, setNama] = useState(kategori?.nama ?? "");
    const [deskripsi, setDeskripsi] = useState(kategori?.deskripsi ?? "");
    const [warna, setWarna] = useState(warnaAwal);
    const [idFolder, setIdFolder] = useState(String(kategori ? (kategori.id_folder ?? "") : idFolderAwal));
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Jika warna awal kategori tidak ada di daftar, tetap ditampilkan agar tidak hilang.
    const pilihanWarna = DAFTAR_WARNA.includes(warnaAwal.toUpperCase()) ? DAFTAR_WARNA : [warnaAwal, ...DAFTAR_WARNA];

    const pilihanFolder = [
        { nilai: "", label: "Tanpa folder" },
        ...daftarFolder.map((folder) => ({ nilai: String(folder.id_folder), label: folder.nama })),
    ];

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const url = isEdit ? `/api/kategori/${kategori.id_kategori}` : "/api/kategori";

            const response = await fetch(url, {
                method: isEdit ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nama, deskripsi, warna, id_folder: idFolder }),
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.pesan);
                return;
            }

            onSaved(data.pesan);
        } catch {
            setError("Tidak dapat terhubung ke server");
        } finally {
            setLoading(false);
        }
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
                    {pilihanWarna.map((pilihan) => (
                        <button
                            key={pilihan}
                            type="button"
                            onClick={() => setWarna(pilihan)}
                            aria-label={`Warna ${pilihan}`}
                            aria-pressed={warna === pilihan}
                            style={{ backgroundColor: pilihan }}
                            className={`grid size-10 place-items-center rounded-full text-white ring-offset-2 transition-shadow ${
                                warna === pilihan ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line"
                            }`}
                        >
                            {warna === pilihan && <Check className="size-5" />}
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