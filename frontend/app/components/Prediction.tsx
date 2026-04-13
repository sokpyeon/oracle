"use client";

import type { OracleOutput } from "../types";

export function Prediction({ data }: { data: OracleOutput }) {
  return (
    <div className="border border-[#1e1e2e] rounded-lg p-6 space-y-4">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Prediction</h3>
      <p className="text-sm text-gray-200 leading-relaxed">{data.prediction}</p>
    </div>
  );
}
