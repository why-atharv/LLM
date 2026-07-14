import { GoogleGenAI } from '@google/genai';
import { MODEL_LIVE, systemInstruction } from '../persona';
import type { SassLevel } from '../../types';

export interface LiveCallbacks {
  onOpen?: () => void;
  onClose?: () => void;
  onAudio?: (pcm24Base64: string) => void;
  onUserTranscript?: (text: string, final: boolean) => void;
  onAssistantTranscript?: (text: string, final: boolean) => void;
  onError?: (error: Error) => void;
  onInterrupted?: () => void;
}

export class LiveSession {
  private ai: GoogleGenAI;
  private session: any;
  private callbacks: LiveCallbacks;
  private sassLevel: SassLevel;

  constructor(apiKey: string, sassLevel: SassLevel, callbacks: LiveCallbacks) {
    this.ai = new GoogleGenAI({ apiKey });
    this.sassLevel = sassLevel;
    this.callbacks = callbacks;
  }

  async connect() {
    const toolDeclarations = [{
      name: 'openWebsite',
      description: 'Open a website in a new browser tab for the user.',
      parameters: { type: 'object', properties: { url: { type: 'string' }, description: { type: 'string' } }, required: ['url'] },
    }];

    const callbacks = {
      onopen: () => this.callbacks.onOpen?.(),
      onmessage: async (message: any) => this.handleMessage(message),
      onerror: (e: any) => this.callbacks.onError?.(e instanceof Error ? e : new Error(e?.message || 'Gemini Live network error')),
      onclose: () => this.callbacks.onClose?.(),
    };

    const live = (this.ai as any).live;
    if (!live?.connect) throw new Error('Gemini Live API is not available in this @google/genai version.');
    this.session = await live.connect({
      model: MODEL_LIVE,
      callbacks,
      config: {
        responseModalities: ['AUDIO'],
        systemInstruction: systemInstruction(this.sassLevel),
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        tools: [{ functionDeclarations: toolDeclarations }],
      },
    });
  }

  private async handleMessage(message: any) {
    const serverContent = message.serverContent;
    if (serverContent?.interrupted) this.callbacks.onInterrupted?.();
    const modelTurn = serverContent?.modelTurn;
    const parts = modelTurn?.parts || [];
    for (const part of parts) {
      const audio = part.inlineData?.data;
      if (audio) this.callbacks.onAudio?.(audio);
      if (part.text) this.callbacks.onAssistantTranscript?.(part.text, Boolean(serverContent?.turnComplete));
    }
    const inputText = serverContent?.inputTranscription?.text || message.inputTranscription?.text;
    if (inputText) this.callbacks.onUserTranscript?.(inputText, Boolean(serverContent?.turnComplete));
    const outputText = serverContent?.outputTranscription?.text || message.outputTranscription?.text;
    if (outputText) this.callbacks.onAssistantTranscript?.(outputText, Boolean(serverContent?.turnComplete));

    const toolCalls = message.toolCall?.functionCalls || [];
    if (toolCalls.length) {
      const functionResponses = toolCalls.map((call: any) => {
        if (call.name === 'openWebsite') {
          const url = String(call.args?.url || '');
          const safeUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
          window.open(safeUrl, '_blank', 'noopener,noreferrer');
          return { id: call.id, name: call.name, response: { ok: true, opened: safeUrl, description: call.args?.description || '' } };
        }
        return { id: call.id, name: call.name, response: { ok: false, error: 'Unknown function' } };
      });
      this.session?.sendToolResponse?.({ functionResponses });
    }
  }

  sendAudio(pcm16Base64: string) {
    this.session?.sendRealtimeInput?.({ audio: { data: pcm16Base64, mimeType: 'audio/pcm;rate=16000' } });
  }

  interrupt() { this.session?.sendRealtimeInput?.({ audioStreamEnd: true }); }
  close() { this.session?.close?.(); this.session = undefined; }
}
