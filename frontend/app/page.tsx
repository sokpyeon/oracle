"use client";

import { useState } from "react";
import { TruthPanel }     from "./components/TruthPanel";
import { Drivers }        from "./components/Drivers";
import { Contradictions } from "./components/Contradictions";
import { Prediction }     from "./components/Prediction";
import { Actions }        from "./components/Actions";
import type { OracleOutput } from "./types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function Home() {
  const [query, setQuery]   = useState("");
  const [data, setData]     = useState<OracleOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);

  async function analyze() {
    if (!query.trim()) return;
    setLoading(true);
    setData(null);
    setError(null);
    const t0 = Date.now();

    try {
      const resp = await fetch(`${API}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!resp.ok) {
        const err = await resp.json() as { error: string };
        throw new Error(err.error || `HTTP ${resp.status}`);
      }

      const result = await resp.json() as OracleOutput;
      setData(result);
      setElapsed(Date.now() - t0);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-gray-100 font-mono">
      {/* Header */}
      <div className="border-b border-[#1e1e2e] px-6 py-4 flex items-center gap-3">
        <span className="text-indigo-400 font-bold tracking-widest text-sm">🔮 ORACLE</span>
        <span className="text-gray-600 text-xs">COSMIC MARKET INTELLIGENCE ENGINE</span>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12 space-y-10">
        {/* Input */}
        <div className="space-y-3">
          <p className="text-xs text-gray-500 uppercase tracking-widest">
            Domain or Company
          </p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-[#12121a] border border-[#1e1e2e] rounded px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 transition"
              placeholder="ramp.com"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && analyze()}
            />
            <button
              onClick={analyze}
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-bold rounded transition"
            >
              {loading ? "ANALYZING..." : "ANALYZE"}
            </button>
          </div>
          {elapsed && !loading && (
            <p className="text-xs text-gray-600">{(elapsed / 1000).toFixed(1)}s</p>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="border border-red-500/30 bg-red-500/5 rounded p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-2 text-xs text-gray-600">
            {["METEOR  — resolving entity", "ASTRAL  — ingesting signals", "NEBULA  — computing score", "QUASAR  — classifying", "PULSAR  — checking contradictions"].map((step, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-indigo-500">▸</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {data && (
          <div className="space-y-4">
            <TruthPanel     data={data} />
            <Prediction     data={data} />
            <Drivers        data={data} />
            <Contradictions data={data} />
            <Actions        data={data} />
          </div>
        )}
      </div>
    </main>
  );
}
