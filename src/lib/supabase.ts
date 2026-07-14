import { createBrowserClient } from '@supabase/ssr';
import type { ChatMessage, ChatSession, Role } from '../types';
import { normalizeForDedupe } from './persona';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anon);
export const supabase = isSupabaseConfigured ? createBrowserClient(url!, anon!) : null;

const localSessionsKey = 'cfb_local_sessions';
const localMessagesKey = 'cfb_local_messages';

function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || '') as T; } catch { return fallback; }
}
function writeLocal<T>(key: string, value: T) { localStorage.setItem(key, JSON.stringify(value)); }
function uuid() { return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`; }

export async function createChatSession(userLabel = 'Atharv Sir'): Promise<ChatSession> {
  if (supabase) {
    const { data, error } = await supabase.from('chat_sessions').insert({ user_label: userLabel }).select('*').single();
    if (error) throw error;
    return data as ChatSession;
  }
  const session: ChatSession = { id: uuid(), user_label: userLabel, created_at: new Date().toISOString() };
  const sessions = readLocal<ChatSession[]>(localSessionsKey, []);
  writeLocal(localSessionsKey, [session, ...sessions]);
  return session;
}

export async function listSessions(): Promise<ChatSession[]> {
  if (supabase) {
    const { data, error } = await supabase.from('chat_sessions').select('*').order('created_at', { ascending: false }).limit(40);
    if (error) throw error;
    return (data || []) as ChatSession[];
  }
  return readLocal<ChatSession[]>(localSessionsKey, []);
}

export async function listMessages(sessionId: string): Promise<ChatMessage[]> {
  if (supabase) {
    const { data, error } = await supabase.from('chat_messages').select('*').eq('session_id', sessionId).order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []) as ChatMessage[];
  }
  return readLocal<ChatMessage[]>(localMessagesKey, []).filter((m) => m.session_id === sessionId);
}

export async function countMessages(): Promise<number> {
  if (supabase) {
    const { count, error } = await supabase.from('chat_messages').select('*', { count: 'exact', head: true });
    if (error) throw error;
    return count || 0;
  }
  return readLocal<ChatMessage[]>(localMessagesKey, []).length;
}

export async function saveMessage(sessionId: string, role: Role, content: string, language = 'hinglish'): Promise<ChatMessage | null> {
  const cleaned = content.trim();
  if (!cleaned) return null;
  const existing = await listMessages(sessionId);
  const lastSameRole = [...existing].reverse().find((m) => m.role === role);
  if (lastSameRole && normalizeForDedupe(lastSameRole.content) === normalizeForDedupe(cleaned)) return lastSameRole;

  if (supabase) {
    const { data, error } = await supabase.from('chat_messages').insert({ session_id: sessionId, role, content: cleaned, language }).select('*').single();
    if (error) throw error;
    return data as ChatMessage;
  }
  const msg: ChatMessage = { id: uuid(), session_id: sessionId, role, content: cleaned, language, created_at: new Date().toISOString() };
  const messages = readLocal<ChatMessage[]>(localMessagesKey, []);
  writeLocal(localMessagesKey, [...messages, msg]);
  return msg;
}
