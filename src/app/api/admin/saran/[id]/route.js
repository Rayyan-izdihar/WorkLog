import { query } from "@/lib/db";
import { ambilAdmin } from "@/lib/auth";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

async function ubahSaran(params, sql, parameter, pesan) {
    if (!(await ambilAdmin())) {
        return galat("Akses ditolak", 403);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Saran tidak ditemukan", 404);
    }

    try {
        const hasil = await query(sql, [id, ...parameter]);

        return hasil.rowCount === 0 ? galat("Saran tidak ditemukan", 404) : Response.json({ pesan });
    } catch (error) {
        console.error("Gagal mengubah saran:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}

export async function PATCH(request, { params }) {
    const menarik = (await bacaBodyJson(request)).menarik === true;
    const pesan = menarik ? "Disimpan sebagai menarik" : "Tanda menarik dilepas";

    return ubahSaran(params, "UPDATE saran SET menarik = $2 WHERE id_saran = $1", [menarik], pesan);
}

export async function DELETE(request, { params }) {
    return ubahSaran(params, "DELETE FROM saran WHERE id_saran = $1", [], "Saran dihapus");
}
