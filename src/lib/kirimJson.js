export async function kirimJson(url, method = "POST", body) {
    let response;

    try {
        response = await fetch(url, {
            method,
            headers: body ? { "Content-Type": "application/json" } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        return { ok: false, data: { pesan: "Tidak dapat terhubung ke server" } };
    }

    const data = await response.json().catch(() => ({ pesan: "Terjadi kesalahan pada server" }));

    return { ok: response.ok, data };
}