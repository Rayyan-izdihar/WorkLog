"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/layout/ToastProvider";

let penjaga = null;

// Perpindahan halaman lewat kode (bukan klik tautan) dibungkus fungsi ini agar ikut dijaga.
export function lanjutkanNavigasi(aksi) {
    if (penjaga) {
        penjaga(aksi);
    } else {
        aksi();
    }
}

// Menahan perpindahan halaman selama ada perubahan yang belum disimpan.
export default function usePenjagaPerubahan(berubah) {
    const router = useRouter();
    const { showToast } = useToast();
    const [tertunda, setTertunda] = useState(null); // { aksi } yang menunggu konfirmasi
    const berubahRef = useRef(false);

    useEffect(() => {
        berubahRef.current = berubah;

        if (!berubah) {
            return;
        }

        penjaga = (aksi) => setTertunda({ aksi });

        // Ditangkap sebelum tautan diproses Next.js.
        function handleKlik(e) {
            const tautan = e.target.closest?.("a[href]");

            if (!tautan || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || tautan.target === "_blank") {
                return;
            }

            const tujuan = new URL(tautan.href);
            const alamat = tujuan.pathname + tujuan.search;

            if (tujuan.origin !== window.location.origin || alamat === window.location.pathname + window.location.search) {
                return;
            }

            e.preventDefault();
            e.stopPropagation();
            setTertunda({ aksi: () => router.push(alamat) });
        }

        // Tutup tab atau refresh: hanya bisa memakai peringatan bawaan browser.
        function handleTutup(e) {
            e.preventDefault();
            e.returnValue = "";
        }

        document.addEventListener("click", handleKlik, true);
        window.addEventListener("beforeunload", handleTutup);

        return () => {
            penjaga = null;
            document.removeEventListener("click", handleKlik, true);
            window.removeEventListener("beforeunload", handleTutup);
        };
    }, [berubah, router]);

    // Halaman ditinggalkan tanpa lewat dialog (misalnya tombol Back browser).
    useEffect(
        () => () => {
            if (berubahRef.current) {
                showToast("Perubahan tidak disimpan", "warning");
            }
        },
        [showToast]
    );

    return {
        menunggu: tertunda !== null,
        batal: () => setTertunda(null),
        buang() {
            berubahRef.current = false;
            penjaga = null;
            tertunda?.aksi();
            setTertunda(null);
        },
    };
}
