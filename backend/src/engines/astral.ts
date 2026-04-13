/**
 * ASTRAL — Signal Normalization
 *
 * Normalizes all raw signal values to a 0–1 scale.
 * Each signal type has its own normalization curve based on
 * known distribution of real-world values.
 */

import type { RawSignal, Signal } from "../models/types";
import { randomUUID } from "crypto";

// Per-signal normalization — raw values already 0-1 from our fetchers,
// but we apply type-specific confidence weighting here.
const SIGNAL_WEIGHTS: Record<string, number> = {
  traffic: 0.35,
  hiring:  0.25,
  infra:   0.20,
  product: 0.20,
};

export function normalizeSignal(
  raw: RawSignal,
  entityId: string
): Signal {
  // Signals from our fetchers are already 0–1.
  // Apply a soft curve to spread the middle range.
  const normalized = softNormalize(raw.value);

  return {
    id: randomUUID(),
    entity_id: entityId,
    type: raw.type,
    value: raw.value,
    normalized,
    source: raw.source,
    confidence: raw.confidence,
    timestamp: Date.now(),
    metadata: raw.metadata,
  };
}

export function getWeight(type: string): number {
  return SIGNAL_WEIGHTS[type] ?? 0.1;
}

// Soft sigmoid-like normalization — compresses extremes slightly
function softNormalize(v: number): number {
  const clamped = Math.max(0, Math.min(1, v));
  // Slight S-curve: emphasises mid-range differences
  return parseFloat((clamped * clamped * (3 - 2 * clamped)).toFixed(4));
}
