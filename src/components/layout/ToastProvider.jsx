"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { CircleAlert, CircleCheck, TriangleAlert, X } from "lucide-react";

// Notifikasi singkat (toast) untuk umpan balik setiap aksi.
// Cara pakai di komponen client mana pun di dalam layout user:
//     const { showToast } = useToast();
//     showToast("Kategori berhasil dibuat");            // sukses
//     showToast("Gagal menyimpan", "error");            // gagal
//     showToast("Perubahan tidak disimpan", "warning"); // peringatan

const ToastContext = createContext(null);
const DURATION = 4000; // lama notifikasi tampil (milidetik)
const EXIT_DURATION = 300; // lama animasi keluar (milidetik), samakan dengan toast-out di globals.css

let nextId = 1;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    // Menutup notifikasi dalam dua tahap:
    // 1. tandai closing agar animasi keluar berjalan,
    // 2. setelah animasi selesai, hapus dari daftar.
    const closeToast = useCallback((id) => {
        setToasts((current) => current.map((toast) => (toast.id === id ? { ...toast, closing: true } : toast)));

        setTimeout(() => {
            setToasts((current) => current.filter((toast) => toast.id !== id));
        }, EXIT_DURATION);
    }, []);

    const showToast = useCallback(
        (message, type = "success") => {
            const id = nextId++;

            setToasts((current) => [...current, { id, message, type, closing: false }]);
            setTimeout(() => closeToast(id), DURATION);
        },
        [closeToast]
    );

    const value = useMemo(() => ({ showToast }), [showToast]);

    return (
        <ToastContext.Provider value={value}>
            {children}

            <div
                aria-live="polite"
                className="fixed right-4 bottom-24 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 md:bottom-6"
            >
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-card ring-1 ${
                            toast.closing ? "animate-toast-out" : "animate-toast-in"
                        } ${
                            toast.type === "error"
                                ? "bg-coral-soft text-status-terlambat ring-coral/30"
                                : toast.type === "warning"
                                  ? "bg-sun-soft text-ink ring-sun/50"
                                  : "bg-brand-50 text-brand-700 ring-brand-200"
                        }`}
                    >
                        {toast.type === "error" ? (
                            <CircleAlert className="mt-0.5 size-5 shrink-0" />
                        ) : toast.type === "warning" ? (
                            <TriangleAlert className="mt-0.5 size-5 shrink-0" />
                        ) : (
                            <CircleCheck className="mt-0.5 size-5 shrink-0" />
                        )}

                        <span className="flex-1">{toast.message}</span>

                        <button type="button" onClick={() => closeToast(toast.id)} aria-label="Tutup">
                            <X className="size-4" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error("useToast harus dipakai di dalam ToastProvider");
    }

    return context;
}