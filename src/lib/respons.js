// Pembantu kecil untuk API route.

// Membaca body JSON. Jika bukan JSON yang sah, hasilnya objek kosong.
export async function bacaBodyJson(request) {
    try {
        return await request.json();
    } catch {
        return {};
    }
}

// Respons kesalahan dengan bentuk seragam: { pesan }
export function galat(pesan, status) {
    return Response.json({ pesan }, { status });
}

// Mengubah teks id dari alamat menjadi angka. Jika bukan angka yang sah, hasilnya null.
export function parseId(value) {
    const id = Number(value);

    return Number.isInteger(id) && id > 0 ? id : null;
}

// Mengubah isi body menjadi daftar id yang sah (angka bulat positif, tanpa duplikat, maksimal 500).
// Jika bukan larik, hasilnya daftar kosong.
export function parseDaftarId(value) {
    if (!Array.isArray(value)) {
        return [];
    }

    return [...new Set(value.map(parseId).filter(Boolean))].slice(0, 500);
}
