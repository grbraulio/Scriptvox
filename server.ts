import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Lazy initializer for Google Gen AI
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Convert raw PCM audio buffer to standard WAV format
function pcmToWav(pcmDataBuffer: Buffer, sampleRate = 24000, numChannels = 1): Buffer {
  const wavHeader = Buffer.alloc(44);
  const dataSize = pcmDataBuffer.length;
  const fileSize = dataSize + 36;
  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;

  // RIFF header
  wavHeader.write("RIFF", 0);
  wavHeader.writeUInt32LE(fileSize, 4);
  wavHeader.write("WAVE", 8);

  // fmt chunk
  wavHeader.write("fmt ", 12);
  wavHeader.writeUInt32LE(16, 16); // Subchunk1Size
  wavHeader.writeUInt16LE(1, 20);  // AudioFormat (PCM = 1)
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(16, 34); // BitsPerSample

  // data chunk
  wavHeader.write("data", 36);
  wavHeader.writeUInt32LE(dataSize, 40);

  return Buffer.concat([wavHeader, pcmDataBuffer]);
}

// API Health
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API: AI Script Generator & Enhancer
app.post("/api/generate-script", async (req, res) => {
  try {
    const { prompt, platform, tone, duration, targetAudience, action } = req.body;
    const ai = getAiClient();

    let systemInstruction = `Eres un guionista experto para redes sociales (Reels, TikTok, Instagram, YouTube Shorts, Ads).
Crearás guiones persuasivos, atrapantes y optimizados para locución y síntesis de voz (TTS).
Responde SIEMPRE en formato JSON estricto con el siguiente esquema:
{
  "title": "Título sugerido para la publicación",
  "hook": "El gancho o hook inicial de los primeros 3 segundos",
  "body": "El contenido principal estructurado",
  "cta": "Llamado a la acción (Call to Action)",
  "fullScript": "Texto completo optimizado para locución directa",
  "toneNotes": "Indicación de ritmo y emoción para la locución",
  "estimatedDurationSeconds": 30,
  "suggestedVisuals": ["Idea de plano 1", "Idea de plano 2"],
  "tags": ["#hashtag1", "#hashtag2"]
}`;

    let userMessage = `Acción solicitada: ${action || "crear"}
Idea/Tema: "${prompt}"
Plataforma: ${platform || "Reels / TikTok"}
Tono de voz: ${tone || "Entusiasta y cercano"}
Duración deseada: ${duration || "30 segundos"}
Audiencia objetivo: ${targetAudience || "Público general"}`;

    if (action === "enhance") {
      userMessage = `Mejora y optimiza el siguiente guión existente para que suene más natural, persuasivo y efectivo al convertirse en voz hablada:
"${prompt}"
Plataforma: ${platform}
Tono deseado: ${tone}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userMessage,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text ? response.text.trim() : "{}";
    const parsedData = JSON.parse(jsonText);
    res.json({ success: true, data: parsedData });
  } catch (err: any) {
    console.error("Error generating script:", err);
    res.status(500).json({ success: false, error: err.message || "Error al generar el guión con IA" });
  }
});

// API: Gemini Text-To-Speech (TTS) using model gemini-3.1-flash-tts-preview
app.post("/api/generate-tts", async (req, res) => {
  try {
    const {
      text,
      voiceName = "Kore",
      toneInstruction = "",
      isMultiSpeaker = false,
      speakers = [],
    } = req.body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({ success: false, error: "El texto es requerido para la locución." });
    }

    const ai = getAiClient();

    let fullPrompt = text.trim();
    if (toneInstruction && toneInstruction.trim().length > 0) {
      fullPrompt = `Con estilo de voz ${toneInstruction}: ${fullPrompt}`;
    }

    let config: any = {
      responseModalities: [Modality.AUDIO],
    };

    if (isMultiSpeaker && Array.isArray(speakers) && speakers.length >= 2) {
      config.speechConfig = {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: speakers.map((spk: any) => ({
            speaker: spk.speakerName || "Locutor",
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: spk.voiceName || "Kore" },
            },
          })),
        },
      };
    } else {
      config.speechConfig = {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName },
        },
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: fullPrompt }] }],
      config,
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const inlineData = part?.inlineData;

    if (!inlineData || !inlineData.data) {
      throw new Error("No se recibió respuesta de audio de la API de Gemini TTS.");
    }

    const rawBase64 = inlineData.data;
    const rawBuffer = Buffer.from(rawBase64, "base64");
    const mimeType = inlineData.mimeType || "audio/pcm";

    let finalWavBuffer: Buffer;
    let finalMimeType = "audio/wav";

    // If response is raw PCM or audio/pcm, convert to standard WAV with RIFF header
    if (mimeType.includes("pcm") || !rawBuffer.slice(0, 4).toString("utf8").includes("RIFF")) {
      finalWavBuffer = pcmToWav(rawBuffer, 24000, 1);
    } else {
      finalWavBuffer = rawBuffer;
      finalMimeType = mimeType;
    }

    const finalBase64 = finalWavBuffer.toString("base64");
    const dataUrl = `data:${finalMimeType};base64,${finalBase64}`;

    // Calculate approximate duration in seconds based on 24000Hz 16-bit 1-channel PCM data length
    const pcmByteCount = rawBuffer.length;
    const bytesPerSecond = 24000 * 2; // 24000 samples/sec * 2 bytes/sample
    const estimatedDuration = Math.max(1, Math.round((pcmByteCount / bytesPerSecond) * 10) / 10);

    res.json({
      success: true,
      audioUrl: dataUrl,
      mimeType: finalMimeType,
      durationSeconds: estimatedDuration,
      byteSize: finalWavBuffer.length,
    });
  } catch (err: any) {
    console.error("Error generating TTS audio:", err);
    res.status(500).json({ success: false, error: err.message || "Error al generar el audio de voz" });
  }
});

// Start Express + Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ScriptVox server running on http://localhost:${PORT}`);
  });
}

startServer();
