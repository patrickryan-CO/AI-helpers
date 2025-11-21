import { GoogleGenAI, Chat, GenerateContentResponse, LiveServerMessage, Modality, Blob } from "@google/genai";

// --- API KEY CHECK ---
// In a real app, we rely on process.env.API_KEY. 
// We will throw a friendly error in the UI if it's missing, but here we assume the environment is set up.
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from process.env");
    // We allow the app to crash/error gracefully in UI if key is missing
  }
  return new GoogleGenAI({ apiKey: apiKey || '' });
};

// --- CHAT BOT (Gemini 3 Pro) ---
export const createSherpaChat = (): Chat => {
  const ai = getClient();
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "You are a friendly, encouraging, and knowledgeable AI Sherpa. You guide users (climbers) in learning about Gemini and NotebookLM. Keep answers concise (under 150 words unless asked for more). Use analogies related to hiking, climbing, and exploration. Be helpful and supportive.",
    },
  });
};

export const sendMessageToSherpa = async (chat: Chat, message: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await chat.sendMessage({ message });
    return response.text || "I'm sorry, I lost my footing. Could you repeat that?";
  } catch (error) {
    console.error("Sherpa Chat Error:", error);
    return "My radio signal is weak (API Error). Please check your connection.";
  }
};

// --- IMAGE EDITING (Gemini 2.5 Flash Image) ---
// Note: The prompt asks for "Nano banana powered app" features for editing.
// Mapping strictly to 'gemini-2.5-flash-image' as per system instructions for "nano banana".
export const editImageWithGemini = async (
  imageBase64: string,
  mimeType: string,
  prompt: string
): Promise<string | null> => {
  const ai = getClient();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageBase64,
              mimeType: mimeType,
            },
          },
          {
            text: `Edit this image: ${prompt}. Return ONLY the image.`,
          },
        ],
      },
    });

    // Iterate to find image part
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Edit Error:", error);
    throw error;
  }
};

// --- LIVE API HELPERS ---
// Copying specific encoding/decoding logic from system instructions

export function createPcmBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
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

export const connectToLiveApi = async (
  onOpen: () => void,
  onMessage: (message: LiveServerMessage) => void,
  onError: (e: ErrorEvent) => void,
  onClose: (e: CloseEvent) => void
) => {
  const ai = getClient();
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: onOpen,
      onmessage: onMessage,
      onerror: onError,
      onclose: onClose,
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } },
      },
      systemInstruction: 'You are an interactive language tutor helping the user practice speaking. Be brief, fun, and encouraging.',
    },
  });
};
