"use client";

import { useEffect, useState } from "react";

const AWAL = { aktif: false, konteks: null, kunci: [] };

// Mode pilih untuk aksi massal (dipakai di Kategori, daftar tugas, dan Sampah).
// kunciTampil: kunci semua item yang sedang tampil. Hanya item tampil yang dianggap terpilih.
// konteks (opsional): jika berubah, misalnya pindah folder, mode pilih tidak berlaku lagi.
export default function useModePilih(kunciTampil, konteks = null) {
    const [state, setState] = useState(AWAL);

    const aktif = state.aktif && state.konteks === konteks;
    const dipilih = aktif ? kunciTampil.filter((kunci) => state.kunci.includes(kunci)) : [];

    function simpan(kunci) {
        setState({ aktif: true, konteks, kunci });
    }

    // Tombol Escape keluar dari mode pilih, kecuali sedang ada pop-up (Escape menutup pop-up dulu).
    useEffect(() => {
        if (!aktif) {
            return;
        }

        function handleKeyDown(e) {
            if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
                setState(AWAL);
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [aktif]);

    return {
        aktif,
        dipilih,
        total: kunciTampil.length,
        mulai: () => simpan([]),
        keluar: () => setState(AWAL),
        terpilih: (kunci) => dipilih.includes(kunci),
        pilih: (kunci, nilai) => simpan(nilai ? [...dipilih, kunci] : dipilih.filter((item) => item !== kunci)),
        // sasaran: sebagian item saja, misalnya satu tabel di halaman Sampah.
        pilihSemua(nilai, sasaran = kunciTampil) {
            const lainnya = dipilih.filter((item) => !sasaran.includes(item));

            simpan(nilai ? [...lainnya, ...sasaran] : lainnya);
        },
    };
}
