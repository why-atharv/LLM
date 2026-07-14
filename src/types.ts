export type AssistantState = 'disconnected' | 'connecting' | 'listening' | 'speaking' | 'idle';
export type SassLevel = 'low' | 'balanced' | 'extreme';
export type VoiceMode = 'live' | 'tts';
export type Tone = 'calm' | 'warm' | 'playful' | 'sassy';
export type Role = 'user' | 'assistant';

export interface ChatSession {
  id: string;
  user_label: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: Role;
  content: string;
  language: string | null;
  created_at: string;
}

export interface Toast {
  id: number;
  type: 'info' | 'success' | 'error';
  message: string;
}

export interface AssistantSettings {
  sassLevel: SassLevel;
  voiceMode: VoiceMode;
}

export interface AuthPayload {
  apiKeys: string[];
}
