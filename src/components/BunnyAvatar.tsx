import type { AssistantState, SassLevel } from '../types';

export function BunnyAvatar({ state, volume, sassLevel }: { state: AssistantState; volume: number; sassLevel: SassLevel }) {
  const speaking = state === 'speaking';
  const listening = state === 'listening';
  const connecting = state === 'connecting';
  const mouthHeight = Math.max(8, Math.round(8 + volume * 28));
  const intensity = sassLevel === 'extreme' ? 'scale-110 saturate-150' : sassLevel === 'balanced' ? 'scale-105' : '';
  return <div className="pointer-events-none relative mx-auto flex h-[440px] w-full max-w-md items-center justify-center sm:h-[520px]">
    <div className={`absolute h-72 w-72 rounded-full bg-gradient-to-tr from-pink-400/30 via-fuchsia-400/20 to-sky-300/30 blur-2xl transition ${speaking ? 'animate-pulseGlow' : ''}`} />
    <div className={`relative animate-float transition duration-500 ${intensity}`}>
      <div className={`absolute -left-8 -top-44 h-64 w-24 origin-bottom -rotate-12 rounded-full border border-white/20 bg-gradient-to-b from-pink-100 via-pink-200 to-fuchsia-300 shadow-neon transition ${listening ? '-rotate-[18deg]' : ''}`}>
        <div className="mx-auto mt-6 h-48 w-12 rounded-full bg-pink-400/40 blur-[1px]" />
      </div>
      <div className={`absolute -right-8 -top-44 h-64 w-24 origin-bottom rotate-12 rounded-full border border-white/20 bg-gradient-to-b from-pink-100 via-pink-200 to-fuchsia-300 shadow-neon transition ${speaking ? 'rotate-[22deg]' : ''}`}>
        <div className="mx-auto mt-6 h-48 w-12 rounded-full bg-pink-400/40 blur-[1px]" />
      </div>
      <div className="relative h-72 w-72 rounded-[44%_44%_50%_50%] border border-white/25 bg-gradient-to-b from-pink-50 via-pink-100 to-fuchsia-200 shadow-[0_0_70px_rgba(244,114,182,.45)]">
        <div className="absolute -left-7 top-24 h-20 w-14 rounded-full bg-pink-100" />
        <div className="absolute -right-7 top-24 h-20 w-14 rounded-full bg-pink-100" />
        <div className="absolute left-12 top-24 h-9 w-12 rounded-full bg-white shadow-inner">
          <div className={`mx-auto mt-2 h-5 w-5 rounded-full bg-gradient-to-br from-sky-500 to-violet-900 transition ${speaking ? 'translate-y-1' : ''}`}><div className="ml-1 mt-1 h-2 w-2 rounded-full bg-white" /></div>
        </div>
        <div className="absolute right-12 top-24 h-9 w-12 rounded-full bg-white shadow-inner">
          <div className={`mx-auto mt-2 h-5 w-5 rounded-full bg-gradient-to-br from-sky-500 to-violet-900 transition ${listening ? '-translate-y-1' : ''}`}><div className="ml-1 mt-1 h-2 w-2 rounded-full bg-white" /></div>
        </div>
        <div className={`absolute left-9 top-36 h-8 w-12 rounded-full bg-pink-400/40 blur-sm transition ${speaking ? 'opacity-100' : 'opacity-70'}`} />
        <div className={`absolute right-9 top-36 h-8 w-12 rounded-full bg-pink-400/40 blur-sm transition ${speaking ? 'opacity-100' : 'opacity-70'}`} />
        <div className="absolute left-1/2 top-36 h-5 w-6 -translate-x-1/2 rounded-[60%] bg-pink-500" />
        <div className="absolute left-1/2 top-44 -translate-x-1/2 rounded-full bg-gradient-to-b from-rose-500 to-fuchsia-900 shadow-inner transition-all duration-75" style={{ width: 34, height: speaking ? mouthHeight : connecting ? 14 : 10 }}>
          <div className="mx-auto mt-1 h-2 w-4 rounded-full bg-pink-200/60" />
        </div>
        <div className="absolute left-1/2 top-8 -translate-x-1/2 rounded-full border border-fuchsia-300/40 bg-white/25 px-4 py-1 text-xs font-black text-fuchsia-700 shadow-neon">AI</div>
      </div>
      <div className="absolute -bottom-24 left-1/2 h-32 w-56 -translate-x-1/2 rounded-[40%] border border-white/20 bg-gradient-to-b from-fuchsia-300 to-purple-700 shadow-neon" />
    </div>
    <div className="absolute bottom-10 flex items-end gap-1">
      {Array.from({ length: 24 }).map((_, i) => <span key={i} className="h-8 w-1 rounded-full bg-gradient-to-t from-sky-400 to-pink-300 opacity-80 animate-waveform" style={{ animationDelay: `${i * 45}ms`, transform: `scaleY(${(speaking || listening) ? .4 + ((i % 6) / 8) + volume : .25})` }} />)}
    </div>
  </div>;
}
