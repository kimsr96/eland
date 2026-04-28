"use client";

import type { FilterState } from "@/types/sales";

interface Props {
  filters: FilterState;
  availableBrands: string[];
  availableChannels: string[];
  onChange: (f: FilterState) => void;
  onReset: () => void;
}

const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 400, color: "var(--ink-muted-48)",
  letterSpacing: "-0.12px", textTransform: "uppercase",
  fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
  marginBottom: 8, display: "block",
};

const inputStyle: React.CSSProperties = {
  background: "var(--canvas)", color: "var(--ink)",
  border: "1px solid var(--hairline)", borderRadius: 9999,
  padding: "8px 16px", fontSize: 14, fontWeight: 400,
  letterSpacing: "-0.224px", outline: "none",
  fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
};

export default function FilterPanel({ filters, availableBrands, availableChannels, onChange, onReset }: Props) {
  function toggleMulti(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter(v => v !== value) : [...list, value];
  }

  function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
    return (
      <button onClick={onClick} style={{
        background: active ? "var(--primary)" : "var(--surface-pearl)",
        color: active ? "#fff" : "var(--ink)",
        border: active ? "none" : "1px solid var(--hairline)",
        borderRadius: 9999, padding: "7px 16px",
        fontSize: 14, fontWeight: 400, letterSpacing: "-0.224px",
        cursor: "pointer", transition: "background .15s, color .15s",
        fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
      }}>
        {label}
      </button>
    );
  }

  return (
    <div style={{
      background: "var(--canvas)", borderRadius: 18,
      border: "1px solid var(--hairline)", padding: "20px 24px",
      display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 20,
    }}>
      {/* Date range */}
      <div>
        <span style={labelStyle}>날짜 범위</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="date" value={filters.dateFrom}
            onChange={e => onChange({ ...filters, dateFrom: e.target.value })}
            style={inputStyle} />
          <span style={{ color: "var(--ink-muted-48)", fontSize: 14 }}>–</span>
          <input type="date" value={filters.dateTo}
            onChange={e => onChange({ ...filters, dateTo: e.target.value })}
            style={inputStyle} />
        </div>
      </div>

      {availableBrands.length > 0 && (
        <div>
          <span style={labelStyle}>브랜드</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {availableBrands.map(b => (
              <Chip key={b} label={b} active={filters.brands.includes(b)}
                onClick={() => onChange({ ...filters, brands: toggleMulti(filters.brands, b) })} />
            ))}
          </div>
        </div>
      )}

      {availableChannels.length > 0 && (
        <div>
          <span style={labelStyle}>채널</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {availableChannels.map(c => (
              <Chip key={c} label={c} active={filters.channels.includes(c)}
                onClick={() => onChange({ ...filters, channels: toggleMulti(filters.channels, c) })} />
            ))}
          </div>
        </div>
      )}

      <div style={{ marginLeft: "auto" }}>
        <button onClick={onReset} style={{
          background: "transparent", color: "var(--primary)",
          border: "1px solid var(--primary)", borderRadius: 9999,
          padding: "8px 18px", fontSize: 14, fontWeight: 400,
          letterSpacing: "-0.224px", cursor: "pointer",
          fontFamily: '"SF Pro Text", system-ui, -apple-system, sans-serif',
        }}>
          필터 초기화
        </button>
      </div>
    </div>
  );
}
