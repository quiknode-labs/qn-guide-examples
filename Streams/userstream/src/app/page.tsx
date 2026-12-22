'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { AddUserForm } from '@/components/add-user-form';
import { UserList } from '@/components/user-list';
import { ActivityFeed } from '@/components/activity-feed';
import { ConnectionStatus } from '@/components/connection-status';

export default function Home() {
  const { setUsers, addActivity, setConnected } = useAppStore();
  // UI-only: loading and error states for the initial address list.
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);

  // Fetch initial data
  const loadUsers = useCallback(() => {
    fetch('/api/users')
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        if (!r.ok) throw new Error(d?.error || `Error ${r.status}: ${r.statusText || 'Failed to load users'}`);
        return d;
      })
      .then((d) => {
        if (d.users) setUsers(d.users);
        setUsersError(null);
      })
      .catch((e) => {
        console.error(e);
        setUsersError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => setUsersLoading(false));
  }, [setUsers]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const retryUsers = () => {
    setUsersLoading(true);
    setUsersError(null);
    loadUsers();
  };

  // Connect to SSE
  useEffect(() => {
    const eventSource = new EventSource('/api/sse');

    eventSource.onopen = () => setConnected(true);
    eventSource.onerror = () => setConnected(false);

    eventSource.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'activity') {
          // Ensure timestamp is a Date object if needed, but store usually handles simple JSON objects
          // If the store expects Date objects for timestamps, we might need conversion.
          // The ActivityLog interface in types/index.ts says `timestamp: Date`.
          // JSON.parse will produce a string for timestamp.
          // However, we can handle it in the component or convert it here.
          // Let's rely on the component using `new Date(activity.timestamp)` which works for strings too.
          addActivity(message.data);
        } else if (message.type === 'connected') {
          setConnected(true);
        }
      } catch (e) {
        console.error('SSE Error:', e);
      }
    };

    return () => {
      eventSource.close();
      setConnected(false);
    };
  }, [addActivity, setConnected]);

  return (
    <div className="qn-stack">
      <div className="qn-row qn-row--between">
        <p className="text-sm text-muted-foreground">
          Matching transfers arrive at <code className="qn-mono">POST /api/webhook/streams</code> and reach this
          page over Server-Sent Events.
        </p>
        <ConnectionStatus />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 flex flex-col gap-6">
          <AddUserForm />
          <UserList loading={usersLoading} error={usersError} onRetry={retryUsers} />
        </div>
        <div className="lg:col-span-8">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
