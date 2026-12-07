// Pembatasan percobaan login (versi sederhana, disimpan di memori server).
// Aturan: 5 kali gagal berturut-turut, login ditahan selama 5 menit.
// Catatan: data hilang jika server dimulai ulang.

const MAKS_GAGAL = 5;
const MENIT_TAHAN = 5;

// Disimpan di globalThis supaya tidak ter-reset saat hot reload di development.
const globalUntukBatas = globalThis;

if (!globalUntukBatas.catatanLoginGagal) {
    globalUntukBatas.catatanLoginGagal = new Map();
}

const catatan = globalUntukBatas.catatanLoginGagal;

// Mengembalikan sisa menit penahanan, atau 0 jika tidak sedang ditahan.
export function sisaMenitDitahan(email) {
    const data = catatan.get(email);

    if (!data || !data.tahanSampai) {
        return 0;
    }

    const sisaMilidetik = data.tahanSampai - Date.now();

    if (sisaMilidetik <= 0) {
        catatan.delete(email);
        return 0;
    }

    return Math.ceil(sisaMilidetik / 60000);
}

export function catatGagal(email) {
    const data = catatan.get(email) ?? { gagal: 0, tahanSampai: 0 };

    data.gagal += 1;

    if (data.gagal >= MAKS_GAGAL) {
        data.tahanSampai = Date.now() + MENIT_TAHAN * 60000;
        data.gagal = 0;
    }

    catatan.set(email, data);
}

export function resetGagal(email) {
    catatan.delete(email);
}