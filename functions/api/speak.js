export async function onRequestPost({ request }) {
  try {
    const body = await request.json();
    const text = (body.text || "").trim();

    if (!text) {
      return Response.json(
        { success: false, error: "Teks kosong." },
        { status: 400 }
      );
    }

    if (text.length > 500) {
      return Response.json(
        { success: false, error: "Maksimal 500 karakter." },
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
        voice: "id_ID-news_tts-medium",
        text: text
      })
    });

    const contentType = response.headers.get("content-type") || "";

    if (!response.ok) {
      const error = await response.text();
      return Response.json(
        { success: false, error },
        { status: response.status }
      );
    }

    if (!contentType.includes("audio")) {
      const error = await response.text();
      return Response.json(
        { success: false, error: "API tidak mengembalikan audio: " + error },
        { status: 502 }
      );
    }

    const audio = await response.arrayBuffer();

    if (audio.byteLength < 1000) {
      return Response.json(
        { success: false, error: "Audio kosong atau terlalu kecil." },
        { status: 502 }
      );
    }

    return new Response(audio, {
      headers: {
        "Content-Type": contentType,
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
