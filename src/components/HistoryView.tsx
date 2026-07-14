import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RefreshCw } from 'lucide-react';
import type { ChatMessage, ChatSession } from '../types';
import { listMessages, listSessions } from '../lib/supabase';

export function HistoryView({ refreshToken, onError }: { refreshToken: number; onError: (message: string) => void }) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [replayIndex, setReplayIndex] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => { listSessions().then((s) => { setSessions(s); setSelected((old) => old || s[0]?.id || ''); }).catch((e) => onError(e.message)); }, [refreshToken, onError]);
  useEffect(() => { if (selected) listMessages(selected).then(setMessages).catch((e) => onError(e.message)); }, [selected, refreshToken, onError]);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const visible = useMemo(() => replayIndex == null ? messages : messages.slice(0, replayIndex), [messages, replayIndex]);
  function startReplay() {
    if (timer.current) clearInterval(timer.current);
    setReplayIndex(0);
    let i = 0;
    timer.current = window.setInterval(() => {
      i += 1; setReplayIndex(i);
      if (i >= messages.length && timer.current) { clearInterval(timer.current); timer.current = null; }
    }, 900);
  }
  function stopReplay() { if (timer.current) clearInterval(timer.current); timer.current = null; setReplayIndex(null); }

  return <main className="min-h-screen px-4 pb-24 pt-24 text-white sm:px-6">
    <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[340px_1fr]">
      <aside className="glass-panel rounded-3xl p-4">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-black neon-text">Memory Sessions</h2><RefreshCw size={18} className="text-sky-200"/></div>
        <div className="space-y-2">
          {sessions.length === 0 && <p className="rounded-2xl bg-white/5 p-4 text-sm text-white/60">No sessions yet. Talk to Bunny first, Sir.</p>}
          {sessions.map((session) => <button key={session.id} onClick={() => { setSelected(session.id); stopReplay(); }} className={`w-full rounded-2xl border p-3 text-left transition ${selected === session.id ? 'border-pink-300/50 bg-pink-500/15 shadow-neon' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
            <p className="font-bold">{session.user_label || 'Atharv Sir'}</p><p className="text-xs text-white/55">{new Date(session.created_at).toLocaleString()}</p>
          </button>)}
        </div>
      </aside>
      <section className="glass-panel min-h-[65vh] rounded-3xl p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-2xl font-black neon-text">Transcript Timeline</h2><p className="text-sm text-white/55">History text is shown only here, not in assistant mode.</p></div>
          <div className="flex gap-2"><button onClick={startReplay} disabled={!messages.length} className="rounded-2xl border border-sky-300/30 bg-sky-500/10 px-4 py-2 text-sm font-bold disabled:opacity-40"><Play size={16} className="inline"/> Replay</button><button onClick={stopReplay} className="rounded-2xl border border-pink-300/30 bg-pink-500/10 px-4 py-2 text-sm font-bold"><Pause size={16} className="inline"/> Stop</button></div>
        </div>
        <div className="relative space-y-4 before:absolute before:left-4 before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-gradient-to-b before:from-pink-300 before:to-sky-300/30">
          {visible.map((msg, index) => <article key={msg.id} className="relative ml-10 rounded-3xl border border-white/10 bg-black/25 p-4">
            <span className={`absolute -left-[34px] top-5 h-4 w-4 rounded-full ${msg.role === 'user' ? 'bg-sky-300' : 'bg-pink-300'} shadow-neon`} />
            <div className="mb-2 flex items-center justify-between gap-3"><strong className={msg.role === 'user' ? 'text-sky-100' : 'text-pink-100'}>{msg.role === 'user' ? 'Sir' : 'Cute Female Bunny'}</strong><span className="text-xs text-white/45">#{index + 1} • {new Date(msg.created_at).toLocaleTimeString()}</span></div>
            <p className="leading-relaxed text-white/82">{msg.content}</p>
          </article>)}
        </div>
      </section>
    </div>
  </main>;
}
