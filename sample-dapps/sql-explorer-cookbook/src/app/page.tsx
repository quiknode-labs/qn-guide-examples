import Link from "next/link";
import { QUERIES } from "@/data/queries";

const featuredQueries = QUERIES.filter((q) => q.featured);

const code = "rounded-sm bg-muted px-1 py-0.5 font-mono text-[13px]";

export default function Home() {
  return (
    <div className="grid gap-12">
      {/* Example Implementations */}
      <section className="qn-section">
        <div className="qn-section__head">
          <div>
            <h2 className="qn-section__title">Example implementations</h2>
            <p className="qn-section__desc">
              Deep-dive pages showing common query patterns with visualizations
            </p>
          </div>
          <Link href="/explorer" className="qn-btn qn-btn--default qn-btn--size-sm no-underline">
            Explore all queries
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredQueries.map((query) => (
            <Link
              key={query.id}
              href={`/use-cases/${query.useCaseSlug}`}
              className="qn-card qn-card--app group block p-5 no-underline transition-colors hover:border-foreground"
            >
              <span className="qn-badge">{query.category}</span>
              <h3 className="mt-3 text-base text-foreground group-hover:underline">
                {query.title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {query.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Start */}
      <section className="qn-section">
        <div className="qn-section__head">
          <h2 className="qn-section__title">Quick start</h2>
        </div>
        <ol className="grid gap-6 sm:grid-cols-3">
          <li className="flex items-baseline gap-4">
            <span className="qn-label qn-label--muted">01</span>
            <div>
              <h3 className="text-base">Clone the repo</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Clone{" "}
                <a
                  href="https://github.com/quiknode-labs/qn-guide-examples"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-2"
                >
                  qn-guide-examples
                </a>
                , navigate to{" "}
                <code className={code}>sample-dapps/sql-explorer-cookbook</code>{" "}
                and run <code className={code}>npm install</code>.
              </p>
            </div>
          </li>
          <li className="flex items-baseline gap-4">
            <span className="qn-label qn-label--muted">02</span>
            <div>
              <h3 className="text-base">Set your API key</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Copy <code className={code}>.env.example</code> to{" "}
                <code className={code}>.env.local</code> and add your{" "}
                <a
                  href="https://dashboard.quicknode.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-2"
                >
                  Quicknode API key
                </a>{" "}
                with the SQL application enabled.
              </p>
            </div>
          </li>
          <li className="flex items-baseline gap-4">
            <span className="qn-label qn-label--muted">03</span>
            <div>
              <h3 className="text-base">Run the app</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                <code className={code}>npm run dev</code> — browse queries, view
                results, and copy code snippets.
              </p>
            </div>
          </li>
        </ol>
      </section>
    </div>
  );
}
