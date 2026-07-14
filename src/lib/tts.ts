import { GoogleGenAI } from '@google/genai';
import { MODEL_TEXT, MODEL_TTS, systemInstruction } from './persona';
import type { Role, SassLevel } from '../types';
import { base64PcmToFloat32 } from './audio/AudioStreamer';

export interface Turn { role: Role; content: string; }

export function createSpeechRecognizer(onFinal: (text: string) => void, onInterim: (text: string) => void, onError: (message: string) => void) {
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) throw new Error('SpeechRecognition is not supported in this browser. Try Chrome/Edge for TTS mode.');
  const rec = new Ctor();
  rec.lang = 'en-IN'; rec.interimResults = true; rec.continuous = false;
  rec.onresult = (event) => {
    let interim = ''; let final = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const text = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) final += text; else interim += text;
    }
    if (interim) onInterim(interim.trim());
    if (final) onFinal(final.trim());
  };
  rec.onerror = (event) => onError(event.message || event.error || 'Speech recognition failed');
  return rec;
}

export async function generateAssistantText(apiKey: string, sassLevel: SassLevel, turns: Turn[], userText: string) {
  const ai = new GoogleGenAI({ apiKey });
  const recent = turns.slice(-8).map((t) => `${t.role === 'user' ? 'Sir' : 'Cute Female Bunny'}: ${t.content}`).join('\n');
  const prompt = `${systemInstruction(sassLevel)}\nRecent conversation:\n${recent}\nSir: ${userText}\nCute Female Bunny:`;
  const result: any = await (ai as any).models.generateContent({ model: MODEL_TEXT, contents: prompt });
  return (result.text || result.response?.text?.() || '').trim() || 'Ji Sir, main yahin hoon. Could you please repeat?';
}

function extractAudioBase64(result: any) {
  const parts = result?.candidates?.[0]?.content?.parts || result?.response?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) if (part.inlineData?.data) return part.inlineData.data as string;
  return '';
}

export async function synthesizeTts(apiKey: string, text: string) {
  const ai = new GoogleGenAI({ apiKey });
  const result: any = await (ai as any).models.generateContent({
    model: MODEL_TTS,
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
    },
  });
  const audio = extractAudioBase64(result);
  if (!audio) throw new Error('No TTS audio returned by Gemini.');
  return audio;
}

export async function playPcmAudio(base64: string, sampleRate = 24000, onVolume?: (value: number) => void) {
  const context = new AudioContext({ sampleRate });
  const samples = base64PcmToFloat32(base64);
  const buffer = context.createBuffer(1, samples.length, sampleRate);
  buffer.copyToChannel(samples, 0);
  const source = context.createBufferSource();
  const analyser = context.createAnalyser();
  source.buffer = buffer;
  source.connect(analyser).connect(context.destination);
  const data = new Uint8Array(analyser.frequencyBinCount);
  let raf = 0;
  const tick = () => {
    analyser.getByteFrequencyData(data);
    const avg = data.reduce((a, b) => a + b, 0) / (data.length * 255);
    onVolume?.(Math.min(1, avg * 2.5));
    raf = requestAnimationFrame(tick);
  };
  tick();
  await new Promise<void>((resolve) => { source.onended = () => resolve(); source.start(); });
  cancelAnimationFrame(raf); onVolume?.(0); await context.close();
}
