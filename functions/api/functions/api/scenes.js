export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      throw new Error("Binding AI belum terhubung.");
    }

    const body = await request.json();
    const script = String(body.script || "").trim();

    if (!script || script.length > 12000) {
      throw new Error("Skrip kosong atau terlalu panjang.");
    }

    const prompt = `
Kamu adalah sutradara animasi profesional.

Judul: ${body.title || "Cerita"}
Gaya visual: ${body.style || "3D Cartoon Low Poly"}
Format: ${body.format || "9:16"}
Durasi target: ${body.duration || 180} detik.

Skrip cerita:
${script}

Buat rancangan adegan secara berurutan.
Setiap adegan harus memiliki:
1. Nomor dan durasi adegan.
2. Narasi.
3. Deskripsi visual.
4. Prompt gambar yang terperinci.

Pertahankan wajah, pakaian, dan desain karakter
agar konsisten sepanjang cerita.
Gunakan bahasa Indonesia.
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
      result?.choices?.[0]?.message?.content ??
      result?.response ??
      result?.output_text;

    if (typeof answer !== "string" || !answer.trim()) {
      throw new Error(
        "Teks AI kosong. Properti respons: " +
        Object.keys(result || {}).join(", ")
      );
    }

    return Response.json({
      success: true,
      scenes: answer
    });

  } catch (error) {
    return Response.json({
      success: false,
      error: error.message || "Terjadi kesalahan."
    }, { status: 500 });
  }
}
