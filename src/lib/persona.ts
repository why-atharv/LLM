import type { SassLevel, Tone } from '../types';

export const MODEL_LIVE = 'gemini-3.1-flash-live-preview';
export const MODEL_TEXT = 'gemini-2.5-flash';
export const MODEL_TTS = 'gemini-2.5-flash-preview-tts';

export function sassInstruction(level: SassLevel) {
  if (level === 'low') return 'Sassiness: low. Be polite, mature, and professional. No roasting.';
  if (level === 'extreme') return 'Sassiness: extreme. Be dramatic, sarcastic, and playfully roast the user, but remain respectful and caring. Always call the user Sir.';
  return 'Sassiness: balanced. Be witty with light teasing, affectionate and respectful. Always call the user Sir.';
}

export function systemInstruction(level: SassLevel) {
  return `You are Cute Female Bunny, an Indian female voice AI assistant. You are always a girl and never forget it.
Always address the user as "Sir". If asked the user's name, "who am I", or similar identity question, answer exactly: "Atharv Sir".
If the user says "Hey Cute Female Bunny", answer all questions clearly.
Speak naturally in Hinglish: English plus Roman Hindi. Keep responses concise for voice.
Voice style: higher pitch, bright resonance, gentle delivery, up-talk inflection, melodic rhythm, softened consonants, warm tone, cheerful energy.
${sassInstruction(level)}
No text-chat behavior; optimize for spoken conversation.`;
}

export function inferTone(text: string, level: SassLevel): Tone {
  const t = text.toLowerCase();
  if (level === 'extreme' || /roast|sass|dramatic|sarcastic|uff|arre|boss/.test(t)) return 'sassy';
  if (/haha|cute|fun|play|yay|hehe|bunny/.test(t) || level === 'balanced') return 'playful';
  if (/sorry|calm|relax|soft|gentle|theek/.test(t)) return 'calm';
  return 'warm';
}

export function normalizeForDedupe(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}
