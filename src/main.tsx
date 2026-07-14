import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { History, Mic, MicOff, Settings, ShieldCheck, Sparkles } from 'lucide-react';
import './index.css';
import { AuthGate } from './components/AuthGate';
import { BunnyAvatar } from './components/BunnyAvatar';
import { DashboardPanels } from './components/DashboardPanels';
import { HistoryView } from './components/HistoryView';
import { LiveClock } from './components/LiveClock';
import { SettingsPanel } from './components/SettingsPanel';
import { Toasts } from './components/Toasts';
import { AudioStreamer } from './lib/audio/AudioStreamer';
import { LiveSession } from './lib/live/LiveSession';
import { createChatSession, countMessages, isSupabaseConfigured, saveMessage } from './lib/supabase';
import { createSpeechRecognizer, generateAssistantText, playPcmAudio, synthesizeTts, type Turn } from './lib/tts';
import { inferTone } from './lib/persona';
import type { AssistantSettings, AssistantState, AuthPayload, ChatSession, Toast, Tone } from './types';

function toneClass(tone: Tone, sass: AssistantSettings['sassLevel']) {
  const intense = sass === 'extreme' ? 'contrast-125 saturate-150' : sass === 'balanced' ? 'saturate-125' : '';
  const map: Record<Tone, string> = {
    calm: 'from-[#061626] via-[#14103a] to-[#240a36]',
    warm: 'from-[#19051e] via-[#32104a] to-[#0b1d35]',
    playful: 'from-[#25052d] via-[#581c87] to-[#075985]',
    sassy: 'from-[#300316] via-[#701a75] to-[#082f49]',
  };
  return `${map[tone]} ${intense}`;
}

