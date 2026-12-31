import DaftarSaran from "@/components/admin/DaftarSaran";
import { wajibLogin } from "@/lib/auth";
import { ambilDaftarSaran } from "@/lib/saran";

export default async function AdminSaranPage({ searchParams }) {
    await wajibLogin("admin");

    const params = await searchParams;
    const hanyaMenarik = params.filter === "menarik";
    const data = await ambilDaftarSaran({
        jenis: String(params.jenis ?? ""),
        hanyaMenarik,
        halaman: Math.trunc(Number(params.halaman)) || 1,
    });

    return <DaftarSaran {...data} hanyaMenarik={hanyaMenarik} />;
}
