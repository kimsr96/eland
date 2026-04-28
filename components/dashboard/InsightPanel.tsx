"use client";

import type { InsightSummary } from "@/lib/classifier";

interface Props { insights: InsightSummary }

export default function InsightPanel({ insights }: Props) {
  const { topProduct, lowEfficiencyCount, topBrand, highEfficiencyCount } = insights;

  const cardBase: React.CSSProperties = {
    borderRadius: 11,
    padding: "12px 16px",
    fontSize: 14, fontWeight: 400,
    letterSpacing: "-0.224px", lineHeight: 1.43,
    fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
    display: "flex", alignItems: "flex-start", gap: 10,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Grade pills */}
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{
          background: "#f0faf4", borderRadius: 9999,
          padding: "8px 16px", display: "flex", alignItems: "center", gap: 6,
          fontSize: 14, fontWeight: 600, color: "#1a6b3c", letterSpacing: "-0.224px",
          fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
        }}>
          <span style={{ fontSize: 10, color: "#2ecc71" }}>●</span>
          고효율 {highEfficiencyCount}개
        </div>
        <div style={{
          background: "#fff5f5", borderRadius: 9999,
          padding: "8px 16px", display: "flex", alignItems: "center", gap: 6,
          fontSize: 14, fontWeight: 600, color: "#a93226", letterSpacing: "-0.224px",
          fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
        }}>
          <span style={{ fontSize: 10, color: "#e74c3c" }}>●</span>
          저효율 {lowEfficiencyCount}개
        </div>
      </div>

      {topProduct && (
        <div style={{ ...cardBase, background: "#f0f6ff", color: "#1a4a8a" }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>💡</span>
          <span>
            최고 효율 상품: <strong>{topProduct.name}</strong>{" "}
            <span style={{ color: "var(--primary)" }}>{topProduct.marginRate.toFixed(1)}%</span>
          </span>
        </div>
      )}

      {lowEfficiencyCount > 0 && (
        <div style={{ ...cardBase, background: "#fffbf0", color: "#7d5a0a" }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
          <span>
            마진 주의 상품 <strong>{lowEfficiencyCount}개</strong> SKU 확인 필요
          </span>
        </div>
      )}

      {topBrand && (
        <div style={{ ...cardBase, background: "#f8f0ff", color: "#5b2d8e" }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>🏆</span>
          <span>
            최고 매출 브랜드: <strong>{topBrand}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
