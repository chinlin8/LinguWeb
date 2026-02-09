
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { WebContent } from "./types";

const API_KEY = process.env.API_KEY || "";

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: API_KEY });
};

/**
 * Uses Gemini to search and extract content from a URL, 
 * structuring it into paragraphs and sentences with Traditional Chinese translations.
 */
export async function analyzeUrl(url: string): Promise<WebContent> {
  const ai = getGeminiClient();
  const prompt = `
    請找到這個網址的內容：${url}。
    請提取主要文章內容並進行整理。
    請務必使用「繁體中文」(Traditional Chinese) 進行翻譯和摘要。
    請提供以下結構化的 JSON 格式：
    {
      "title": "文章標題",
      "paragraphs": [
        {
          "id": "p1",
          "sentences": [
            { "en": "Sentence in English", "zh": "對應的繁體中文翻譯" }
          ],
          "keyPoint": "此段落的繁體中文重點摘要。"
        }
      ]
    }
    僅返回有效的 JSON。如果內容太長，請集中在前面的段落。
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          paragraphs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                sentences: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      en: { type: Type.STRING },
                      zh: { type: Type.STRING }
                    },
                    required: ["en", "zh"]
                  }
                },
                keyPoint: { type: Type.STRING }
              },
              required: ["id", "sentences", "keyPoint"]
            }
          }
        },
        required: ["title", "paragraphs"]
      }
    },
  });

  const rawJson = response.text;
  const data = JSON.parse(rawJson);
  
  // Extract grounding sources if available
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || "來源",
    uri: chunk.web?.uri || ""
  })).filter((s: any) => s.uri) || [];

  return { ...data, sources };
}

/**
 * Uses Gemini TTS to read a sentence aloud.
 */
export async function speakSentence(text: string, audioContext: AudioContext): Promise<void> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) return;

  const audioData = decode(base64Audio);
  const audioBuffer = await decodeAudioData(audioData, audioContext, 24000, 1);
  
  const source = audioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(audioContext.destination);
  source.start();
}

// Helper functions for audio processing
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
