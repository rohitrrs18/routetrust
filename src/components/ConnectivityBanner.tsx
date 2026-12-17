import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function ConnectivityBanner() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (online) return null;
  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-sm px-4 py-2 flex items-center gap-2">
      <WifiOff size={16} />
      You are offline. Last known location is cached locally. SMS sharing requires cellular service and a tap.
    </div>
  );
}