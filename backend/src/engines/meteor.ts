/**
 * METEOR — Entity Resolution
 *
 * - Matches domain → company
 * - Resolves aliases
 * - Assigns confidence to entity identity
 */

import { randomUUID } from "crypto";
import { domainToName } from "../ingestion/normalize";
import type { Entity } from "../models/types";

// Known entity overrides (extend as needed)
const KNOWN_ENTITIES: Record<string, Partial<Entity>> = {
  "ramp.com":         { name: "Ramp",         type: "company" },
  "stripe.com":       { name: "Stripe",        type: "company" },
  "openai.com":       { name: "OpenAI",        type: "company" },
  "anthropic.com":    { name: "Anthropic",     type: "company" },
  "vercel.com":       { name: "Vercel",        type: "company" },
  "linear.app":       { name: "Linear",        type: "company" },
  "notion.so":        { name: "Notion",        type: "company" },
  "figma.com":        { name: "Figma",         type: "company" },
  "github.com":       { name: "GitHub",        type: "company" },
  "shopify.com":      { name: "Shopify",       type: "company" },
  "retool.com":       { name: "Retool",        type: "company" },
  "airtable.com":     { name: "Airtable",      type: "company" },
};

export interface MeteorResult {
  entity: Entity;
  confidence: number;
  resolution_method: "known" | "inferred";
}

export function resolveEntity(domain: string): MeteorResult {
  const known = KNOWN_ENTITIES[domain];

  if (known) {
    return {
      entity: {
        id: randomUUID(),
        type: known.type || "company",
        name: known.name || domainToName(domain),
        canonical_domain: domain,
        aliases: [],
      },
      confidence: 0.99,
      resolution_method: "known",
    };
  }

  // Infer from domain
  const name = domainToName(domain);
  return {
    entity: {
      id: randomUUID(),
      type: "company",
      name,
      canonical_domain: domain,
      aliases: [`www.${domain}`],
    },
    confidence: 0.7,
    resolution_method: "inferred",
  };
}
