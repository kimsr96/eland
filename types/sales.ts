export interface SaleRecord {
  sale_id: string;
  sale_date: string;
  channel: string;
  brand: string;
  sku: string;
  product_name: string;
  category: string;
  supplier: string;
  quantity: number;
  unit_price: number;
  cost_price: number;
  discount_rate: number;
  // computed
  gross_sales: number;
  net_sales: number;
  margin_amount: number;
}

export interface KPIData {
  totalSales: number;
  netSales: number;
  marginAmount: number;
  marginRate: number;
  totalQuantity: number;
  uniqueSkus: number;
}

export interface FilterState {
  dateFrom: string;
  dateTo: string;
  brands: string[];
  channels: string[];
}

export type EfficiencyGrade = "high" | "normal" | "low";

export interface ClassifiedRecord extends SaleRecord {
  efficiency: EfficiencyGrade;
}

export interface RankingItem {
  name: string;
  revenue: number;
  margin: number;
}

export interface TrendPoint {
  date: string;
  netSales: number;
}

export interface UploadSummary {
  total_rows: number;
  date_range: { from: string; to: string };
  brands: string[];
  channels: string[];
}

export interface UploadResponse {
  success: boolean;
  data: SaleRecord[];
  summary: UploadSummary;
  error?: string;
}
