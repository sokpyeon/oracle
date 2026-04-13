"use client";

import { ScoreBar } from "./ScoreBar";
import type { OracleOutput } from "../types";

const CLASS_COLORS: Record<string, string> = {
  BREAKOUT:  "text-emerald-400 border-emerald-400/30 bg-emerald-400/5",
  GROWING:   "text-blue-400 border-blue-400/30 bg-blue-400/5",
  STABLE:    "text-yellow-400 border-yellow-400/30 bg-yellow-400/5",
  DECLINING: "text-red-400 border-red-400/30 bg-red-400/5",
  UNKNOWN:   "text-gray-400 border-gray-400/30 bg-gray-400/5",
};

export function TruthPanel({ data }: { data: OracleOutput }) {
  const cls = data.growth_class;
  const clsColor = CLASS_COLORS[cls] || CLASS_COLORS.UNKNOWN;

  return (
    <div className="border border-[#1e1e2e] rounded-lg p-6 space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">{data.entity.name}</h2>
          <p className="text-sm text-gray-500">{data.entity.canonical_domain}</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 rounded border tracking-widest ${clsColor}`}>
          {cls}
        </span>
      </div>

      <div className="space-y-3">
        <ScoreBar label="Growth"     value={data.growth_signal} color="bg-indigo-500" />
        <ScoreBar label="Stability"  value={data.stability}     color="bg-blue-500" />
        <ScoreBar label="Confidence" value={data.confidence}    color="bg-purple-500" />
      </div>
    </div>
  );
}
