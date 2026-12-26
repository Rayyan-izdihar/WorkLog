"use client";

import { useState } from "react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";

// Formulir memindahkan tugas terpilih: pilih folder dulu, lalu kategori di folder itu.
// Kategori asal tidak ditampilkan. onPindah(idKategori) dipanggil saat tombol Pindahkan ditekan.
export default function FormPindahTugas({
    jumlah,
    idKategoriAsal,
    idFolderAsal,
    daftarFolder,
    daftarKategori,
    memproses,
    onPindah,
    onCancel,
}) {
    // "" berarti Tanpa folder. Folder awal mengikuti folder kategori asal.
    const [idFolder, setIdFolder] = useState(String(idFolderAsal ?? ""));
    const [idKategori, setIdKategori] = useState("");

    const kategoriTujuan = daftarKategori.filter(
        (kategori) => kategori.id_kategori !== idKategoriAsal && String(kategori.id_folder ?? "") === idFolder
    );

    const pilihanFolder = [
        { nilai: "", label: "Tanpa folder" },
        ...daftarFolder.map((folder) => ({ nilai: String(folder.id_folder), label: folder.nama })),
    ];

    const pilihanKategori = [
        { nilai: "", label: kategoriTujuan.length > 0 ? "Pilih kategori" : "Tidak ada kategori di folder ini" },
        ...kategoriTujuan.map((kategori) => ({ nilai: String(kategori.id_kategori), label: kategori.nama_polos })),
    ];

    function handleFolder(nilai) {
        setIdFolder(nilai);
        setIdKategori("");
    }

    function handleSubmit(e) {
        e.preventDefault();

        if (idKategori) {
            onPindah(Number(idKategori));
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <p className="text-ink-soft">Pilih kategori tujuan untuk {jumlah} tugas terpilih.</p>

            <KolomIsian
                label="Folder"
                nama="folder_tujuan"
                nilai={idFolder}
                saatBerubah={handleFolder}
                pilihan={pilihanFolder}
                required={false}
            />

            <KolomIsian
                label="Kategori tujuan"
                nama="kategori_tujuan"
                nilai={idKategori}
                saatBerubah={setIdKategori}
                pilihan={pilihanKategori}
            />

            <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={onCancel} disabled={memproses}>
                    Batal
                </Button>
                <Button type="submit" loading={memproses} disabled={!idKategori}>
                    Pindahkan
                </Button>
            </div>
        </form>
    );
}
