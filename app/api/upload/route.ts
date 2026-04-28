import { NextRequest, NextResponse } from "next/server";
import { parseCSV, parseExcel } from "@/lib/parser";
import type { UploadSummary } from "@/types/sales";

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return NextResponse.json({ success: false, error: "파일이 없습니다." }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ success: false, error: "파일 크기는 10MB 이하여야 합니다." }, { status: 400 });
  }

  const filename = file.name.toLowerCase();
  let result: ReturnType<typeof parseCSV>;

  if (filename.endsWith(".csv")) {
    const text = await file.text();
    result = parseCSV(text);
  } else if (filename.endsWith(".xlsx") || filename.endsWith(".xls")) {
    const buffer = await file.arrayBuffer();
    result = parseExcel(buffer);
  } else {
    return NextResponse.json({ success: false, error: "CSV 또는 Excel 파일만 지원합니다." }, { status: 400 });
  }

  if (result.error) {
    return NextResponse.json({ success: false, error: result.error }, { status: 422 });
  }

  const data = result.data;
  const dates = data.map((r) => r.sale_date.slice(0, 10)).filter(Boolean).sort();
  const brands = [...new Set(data.map((r) => r.brand).filter(Boolean))].sort();
  const channels = [...new Set(data.map((r) => r.channel).filter(Boolean))].sort();

  const summary: UploadSummary = {
    total_rows: data.length,
    date_range: { from: dates[0] ?? "", to: dates[dates.length - 1] ?? "" },
    brands,
    channels,
  };

  return NextResponse.json({ success: true, data, summary });
}
