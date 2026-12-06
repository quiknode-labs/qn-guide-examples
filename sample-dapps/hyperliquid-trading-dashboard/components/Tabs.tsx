"use client";

export default function Tabs(props: {
  tabs: Array<{ key: string; label: string }>;
  value: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="qn-tabs qn-tabs--line">
      <div className="qn-tabs__list" role="tablist" aria-label="Dashboard view">
        {props.tabs.map((t) => {
          const active = t.key === props.value;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              className="qn-tabs__trigger"
              onClick={() => props.onChange(t.key)}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
