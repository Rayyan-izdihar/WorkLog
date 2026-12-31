import { query } from "@/lib/db";
import { ambilAdmin } from "@/lib/auth";
import { peranYangDikelola } from "@/lib/peran";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// Aktifkan atau nonaktifkan akun.
export async function PATCH(request, { params }) {
    const admin = await ambilAdmin();

    if (!admin) {
        return galat("Akses ditolak", 403);
    }

    const id = parseId((await params).id);
    const { aktif } = await bacaBodyJson(request);

    if (!id || typeof aktif !== "boolean") {
        return galat("Data tidak sah", 400);
    }

    if (id === admin.id_pengguna) {
        return galat("Akun sendiri tidak dapat diubah", 400);
    }

    try {
        const hasil = await query("UPDATE pengguna SET aktif = $1 WHERE id_pengguna = $2 AND peran = ANY($3)", [
            aktif,
            id,
            peranYangDikelola(admin.peran),
        ]);

        if (hasil.rowCount === 0) {
            return galat("Akun tidak ditemukan", 404);
        }

        return Response.json({ pesan: aktif ? "Akun diaktifkan" : "Akun dinonaktifkan" });
    } catch (error) {
        console.error("Gagal mengubah akun:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
