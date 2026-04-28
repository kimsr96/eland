"use client";

import { useState, useMemo, useCallback } from "react";
import type { SaleRecord, FilterState, UploadSummary } from "@/types/sales";
import { applyFilters } from "@/lib/filter";
import { calculateKPI, rankByProduct, rankByBrand, rankByCategory, buildTrend } from "@/lib/calculator";
import { classifyRecords, buildInsights } from "@/lib/classifier";
import { downloadCSV } from "@/lib/exportCSV";
import { copyToClipboard } from "@/lib/copyToClipboard";
import FileUploader from "@/components/upload/FileUploader";
import FilterPanel from "@/components/filters/FilterPanel";
import KPICards from "@/components/dashboard/KPICards";
import SalesTrendChart from "@/components/dashboard/SalesTrendChart";
import RankingChart from "@/components/dashboard/RankingChart";
import InsightPanel from "@/components/dashboard/InsightPanel";
import DataTable from "@/components/dashboard/DataTable";

const EMPTY_FILTER: FilterState = { dateFrom: "", dateTo: "", brands: [], channels: [] };

export default function Home() {
  const [rawData, setRawData] = useState<SaleRecord[]>([]);
  const [summary, setSummary] = useState<UploadSummary | null>(null);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTER);
  const [copyMsg, setCopyMsg] = useState("");

  function handleUpload(data: SaleRecord[], sum: UploadSummary) {
    setRawData(data);
    setSummary(sum);
    setFilters({ dateFrom: sum.date_range.from, dateTo: sum.date_range.to, brands: [], channels: [] });
  }

  function handleReset() {
    setRawData([]);
    setSummary(null);
    setFilters(EMPTY_FILTER);
  }

  function handleFilterReset() {
    if (!summary) return;
    setFilters({ dateFrom: summary.date_range.from, dateTo: summary.date_range.to, brands: [], channels: [] });
  }

  const filtered = useMemo(() => applyFilters(rawData, filters), [rawData, filters]);
  const kpi = useMemo(() => calculateKPI(filtered), [filtered]);
  const trend = useMemo(() => buildTrend(filtered), [filtered]);
  const classified = useMemo(() => classifyRecords(filtered), [filtered]);
  const insights = useMemo(() => buildInsights(classified), [classified]);
  const byProduct = useMemo(() => rankByProduct(filtered), [filtered]);
  const byBrand = useMemo(() => rankByBrand(filtered), [filtered]);
  const byCategory = useMemo(() => rankByCategory(filtered), [filtered]);

  const handleCopy = useCallback(async () => {
    if (!summary) return;
    const text = [
      `이랜드 판매 대시보드 (${filters.dateFrom} ~ ${filters.dateTo})`,
      `총 매출: ${kpi.totalSales.toLocaleString("ko-KR")}원`,
      `순매출: ${kpi.netSales.toLocaleString("ko-KR")}원`,
      `마진금액: ${kpi.marginAmount.toLocaleString("ko-KR")}원`,
      `마진율: ${kpi.marginRate.toFixed(1)}%`,
      `총 판매수량: ${kpi.totalQuantity.toLocaleString("ko-KR")}개`,
      `판매 SKU 수: ${kpi.uniqueSkus}개`,
      insights.topBrand ? `최고 매출 브랜드: ${insights.topBrand}` : "",
      insights.topProduct ? `최고 효율 상품: ${insights.topProduct.name} (마진율 ${insights.topProduct.marginRate.toFixed(1)}%)` : "",
    ].filter(Boolean).join("\n");
    const ok = await copyToClipboard(text);
    setCopyMsg(ok ? "복사됨!" : "복사 실패");
    setTimeout(() => setCopyMsg(""), 2000);
  }, [kpi, insights, filters, summary]);

  const hasData = rawData.length > 0;

  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas-parchment)" }}>

      {/* Global Nav — pure black, 44px */}
      <header style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "var(--surface-black)",
        height: 44,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 24px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>🏪</span>
          <span style={{
            color: "#fff",
            fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
            fontSize: 12, fontWeight: 400, letterSpacing: "-0.12px",
          }}>
            이랜드 판매 데이터 대시보드
          </span>
        </div>
        {hasData && (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: "var(--body-muted)", fontSize: 12, letterSpacing: "-0.12px" }}>
              {summary?.total_rows.toLocaleString("ko-KR")}행
            </span>
            <button onClick={handleReset} style={{
              background: "var(--ink)", color: "#fff",
              border: "none", borderRadius: 8,
              padding: "6px 14px", fontSize: 12, fontWeight: 400,
              letterSpacing: "-0.224px", cursor: "pointer",
              fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
            }}>
              초기화
            </button>
          </div>
        )}
      </header>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px", display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Upload */}
        {!hasData && (
          <section>
            <FileUploader onUpload={handleUpload} />
          </section>
        )}

        {hasData && summary && (
          <>
            <FilterPanel
              filters={filters}
              availableBrands={summary.brands}
              availableChannels={summary.channels}
              onChange={setFilters}
              onReset={handleFilterReset}
            />

            <KPICards kpi={kpi} />

            <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 12 }}>
              {/* Trend */}
              <div style={{
                background: "var(--canvas)", borderRadius: 18,
                border: "1px solid var(--hairline)", padding: 24,
              }}>
                <p style={{
                  fontFamily: '"SF Pro Display", system-ui, -apple-system, sans-serif',
                  fontSize: 17, fontWeight: 600, letterSpacing: "-0.374px",
                  color: "var(--ink)", marginBottom: 16,
                }}>일자별 매출 추이</p>
                <SalesTrendChart data={trend} />
              </div>

              {/* Insights */}
              <div style={{
                background: "var(--canvas)", borderRadius: 18,
                border: "1px solid var(--hairline)", padding: 24,
              }}>
                <p style={{
                  fontFamily: '"SF Pro Display", system-ui, -apple-system, sans-serif',
                  fontSize: 17, fontWeight: 600, letterSpacing: "-0.374px",
                  color: "var(--ink)", marginBottom: 16,
                }}>판매 효율 인사이트</p>
                <InsightPanel insights={insights} />
              </div>
            </div>

            {/* Ranking */}
            <div style={{
              background: "var(--canvas)", borderRadius: 18,
              border: "1px solid var(--hairline)", padding: 24,
            }}>
              <p style={{
                fontFamily: '"SF Pro Display", system-ui, -apple-system, sans-serif',
                fontSize: 17, fontWeight: 600, letterSpacing: "-0.374px",
                color: "var(--ink)", marginBottom: 16,
              }}>순위 분석</p>
              <RankingChart byProduct={byProduct} byBrand={byBrand} byCategory={byCategory} />
            </div>

            {/* Table */}
            <div style={{
              background: "var(--canvas)", borderRadius: 18,
              border: "1px solid var(--hairline)", padding: 24,
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                <p style={{
                  fontFamily: '"SF Pro Display", system-ui, -apple-system, sans-serif',
                  fontSize: 17, fontWeight: 600, letterSpacing: "-0.374px", color: "var(--ink)",
                }}>상세 데이터</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={handleCopy} style={{
                    background: "var(--surface-pearl)", color: "var(--ink)",
                    border: "1px solid var(--hairline)", borderRadius: 9999,
                    padding: "8px 18px", fontSize: 14, fontWeight: 400,
                    letterSpacing: "-0.224px", cursor: "pointer",
                    fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
                    transition: "opacity .15s",
                  }}>
                    {copyMsg || "결과 복사"}
                  </button>
                  <button onClick={() => downloadCSV(filtered)} style={{
                    background: "var(--primary)", color: "#fff",
                    border: "none", borderRadius: 9999,
                    padding: "8px 18px", fontSize: 14, fontWeight: 400,
                    letterSpacing: "-0.224px", cursor: "pointer",
                    fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
                    transition: "opacity .15s",
                  }}>
                    CSV 다운로드
                  </button>
                </div>
              </div>
              <DataTable records={filtered} />
            </div>
          </>
        )}

        {!hasData && (
          <div style={{
            background: "var(--canvas)", borderRadius: 18,
            border: "1px solid var(--hairline)", padding: "40px 32px", textAlign: "center",
          }}>
            <p style={{ fontSize: 14, color: "var(--ink-muted-48)", letterSpacing: "-0.224px" }}>
              CSV 또는 Excel 파일을 업로드하면 대시보드가 자동으로 렌더링됩니다.
            </p>
            <p style={{ marginTop: 8, fontSize: 12, color: "var(--ink-muted-48)", letterSpacing: "-0.12px" }}>
              필수 컬럼: sale_id · sale_date · channel · brand · sku · product_name · category · supplier · quantity · unit_price · cost_price · discount_rate
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
