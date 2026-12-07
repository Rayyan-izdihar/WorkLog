import KerangkaAuth from "@/components/KerangkaAuth";
import FormRegister from "@/components/FormRegister";

export const metadata = { title: "Daftar | WorkLog" };

export default function HalamanRegister() {
    return (
        <KerangkaAuth judul="Buat akun baru" subjudul="Mulai catat dan pantau tugasmu di WorkLog.">
            <FormRegister />
        </KerangkaAuth>
    );
}