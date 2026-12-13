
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
Buat rancangan animasi cerita berbahasa Indonesia.

Judul: ${body.title || "Cerita"}
Gaya: ${body.style || "3D Cartoon Low Poly"}
Format: ${body.format || "9:16"}
Durasi: ${body.duration || 180} detik.

Cerita:
${script}

Bagi cerita menjadi beberapa adegan berurutan.
Untuk setiap adegan tuliskan:
1. Durasi.
2. Narasi.
3. Deskripsi visual.
4. Prompt gambar.

Jaga konsistensi karakter, wajah, dan pakaian.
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
      error: String(error.message || error)
    }, { status: 500 });
  }
}
