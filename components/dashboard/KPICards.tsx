"use client";

import type { KPIData } from "@/types/sales";

interface Props { kpi: KPIData }

function fmt(n: number): string {
  if (n >= 100_000_000) return (n / 100_000_000).toFixed(1) + "억";
  if (n >= 10_000) return (n / 10_000).toFixed(1) + "만";
  return n.toLocaleString("ko-KR");
}

interface CardProps { label: string; value: string; sub?: string; accent?: string }

function Card({ label, value, sub, accent = "var(--ink)" }: CardProps) {
  return (
    <div style={{
      background: "var(--canvas)",
      border: "1px solid var(--hairline)",
      borderRadius: 18,
      padding: "20px 22px",
      display: "flex", flexDirection: "column", gap: 4,
    }}>
      <p style={{
        fontSize: 12, fontWeight: 400,
        color: "var(--ink-muted-48)",
        letterSpacing: "-0.12px", textTransform: "uppercase",
        fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
      }}>
        {label}
      </p>
      <p style={{
        fontSize: 28, fontWeight: 600,
        color: accent,
        letterSpacing: "-0.374px", lineHeight: 1.14,
        fontFamily: '"SF Pro Display", system-ui, -apple-system, sans-serif',
      }}>
        {value}
      </p>
      {sub && (
        <p style={{ fontSize: 12, color: "var(--ink-muted-48)", letterSpacing: "-0.12px" }}>{sub}</p>
      )}
    </div>
  );
}

export default function KPICards({ kpi }: Props) {
  const marginColor = kpi.marginRate >= 30 ? "#1d8348" : kpi.marginRate >= 15 ? "#b7770d" : "#c0392b";
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
      <Card label="총 매출" value={fmt(kpi.totalSales) + "원"} accent="var(--primary)" />
      <Card label="순매출" value={fmt(kpi.netSales) + "원"} accent="var(--ink)" />
      <Card label="마진 금액" value={fmt(kpi.marginAmount) + "원"} accent="var(--ink)" />
      <Card label="마진율" value={kpi.marginRate.toFixed(1) + "%"} sub="순매출 대비" accent={marginColor} />
      <Card label="총 판매수량" value={kpi.totalQuantity.toLocaleString("ko-KR") + "개"} accent="var(--ink)" />
      <Card label="판매 SKU 수" value={kpi.uniqueSkus.toLocaleString("ko-KR") + "개"} accent="var(--ink)" />
    </div>
  );
}
