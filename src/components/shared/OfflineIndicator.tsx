import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-20 md:bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#2B060B] px-3.5 py-2 text-xs font-medium text-[#FBF5E9] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-[#E5C158]" />
      <span>Offline Mode — Local study data active</span>
    </div>
  );
}
