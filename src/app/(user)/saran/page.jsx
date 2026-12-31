import { Bookmark, MessageSquareText } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import FormSaran from "@/components/saran/FormSaran";
import RiwayatSaran from "@/components/saran/RiwayatSaran";
import { wajibLogin } from "@/lib/auth";
import { ambilRiwayatSaran } from "@/lib/saran";

export default async function SaranPage() {
    const user = await wajibLogin("user");
    const riwayat = await ambilRiwayatSaran(user.id_pengguna);

    return (
        <div className="space-y-5 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div>
                    <h2 className="text-xl font-semibold">Riwayat saran</h2>
                    <p className="flex flex-wrap items-center gap-1 text-sm text-ink-soft">
                        Ikon <Bookmark className="size-4 text-status-proses" fill="currentColor" aria-label="penanda" />{" "}
                        berarti saran Anda dinilai menarik.
                    </p>
                </div>
                <FormSaran />
            </div>

            {riwayat.length === 0 ? (
                <EmptyState icon={MessageSquareText} title="Belum ada saran" />
            ) : (
                <RiwayatSaran daftar={riwayat} />
            )}
        </div>
    );
}
