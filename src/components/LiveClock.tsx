import { useEffect, useState } from 'react';

export function LiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const time = now.toLocaleTimeString('en-IN', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const day = now.toLocaleDateString('en-IN', { weekday: 'long' });
  const year = now.getFullYear();
  return <div className="fixed left-1/2 top-3 z-30 -translate-x-1/2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-center text-xs font-bold text-pink-50 shadow-neon backdrop-blur-xl sm:text-sm">
    <span className="text-sky-200">{time}</span> <span className="text-white/40">•</span> {day} <span className="text-white/40">•</span> {year}
  </div>;
}
