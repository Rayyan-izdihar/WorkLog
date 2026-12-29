import Link from "next/link";
import { redirect } from "next/navigation";
import Card from "@/components/Card";
import Dashboard from "@/components/dashboard/Dashboard";
import { ambilPenggunaAktif } from "@/lib/auth";
import { ambilStatistik } from "@/lib/statistik";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna) {
        redirect("/login");
    }

    const data = await ambilStatistik(pengguna.id_pengguna);

    if (data.total === 0) {
        return (
            <Card className="py-16 text-center">
                <h2 className="text-lg font-semibold">Belum ada tugas</h2>
                <p className="mt-1 text-ink-soft">Tambahkan tugas untuk melihat progres dan urutan pengerjaan.</p>
                <Link
                    href="/kategori"
                    className="mt-5 inline-block rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                    Buat tugas pertama
                </Link>
            </Card>
        );
    }

    return <Dashboard data={data} />;
}