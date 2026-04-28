import type { SaleRecord, KPIData, RankingItem, TrendPoint } from "@/types/sales";

export function calculateKPI(records: SaleRecord[]): KPIData {
  const totalSales = records.reduce((s, r) => s + r.gross_sales, 0);
  const netSales = records.reduce((s, r) => s + r.net_sales, 0);
  const marginAmount = records.reduce((s, r) => s + r.margin_amount, 0);
  const marginRate = netSales > 0 ? (marginAmount / netSales) * 100 : 0;
  const totalQuantity = records.reduce((s, r) => s + r.quantity, 0);
  const uniqueSkus = new Set(records.map((r) => r.sku)).size;

  return { totalSales, netSales, marginAmount, marginRate, totalQuantity, uniqueSkus };
}

export function rankByProduct(records: SaleRecord[]): RankingItem[] {
  const map = new Map<string, RankingItem>();
  for (const r of records) {
    const key = r.product_name || r.sku;
    const existing = map.get(key) ?? { name: key, revenue: 0, margin: 0 };
    map.set(key, {
      name: key,
      revenue: existing.revenue + r.net_sales,
      margin: existing.margin + r.margin_amount,
    });
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10);
}

export function rankByBrand(records: SaleRecord[]): RankingItem[] {
  const map = new Map<string, RankingItem>();
  for (const r of records) {
    const key = r.brand;
    const existing = map.get(key) ?? { name: key, revenue: 0, margin: 0 };
    map.set(key, {
      name: key,
      revenue: existing.revenue + r.net_sales,
      margin: existing.margin + r.margin_amount,
    });
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10);
}

export function rankByCategory(records: SaleRecord[]): RankingItem[] {
  const map = new Map<string, RankingItem>();
  for (const r of records) {
    const key = r.category;
    const existing = map.get(key) ?? { name: key, revenue: 0, margin: 0 };
    map.set(key, {
      name: key,
      revenue: existing.revenue + r.net_sales,
      margin: existing.margin + r.margin_amount,
    });
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}

export function buildTrend(records: SaleRecord[]): TrendPoint[] {
  const map = new Map<string, number>();
  for (const r of records) {
    const date = r.sale_date.slice(0, 10);
    map.set(date, (map.get(date) ?? 0) + r.net_sales);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, netSales]) => ({ date, netSales }));
}
