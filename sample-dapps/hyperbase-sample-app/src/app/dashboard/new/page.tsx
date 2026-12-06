"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewDashboardPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to create dashboard");
      }
      router.push(`/dashboard/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create dashboard");
      setCreating(false);
    }
  };

  return (
    <div className="max-w-lg">
      <div className="qn-label qn-label--muted mb-6">New dashboard</div>
      <div className="space-y-4">
        <div>
          <label className="qn-field__label block mb-1" htmlFor="dashboard-name">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            id="dashboard-name"
            className="qn-input qn-input--sm"
            placeholder="My dashboard"
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          />
        </div>
        <div>
          <label className="qn-field__label block mb-1" htmlFor="dashboard-description">Description (optional)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            id="dashboard-description"
            className="qn-input qn-input--sm"
            placeholder="What does this dashboard track?"
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          />
        </div>
        {error && (
          <p className="qn-field__error qn-mono">{error}</p>
        )}
        <button
          onClick={handleCreate}
          disabled={!name.trim() || creating}
          className="qn-btn qn-btn--default qn-btn--size-sm"
        >
          {creating ? "Creating..." : "Create dashboard"}
        </button>
      </div>
    </div>
  );
}
