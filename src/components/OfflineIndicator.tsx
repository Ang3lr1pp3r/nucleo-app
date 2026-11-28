import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-5 left-4 right-4 sm:right-auto z-40 inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white border border-slate-700 px-3.5 py-2.5 text-xs font-medium shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
      <span>Modo sin conexión · Tus rutinas y datos locales siguen disponibles</span>
    </div>
  );
}
