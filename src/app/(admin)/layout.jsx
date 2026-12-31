import { wajibLogin } from "@/lib/auth";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { ToastProvider } from "@/components/layout/ToastProvider";

// Layout halaman admin. Nama folder "(admin)" tidak muncul di alamat.
export default async function AdminLayout({ children }) {
    const admin = await wajibLogin("admin");

    return (
        <ToastProvider>
            <div className="flex min-h-screen gap-4 p-3 md:p-4">
                <Sidebar area="admin" />

                <div className="flex min-w-0 flex-1 flex-col gap-4 pb-24 md:pb-0">
                    <Header area="admin" name={admin.nama} email={admin.email} />
                    <main className="flex-1">{children}</main>
                </div>
            </div>
        </ToastProvider>
    );
}
