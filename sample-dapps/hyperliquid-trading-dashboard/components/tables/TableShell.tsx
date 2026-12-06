import clsx from "clsx";

export default function TableShell(props: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("overflow-auto rounded-sm border border-border bg-card", props.className)}>
      {props.children}
    </div>
  );
}
