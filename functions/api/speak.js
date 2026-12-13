export async function onRequestPost({ request }) {
  try {
    const body = await request.json();
    const text = (body.text || "").trim();

    if (!text) {
      return Response.json(
        { success: false, error: "Teks narasi masih kosong." },
        { status: 400 }
      );
    }

    if (text.length > 500) {
      return Response.json(
        { success: false, error: "Maksimal 500 karakter per permintaan." },
        { status: 400 }
      );
    }

    const response = await fetch("https://api.tts.ai/v1/tts/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "piper",
        text: text,
        voice: "id_ID-news_tts-medium",
        language: "id",
        format: "mp3"
      })
    });

    if (!response.ok) {
      const error = await response.text();
      return Response.json(
        { success: false, error: error },
        { status: response.status }
      );
    }

    return new Response(response.body, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Disposition": "attachment; filename=narasi.mp3"
      }
    });

  } catch (error) {
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
