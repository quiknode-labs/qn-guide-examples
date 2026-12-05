"use client";

import { useState } from "react";
import clsx from "clsx";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import CopyButton from "@/components/ui/CopyButton";
import { generateCurl, generateTypeScript, generatePython } from "@/lib/snippets";

interface CodeSnippetsProps {
  sql: string;
}

type Tab = "SQL" | "curl" | "TypeScript" | "Python";

const TABS: Tab[] = ["SQL", "curl", "TypeScript", "Python"];

// Syntax colours from the kit's code tokens (the same console look as quicknode.com).
const qnCodeTheme: PrismTheme = {
  plain: { color: "var(--qn-code-default)", backgroundColor: "transparent" },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: "var(--qn-code-comment)" } },
    { types: ["keyword", "operator", "important", "atrule"], style: { color: "var(--qn-code-keyword)" } },
    { types: ["string", "char", "attr-value", "regex", "url"], style: { color: "var(--qn-code-string)" } },
    { types: ["number", "boolean", "constant", "symbol"], style: { color: "var(--qn-code-constant)" } },
    { types: ["function", "builtin"], style: { color: "var(--qn-code-function)" } },
    { types: ["class-name", "type", "namespace"], style: { color: "var(--qn-code-type)" } },
    { types: ["variable", "property", "parameter"], style: { color: "var(--qn-code-variable)" } },
    { types: ["tag", "selector", "attr-name"], style: { color: "var(--qn-code-markup)" } },
    { types: ["punctuation"], style: { color: "var(--qn-code-default)" } },
  ],
};

function getLanguage(tab: Tab): string {
  switch (tab) {
    case "SQL": return "sql";
    case "curl": return "bash";
    case "TypeScript": return "typescript";
    case "Python": return "python";
  }
}

export default function CodeSnippets({ sql }: CodeSnippetsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("SQL");

  function getCode(tab: Tab): string {
    switch (tab) {
      case "SQL": return sql;
      case "curl": return generateCurl({ sql });
      case "TypeScript": return generateTypeScript({ sql });
      case "Python": return generatePython({ sql });
    }
  }

  const code = getCode(activeTab);
  const language = getLanguage(activeTab);

  return (
    <figure className="qn-code">
      <div className="qn-code__bar">
        <div className="flex gap-4" role="tablist" aria-label="Snippet language">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                "qn-code__label border-0 bg-transparent p-0 cursor-pointer",
                activeTab === tab ? "text-[color:var(--qn-code-default)]" : "hover:text-[color:var(--qn-code-default)]"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <CopyButton text={code} />
      </div>
      <div className="max-h-80 overflow-auto">
        <Highlight theme={qnCodeTheme} code={code} language={language}>
          {({ tokens, getLineProps, getTokenProps }) => (
            <pre>
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </div>
    </figure>
  );
}
