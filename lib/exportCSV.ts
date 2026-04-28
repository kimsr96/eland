import type { SaleRecord } from "@/types/sales";

export function downloadCSV(records: SaleRecord[], filename = "sales_export.csv") {
  const headers = [
    "sale_id", "sale_date", "channel", "brand", "sku", "product_name",
    "category", "supplier", "quantity", "unit_price", "cost_price",
    "discount_rate", "gross_sales", "net_sales", "margin_amount",
  ];

  const rows = records.map((r) =>
    headers.map((h) => {
      const val = (r as unknown as Record<string, unknown>)[h];
      const str = val === null || val === undefined ? "" : String(val);
      return str.includes(",") ? `"${str}"` : str;
    }).join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
