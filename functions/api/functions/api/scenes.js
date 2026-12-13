export async function onRequestPost({ request, env }) {
  try {
    const { script, style } = await request.json();

    if (!script || script.length > 12000) {
      return Response.json(
        { error: "Skrip kosong atau terlalu panjang." },
        { status: 400 }
      );
    }

    const result = await env.AI.run(
      "@cf/google/gemma-4-26b-a4b-it",
      {
        messages: [
          {
            role: "system",
            content: "Kamu adalah sutradara animasi 3D. Bagi cerita menjadi adegan berurutan. Pertahankan karakter, pakaian, dan gaya visual yang konsisten. Jawab dalam bahasa Indonesia."
          },
          {
            role: "user",
            content:
              "Buat rancangan adegan animasi dari cerita berikut. " +
              "Gaya visual: " + (style || "3D Cartoon Low Poly") +
              ". Sertakan nomor adegan, narasi, deskripsi visual, dan prompt gambar. Cerita: " +
              script
          }
        ]
      }
    );

    return Response.json({
      success: true,
      scenes: result.response || result
    });

  } catch (error) {
    return Response.json(
      { error: "Gagal menghubungi AI: " + error.message },
      { status: 500 }
    );
  }
}

