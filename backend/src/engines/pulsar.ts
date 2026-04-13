/**
 * PULSAR — Contradiction Detection
 *
 * Finds mismatched signals and anomalies that undermine confidence.
 * Examples:
 * - High traffic but zero hiring (automation or decline?)
 * - Strong hiring but terrible infra (early stage or scaling crisis?)
 * - High product maturity but low traffic (B2B / pre-launch?)
 */

import type { Signal, Contradiction } from "../models/types";

export function detectContradictions(signals: Signal[]): Contradiction[] {
  const map = Object.fromEntries(signals.map(s => [s.type, s]));
  const contradictions: Contradiction[] = [];

  const traffic = map["traffic"];
  const hiring  = map["hiring"];
  const infra   = map["infra"];
  const product = map["product"];

  // High traffic + no hiring
  if (traffic && hiring) {
    if (traffic.normalized > 0.6 && hiring.normalized < 0.15) {
      contradictions.push({
        signal_a: "traffic",
        signal_b: "hiring",
        description: "High traffic volume but minimal hiring activity. Company may be automated, plateauing, or in cost-reduction mode.",
        severity: "HIGH",
      });
    }
  }

  // Strong hiring + poor infra
  if (hiring && infra) {
    if (hiring.normalized > 0.5 && infra.normalized < 0.3) {
      contradictions.push({
        signal_a: "hiring",
        signal_b: "infra",
        description: "Aggressive hiring but weak infrastructure signals. May indicate early-stage scaling or technical debt accumulation.",
        severity: "MED",
      });
    }
  }

  // Strong product + low traffic
  if (product && traffic) {
    if (product.normalized > 0.6 && traffic.normalized < 0.2) {
      contradictions.push({
        signal_a: "product",
        signal_b: "traffic",
        description: "Mature product presence (pricing, docs, changelog) but low web traffic. Likely B2B / enterprise-focused or pre-growth.",
        severity: "LOW",
      });
    }
  }

  // Strong traffic + weak product
  if (traffic && product) {
    if (traffic.normalized > 0.6 && product.normalized < 0.25) {
      contradictions.push({
        signal_a: "traffic",
        signal_b: "product",
        description: "High traffic with thin product presence. Could be media, marketplace, or product-market fit still being found.",
        severity: "MED",
      });
    }
  }

  // All signals weak — not a contradiction but a systemic signal
  const avgNorm = signals.reduce((a, s) => a + s.normalized, 0) / signals.length;
  if (avgNorm < 0.2 && signals.length >= 3) {
    contradictions.push({
      signal_a: "traffic",
      signal_b: "infra",
      description: "All signals are weak. Company may be inactive, pre-launch, or misidentified.",
      severity: "HIGH",
    });
  }

  return contradictions;
}
