import { QnErrorState } from "../../../qn-kit/react";
import { Loader, Message, Progress } from "../ui.tsx";
import type { Snapshot } from "../../../shared/types.ts";
import { Frame, Note } from "../components/Frame.tsx";

const GLYPH = { done: "✓", active: "…", pending: "", error: "!" } as const;

/** Full-screen checklist shown until the gRPC stream is connected. */
export function Startup({ snapshot }: { snapshot: Snapshot }) {
  const { status } = snapshot;
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 py-8">
      <Frame label="Starting up">
        <p className="m-0 text-sm text-(--foreground)">
          The app watches from the moment it starts. There is no backfill, so charts fill in while it runs.
        </p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {status.steps.map((step) => (
            <li key={step.key} className="flex items-center gap-3 rounded-sm border border-(--border) px-3 py-2.5">
              <span className={`xs-num flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border text-xs ${step.state === "error" ? "border-(--qn-destructive) text-(--qn-destructive)" : "border-(--border)"}`}>
                {step.state === "active" ? <Loader label={step.label} /> : GLYPH[step.state]}
              </span>
              <span className="flex-1 text-sm text-(--foreground)">{step.label}</span>
              <span className="xs-num text-xs text-(--foreground-medium)">{step.detail}</span>
            </li>
          ))}
        </ul>
        <Progress value={status.progress} aria-label="Startup progress" />
        {status.error ? <QnErrorState title="Startup failed. Check .env and restart the server." error={status.error} /> : null}
        {status.reconnect ? (
          <Message variant="warning" description={`Could not open the stream (attempt ${status.reconnect.attempt}). Retrying. ${status.reconnect.reason}`} />
        ) : null}
        <Note>{snapshot.disclaimer}</Note>
      </Frame>
    </div>
  );
}
