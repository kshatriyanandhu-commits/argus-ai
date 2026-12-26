import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.DASHSCOPE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "DASHSCOPE_API_KEY is not configured. Using browser fallback." },
        { status: 501 }
      );
    }

    const { text, voice = "Cherry", language_type = "Auto" } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Text is required." }, { status: 400 });
    }

    // Qwen-TTS HTTP API has a 600-character limit per request
    const cleanText = text
      .replace(/```[\s\S]*?```/g, "code block omitted.")
      .replace(/[*_`#]/g, "")
      .trim()
      .slice(0, 600);

    const response = await fetch(
      "https://dashscope-intl.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.QWEN_TTS_MODEL?.trim() || "qwen3-tts-flash",
          input: {
            text: cleanText,
            voice,
            language_type,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Qwen TTS error:", data);
      return NextResponse.json(
        { error: data?.message || "Qwen TTS generation failed." },
        { status: response.status }
      );
    }

    const audioUrl = data?.output?.audio?.url;
    const audioBase64 = data?.output?.audio?.data;

    if (!audioUrl && !audioBase64) {
      return NextResponse.json(
        { error: "No audio returned from Qwen TTS." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      url: audioUrl || null,
      data: audioBase64 || null,
    });
  } catch (err) {
    console.error("TTS route error:", err);
    return NextResponse.json(
      { error: "Failed to synthesize speech." },
      { status: 500 }
    );
  }
}