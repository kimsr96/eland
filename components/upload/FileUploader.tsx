"use client";

import { useRef, useState } from "react";
import type { SaleRecord, UploadSummary } from "@/types/sales";

interface Props {
  onUpload: (data: SaleRecord[], summary: UploadSummary) => void;
}

export default function FileUploader({ onUpload }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = await res.json();
      if (!json.success) setError(json.error ?? "업로드 실패");
      else onUpload(json.data, json.summary);
    } catch {
      setError("파일 업로드 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      style={{
        background: dragging ? "#e8f0fe" : "var(--canvas)",
        border: `2px dashed ${dragging ? "var(--primary)" : "var(--hairline)"}`,
        borderRadius: 18,
        padding: "56px 32px",
        textAlign: "center",
        cursor: "pointer",
        transition: "border-color .2s, background .2s",
      }}
    >
      <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" style={{ display: "none" }} onChange={onInputChange} />

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            border: "3px solid var(--hairline)", borderTopColor: "var(--primary)",
            animation: "spin 0.8s linear infinite",
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ fontSize: 14, color: "var(--ink-muted-48)", letterSpacing: "-0.224px" }}>파일 분석 중…</p>
        </div>
      ) : (
        <>
          <div style={{ fontSize: 40, marginBottom: 16 }}>📂</div>
          <p style={{
            fontSize: 17, fontWeight: 600, color: "var(--ink)",
            letterSpacing: "-0.374px", marginBottom: 8,
            fontFamily: '"SF Pro Display", system-ui, -apple-system, sans-serif',
          }}>
            CSV 또는 Excel 파일을 드래그하거나 클릭하여 업로드
          </p>
          <p style={{ fontSize: 12, color: "var(--ink-muted-48)", letterSpacing: "-0.12px" }}>
            최대 10MB · .csv, .xlsx, .xls 지원
          </p>
          <div style={{ marginTop: 20 }}>
            <span style={{
              display: "inline-block",
              background: "var(--primary)", color: "#fff",
              borderRadius: 9999, padding: "11px 28px",
              fontSize: 14, fontWeight: 400, letterSpacing: "-0.224px",
              fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
            }}>
              파일 선택
            </span>
          </div>
        </>
      )}

      {error && (
        <p style={{
          marginTop: 16, fontSize: 14, color: "#c0392b",
          letterSpacing: "-0.224px", whiteSpace: "pre-line",
        }}>
          {error}
        </p>
      )}
    </div>
  );
}
