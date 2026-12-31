import KelolaPengguna from "@/components/admin/KelolaPengguna";
import { wajibLogin } from "@/lib/auth";
import { ambilDaftarPengguna } from "@/lib/admin";
import { peranYangDikelola } from "@/lib/peran";

export default async function PenggunaPage() {
    const admin = await wajibLogin("admin");
    const daftarPeran = peranYangDikelola(admin.peran);

    // Super admin juga melihat baris super admin (tanpa tombol aksi).
    const dilihat = admin.peran === "superadmin" ? ["superadmin", ...daftarPeran] : daftarPeran;
    const daftar = await ambilDaftarPengguna(dilihat);

    return <KelolaPengguna daftar={daftar} daftarPeran={daftarPeran} />;
}
