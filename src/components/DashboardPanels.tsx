import type { ReactNode } from 'react';
import { BarChart3, Check, DollarSign, Globe2, LineChart, Map, NotebookPen, TrendingUp } from 'lucide-react';

function Panel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return <section className="glass-panel scanline relative overflow-hidden rounded-3xl p-4">
    <div className="mb-3 flex items-center gap-2 text-xs font-black tracking-[.22em] text-pink-100"><span className="text-sky-200">{icon}</span>{title}</div>
    {children}
  </section>;
}

function CurrentAffairs() { return <Panel title="CURRENT AFFAIRS" icon={<Globe2 size={16}/>}>
  <div className="rounded-2xl border border-pink-300/20 bg-gradient-to-br from-purple-950/60 to-pink-950/40 p-4">
    <div className="mb-3 flex items-center gap-3"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-pink-500/15 text-pink-100 shadow-neon"><Map/></div><div><p className="text-sm font-black text-white">LOCAL HEADLINES: INDIA FIRST</p><p className="text-xs text-pink-100/65">High-priority briefings ready</p></div></div>
    <div className="space-y-2 text-xs text-white/70"><p>• Placeholder: National innovation and technology updates.</p><p>• Placeholder: Market, weather, and civic alerts.</p></div>
  </div>
  <button className="mt-3 rounded-full border border-sky-300/25 px-4 py-2 text-xs font-bold text-sky-100">GLOBAL NEWS</button>
</Panel>; }

function ProductivityHub() { return <Panel title="PRODUCTIVITY HUB" icon={<NotebookPen size={16}/>}>
  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
    <div className="rounded-2xl border border-white/10 bg-black/20 p-3"><p className="mb-2 text-xs font-black text-pink-100">TODO LIST</p>{['Review AI memory', 'Plan tasks', 'Ask Bunny'].map((t) => <p key={t} className="mb-2 flex items-center gap-2 text-xs text-white/75"><span className="grid h-4 w-4 place-items-center rounded border border-sky-300/50"><Check size={11}/></span>{t}</p>)}</div>
    <div className="rounded-2xl border border-white/10 bg-black/20 p-3"><p className="mb-2 text-xs font-black text-sky-100">NOTES MAKER</p><div className="h-20 rounded-xl bg-purple-950/40 p-3 text-xs text-white/40">Start dictating ideas<span className="ml-1 inline-block h-4 w-1 animate-blink bg-pink-300 align-middle" /></div></div>
  </div>
</Panel>; }

function CurrencyConverter() { return <Panel title="CURRENCY CONVERTER" icon={<DollarSign size={16}/>}>
  <div className="rounded-2xl border border-sky-300/20 bg-sky-950/20 p-4 text-center">
    <p className="text-xs text-white/60">INR vs. USD</p><p className="my-2 text-4xl font-black text-sky-100 neon-text">₹83.42</p><p className="text-xs text-pink-100/70">fictional live-style display</p>
  </div>
  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-bold text-white/75"><span className="rounded-xl bg-white/10 py-2">EUR</span><span className="rounded-xl bg-white/10 py-2">GBP</span><span className="rounded-xl bg-white/10 py-2">JPY</span></div>
</Panel>; }

function StockAnalyzer() { return <Panel title="STOCK MARKET ANALYZER" icon={<TrendingUp size={16}/>}>
  <div className="mb-3 flex gap-2 text-[10px] font-bold text-white/70"><span className="rounded-full bg-white/10 px-3 py-1">Analysis</span><span className="rounded-full bg-white/10 px-3 py-1">Watchlist</span><span className="rounded-full bg-white/10 px-3 py-1">Performance</span></div>
  <div className="relative h-28 overflow-hidden rounded-2xl border border-yellow-300/20 bg-gradient-to-br from-blue-950/50 to-black/40 p-3">
    <LineChart className="absolute right-3 top-3 text-yellow-200/70" size={22}/><BarChart3 className="absolute bottom-3 left-3 text-sky-200/70" size={22}/>
    <svg viewBox="0 0 260 90" className="h-full w-full"><path d="M5 70 C 40 20, 65 80, 95 45 S 150 20, 180 55 S 220 78, 255 25" fill="none" stroke="#facc15" strokeWidth="3"/><path d="M5 78 C 40 60, 75 62, 95 25 S 150 70, 185 22 S 225 16, 255 40" fill="none" stroke="#38bdf8" strokeWidth="2" opacity=".9"/></svg>
  </div>
</Panel>; }

export function DashboardPanels({ side = 'all' }: { side?: 'left' | 'right' | 'all' }) {
  const panels = side === 'left' ? [<CurrentAffairs key="news"/>, <ProductivityHub key="productivity"/>] : side === 'right' ? [<CurrencyConverter key="currency"/>, <StockAnalyzer key="stocks"/>] : [<CurrentAffairs key="news"/>, <CurrencyConverter key="currency"/>, <ProductivityHub key="productivity"/>, <StockAnalyzer key="stocks"/>];
  return <div className="pointer-events-auto grid gap-4">{panels}</div>;
}
