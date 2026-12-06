'use client';

import { useAppStore } from '@/lib/store';

export function ConnectionStatus() {
  const isConnected = useAppStore((state) => state.isConnected);

  return (
    <span className="qn-row text-sm text-muted-foreground" style={{ gap: 8 }} role="status">
      <span className={isConnected ? 'qn-dot' : 'qn-dot qn-dot--down'} aria-hidden="true" />
      <span>{isConnected ? 'Live' : 'Disconnected'}</span>
    </span>
  );
}
