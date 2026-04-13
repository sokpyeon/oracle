"use client";

import type { OracleOutput } from "../types";

const SEV_COLOR: Record<string, string> = {
  HIGH: "border-red-500/40 bg-red-500/5 text-red-400",
  MED:  "border-yellow-500/40 bg-yellow-500/5 text-yellow-400",
  LOW:  "border-gray-600/40 bg-gray-600/5 text-gray-400",
};

export function Contradictions({ data }: { data: OracleOutput }) {
  if (!data.contradictions.length) {
    return (
      <div className="border border-[#1e1e2e] rounded-lg p-6">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Contradictions</h3>
        <p className="text-sm text-gray-600">No contradictions detected.</p>
      </div>
    );
  }

  return (
    <div className="border border-[#1e1e2e] rounded-lg p-6 space-y-4">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Contradictions</h3>
      <div className="space-y-3">
        {data.contradictions.map((c, i) => (
          <div key={i} className={`border rounded p-3 ${SEV_COLOR[c.severity]}`}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-widest">{c.severity}</span>
              <span className="text-xs text-gray-500">
                {c.signal_a} ↔ {c.signal_b}
              </span>
            </div>
            <p className="text-sm">{c.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
