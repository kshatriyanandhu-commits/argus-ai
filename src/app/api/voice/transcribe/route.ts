import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File | null;

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided." }, { status: 400 });
    }

    const dashscopeKey = process.env.DASHSCOPE_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;

    // 1. Try Qwen ASR first if DASHSCOPE_API_KEY is available
    if (dashscopeKey) {
      try {
        const arrayBuffer = await audioFile.arrayBuffer();
        const base64Audio = Buffer.from(arrayBuffer).toString("base64");
        const mimeType = audioFile.type || "audio/webm";
        const dataUri = `data:${mimeType};base64,${base64Audio}`;

        const qwenRes = await fetch(
          "https://dashscope-intl.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${dashscopeKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: process.env.QWEN_ASR_MODEL?.trim() || "qwen-audio-3.1-asr-flash",
              input: {
                messages: [
                  {
                    role: "user",
                    content: [
                      {
                        input_audio: {
                          data: dataUri,
                        },
                      },
                    ],
                  },
                ],
              },
              parameters: {
                format: mimeType.includes("wav")
                  ? "wav"
                  : mimeType.includes("mp3")
                  ? "mp3"
                  : "opus",
              },
            }),
          }
        );

        if (qwenRes.ok) {
          const qwenData = await qwenRes.json();
          const transcript =
            qwenData?.output?.choices?.[0]?.message?.content?.[0]?.text ||
            qwenData?.output?.text ||
            "";
          if (transcript.trim()) {
            return NextResponse.json({
              text: transcript.trim(),
              provider: "qwen-asr",
            });
          }
        }
      } catch (qwenErr) {
        console.warn("Qwen ASR failed, falling back to Groq Whisper:", qwenErr);
      }
    }

    // 2. Failover to Groq Whisper
    if (!groqKey) {
      return NextResponse.json(
        { error: "Neither DASHSCOPE_API_KEY nor GROQ_API_KEY succeeded." },
        { status: 500 }
      );
    }

    const groq = new Groq({ apiKey: groqKey });
    const transcription = await groq.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-large-v3-turbo",
      response_format: "json",
    });

    return NextResponse.json({
      text: transcription.text.trim(),
      provider: "groq-whisper",
    });
  } catch (err: unknown) {
    console.error("Transcription error:", err);
    return NextResponse.json(
      { error: "Failed to transcribe audio." },
      { status: 500 }
    );
  }
}