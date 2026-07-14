import { SlidersHorizontal, Volume2, Zap } from 'lucide-react';
import type { AssistantSettings, SassLevel, VoiceMode } from '../types';

export function SettingsPanel({ open, settings, onChange }: { open: boolean; settings: AssistantSettings; onChange: (s: AssistantSettings) => void }) {
  if (!open) return null;
  const sass: SassLevel[] = ['low', 'balanced', 'extreme'];
  const modes: VoiceMode[] = ['live', 'tts'];
  return <aside className="fixed right-4 top-20 z-40 w-[min(92vw,360px)] rounded-3xl border border-white/15 bg-slate-950/75 p-5 text-white shadow-neon backdrop-blur-2xl">
    <h2 className="mb-4 flex items-center gap-2 text-lg font-black"><SlidersHorizontal className="text-pink-200"/> Settings</h2>
    <div className="mb-5">
      <p className="mb-2 flex items-center gap-2 text-sm font-bold text-pink-100"><Zap size={16}/> Sassiness engine</p>
      <div className="grid grid-cols-3 gap-2">{sass.map((level) => <button key={level} onClick={() => onChange({ ...settings, sassLevel: level })} className={`rounded-2xl border px-3 py-2 text-xs font-black capitalize transition ${settings.sassLevel === level ? 'border-pink-300 bg-pink-500/25 text-white shadow-neon' : 'border-white/10 bg-white/5 text-white/65'}`}>{level}</button>)}</div>
    </div>
    <div>
      <p className="mb-2 flex items-center gap-2 text-sm font-bold text-sky-100"><Volume2 size={16}/> Voice mode</p>
      <div className="grid grid-cols-2 gap-2">{modes.map((mode) => <button key={mode} onClick={() => onChange({ ...settings, voiceMode: mode })} className={`rounded-2xl border px-3 py-3 text-xs font-black uppercase transition ${settings.voiceMode === mode ? 'border-sky-300 bg-sky-500/25 text-white shadow-blueGlow' : 'border-white/10 bg-white/5 text-white/65'}`}>{mode}</button>)}</div>
      <p className="mt-3 text-xs text-white/50">Live uses Gemini audio-to-audio. TTS uses browser STT + Gemini text + Gemini TTS.</p>
    </div>
  </aside>;
}
