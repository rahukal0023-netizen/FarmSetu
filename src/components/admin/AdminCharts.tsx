import React from 'react';

export interface BarDatum {
  label: string;
  value: number;
  sublabel?: string;
}

export const DailyTrendChart: React.FC<{
  data: Array<{ dateLabel: string; count: number }>;
  title: string;
}> = ({ data, title }) => {
  const maxVal = Math.max(1, ...data.map((d) => d.count));
  const width = 560;
  const height = 170;
  const padLeft = 28;
  const padRight = 10;
  const padTop = 14;
  const padBottom = 30;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const barSlot = chartW / Math.max(1, data.length);
  const barW = Math.max(10, Math.min(28, barSlot * 0.62));

  return (
    <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#18291E]">{title}</h3>
        <span className="text-xs font-mono-tabular text-[#4E5D52]">Last {data.length} days</span>
      </div>

      {data.every((d) => d.count === 0) ? (
        <div className="h-[150px] flex items-center justify-center text-xs text-[#4E5D52] bg-[#FAF9F5] rounded-xl border border-[#ECEFE8]">
          No consultations recorded in this window yet.
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={title}
        >
          {[0, 0.5, 1].map((tick) => {
            const y = padTop + chartH * (1 - tick);
            const labelVal = Math.round(maxVal * tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E5E9DF"
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                />
                <text
                  x={padLeft - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="#6B7280"
                  className="font-mono-tabular"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          {data.map((item, idx) => {
            const barH = (item.count / maxVal) * chartH;
            const x = padLeft + idx * barSlot + (barSlot - barW) / 2;
            const y = padTop + chartH - barH;
            const showLabel = idx === 0 || idx === data.length - 1 || idx % 3 === 0;
            return (
              <g key={item.dateLabel}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={Math.max(2, barH)}
                  rx={4}
                  fill={item.count > 0 ? '#166534' : '#DCE2D7'}
                >
                  <title>{`${item.dateLabel}: ${item.count} consultations`}</title>
                </rect>
                {item.count > 0 && (
                  <text
                    x={x + barW / 2}
                    y={Math.max(10, y - 4)}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#18291E"
                    className="font-mono-tabular"
                  >
                    {item.count}
                  </text>
                )}
                {showLabel && (
                  <text
                    x={x + barW / 2}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#4E5D52"
                  >
                    {item.dateLabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
};

export const HorizontalMetricBars: React.FC<{
  title: string;
  items: BarDatum[];
  emptyText?: string;
  barColor?: string;
}> = ({ title, items, emptyText = 'No records available yet.', barColor = '#166534' }) => {
  const max = Math.max(1, ...items.map((i) => i.value));
  const total = items.reduce((s, i) => s + i.value, 0);

  return (
    <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#18291E]">{title}</h3>
        <span className="text-xs font-mono-tabular text-[#4E5D52]">n={total}</span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-[#4E5D52] py-6 text-center bg-[#FAF9F5] rounded-xl border border-[#ECEFE8]">
          {emptyText}
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const widthPct = Math.max(4, Math.round((item.value / max) * 100));
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-[#18291E] truncate">
                    {item.label}
                    {item.sublabel ? (
                      <span className="text-[#4E5D52] font-normal"> · {item.sublabel}</span>
                    ) : null}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#18291E] shrink-0">
                    {item.value}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#ECEFE8] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ProportionDonut: React.FC<{
  title: string;
  segments: Array<{ label: string; value: number; color: string }>;
}> = ({ title, segments }) => {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-3">
      <h3 className="text-sm font-semibold text-[#18291E]">{title}</h3>
      <div className="flex items-center gap-5">
        <div className="relative w-24 h-24 shrink-0">
          <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90" role="img" aria-label={title}>
            <circle cx="50" cy="50" r={radius} fill="none" stroke="#ECEFE8" strokeWidth="14" />
            {total > 0 &&
              segments.map((seg) => {
                if (seg.value <= 0) return null;
                const dash = (seg.value / total) * circumference;
                const offset = -cumulative;
                cumulative += dash;
                return (
                  <circle
                    key={seg.label}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="14"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={offset}
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-sm font-bold font-mono-tabular text-[#18291E]">{total}</span>
            <span className="text-[10px] text-[#4E5D52]">Total</span>
          </div>
        </div>

        <div className="flex-1 space-y-1.5 text-xs">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <div key={seg.label} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[#3B4C40]">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  {seg.label}
                </span>
                <span className="font-mono-tabular font-semibold text-[#18291E]">
                  {seg.value} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
