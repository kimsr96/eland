"use client";

import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts";
import type { RankingItem } from "@/types/sales";

type Tab = "product" | "brand" | "category";
type Metric = "revenue" | "margin";

interface Props { byProduct: RankingItem[]; byBrand: RankingItem[]; byCategory: RankingItem[] }

const PALETTE = ["#0066cc","#34aadc","#5ac8fa","#007aff","#5856d6","#af52de","#ff2d55","#ff9500","#ffcc00","#4cd964"];

function fmtAbbr(v: number): string {
  if (v >= 100_000_000) return (v / 100_000_000).toFixed(1) + "억";
  if (v >= 10_000) return (v / 10_000).toFixed(0) + "만";
  return v.toLocaleString("ko-KR");
}

const ttStyle: React.CSSProperties = {
  borderRadius: 11, border: "1px solid var(--hairline)",
  fontSize: 13, fontFamily: '"SF Pro Text", system-ui, sans-serif',
  boxShadow: "none", background: "var(--canvas)",
};

function Empty() {
  return <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 14, color: "var(--ink-muted-48)" }}>데이터가 없습니다</div>;
}

function HBar({ data, metric }: { data: RankingItem[]; metric: Metric }) {
  if (!data.length) return <Empty />;
  const key = metric === "revenue" ? "revenue" : "margin";
  const label = metric === "revenue" ? "순매출" : "마진";
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 38)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 48, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="none" horizontal={false} stroke="var(--divider-soft)" />
        <XAxis type="number" tickFormatter={fmtAbbr}
          tick={{ fontSize: 11, fill: "var(--ink-muted-48)", fontFamily: '"SF Pro Text", system-ui, sans-serif' }}
          tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="name" width={130}
          tick={{ fontSize: 12, fill: "var(--ink)", fontFamily: '"SF Pro Text", system-ui, sans-serif' }}
          tickLine={false} axisLine={false} />
        <Tooltip formatter={v => [Number(v).toLocaleString("ko-KR") + "원", label]} contentStyle={ttStyle} cursor={{ fill: "var(--divider-soft)" }} />
        <Bar dataKey={key} radius={[0, 5, 5, 0]} maxBarSize={20}>
          {data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function CPie({ data, metric }: { data: RankingItem[]; metric: Metric }) {
  if (!data.length) return <Empty />;
  const key = metric === "revenue" ? "revenue" : "margin";
  const label = metric === "revenue" ? "순매출" : "마진";
  const pieData = data.map(d => ({ name: d.name, value: d[key] }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={pieData} cx="50%" cy="45%" innerRadius={55} outerRadius={95} dataKey="value"
          label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(1)}%`}
          labelLine={false}>
          {pieData.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
        </Pie>
        <Tooltip formatter={v => [Number(v).toLocaleString("ko-KR") + "원", label]} contentStyle={ttStyle} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: '"SF Pro Text", system-ui, sans-serif' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

const tabBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: "7px 16px", fontSize: 13, fontWeight: 400, cursor: "pointer",
  letterSpacing: "-0.224px", border: "none",
  fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
  background: active ? "var(--ink)" : "transparent",
  color: active ? "#fff" : "var(--ink-muted-48)",
  transition: "background .15s, color .15s",
});

const metricBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: "7px 16px", fontSize: 13, fontWeight: 400, cursor: "pointer",
  letterSpacing: "-0.224px", border: "none",
  fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
  background: active ? "var(--primary)" : "transparent",
  color: active ? "#fff" : "var(--ink-muted-48)",
  transition: "background .15s, color .15s",
});

export default function RankingChart({ byProduct, byBrand, byCategory }: Props) {
  const [tab, setTab] = useState<Tab>("product");
  const [metric, setMetric] = useState<Metric>("revenue");
  const current = tab === "product" ? byProduct : tab === "brand" ? byBrand : byCategory;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
        <div style={{ display: "flex", border: "1px solid var(--hairline)", borderRadius: 9 , overflow: "hidden" }}>
          {(["product","brand","category"] as Tab[]).map((t, i) => (
            <button key={t} onClick={() => setTab(t)} style={{
              ...tabBtnStyle(tab === t),
              borderRight: i < 2 ? "1px solid var(--hairline)" : "none",
            }}>
              {t === "product" ? "상품별" : t === "brand" ? "브랜드별" : "카테고리별"}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", border: "1px solid var(--hairline)", borderRadius: 9, overflow: "hidden" }}>
          {(["revenue","margin"] as Metric[]).map((m, i) => (
            <button key={m} onClick={() => setMetric(m)} style={{
              ...metricBtnStyle(metric === m),
              borderRight: i === 0 ? "1px solid var(--hairline)" : "none",
            }}>
              {m === "revenue" ? "매출" : "마진"}
            </button>
          ))}
        </div>
      </div>

      {tab === "category"
        ? <CPie data={current} metric={metric} />
        : <HBar data={current} metric={metric} />
      }
    </div>
  );
}
