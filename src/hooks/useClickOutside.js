import { useEffect } from "react";

// Memanggil onClose saat pengguna klik di luar elemen ref atau menekan tombol Escape.
// aktif: pasang pendengar hanya saat menu terbuka (kirim nilai open dari menu).
// Contoh: useClickOutside(menuRef, () => setOpen(false), open);
export default function useClickOutside(ref, onClose, aktif = true) {
    useEffect(() => {
        if (!aktif) {
            return;
        }

        function handleClickOutside(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                onClose();
            }
        }

        function handleEscape(e) {
            if (e.key === "Escape") {
                onClose();
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [ref, onClose, aktif]);
}