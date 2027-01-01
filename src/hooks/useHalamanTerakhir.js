import { useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { hapusTersimpanSesi } from "@/hooks/useTersimpan";

const KUNCI = "worklog:halaman-terakhir";
const NAMA_PERISTIWA = "worklog:halaman-terakhir-berubah";

function berlangganan(saatBerubah) {
    window.addEventListener(NAMA_PERISTIWA, saatBerubah);

    return () => window.removeEventListener(NAMA_PERISTIWA, saatBerubah);
}

function bacaTersimpan() {
    try {
        return sessionStorage.getItem(KUNCI);
    } catch {
        return null;
    }
}

// Menghapus ingatan halaman terakhir dan pilihan sesi. Dipanggil saat logout.
export function hapusHalamanTerakhir() {
    hapusTersimpanSesi();

    try {
        sessionStorage.removeItem(KUNCI);
    } catch {
        // Penyimpanan diblokir browser: tidak ada yang perlu dihapus.
    }

    window.dispatchEvent(new Event(NAMA_PERISTIWA));
}

// Mengingat halaman terakhir yang dibuka di tiap menu sidebar, selama tab browser terbuka.
// hrefMenuAktif: alamat utama menu yang sedang aktif (null jika tidak ada).
// Hasil: { "/kategori": "/tugas/5", ... }, yaitu halaman terakhir tiap menu.
export default function useHalamanTerakhir(hrefMenuAktif) {
    const pathname = usePathname();
    const search = useSearchParams().toString();

    const teks = useSyncExternalStore(berlangganan, bacaTersimpan, () => null);

    const tersimpan = useMemo(() => {
        try {
            return JSON.parse(teks) ?? {};
        } catch {
            return {};
        }
    }, [teks]);

    useEffect(() => {
        if (!hrefMenuAktif) {
            return;
        }

        const alamat = search ? `${pathname}?${search}` : pathname;

        if (tersimpan[hrefMenuAktif] === alamat) {
            return;
        }

        try {
            sessionStorage.setItem(KUNCI, JSON.stringify({ ...tersimpan, [hrefMenuAktif]: alamat }));
        } catch {
            return;
        }

        window.dispatchEvent(new Event(NAMA_PERISTIWA));
    }, [hrefMenuAktif, pathname, search, tersimpan]);

    return tersimpan;
}
