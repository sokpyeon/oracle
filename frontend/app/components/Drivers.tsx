"use client";

import type { OracleOutput } from "../types";

const DIR_ICON: Record<string, string> = {
  positive: "↑",
  negative: "↓",
  neutral:  "→",
};
const DIR_COLOR: Record<string, string> = {
  positive: "text-emerald-400",
  negative: "text-red-400",
  neutral:  "text-gray-400",
};

export function Drivers({ data }: { data: OracleOutput }) {
  const sorted = [...data.drivers].sort((a, b) => b.weight - a.weight);

  return (
    <div className="border border-[#1e1e2e] rounded-lg p-6 space-y-4">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Drivers</h3>
      <div className="space-y-3">
        {sorted.map((d, i) => (
          <div key={i} className="flex items-start gap-3">
            <span className={`text-sm font-bold mt-0.5 ${DIR_COLOR[d.direction]}`}>
              {DIR_ICON[d.direction]}
            </span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  {d.signal_type}
                </span>
                <span className="text-xs text-gray-600">
                  weight {(d.weight * 100).toFixed(0)}
                </span>
              </div>
              <p className="text-sm text-gray-300 mt-0.5">{d.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
