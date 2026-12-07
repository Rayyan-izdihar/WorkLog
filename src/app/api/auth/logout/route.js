import { hapusSesi } from "@/lib/auth";

export async function POST() {
    await hapusSesi();

    return Response.json({ pesan: "Berhasil keluar" });
}