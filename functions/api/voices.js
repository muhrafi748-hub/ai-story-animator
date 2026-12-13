export async function onRequestGet() {
  const response = await fetch(
    "https://api.tts.ai/v1/voices/?language=id&model=piper"
  );

  const hasil = await response.text();

  return new Response(hasil, {
    status: response.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}
