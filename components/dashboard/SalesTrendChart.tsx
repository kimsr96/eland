"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { TrendPoint } from "@/types/sales";

interface Props { data: TrendPoint[] }

function fmtY(v: number): string {
  if (v >= 100_000_000) return (v / 100_000_000).toFixed(1) + "억";
  if (v >= 10_000) return (v / 10_000).toFixed(0) + "만";
  return v.toLocaleString("ko-KR");
}

export default function SalesTrendChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 14, color: "var(--ink-muted-48)", letterSpacing: "-0.224px" }}>
        데이터가 없습니다
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gradNet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0066cc" stopOpacity={0.15} />
            <stop offset="100%" stopColor="#0066cc" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="none" stroke="var(--divider-soft)" vertical={false} />
        <XAxis dataKey="date"
          tick={{ fontSize: 11, fill: "var(--ink-muted-48)", fontFamily: '"SF Pro Text", system-ui, sans-serif' }}
          tickLine={false} axisLine={false} />
        <YAxis tickFormatter={fmtY}
          tick={{ fontSize: 11, fill: "var(--ink-muted-48)", fontFamily: '"SF Pro Text", system-ui, sans-serif' }}
          tickLine={false} axisLine={false} width={48} />
        <Tooltip
          formatter={v => [Number(v).toLocaleString("ko-KR") + "원", "순매출"]}
          contentStyle={{
            borderRadius: 11, border: "1px solid var(--hairline)",
            fontSize: 13, fontFamily: '"SF Pro Text", system-ui, sans-serif',
            boxShadow: "none", background: "var(--canvas)",
          }}
          cursor={{ stroke: "var(--hairline)", strokeWidth: 1 }}
        />
        <Area type="monotone" dataKey="netSales"
          stroke="#0066cc" strokeWidth={1.5}
          fill="url(#gradNet)" dot={false}
          activeDot={{ r: 4, fill: "#0066cc", strokeWidth: 0 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
