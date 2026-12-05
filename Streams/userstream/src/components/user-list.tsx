'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { Trash2, Pencil, Check, X, Copy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { truncateAddress } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { QnEmptyState, QnErrorState, QnSkeletonRows } from '@/qn-kit/react';

// loading/error/onRetry are optional, UI-only props for the initial fetch in app/page.tsx.
export function UserList({
  loading = false,
  error = null,
  onRetry,
}: { loading?: boolean; error?: string | null; onRetry?: () => void } = {}) {
  const { users, removeUser, setUsers } = useAppStore();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/users?id=${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to delete user');
      }

      removeUser(id);
      toast.success('User removed');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setDeletingId(null);
    }
  };

  const startEdit = (user: any) => {
    setEditingId(user.id);
    setEditName(user.name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const saveEdit = async (id: string) => {
    try {
      const res = await fetch(`/api/users?id=${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName })
      });

      if (!res.ok) throw new Error('Failed to update');

      const data = await res.json();

      // Update local store
      setUsers(users.map(u => u.id === id ? { ...u, name: data.user.name } : u));

      setEditingId(null);
      toast.success('Label updated');
    } catch (error) {
      toast.error('Failed to update label');
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Address copied');
  };

  return (
    <Card className="qn-card--flush h-[500px]">
      <div className="qn-card__bar">
        <CardTitle>Monitored users</CardTitle>
        <span className="qn-card__bar-meta">{users.length}</span>
      </div>
      <div className="flex-1 min-h-0">
        <ScrollArea className="h-full">
          <div className="flex flex-col gap-2 p-4">
            {error ? (
              <QnErrorState title="Couldn't load monitored addresses" error={error} onRetry={onRetry} />
            ) : loading && users.length === 0 ? (
              <QnSkeletonRows rows={4} height={44} />
            ) : users.length === 0 ? (
              <QnEmptyState
                title="No users monitored yet"
                description={<>Add an address above. Try <code className="qn-mono break-all">0xE592427A0AEce92De3Edee1F18E0157C05861564</code> (Uniswap V3 Router).</>}
              />
            ) : (
              users.map((user) => (
                <div
                  key={user.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-3 group p-3 rounded-sm border border-border hover:bg-accent transition-colors"
                >
                  <div className="min-w-0">
                    {editingId === user.id ? (
                      <div className="flex items-center gap-2 mb-1">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(user.id);
                            if (e.key === 'Escape') cancelEdit();
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm truncate pr-2" title={user.name}>
                          {user.name}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge
                        variant="outline"
                        className="font-mono text-[11px] uppercase shrink-0"
                      >
                        {user.chainType}
                      </Badge>
                      <span className="font-mono truncate" title={user.walletAddress}>
                        {user.displayName ? user.displayName : truncateAddress(user.walletAddress)}
                      </span>
                      <button
                        onClick={() => handleCopy(user.walletAddress)}
                        className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        title="Copy address"
                        aria-label="Copy address"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {editingId === user.id ? (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Save label"
                          onClick={() => saveEdit(user.id)}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Cancel"
                          onClick={cancelEdit}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit label"
                          className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                          onClick={() => startEdit(user)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete"
                          onClick={() => handleDelete(user.id)}
                          disabled={deletingId === user.id}
                        >
                          {deletingId === user.id ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                          
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </Card>
  );
}
