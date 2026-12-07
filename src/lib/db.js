import { Pool } from "pg";

// Pool disimpan di globalThis supaya tidak dibuat ulang setiap kali
// file berubah saat mode development (hot reload).
const globalUntukDb = globalThis;

if (!globalUntukDb.poolWorklog) {
    globalUntukDb.poolWorklog = new Pool({
        connectionString: process.env.DATABASE_URL,
        // Semua waktu dibaca menurut WITA
        options: "-c timezone=Asia/Makassar",
    });
}

const pool = globalUntukDb.poolWorklog;


export async function query(teksSql, parameter = []) {
    return pool.query(teksSql, parameter);
}


export async function jalankanTransaksi(isi) {
    const koneksi = await pool.connect();
    try {
        await koneksi.query("BEGIN");
        const hasil = await isi(koneksi);
        await koneksi.query("COMMIT");
        return hasil;
    } catch (error) {
        await koneksi.query("ROLLBACK");
        throw error;
    } finally {
        koneksi.release();
    }
}