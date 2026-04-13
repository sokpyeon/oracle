"use client";

import type { OracleOutput } from "../types";

export function Actions({ data }: { data: OracleOutput }) {
  return (
    <div className="border border-indigo-500/20 bg-indigo-500/5 rounded-lg p-6 space-y-4">
      <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
        Recommended Actions
      </h3>
      <ol className="space-y-2">
        {data.recommended_actions.map((action, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="text-indigo-500 font-bold text-sm mt-0.5">{i + 1}.</span>
            <p className="text-sm text-gray-200">{action}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
