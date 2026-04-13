/**
 * NEBULA — Probabilistic Scoring
 *
 * score = Σ (normalized_signal × weight × confidence × decay)
 *
 * Produces:
 * - growth_score   (0–1)
 * - stability_score (0–1)
 * - confidence_score (aggregate confidence in the result)
 */

import type { Signal, Score, Driver } from "../models/types";
import { getWeight } from "./astral";

// Decay factor per signal age (ms)
function decayFactor(timestamp: number): number {
  const ageHours = (Date.now() - timestamp) / (1000 * 60 * 60);
  // Half-life of 48 hours
  return Math.pow(0.5, ageHours / 48);
}

// How each signal maps to growth vs stability
const GROWTH_AFFINITY: Record<string, number>   = { traffic: 0.8, hiring: 0.9, infra: 0.4, product: 0.7 };
const STABILITY_AFFINITY: Record<string, number> = { traffic: 0.5, hiring: 0.3, infra: 0.9, product: 0.6 };

export interface NebulaResult {
  score: Score;
  drivers: Driver[];
  weighted_contributions: Record<string, number>;
}

export function computeScore(entityId: string, signals: Signal[]): NebulaResult {
  if (!signals.length) {
    return {
      score: {
        entity_id: entityId,
        growth_score: 0,
        stability_score: 0,
        confidence_score: 0,
        computed_at: Date.now(),
      },
      drivers: [],
      weighted_contributions: {},
    };
  }

  let growthNumerator    = 0;
  let stabilityNumerator = 0;
  let totalWeight        = 0;
  let confidenceSum      = 0;
  const contributions: Record<string, number> = {};
  const drivers: Driver[] = [];

  for (const signal of signals) {
    const weight     = getWeight(signal.type);
    const decay      = decayFactor(signal.timestamp);
    const effective  = signal.normalized * weight * signal.confidence * decay;

    growthNumerator    += effective * (GROWTH_AFFINITY[signal.type]   ?? 0.5);
    stabilityNumerator += effective * (STABILITY_AFFINITY[signal.type] ?? 0.5);
    totalWeight        += weight * signal.confidence * decay;
    confidenceSum      += signal.confidence;
    contributions[signal.type] = parseFloat(effective.toFixed(4));

    drivers.push({
      signal_type: signal.type,
      direction: signal.normalized > 0.6 ? "positive" : signal.normalized < 0.3 ? "negative" : "neutral",
      weight: parseFloat((weight * signal.confidence).toFixed(3)),
      description: describeSignal(signal),
    });
  }

  const growth    = totalWeight > 0 ? growthNumerator    / totalWeight : 0;
  const stability = totalWeight > 0 ? stabilityNumerator / totalWeight : 0;
  const confidence = confidenceSum / signals.length;

  return {
    score: {
      entity_id: entityId,
      growth_score:    parseFloat(Math.min(1, growth).toFixed(4)),
      stability_score: parseFloat(Math.min(1, stability).toFixed(4)),
      confidence_score: parseFloat(confidence.toFixed(4)),
      computed_at: Date.now(),
    },
    drivers,
    weighted_contributions: contributions,
  };
}

function describeSignal(signal: Signal): string {
  const pct = Math.round(signal.normalized * 100);
  const meta = signal.metadata as Record<string, unknown> | undefined;

  switch (signal.type) {
    case "traffic":
      const rank = meta?.tranco_rank;
      return rank ? `Tranco rank #${rank} (top ${pct}% of web)` : `Traffic score ${pct}/100`;
    case "hiring":
      const jobs = meta?.raw_count;
      return jobs !== undefined ? `${jobs} open positions on LinkedIn` : `Hiring signal ${pct}/100`;
    case "infra":
      const cdn = meta?.cdn;
      const ms  = meta?.response_ms;
      return `Infrastructure ${pct}/100 — ${cdn || "no CDN"}, ${ms}ms response`;
    case "product":
      const pages = (meta?.maturity_pages as string[]) || [];
      return `Product maturity ${pct}/100 — ${pages.length} key pages found (${pages.slice(0,3).join(", ")})`;
    default:
      return `Signal ${pct}/100`;
  }
}
