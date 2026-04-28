"use client";

import { useState, useMemo } from "react";
import type { SaleRecord } from "@/types/sales";

interface Props { records: SaleRecord[] }

const PAGE_SIZE = 20;
type SortKey = keyof SaleRecord;
type SortDir = "asc" | "desc";

const COLS: { key: SortKey; label: string; right?: boolean }[] = [
  { key: "sale_date", label: "판매일자" },
  { key: "brand", label: "브랜드" },
  { key: "product_name", label: "상품명" },
  { key: "category", label: "카테고리" },
  { key: "channel", label: "채널" },
  { key: "quantity", label: "수량", right: true },
  { key: "unit_price", label: "단가", right: true },
  { key: "net_sales", label: "순매출", right: true },
  { key: "margin_amount", label: "마진", right: true },
];

function fmt(v: unknown): string {
  if (typeof v === "number") return v.toLocaleString("ko-KR");
  return String(v ?? "");
}

const cellFont: React.CSSProperties = {
  fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
  fontSize: 14, letterSpacing: "-0.224px",
};

export default function DataTable({ records }: Props) {
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("sale_date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const sorted = useMemo(() => [...records].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    if (typeof av === "number" && typeof bv === "number") return sortDir === "asc" ? av - bv : bv - av;
    return sortDir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
  }), [records, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageRows = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleSort(k: SortKey) {
    if (k === sortKey) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(k); setSortDir("desc"); }
    setPage(1);
  }

  const paginationBtn = (onClick: () => void, label: string, disabled: boolean, active = false): React.CSSProperties => ({
    padding: "5px 10px", fontSize: 12, cursor: disabled ? "default" : "pointer",
    borderRadius: 6, border: "1px solid var(--hairline)",
    background: active ? "var(--primary)" : "var(--canvas)",
    color: active ? "#fff" : disabled ? "var(--ink-muted-48)" : "var(--ink)",
    fontFamily: '"SF Pro Text", system-ui, sans-serif',
    opacity: disabled ? 0.4 : 1, letterSpacing: "-0.12px",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p style={{ ...cellFont, fontSize: 12, color: "var(--ink-muted-48)" }}>
        총 {records.length.toLocaleString("ko-KR")}건 · 페이지 {page} / {totalPages}
      </p>

      <div style={{ overflowX: "auto", borderRadius: 11, border: "1px solid var(--hairline)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
          <thead>
            <tr style={{ background: "var(--canvas-parchment)", borderBottom: "1px solid var(--hairline)" }}>
              {COLS.map(col => (
                <th key={col.key} onClick={() => handleSort(col.key)} style={{
                  ...cellFont, fontSize: 11, fontWeight: 600,
                  color: "var(--ink-muted-48)", textTransform: "uppercase",
                  padding: "10px 14px", textAlign: col.right ? "right" : "left",
                  cursor: "pointer", whiteSpace: "nowrap", userSelect: "none",
                  letterSpacing: "0.02em",
                }}>
                  {col.label}
                  <span style={{ marginLeft: 4, color: sortKey === col.key ? "var(--primary)" : "var(--hairline)" }}>
                    {sortKey === col.key ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r, i) => (
              <tr key={r.sale_id + i} style={{
                borderBottom: "1px solid var(--divider-soft)",
                background: i % 2 === 0 ? "var(--canvas)" : "var(--canvas-parchment)",
              }}>
                {COLS.map(col => (
                  <td key={col.key} style={{
                    ...cellFont, padding: "10px 14px",
                    color: "var(--ink)", whiteSpace: "nowrap",
                    textAlign: col.right ? "right" : "left",
                    fontVariantNumeric: col.right ? "tabular-nums" : undefined,
                  }}>
                    {fmt(r[col.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 4, flexWrap: "wrap" }}>
          {[
            { label: "«", onClick: () => setPage(1), disabled: page === 1 },
            { label: "‹", onClick: () => setPage(p => p - 1), disabled: page === 1 },
          ].map(({ label, onClick, disabled }) => (
            <button key={label} onClick={onClick} disabled={disabled} style={paginationBtn(onClick, label, disabled)}>
              {label}
            </button>
          ))}
          {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
            const p = Math.max(1, Math.min(page - 3, totalPages - 6)) + i;
            return p <= totalPages ? p : null;
          }).filter(Boolean).map(p => (
            <button key={p} onClick={() => setPage(p!)} style={paginationBtn(() => setPage(p!), String(p), false, p === page)}>
              {p}
            </button>
          ))}
          {[
            { label: "›", onClick: () => setPage(p => p + 1), disabled: page === totalPages },
            { label: "»", onClick: () => setPage(totalPages), disabled: page === totalPages },
          ].map(({ label, onClick, disabled }) => (
            <button key={label} onClick={onClick} disabled={disabled} style={paginationBtn(onClick, label, disabled)}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