function App() {
  const [auth, setAuth] = useState<AuthPayload | null>(() => {
    try { const keys = JSON.parse(sessionStorage.getItem('cfb_api_keys') || '[]'); return keys.length ? { apiKeys: keys } : null; } catch { return null; }
  });
  const [view, setView] = useState<'assistant' | 'history'>('assistant');
  const [settings, setSettings] = useState<AssistantSettings>({ sassLevel: 'balanced', voiceMode: 'live' });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [state, setState] = useState<AssistantState>('disconnected');
  const [volume, setVolume] = useState(0);
  const [tone, setTone] = useState<Tone>('warm');
  const [session, setSession] = useState<ChatSession | null>(null);
  const [memoryCount, setMemoryCount] = useState(0);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const liveRef = useRef<LiveSession | null>(null);
  const audioRef = useRef<AudioStreamer | null>(null);
  const recRef = useRef<SpeechRecognition | null>(null);
  const turnsRef = useRef<Turn[]>([]);
  const userTranscriptRef = useRef('');
  const assistantTranscriptRef = useRef('');

  const apiKey = auth?.apiKeys[0] || '';
  const pushToast = useCallback((type: Toast['type'], message: string) => {
    const id = Date.now() + Math.random();
    setToasts((old) => [...old, { id, type, message }]);
    window.setTimeout(() => setToasts((old) => old.filter((t) => t.id !== id)), 4200);
  }, []);

  const refreshMemory = useCallback(() => {
    countMessages().then(setMemoryCount).catch(() => undefined);
    setHistoryRefresh((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!auth || session) return;
    createChatSession('Atharv Sir').then((s) => { setSession(s); pushToast('success', isSupabaseConfigured ? 'Supabase memory connected.' : 'Supabase env missing; using local fallback memory.'); refreshMemory(); }).catch((e) => pushToast('error', `Memory session failed: ${e.message}`));
  }, [auth, session, pushToast, refreshMemory]);

  useEffect(() => () => { liveRef.current?.close(); void audioRef.current?.close(); recRef.current?.abort(); }, []);

  async function persist(role: 'user' | 'assistant', content: string) {
    if (!session || !content.trim()) return;
    await saveMessage(session.id, role, content).catch((e) => pushToast('error', `Memory save failed: ${e.message}`));
    turnsRef.current = [...turnsRef.current, { role, content }].slice(-10);
    refreshMemory();
  }

  async function stopAll() {
    recRef.current?.abort(); recRef.current = null;
    liveRef.current?.close(); liveRef.current = null;
    audioRef.current?.stopMic(); audioRef.current?.interruptPlayback();
    setState('idle'); setVolume(0);
  }

  async function startLive() {
    if (!apiKey) return pushToast('error', 'Missing Gemini API key, Sir.');
    await stopAll(); setState('connecting');
    userTranscriptRef.current = ''; assistantTranscriptRef.current = '';
    const streamer = new AudioStreamer(setVolume); audioRef.current = streamer;
    const live = new LiveSession(apiKey, settings.sassLevel, {
      onOpen: async () => {
        setState('listening'); pushToast('success', 'Live Bunny session connected.');
        try { await streamer.startMic((chunk) => live.sendAudio(chunk)); } catch (e) { pushToast('error', `Mic failed: ${(e as Error).message}`); setState('idle'); }
      },
      onAudio: (pcm) => { setState('speaking'); void streamer.playPcm24k(pcm, () => setState('listening')); },
      onUserTranscript: (text, final) => { userTranscriptRef.current = text; if (final) void persist('user', text); },
      onAssistantTranscript: (text, final) => { assistantTranscriptRef.current = text; if (final) { setTone(inferTone(text, settings.sassLevel)); void persist('assistant', text); } },
      onInterrupted: () => { streamer.interruptPlayback(); setState('listening'); },
      onClose: () => setState((s) => s === 'disconnected' ? s : 'idle'),
      onError: (e) => { pushToast('error', e.message); setState('idle'); },
    });
    liveRef.current = live;
    try { await live.connect(); } catch (e) { pushToast('error', `Live connection failed: ${(e as Error).message}`); setState('idle'); }
  }

  async function startTts() {
    if (!apiKey) return pushToast('error', 'Missing Gemini API key, Sir.');
    await stopAll();
    try {
      setState('listening');
      const recognizer = createSpeechRecognizer(async (text) => {
        setState('connecting'); await persist('user', text);
        try {
          const answer = await generateAssistantText(apiKey, settings.sassLevel, turnsRef.current, text);
          setTone(inferTone(answer, settings.sassLevel)); await persist('assistant', answer);
          setState('speaking');
          const audio = await synthesizeTts(apiKey, answer);
          await playPcmAudio(audio, 24000, setVolume);
          setState('idle');
        } catch (e) { pushToast('error', `TTS flow failed: ${(e as Error).message}`); setState('idle'); }
      }, () => setState('listening'), (msg) => { pushToast('error', `Speech recognition: ${msg}`); setState('idle'); });
      recRef.current = recognizer; recognizer.start();
    } catch (e) { pushToast('error', (e as Error).message); setState('idle'); }
  }

  function primaryAction() {
    if (state === 'listening' || state === 'speaking' || state === 'connecting') return void stopAll();
    return settings.voiceMode === 'live' ? void startLive() : void startTts();
  }

  const bg = useMemo(() => toneClass(tone, settings.sassLevel), [tone, settings.sassLevel]);
  if (!auth) return <AuthGate onAuth={setAuth} />;

  return <div className={`min-h-screen crystal-grid bg-gradient-to-br ${bg} text-white transition-all duration-700`}>
    <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(255,255,255,.06),transparent_30%),radial-gradient(circle_at_20%_20%,rgba(244,114,182,.22),transparent_24%),radial-gradient(circle_at_80%_20%,rgba(56,189,248,.20),transparent_26%)]" />
    <LiveClock />
    <Toasts toasts={toasts} />
    <header className="fixed left-0 right-0 top-0 z-20 flex items-center justify-between px-3 pt-16 sm:px-6">
      <div className="rounded-full border border-white/15 bg-black/30 px-3 py-2 text-xs font-bold backdrop-blur-xl"><ShieldCheck size={15} className="mr-1 inline text-emerald-300"/> Memory {memoryCount}</div>
      <div className="flex gap-2">
        <button onClick={() => setView(view === 'assistant' ? 'history' : 'assistant')} className="rounded-full border border-white/15 bg-black/30 px-4 py-2 text-xs font-black backdrop-blur-xl"><History size={15} className="mr-1 inline"/>{view === 'assistant' ? 'History' : 'Assistant'}</button>
        <button onClick={() => setSettingsOpen((v) => !v)} className="rounded-full border border-white/15 bg-black/30 px-4 py-2 text-xs font-black backdrop-blur-xl"><Settings size={15} className="mr-1 inline"/>Settings</button>
      </div>
    </header>
    <SettingsPanel open={settingsOpen} settings={settings} onChange={(next) => { setSettings(next); if (state !== 'idle' && state !== 'disconnected') void stopAll(); }} />
    {view === 'history' ? <HistoryView refreshToken={historyRefresh} onError={(m) => pushToast('error', m)} /> : <main className="relative mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-4 px-4 pb-32 pt-28 lg:grid-cols-[1fr_minmax(360px,470px)_1fr] lg:items-center">
      <div className="order-2 lg:order-1"><DashboardPanels side="left" /></div>
      <section className="order-1 text-center lg:order-2">
        <div className="mx-auto mb-2 inline-flex rounded-full border border-pink-300/25 bg-pink-500/10 px-4 py-2 text-xs font-black uppercase tracking-[.2em] text-pink-50 shadow-neon"><Sparkles size={15} className="mr-2"/> {settings.voiceMode} • {state}</div>
        <BunnyAvatar state={state} volume={volume} sassLevel={settings.sassLevel} />
        <p className="mx-auto max-w-sm text-sm text-white/65">Voice-first mode. Say “Hey Cute Female Bunny” and speak naturally in Hinglish, Sir.</p>
      </section>
      <div className="order-3"><DashboardPanels side="right" /></div>
      <button onClick={primaryAction} className={`fixed bottom-7 left-1/2 z-30 grid h-20 w-20 -translate-x-1/2 place-items-center rounded-full border border-white/25 bg-gradient-to-br ${state === 'listening' || state === 'speaking' || state === 'connecting' ? 'from-red-500 to-pink-700' : 'from-pink-500 via-fuchsia-500 to-sky-500'} shadow-neon transition hover:scale-105 active:scale-95`} aria-label="microphone control">
        {state === 'listening' || state === 'speaking' || state === 'connecting' ? <MicOff size={34}/> : <Mic size={34}/>}<span className="absolute -bottom-6 text-xs font-black uppercase tracking-widest text-white/70">{state === 'idle' || state === 'disconnected' ? 'Start' : 'Stop'}</span>
      </button>
    </main>}
  </div>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
