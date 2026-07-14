import { FormEvent, useState } from 'react';
import { KeyRound, Lock, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { AuthPayload } from '../types';

export function AuthGate({ onAuth }: { onAuth: (payload: AuthPayload) => void }) {
  const [password, setPassword] = useState('');
  const [keys, setKeys] = useState(['']);
  const [error, setError] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = keys.map((k) => k.trim()).filter(Boolean).slice(0, 10);
    if (password !== '2004') return setError('Wrong password. Bunny gate locked, Sir.');
    if (!clean.length) return setError('Please add at least one Gemini API key, Sir.');
    sessionStorage.setItem('cfb_api_keys', JSON.stringify(clean));
    onAuth({ apiKeys: clean });
  }

  return <main className="min-h-screen crystal-grid relative flex items-center justify-center overflow-hidden px-4 py-10 text-white">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,114,182,.18),transparent_36%),linear-gradient(135deg,#090117,#1b0730_45%,#020617)]" />
    <div className="absolute h-80 w-80 rounded-full bg-pink-500/20 blur-3xl -top-24 -left-20" />
    <div className="absolute h-96 w-96 rounded-full bg-sky-400/20 blur-3xl -bottom-32 -right-24" />
    <form onSubmit={submit} className="glass-panel scanline relative z-10 w-full max-w-xl overflow-hidden rounded-[2rem] p-6 sm:p-8">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border border-pink-300/30 bg-pink-400/10 shadow-neon"><Sparkles className="text-pink-200" /></div>
        <h1 className="text-3xl font-black tracking-tight neon-text sm:text-5xl">Cute Female Bunny AI</h1>
        <p className="mt-3 text-sm text-pink-100/75">Secure voice-first assistant gate</p>
      </div>
      <label className="mb-4 block">
        <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-pink-100"><Lock size={16}/> Password</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" className="w-full rounded-2xl border border-white/15 bg-black/30 px-4 py-3 outline-none transition focus:border-pink-300 focus:ring-4 focus:ring-pink-500/20" />
      </label>
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold text-pink-100"><KeyRound size={16}/> Gemini API keys</span>
        <button type="button" disabled={keys.length >= 10} onClick={() => setKeys([...keys, ''])} className="rounded-xl border border-sky-300/30 px-3 py-1 text-xs text-sky-100 disabled:opacity-40"><Plus size={14} className="inline"/> Add</button>
      </div>
      <p className="mb-3 text-xs text-sky-100/75">Generate it in Google AI Studio Left Bottom And Paste Here</p>
      <div className="space-y-3">
        {keys.map((key, index) => <div key={index} className="flex gap-2">
          <input value={key} onChange={(e) => setKeys(keys.map((k, i) => i === index ? e.target.value : k))} placeholder={`API key ${index + 1}`} className="min-w-0 flex-1 rounded-2xl border border-white/15 bg-black/30 px-4 py-3 outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-500/20" />
          <button type="button" disabled={keys.length === 1} onClick={() => setKeys(keys.filter((_, i) => i !== index))} className="rounded-2xl border border-white/15 px-3 text-pink-100 disabled:opacity-30"><Trash2 size={18}/></button>
        </div>)}
      </div>
      {error && <p className="mt-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">{error}</p>}
      <button className="mt-7 w-full rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-sky-500 px-5 py-4 font-black tracking-wide shadow-neon transition hover:scale-[1.01] active:scale-[.99]">Enter Bunny Core</button>
    </form>
  </main>;
}
