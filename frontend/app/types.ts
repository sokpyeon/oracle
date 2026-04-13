export type GrowthClass = "BREAKOUT" | "GROWING" | "STABLE" | "DECLINING" | "UNKNOWN";
export type SignalType = "traffic" | "hiring" | "infra" | "product";

export interface Entity {
  id: string;
  type: string;
  name: string;
  canonical_domain?: string;
}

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
  growth_signal: number;
  confidence: number;
  growth_class: GrowthClass;
  stability: number;
  drivers: Driver[];
  contradictions: Contradiction[];
  prediction: string;
  recommended_actions: string[];
  computed_at: string;
}
