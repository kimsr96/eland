import type { SaleRecord, FilterState } from "@/types/sales";

export function applyFilters(records: SaleRecord[], filters: FilterState): SaleRecord[] {
  return records.filter((r) => {
    if (filters.dateFrom && r.sale_date < filters.dateFrom) return false;
    if (filters.dateTo && r.sale_date > filters.dateTo + "T23:59:59") return false;
    if (filters.brands.length > 0 && !filters.brands.includes(r.brand)) return false;
    if (filters.channels.length > 0 && !filters.channels.includes(r.channel)) return false;
    return true;
  });
}
