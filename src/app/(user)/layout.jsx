import { wajibLogin } from "@/lib/auth";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { ToastProvider } from "@/components/layout/ToastProvider";

// Layout bersama untuk semua halaman user: /dashboard, /kategori, /sampah, /saran, dst.
// Nama folder "(user)" hanya pengelompok, tidak muncul di alamat.
//
// Catatan: layout tidak dijalankan ulang setiap pindah halaman, jadi halaman dan API
// yang mengambil data tetap harus memeriksa login sendiri.
export default async function UserLayout({ children }) {
    const user = await wajibLogin("user");

    return (
        <ToastProvider>
            <div className="flex min-h-screen gap-4 p-3 md:p-4">
                <Sidebar />

                <div className="flex min-w-0 flex-1 flex-col gap-4 pb-24 md:pb-0">
                    <Header name={user.nama} email={user.email} />
                    <main className="flex-1">{children}</main>
                </div>
            </div>
        </ToastProvider>
    );
}