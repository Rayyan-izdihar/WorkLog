"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import Button from "@/components/Button";
import KotakPesan from "@/components/KotakPesan";

const DAFTAR_WARNA = ["#006766", "#4F46E5", "#0D9488", "#F59E0B", "#EC4899", "#8B5CF6", "#EF4444", "#3B82F6", "#84CC16", "#64748B"];

const INPUT_CLASS =
    "w-full rounded-control border border-line bg-mist px-4 py-3 text-ink placeholder:text-ink-soft/60 focus:border-brand-500 focus:bg-paper focus:outline-none";

// Formulir tambah dan edit kategori.
// kategori: data kategori saat edit, atau null saat tambah.
// onSaved(pesan): dipanggil setelah berhasil disimpan.
export default function FormKategori({ kategori, onSaved, onCancel }) {
    const isEdit = Boolean(kategori);
    const warnaAwal = kategori?.warna ?? DAFTAR_WARNA[0];

    const [nama, setNama] = useState(kategori?.nama ?? "");
    const [deskripsi, setDeskripsi] = useState(kategori?.deskripsi ?? "");
    const [warna, setWarna] = useState(warnaAwal);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Jika warna awal kategori tidak ada di daftar, tetap ditampilkan agar tidak hilang.
    const pilihanWarna = DAFTAR_WARNA.includes(warnaAwal.toUpperCase()) ? DAFTAR_WARNA : [warnaAwal, ...DAFTAR_WARNA];

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const url = isEdit ? `/api/kategori/${kategori.id_kategori}` : "/api/kategori";

            const response = await fetch(url, {
                method: isEdit ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nama, deskripsi, warna }),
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

            <div>
                <label htmlFor="nama" className="mb-2 block text-sm font-medium">
                    Nama kategori
                </label>
                <input
                    id="nama"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Tugas Semester 1"
                    maxLength={100}
                    required
                    autoFocus
                    className={INPUT_CLASS}
                />
            </div>

            <div>
                <label htmlFor="deskripsi" className="mb-2 block text-sm font-medium">
                    Deskripsi <span className="font-normal text-ink-soft">(opsional)</span>
                </label>
                <textarea
                    id="deskripsi"
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    placeholder="Catatan singkat tentang kategori ini"
                    maxLength={255}
                    rows={3}
                    className={`${INPUT_CLASS} resize-none`}
                />
            </div>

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