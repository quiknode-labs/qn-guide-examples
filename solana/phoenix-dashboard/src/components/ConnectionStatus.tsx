import { usePhoenix } from "../ws/PhoenixWebSocket";

export function ConnectionStatus() {
  const { connection, exchangeFlags } = usePhoenix();

  const label =
    connection === "open"
      ? "Connected"
      : connection === "reconnecting"
        ? "Reconnecting"
        : "Connecting";

  const dotClass =
    connection === "open"
      ? "qn-dot"
      : connection === "reconnecting"
        ? "qn-dot qn-dot--warning"
        : "qn-dot qn-dot--idle";

  const exchangeBadge = !exchangeFlags.active
    ? { text: "Closed", cls: "qn-badge qn-badge--destructive" }
    : exchangeFlags.gated
      ? { text: "Gated", cls: "qn-badge qn-badge--warning" }
      : { text: "Live", cls: "qn-badge qn-badge--success" };

  return (
    <div className="flex items-center gap-3">
      <span className={exchangeBadge.cls}>{exchangeBadge.text}</span>
      <span className="flex items-center gap-2 text-[13px] text-muted-foreground" role="status">
        <span className={dotClass} aria-hidden="true" />
        {label}
      </span>
    </div>
  );
}
