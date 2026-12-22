const FEATURES = [
  "0% Commission: 100% Fees and Jito Tips to Stakers",
  "100% Uptime",
  "Help secure the Solana Network",
  "Maintain full custody of your assets",
  "Compliance: SOC 1 Type 2, SOC 2 Type 2 Compliance"
] as const;

export function FeaturesList() {
  return (
    <div className="grid gap-2">
      <h3 className="qn-label qn-label--muted m-0">Why stake with Quicknode</h3>
      <ul role="list" className="m-0 grid gap-2 p-0">
        {FEATURES.map((feature) => (
          <li className="flex items-center gap-2 text-sm" key={feature}>
            <span className="qn-dot qn-dot--idle" aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}
