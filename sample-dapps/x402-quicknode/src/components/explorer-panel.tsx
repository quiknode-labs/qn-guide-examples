"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { Loader2, Play } from "lucide-react";
import type { Method } from "@/lib/types";
import { METHODS } from "@/lib/methods";

type ExplorerPanelProps = {
  isExecuting: boolean;
  executingMethodId: string | null;
  onExecute: (method: Method) => void;
};

export function ExplorerPanel({
  isExecuting,
  executingMethodId,
  onExecute,
}: ExplorerPanelProps) {
  const jsonRpcMethods = METHODS.filter((m) => m.protocol === "JSON-RPC");
  const restMethods = METHODS.filter((m) => m.protocol === "REST");

  return (
    <Card variant="white">
      <Card.Content>
        <div className="flex flex-col gap-3">
          <span className="qn-label qn-label--muted">Explorer</span>

          <MethodGroup
            label="JSON-RPC"
            methods={jsonRpcMethods}
            isExecuting={isExecuting}
            executingMethodId={executingMethodId}
            onExecute={onExecute}
          />

          <MethodGroup
            label="REST"
            methods={restMethods}
            isExecuting={isExecuting}
            executingMethodId={executingMethodId}
            onExecute={onExecute}
          />
        </div>
      </Card.Content>
    </Card>
  );
}

function MethodGroup({
  label,
  methods,
  isExecuting,
  executingMethodId,
  onExecute,
}: {
  label: string;
  methods: Method[];
  isExecuting: boolean;
  executingMethodId: string | null;
  onExecute: (method: Method) => void;
}) {
  if (methods.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <Badge className="w-fit">{label}</Badge>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {methods.map((method) => {
          const executing = isExecuting && executingMethodId === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onExecute(method)}
              disabled={isExecuting}
              aria-busy={executing}
              className={cn(
                "group flex cursor-pointer flex-col gap-1.5 rounded-sm border border-border bg-card p-3 text-left transition-colors",
                "hover:border-input hover:bg-accent focus-visible:border-ring focus-visible:outline-none",
                executing && "border-ring",
                isExecuting && !executing && "cursor-not-allowed opacity-50",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-foreground">
                  {method.name}
                </span>
                {executing ? (
                  <Loader2 className="h-4 w-4 animate-spin text-foreground" strokeWidth={1.6} aria-label="Running" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={1.6} aria-hidden="true" />
                )}
              </div>
              <p className="text-[13px] text-muted-foreground">
                {method.description}
              </p>
              <span className="qn-badge qn-badge--outline mt-auto">
                {method.networkDisplay}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
