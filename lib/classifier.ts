import type { SaleRecord, ClassifiedRecord, EfficiencyGrade } from "@/types/sales";

interface ProductMetrics {
  sku: string;
  product_name: string;
  brand: string;
  totalQuantity: number;
  marginRate: number;
}

function computeProductMetrics(records: SaleRecord[]): ProductMetrics[] {
  const map = new Map<string, { name: string; brand: string; qty: number; net: number; margin: number }>();
  for (const r of records) {
    const key = r.sku;
    const existing = map.get(key) ?? { name: r.product_name, brand: r.brand, qty: 0, net: 0, margin: 0 };
    map.set(key, {
      name: existing.name,
      brand: existing.brand,
      qty: existing.qty + r.quantity,
      net: existing.net + r.net_sales,
      margin: existing.margin + r.margin_amount,
    });
  }
  return [...map.entries()].map(([sku, v]) => ({
    sku,
    product_name: v.name,
    brand: v.brand,
    totalQuantity: v.qty,
    marginRate: v.net > 0 ? v.margin / v.net : 0,
  }));
}

function percentile(sorted: number[], p: number): number {
  const idx = Math.floor(sorted.length * p);
  return sorted[Math.min(idx, sorted.length - 1)];
}

export function classifyRecords(records: SaleRecord[]): ClassifiedRecord[] {
  const metrics = computeProductMetrics(records);
  const sortedMargin = [...metrics.map((m) => m.marginRate)].sort((a, b) => a - b);
  const sortedQty = [...metrics.map((m) => m.totalQuantity)].sort((a, b) => a - b);

  const marginP75 = percentile(sortedMargin, 0.75);
  const marginP25 = percentile(sortedMargin, 0.25);
  const qtyP75 = percentile(sortedQty, 0.75);
  const qtyP25 = percentile(sortedQty, 0.25);

  const gradeMap = new Map<string, EfficiencyGrade>();
  for (const m of metrics) {
    let grade: EfficiencyGrade = "normal";
    if (m.marginRate >= marginP75 && m.totalQuantity >= qtyP75) {
      grade = "high";
    } else if (m.marginRate <= marginP25 || m.totalQuantity <= qtyP25) {
      grade = "low";
    }
    gradeMap.set(m.sku, grade);
  }

  return records.map((r) => ({ ...r, efficiency: gradeMap.get(r.sku) ?? "normal" }));
}

export interface InsightSummary {
  topProduct: { name: string; marginRate: number } | null;
  lowEfficiencyCount: number;
  topBrand: string | null;
  highEfficiencyCount: number;
}

export function buildInsights(classified: ClassifiedRecord[]): InsightSummary {
  const metrics = computeProductMetrics(classified);
  const sorted = [...metrics].sort((a, b) => b.marginRate - a.marginRate);

  const topProduct = sorted.length > 0
    ? { name: sorted[0].product_name, marginRate: sorted[0].marginRate * 100 }
    : null;

  const brandMap = new Map<string, number>();
  for (const r of classified) {
    brandMap.set(r.brand, (brandMap.get(r.brand) ?? 0) + r.net_sales);
  }
  const topBrand = [...brandMap.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const skuGrades = new Map<string, EfficiencyGrade>();
  for (const r of classified) skuGrades.set(r.sku, r.efficiency);

  let highEfficiencyCount = 0;
  let lowEfficiencyCount = 0;
  for (const g of skuGrades.values()) {
    if (g === "high") highEfficiencyCount++;
    if (g === "low") lowEfficiencyCount++;
  }

  return { topProduct, lowEfficiencyCount, topBrand, highEfficiencyCount };
}
