import SchemaExplorer from "@/components/schema/SchemaExplorer";

export default function SchemaPage() {
  return (
    <div>
      <div className="qn-label qn-label--muted mb-4">Schema browser</div>
      <SchemaExplorer />
    </div>
  );
}
