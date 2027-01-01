import { useCallback, useMemo, useSyncExternalStore } from "react";

const AWALAN = "worklog:";
const AWALAN_SESI = "worklog:sesi:";
const NAMA_PERISTIWA = "worklog:tersimpan-berubah";

// Cadangan selama halaman terbuka, jika penyimpanan diblokir browser.
const cadangan = new Map();

// Memberi tahu React saat nilai berubah (di tab ini lewat peristiwa sendiri, di tab lain lewat "storage").
function berlangganan(saatBerubah) {
    window.addEventListener("storage", saatBerubah);
    window.addEventListener(NAMA_PERISTIWA, saatBerubah);

    return () => {
        window.removeEventListener("storage", saatBerubah);
        window.removeEventListener(NAMA_PERISTIWA, saatBerubah);
    };
}

// Menghapus semua nilai yang hanya berlaku selama sesi. Dipanggil saat logout.
export function hapusTersimpanSesi() {
    cadangan.clear();

    try {
        Object.keys(sessionStorage)
            .filter((kunci) => kunci.startsWith(AWALAN_SESI))
            .forEach((kunci) => sessionStorage.removeItem(kunci));
    } catch {}
}

// Seperti useState, tetapi nilainya diingat saat pindah halaman.
// nama: pengenal nilai, misalnya "urutan:tugas". bawaan: nilai awal (objek harus konstan).
// sesi: true = hanya selama tab terbuka dan dihapus saat logout; false = permanen di browser.
// cekSah: menolak nilai tersimpan yang sudah tidak berlaku.
export default function useTersimpan(nama, bawaan, { sesi = false, cekSah } = {}) {
    const kunci = (sesi ? AWALAN_SESI : AWALAN) + nama;

    // Di server (dan saat halaman pertama dimuat) hasilnya null, jadi nilai bawaan dipakai lebih dulu.
    const teks = useSyncExternalStore(
        berlangganan,
        () => {
            try {
                return (sesi ? sessionStorage : localStorage).getItem(kunci);
            } catch {
                return cadangan.get(kunci) ?? null;
            }
        },
        () => null
    );

    const tersimpan = useMemo(() => {
        try {
            return JSON.parse(teks);
        } catch {
            return null;
        }
    }, [teks]);

    const nilai = tersimpan !== null && (!cekSah || cekSah(tersimpan)) ? tersimpan : bawaan;

    const ubah = useCallback(
        (nilaiBaru) => {
            const teksBaru = JSON.stringify(nilaiBaru);
            cadangan.set(kunci, teksBaru);

            try {
                (sesi ? sessionStorage : localStorage).setItem(kunci, teksBaru);
            } catch {}

            window.dispatchEvent(new Event(NAMA_PERISTIWA));
        },
        [kunci, sesi]
    );

    return [nilai, ubah];
}
