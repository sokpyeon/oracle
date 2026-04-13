/**
 * QUASAR — Ranking + Growth Classification
 *
 * Takes NEBULA scores and produces:
 * - GrowthClass (BREAKOUT / GROWING / STABLE / DECLINING / UNKNOWN)
 * - Prediction string
 * - Recommended actions
 */

import type { Score, GrowthClass, Driver } from "../models/types";

export interface QuasarResult {
  growth_class: GrowthClass;
  rank_score: number;        // 0–1 composite
  prediction: string;
  recommended_actions: string[];
}

export function classify(score: Score, drivers: Driver[]): QuasarResult {
  const { growth_score, stability_score, confidence_score } = score;

  // Composite rank
  const rank_score = parseFloat(
    (growth_score * 0.6 + stability_score * 0.4).toFixed(4)
  );

  // Growth class thresholds
  let growth_class: GrowthClass = "UNKNOWN";
  if (confidence_score < 0.3) {
    growth_class = "UNKNOWN";
  } else if (growth_score >= 0.75 && stability_score >= 0.5) {
    growth_class = "BREAKOUT";
  } else if (growth_score >= 0.55) {
    growth_class = "GROWING";
  } else if (growth_score >= 0.35 && stability_score >= 0.5) {
    growth_class = "STABLE";
  } else if (growth_score >= 0.35) {
    growth_class = "GROWING";   // decent growth, low stability — still moving
  } else {
    growth_class = "DECLINING";
  }

  const prediction = buildPrediction(growth_class, score, drivers);
  const recommended_actions = buildActions(growth_class, score, drivers);

  return { growth_class, rank_score, prediction, recommended_actions };
}

function buildPrediction(
  cls: GrowthClass,
  score: Score,
  drivers: Driver[]
): string {
  const g = Math.round(score.growth_score * 100);
  const s = Math.round(score.stability_score * 100);
  const c = Math.round(score.confidence_score * 100);

  const topDriver = drivers.sort((a, b) => b.weight - a.weight)[0];

  switch (cls) {
    case "BREAKOUT":
      return `High-conviction breakout signal (${g}/100 growth, ${s}/100 stability, ${c}% confidence). ` +
             `Primary driver: ${topDriver?.description || "multi-signal convergence"}. ` +
             `Trajectory is accelerating — this company is executing.`;
    case "GROWING":
      return `Solid growth trajectory (${g}/100). Signals are positive but not yet converged for maximum confidence. ` +
             `Key driver: ${topDriver?.description || "consistent positive signals"}.`;
    case "STABLE":
      return `Established and stable (${s}/100 stability). Growth signals are muted but foundation is solid. ` +
             `Not a high-growth play — reliable but plateauing.`;
    case "DECLINING":
      return `Declining signals (${g}/100 growth). One or more core signals are deteriorating. ` +
             `Confidence: ${c}%. Requires investigation before any position.`;
    case "UNKNOWN":
      return `Insufficient signal confidence (${c}%) to make a reliable assessment. ` +
             `Data quality is low — treat all outputs with skepticism.`;
  }
}

function buildActions(
  cls: GrowthClass,
  score: Score,
  drivers: Driver[]
): string[] {
  const negDrivers = drivers.filter(d => d.direction === "negative");

  switch (cls) {
    case "BREAKOUT":
      return [
        "Prioritize engagement — company is in execution mode",
        "Monitor for continued signal convergence over next 30 days",
        negDrivers.length ? `Investigate weakness: ${negDrivers[0].signal_type} signal is lagging` : "Validate hiring velocity as leading indicator",
      ];
    case "GROWING":
      return [
        "Track closely — growth trajectory is confirmed but not yet breakout",
        "Re-score in 14 days to confirm signal consistency",
        "Identify whether growth is product-led or sales-led",
      ];
    case "STABLE":
      return [
        "Low urgency — company is established, not in growth mode",
        "Re-evaluate if hiring or product signals shift materially",
        "Look for catalyst events (funding, new product) before escalating priority",
      ];
    case "DECLINING":
      return [
        "Do not engage until signals stabilize",
        `Address: ${negDrivers.map(d => d.signal_type).join(", ")} signals are negative`,
        "Set 30-day re-score trigger",
      ];
    case "UNKNOWN":
      return [
        "Improve data quality before acting",
        "Try alternate domain or company name for better entity resolution",
        "Manual research required — ORACLE confidence is too low",
      ];
  }
}
