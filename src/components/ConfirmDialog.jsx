"use client";

import Button from "@/components/Button";
import Modal from "@/components/Modal";

// Pop-up konfirmasi sebelum tindakan berbahaya (misalnya hapus).
export default function ConfirmDialog({ open, title, message, confirmLabel = "Hapus", cancelLabel = "Batal", loading = false, onConfirm, onCancel }) {
    return (
        <Modal open={open} onClose={onCancel} title={title}>
            <p className="text-ink-soft">{message}</p>

            <div className="mt-8 flex justify-end gap-3">
                <Button variant="outline" onClick={onCancel} disabled={loading}>
                    {cancelLabel}
                </Button>
                <Button variant="danger" onClick={onConfirm} loading={loading}>
                    {confirmLabel}
                </Button>
            </div>
        </Modal>
    );
}