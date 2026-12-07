"use client";

import { Plus, Trash2 } from "lucide-react";
import Button from "@/components/Button";
import Card from "@/components/Card";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/layout/ToastProvider";

// Halaman SEMENTARA untuk mencoba kerangka dan komponen dasar.
// Diganti dashboard asli (statistik dan grafik) pada langkah dashboard user.
export default function DashboardPage() {
    const { showToast } = useToast();

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card>
                <h2 className="text-lg font-semibold">Tombol</h2>

                <div className="mt-4 flex flex-wrap gap-3">
                    <Button icon={Plus}>Tambah</Button>
                    <Button variant="secondary">Sekunder</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="danger" icon={Trash2}>
                        Hapus
                    </Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button loading>Menyimpan</Button>
                </div>
            </Card>

            <Card>
                <h2 className="text-lg font-semibold">Lencana status</h2>

                <div className="mt-4 flex flex-wrap gap-3">
                    <StatusBadge status="Belum" />
                    <StatusBadge status="Proses" />
                    <StatusBadge status="Selesai" />
                    <StatusBadge status="Terlambat" />
                </div>
            </Card>

            <Card className="lg:col-span-2">
                <h2 className="text-lg font-semibold">Notifikasi singkat</h2>

                <div className="mt-4 flex flex-wrap gap-3">
                    <Button onClick={() => showToast("Kategori berhasil dibuat")}>Tes sukses</Button>
                    <Button variant="outline" onClick={() => showToast("Gagal menyimpan data", "error")}>
                        Tes gagal
                    </Button>
                </div>
            </Card>
        </div>
    );
}