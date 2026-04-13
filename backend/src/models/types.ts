// ── Core domain types ────────────────────────────────────────────────────────

export type EntityType = "company" | "domain" | "product";

export interface Entity {
  id: string;
  type: EntityType;
  name: string;
  canonical_domain?: string;
  aliases?: string[];
}

export type SignalType = "traffic" | "hiring" | "infra" | "product";

export interface Signal {
  id: string;
  entity_id: string;
  type: SignalType;
  value: number;          // raw value (pre-normalization)
  normalized: number;     // 0–1 after ASTRAL
  source: string;
  confidence: number;     // 0–1
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface Edge {
  from_entity: string;
  to_entity: string;
  type: "owns" | "operates" | "subsidiary";
  confidence: number;
}

export interface Score {
  entity_id: string;
  growth_score: number;    // 0–1
  stability_score: number; // 0–1
  confidence_score: number;// 0–1
  computed_at: number;
}

// ── Engine outputs ────────────────────────────────────────────────────────────

export type GrowthClass = "BREAKOUT" | "GROWING" | "STABLE" | "DECLINING" | "UNKNOWN";

export interface Driver {
  signal_type: SignalType;
  direction: "positive" | "negative" | "neutral";
  weight: number;
  description: string;
}

export interface Contradiction {
  signal_a: SignalType;
  signal_b: SignalType;
  description: string;
  severity: "HIGH" | "MED" | "LOW";
}

export interface OracleOutput {
  entity: Entity;
  growth_signal: number;          // 0–1
  confidence: number;             // 0–1
  growth_class: GrowthClass;
  stability: number;              // 0–1
  drivers: Driver[];
  contradictions: Contradiction[];
  prediction: string;
  recommended_actions: string[];
  signals: Signal[];
  computed_at: string;
}

// ── Raw signal fetcher output ─────────────────────────────────────────────────

export interface RawSignal {
  type: SignalType;
  value: number;
  source: string;
  confidence: number;
  metadata?: Record<string, unknown>;
}
