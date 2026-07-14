import type { Toast } from '../types';

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return <div className="fixed right-4 top-4 z-50 space-y-3 pt-14">
    {toasts.map((toast) => <div key={toast.id} className={`max-w-sm rounded-2xl border px-4 py-3 text-sm shadow-neon backdrop-blur-xl ${toast.type === 'error' ? 'border-red-300/30 bg-red-950/70 text-red-50' : toast.type === 'success' ? 'border-emerald-300/30 bg-emerald-950/70 text-emerald-50' : 'border-sky-300/30 bg-sky-950/70 text-sky-50'}`}>{toast.message}</div>)}
  </div>;
}
