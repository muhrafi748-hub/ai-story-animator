export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      throw new Error("Binding AI belum terhubung.");
    }

    const body = await request.json();
    const script = String(body.script || "").trim();

    if (!script) {
      throw new Error("Masukkan cerita terlebih dahulu.");
    }

    const prompt = `
Buat rancangan animasi cerita 3D kartun berbahasa Indonesia.

Judul: ${body.title || "Cerita"}
Gaya: ${body.style || "3D Cartoon"}
Format: 9:16 vertikal
Durasi: ${body.duration || 180} detik.

CERITA:
${script}

Bagi cerita menjadi 5 sampai 10 adegan berurutan.

ATURAN PENTING:
- Pertahankan karakter yang sama di semua adegan.
- Wajah, rambut, pakaian, dan warna karakter tidak boleh berubah.
- Gunakan suasana dan lingkungan yang konsisten.
- Setiap adegan harus memiliki visual yang jelas.
- Buat prompt gambar dalam bahasa Inggris agar mudah digunakan AI gambar.
- Gunakan gaya animasi 3D kartun berkualitas tinggi.

FORMAT HASIL:

JUDUL CERITA:

DESKRIPSI KARAKTER UTAMA:

ADEGAN 1:
Durasi:
Narasi:
Deskripsi visual:
Prompt gambar:

ADEGAN 2:
Durasi:
Narasi:
Deskripsi visual:
Prompt gambar:

Lanjutkan sampai cerita selesai.

Pastikan setiap prompt gambar mengulang ciri fisik dan pakaian karakter agar tampil konsisten.
`;

    const result = await env.AI.run(
      "@cf/google/gemma-4-26b-a4b-it",
      {
        messages: [
          { role: "user", content: prompt }
        ],
        max_completion_tokens: 3000,
        chat_template_kwargs: {
          enable_thinking: false
        }
      }
    );

    const answer =
      result?.choices?.[0]?.message?.content ||
      result?.response ||
      result?.output_text ||
      "";

    return Response.json({
      success: true,
      scenes: answer || JSON.stringify(result)
    });

  } catch (error) {
    return Response.json({
      success: false,
      error: error.message || "Terjadi kesalahan."
    }, { status: 500 });
  }
}
