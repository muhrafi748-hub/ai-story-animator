export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json({
        success: false,
        error: "Workers AI belum terhubung. Periksa binding AI."
      }, { status: 500 });
    }

    const body = await request.json();

    const script = String(body.script || "").trim();
    const title = String(body.title || "Cerita").slice(0, 200);
    const style = String(body.style || "3D Cartoon Low Poly");
    const format = String(body.format || "9:16");
    const duration = Number(body.duration || 180);

    if (!script || script.length > 12000) {
      return Response.json({
        success: false,
        error: "Skrip kosong atau terlalu panjang."
      }, { status: 400 });
    }

    const prompt = `
Kamu adalah sutradara animasi profesional.

Judul cerita: ${title}
Gaya visual: ${style}
Format video: ${format}
Durasi target: ${duration} detik.

Skrip:
${script}

Buat rancangan adegan animasi secara berurutan.
Untuk setiap adegan sertakan:
- Nomor adegan dan durasi
- Narasi
- Deskripsi visual
- Prompt gambar yang terperinci

Pertahankan karakter, wajah, pakaian, dan gaya visual
agar konsisten dari awal sampai akhir cerita.

Gunakan bahasa Indonesia dan jangan mengubah alur cerita.
`;

    const result = await env.AI.run(
      "@cf/google/gemma-4-26b-a4b-it",
      {
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 6000
      }
    );

    const answer = result.response || result.output_text || "";

    if (!answer) {
      throw new Error("AI tidak memberikan hasil.");
    }

    return Response.json({
      success: true,
      scenes: answer
    });

  } catch (error) {
    return Response.json({
      success: false,
      error: error.message || "Terjadi kesalahan AI."
    }, { status: 500 });
  }
}

