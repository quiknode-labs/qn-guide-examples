import clsx from "clsx";

// An edge-to-edge kit card: a title bar (qn-card__bar) over a flush body, so tables run to the edges.
export default function Tile(props: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={clsx("qn-card qn-card--app qn-card--flush", props.className)}>
      <div className="qn-card__bar !py-2.5">
        <div className="min-w-0">
          <h3 className="qn-card__title">{props.title}</h3>
          {props.subtitle && (
            <p className="text-[13px] text-muted-foreground">{props.subtitle}</p>
          )}
        </div>
        {props.right && <div className="ml-auto flex items-center gap-3">{props.right}</div>}
      </div>
      {props.children}
    </section>
  );
}
