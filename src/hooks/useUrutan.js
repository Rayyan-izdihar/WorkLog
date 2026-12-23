import { useCallback, useMemo, useSyncExternalStore } from "react";

const AWALAN = "worklog:urutan:";
const NAMA_PERISTIWA = "worklog:urutan-berubah";

// Memberi tahu React saat pilihan urutan berubah (di tab ini lewat peristiwa sendiri, di tab lain lewat "storage").
function berlangganan(saatBerubah) {
    window.addEventListener("storage", saatBerubah);
    window.addEventListener(NAMA_PERISTIWA, saatBerubah);

    return () => {
        window.removeEventListener("storage", saatBerubah);
        window.removeEventListener(NAMA_PERISTIWA, saatBerubah);
    };
}

// Mengubah teks tersimpan menjadi { kunci, arah }. Jika tidak ada atau tidak sah, pakai nilai bawaan.
function bacaUrutan(teks, bawaan, daftarKunci) {
    try {
        const data = JSON.parse(teks);

        if (daftarKunci.includes(data?.kunci) && (data?.arah === "asc" || data?.arah === "desc")) {
            return { kunci: data.kunci, arah: data.arah };
        }
    } catch {}

    return bawaan;
}

// Pilihan urutan sebuah halaman yang DISIMPAN di browser, sehingga tidak kembali ke bawaan
// setiap kali pengguna berpindah halaman lalu kembali.
// kunciHalaman: nama halaman, misalnya "sampah". bawaan: { kunci, arah } awal.
// daftarKunci: kunci urutan yang sah. Hasil: [urutan, ubahUrutan].
export default function useUrutan(kunciHalaman, bawaan, daftarKunci) {
    const namaSimpan = AWALAN + kunciHalaman;

    // Di server (dan saat halaman pertama dimuat) hasilnya null, jadi urutan bawaan dipakai lebih dulu.
    const teksTersimpan = useSyncExternalStore(
        berlangganan,
        () => {
            try {
                return localStorage.getItem(namaSimpan);
            } catch {
                return null;
            }
        },
        () => null
    );

    const urutan = useMemo(() => bacaUrutan(teksTersimpan, bawaan, daftarKunci), [teksTersimpan, bawaan, daftarKunci]);

    const ubahUrutan = useCallback(
        (urutanBaru) => {
            try {
                localStorage.setItem(namaSimpan, JSON.stringify(urutanBaru));
            } catch {}

            window.dispatchEvent(new Event(NAMA_PERISTIWA));
        },
        [namaSimpan]
    );

    return [urutan, ubahUrutan];
}
