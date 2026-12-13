export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      throw new Error("Binding AI belum terhubung.");
    }

    const body = await request.json();
    const prompt = String(body.prompt || "").trim();

    if (!prompt || prompt.length > 2048) {
      throw new Error("Prompt kosong atau terlalu panjang.");
    }

    const result = await env.AI.run(
      "@cf/black-forest-labs/flux-1-schnell",
      {
        prompt,
        steps: 4
      }
    );

    if (!result || !result.image) {
      throw new Error("AI tidak menghasilkan gambar.");
    }

    return Response.json({
      success: true,
      image: "data:image/jpeg;base64," + result.image
    });

  } catch (error) {
    return Response.json({
      success: false,
      error: error.message || "Gagal membuat gambar."
    }, { status: 500 });
  }
}

