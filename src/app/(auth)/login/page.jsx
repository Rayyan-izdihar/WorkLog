import KerangkaAuth from "@/components/auth/KerangkaAuth";
import FormLogin from "@/components/auth/FormLogin";

export const metadata = { title: "Masuk | WorkLog" };

// Pesan yang bisa muncul lewat alamat /login?pesan=...
const DAFTAR_PESAN = {
    terdaftar: { jenis: "sukses", teks: "Akun berhasil dibuat. Silakan masuk." },
    berakhir: { jenis: "info", teks: "Sesi berakhir atau akun tidak aktif. Silakan masuk lagi." },
};

export default async function HalamanLogin({ searchParams }) {
    const { pesan } = await searchParams;

    return (
        <KerangkaAuth judul="Selamat datang kembali" subjudul="Masuk untuk melanjutkan ke tugas-tugasmu.">
            <FormLogin pesanAwal={DAFTAR_PESAN[pesan]} />
        </KerangkaAuth>
    );
}