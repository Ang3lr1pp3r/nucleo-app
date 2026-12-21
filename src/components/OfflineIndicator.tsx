import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[max(12px,var(--safe-area-inset-top,env(safe-area-inset-top)))] left-1/2 -translate-x-1/2 z-[55] inline-flex items-center gap-2 rounded-full bg-surface border border-line px-3.5 py-2 text-xs font-semibold shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-danger shrink-0" aria-hidden="true" />
      Sin conexión · tus rutinas siguen disponibles
    </div>
  );
}
