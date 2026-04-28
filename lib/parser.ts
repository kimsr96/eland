import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { SaleRecord } from "@/types/sales";

// Korean aliases → internal English key
const COLUMN_ALIASES: Record<string, string> = {
  // sale_id
  "sale_id": "sale_id",
  "판매번호": "sale_id",
  "판매id": "sale_id",
  "주문번호": "sale_id",
  // sale_date
  "sale_date": "sale_date",
  "판매일자": "sale_date",
  "판매일": "sale_date",
  "날짜": "sale_date",
  "일자": "sale_date",
  "date": "sale_date",
  // channel
  "channel": "channel",
  "채널": "channel",
  "판매채널": "channel",
  "판매_채널": "channel",
  // brand
  "brand": "brand",
  "브랜드": "brand",
  "브랜드명": "brand",
  // sku
  "sku": "sku",
  "sku코드": "sku",
  "상품코드": "sku",
  "품번": "sku",
  "상품sku": "sku",
  // product_name
  "product_name": "product_name",
  "상품명": "product_name",
  "제품명": "product_name",
  "품명": "product_name",
  "상품이름": "product_name",
  // category
  "category": "category",
  "카테고리": "category",
  "분류": "category",
  "상품분류": "category",
  "카테고리명": "category",
  // supplier
  "supplier": "supplier",
  "공급사": "supplier",
  "공급업체": "supplier",
  "납품업체": "supplier",
  "거래처": "supplier",
  // quantity
  "quantity": "quantity",
  "수량": "quantity",
  "판매수량": "quantity",
  "qty": "quantity",
  // unit_price
  "unit_price": "unit_price",
  "단가": "unit_price",
  "판매가": "unit_price",
  "가격": "unit_price",
  "정가": "unit_price",
  "소비자가": "unit_price",
  "unitprice": "unit_price",
  // cost_price
  "cost_price": "cost_price",
  "원가": "cost_price",
  "매입가": "cost_price",
  "원가금액": "cost_price",
  "costprice": "cost_price",
  // discount_rate
  "discount_rate": "discount_rate",
  "할인율": "discount_rate",
  "할인": "discount_rate",
  "discountrate": "discount_rate",
  "할인율(%)": "discount_rate",
};

const REQUIRED_COLUMNS = [
  "sale_id", "sale_date", "channel", "brand", "sku", "product_name",
  "category", "supplier", "quantity", "unit_price", "cost_price", "discount_rate",
];

function resolveKey(raw: string): string {
  // strip BOM, trim, lowercase, remove spaces/hyphens for fuzzy match
  const cleaned = raw.replace(/^\uFEFF/, "").toLowerCase().trim().replace(/\s+/g, "_");
  return COLUMN_ALIASES[cleaned] ?? cleaned;
}

function normalizeHeaders(raw: Record<string, unknown>[]): Record<string, unknown>[] {
  return raw.map((row) => {
    const normalized: Record<string, unknown> = {};
    for (const key of Object.keys(row)) {
      normalized[resolveKey(key)] = row[key];
    }
    return normalized;
  });
}

function validateColumns(headers: string[]): string | null {
  const missing = REQUIRED_COLUMNS.filter((col) => !headers.includes(col));
  if (missing.length > 0) {
    const found = headers.filter((h) => h && h !== "__empty").join(", ");
    return `필수 컬럼 누락: ${missing.join(", ")}\n파일에서 인식된 컬럼: ${found || "(없음)"}`;
  }
  return null;
}

function normalizeRow(raw: Record<string, unknown>): SaleRecord {
  const quantity = Number(raw.quantity) || 0;
  const unit_price = Number(raw.unit_price) || 0;
  const cost_price = Number(raw.cost_price) || 0;

  let discount_rate = Number(raw.discount_rate) || 0;
  if (discount_rate > 1) discount_rate = discount_rate / 100;

  const gross_sales = unit_price * quantity;
  const net_sales = unit_price * quantity * (1 - discount_rate);
  const margin_amount = net_sales - cost_price * quantity;

  return {
    sale_id: String(raw.sale_id ?? ""),
    sale_date: String(raw.sale_date ?? ""),
    channel: String(raw.channel ?? ""),
    brand: String(raw.brand ?? ""),
    sku: String(raw.sku ?? ""),
    product_name: String(raw.product_name ?? ""),
    category: String(raw.category ?? ""),
    supplier: String(raw.supplier ?? ""),
    quantity,
    unit_price,
    cost_price,
    discount_rate,
    gross_sales,
    net_sales,
    margin_amount,
  };
}

export function parseCSV(text: string): { data: SaleRecord[]; error?: string } {
  // strip BOM from raw text as well
  const clean = text.replace(/^\uFEFF/, "");

  const result = Papa.parse<Record<string, unknown>>(clean, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  if (result.errors.length > 0 && result.data.length === 0) {
    return { data: [], error: "CSV 파일 파싱 오류: " + result.errors[0].message };
  }

  const rows = normalizeHeaders(result.data);
  if (rows.length === 0) return { data: [], error: "데이터가 없습니다." };

  const headerError = validateColumns(Object.keys(rows[0]));
  if (headerError) return { data: [], error: headerError };

  return { data: rows.map(normalizeRow) };
}

export function parseExcel(buffer: ArrayBuffer): { data: SaleRecord[]; error?: string } {
  try {
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    if (raw.length === 0) return { data: [], error: "데이터가 없습니다." };

    const rows = normalizeHeaders(raw);
    const headerError = validateColumns(Object.keys(rows[0]));
    if (headerError) return { data: [], error: headerError };

    return { data: rows.map(normalizeRow) };
  } catch {
    return { data: [], error: "Excel 파일 파싱 오류입니다." };
  }
}
