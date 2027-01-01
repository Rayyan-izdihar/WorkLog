// Membandingkan dua teks dengan wajar: huruf besar/kecil diabaikan dan angka dibaca sebagai angka
// ("Tugas 2" tampil sebelum "Tugas 10").
export function bandingkanTeks(a, b) {
    return String(a ?? "").localeCompare(String(b ?? ""), "id", { sensitivity: "base", numeric: true });
}

// Mengurutkan salinan daftar (daftar asli tidak berubah).
export function urutkanDaftar(daftar, ambilNilai, arah, ambilCadangan = null) {
    const pengali = arah === "desc" ? -1 : 1;

    return [...daftar].sort((a, b) => {
        const nilaiA = ambilNilai(a);
        const nilaiB = ambilNilai(b);

        if (nilaiA == null && nilaiB != null) {
            return 1;
        }

        if (nilaiA != null && nilaiB == null) {
            return -1;
        }

        if (nilaiA != null && nilaiB != null) {
            const selisih =
                typeof nilaiA === "number" && typeof nilaiB === "number" ? nilaiA - nilaiB : bandingkanTeks(nilaiA, nilaiB);

            if (selisih !== 0) {
                return selisih * pengali;
            }
        }

        return ambilCadangan ? bandingkanTeks(ambilCadangan(a), ambilCadangan(b)) : 0;
    });
}

// Memeriksa pilihan urutan { kunci, arah } yang tersimpan di browser.
export function cekUrutan(daftarKunci) {
    return (data) => daftarKunci.includes(data?.kunci) && (data?.arah === "asc" || data?.arah === "desc");
}
