"use client";

import type { TableInfo } from "@/lib/types";
import Badge from "@/components/shared/Badge";
import Link from "next/link";

interface TableDetailProps {
  table: TableInfo;
}

function columnTypeColor(type: string): "blue" | "green" | "yellow" | "purple" | "default" {
  const t = type.toLowerCase();
  if (t.includes("int") || t.includes("float") || t.includes("decimal")) return "blue";
  if (t.includes("date") || t.includes("time")) return "green";
  if (t.includes("bool")) return "yellow";
  if (t.includes("array") || t.includes("map") || t.includes("tuple")) return "purple";
  return "default";
}

export default function TableDetail({ table }: TableDetailProps) {
  return (
    <div>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-[22px] font-mono break-all">{table.name}</h2>
          {table.description && (
            <p className="text-sm text-muted-foreground mt-1">{table.description}</p>
          )}
        </div>
        <Link
          href={`/question/new?table=${table.name}`}
          className="qn-btn qn-btn--secondary qn-btn--size-sm"
        >
          Explore
        </Link>
      </div>

      <div className="flex flex-wrap gap-4 mb-4">
        {table.row_count !== undefined && (
          <div className="text-sm">
            <span className="text-muted-foreground">Rows: </span>
            <span className="font-mono">{table.row_count.toLocaleString()}</span>
          </div>
        )}
        {table.sorting_key && (
          <div className="text-sm">
            <span className="text-muted-foreground">Sort key: </span>
            <span className="font-mono text-xs">{table.sorting_key}</span>
          </div>
        )}
        {table.partition_key && (
          <div className="text-sm">
            <span className="text-muted-foreground">Partition: </span>
            <span className="font-mono text-xs">{table.partition_key}</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="qn-table qn-table--dense">
          <thead>
            <tr>
              <th>Column</th>
              <th>Type</th>
              <th>Nullable</th>
            </tr>
          </thead>
          <tbody>
            {table.columns.map((col) => (
              <tr key={col.name}>
                <td className="qn-mono">{col.name}</td>
                <td>
                  <Badge color={columnTypeColor(col.type)}>{col.type}</Badge>
                </td>
                <td>
                  {col.is_nullable && <Badge color="yellow">nullable</Badge>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
