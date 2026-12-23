import { z } from "zod";
import { query } from "@/lib/db";

// Aturan isian folder. Dipakai oleh API tambah dan ubah nama.
export const skemaFolder = z.object({
    nama: z.string().trim().min(1, "Nama folder wajib diisi").max(50, "Nama folder maksimal 50 karakter"),
});

// Memeriksa apakah pengguna sudah punya folder dengan nama yang sama (huruf besar/kecil dianggap sama)
export async function isNamaFolderDipakai(idPengguna, nama, excludeId = null) {
    const hasil = await query(
        `SELECT 1 FROM folder
         WHERE id_pengguna = $1
           AND LOWER(nama) = LOWER($2)
           AND ($3::int IS NULL OR id_folder <> $3)
         LIMIT 1`,
        [idPengguna, nama, excludeId]
    );

    return hasil.rowCount > 0;
}

// Memeriksa apakah folder ini milik pengguna tersebut.
export async function isFolderMilik(idPengguna, idFolder) {
    const hasil = await query("SELECT 1 FROM folder WHERE id_folder = $1 AND id_pengguna = $2", [idFolder, idPengguna]);

    return hasil.rowCount > 0;
}

// Menentukan folder tujuan saat sebuah kategori dipulihkan dari sampah.
// kategori: { id_folder, nama_folder_asal } dari baris kategori itu.
// 1. Foldernya masih ada: kategori kembali ke sana.
// 2. Foldernya sudah dihapus, tapi ada folder lain bernama sama: pakai folder itu.
// 3. Foldernya sudah dihapus dan tidak ada yang sama: folder dibuat ulang.
// 4. Kategori memang tidak punya folder: tetap tanpa folder.
export async function siapkanFolderPemulihan(client, idPengguna, kategori) {
    if (kategori.id_folder) {
        return { idFolder: kategori.id_folder, namaFolderBaru: null };
    }

    if (!kategori.nama_folder_asal) {
        return { idFolder: null, namaFolderBaru: null };
    }

    const hasilSama = await client.query(
        "SELECT id_folder FROM folder WHERE id_pengguna = $1 AND LOWER(nama) = LOWER($2) LIMIT 1",
        [idPengguna, kategori.nama_folder_asal]
    );

    if (hasilSama.rows[0]) {
        return { idFolder: hasilSama.rows[0].id_folder, namaFolderBaru: null };
    }

    const hasilBaru = await client.query(
        "INSERT INTO folder (id_pengguna, nama) VALUES ($1, $2) RETURNING id_folder",
        [idPengguna, kategori.nama_folder_asal]
    );

    return { idFolder: hasilBaru.rows[0].id_folder, namaFolderBaru: kategori.nama_folder_asal };
}
