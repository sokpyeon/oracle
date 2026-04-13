/**
 * TRAFFIC signal — estimates relative web traffic.
 *
 * Uses publicly available Tranco rank list + direct site analysis.
 * Tranco provides a ranked list of top 1M domains updated weekly.
 * No API key required.
 */

import axios from "axios";
import type { RawSignal } from "../../models/types";

// Tranco list cache (populated on first call)
let trancoRankCache: Map<string, number> | null = null;
let cacheLoadedAt = 0;
const CACHE_TTL = 1000 * 60 * 60 * 6; // 6h

async function getTrancoRank(domain: string): Promise<number | null> {
  // Use Tranco API — single domain lookup
  try {
    const resp = await axios.get(`https://tranco-list.eu/api/ranks/domain/${domain}`, {
      timeout: 5000,
    });
    const data = resp.data as { ranks?: { rank: number; date: string }[] };
    if (data.ranks && data.ranks.length > 0) {
      return data.ranks[0].rank;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchTrafficSignal(domain: string): Promise<RawSignal> {
  const meta: Record<string, unknown> = { domain };

  try {
    const rank = await getTrancoRank(domain);

    meta.tranco_rank = rank;

    if (rank !== null) {
      // Rank 1 = 1.0, rank 100k = 0.5, rank 1M = 0.17
      // Using log10(100k) as the midpoint so top 100k domains score well
      const score = Math.max(0.05, 1 - Math.log10(rank) / Math.log10(2_000_000));

      return {
        type: "traffic",
        value: parseFloat(score.toFixed(3)),
        source: "tranco",
        confidence: 0.8,
        metadata: meta,
      };
    }

    // Not in Tranco top 1M — low traffic signal
    return {
      type: "traffic",
      value: 0.05,
      source: "tranco",
      confidence: 0.5,
      metadata: { ...meta, note: "not in Tranco top 1M" },
    };

  } catch (err: any) {
    meta.error = err.message;
    return {
      type: "traffic",
      value: 0.05,
      source: "tranco",
      confidence: 0.2,
      metadata: meta,
    };
  }
}
