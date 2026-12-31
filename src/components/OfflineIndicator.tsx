import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-[#F5B700]/40 bg-[#141417]/95 px-3.5 py-2 text-xs font-medium text-[#F5F5F7] shadow-lg backdrop-blur-md lg:bottom-5"
      role="status"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />
      <span className="whitespace-nowrap">Offline mode · Local guide active</span>
    </div>
  );
}
