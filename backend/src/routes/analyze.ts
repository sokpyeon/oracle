import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { normalizeDomain, domainToName } from "../ingestion/normalize";
import { fetchTrafficSignal } from "../ingestion/signals/traffic";
import { fetchHiringSignal }  from "../ingestion/signals/hiring";
import { fetchInfraSignal }   from "../ingestion/signals/infra";
import { fetchProductSignal } from "../ingestion/signals/product";
import { resolveEntity }      from "../engines/meteor";
import { normalizeSignal }    from "../engines/astral";
import { computeScore }       from "../engines/nebula";
import { classify }           from "../engines/quasar";
import { detectContradictions } from "../engines/pulsar";
import db from "../db/client";
import type { OracleOutput } from "../models/types";

const AnalyzeBody = z.object({
  query: z.string().min(1),
});

export async function analyzeRoutes(app: FastifyInstance) {
  app.post("/analyze", async (request, reply) => {
    const parse = AnalyzeBody.safeParse(request.body);
    if (!parse.success) {
      return reply.status(400).send({ error: "query is required" });
    }

    const domain = normalizeDomain(parse.data.query);
    const companyName = domainToName(domain);

    // 1. METEOR — entity resolution
    const meteor = resolveEntity(domain);
    const entity = meteor.entity;

    // Persist entity
    db.prepare(`
      INSERT OR REPLACE INTO entities (id, type, name, canonical_domain, aliases)
      VALUES (?, ?, ?, ?, ?)
    `).run(entity.id, entity.type, entity.name, entity.canonical_domain || "", JSON.stringify(entity.aliases || []));

    // 2. Ingest signals in parallel
    const [rawTraffic, rawHiring, rawInfra, rawProduct] = await Promise.all([
      fetchTrafficSignal(domain),
      fetchHiringSignal(domain, companyName),
      fetchInfraSignal(domain),
      fetchProductSignal(domain),
    ]);

    // 3. ASTRAL — normalize
    const signals = [rawTraffic, rawHiring, rawInfra, rawProduct]
      .map(raw => normalizeSignal(raw, entity.id));

    // Persist signals
    for (const sig of signals) {
      db.prepare(`
        INSERT INTO signals (id, entity_id, type, value, normalized, source, confidence, timestamp, metadata)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(sig.id, sig.entity_id, sig.type, sig.value, sig.normalized, sig.source, sig.confidence, sig.timestamp, JSON.stringify(sig.metadata || {}));
    }

    // 4. NEBULA — score
    const nebula = computeScore(entity.id, signals);

    // Persist score
    db.prepare(`
      INSERT OR REPLACE INTO scores (entity_id, growth_score, stability_score, confidence_score, computed_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(entity.id, nebula.score.growth_score, nebula.score.stability_score, nebula.score.confidence_score, nebula.score.computed_at);

    // 5. QUASAR — classify
    const quasar = classify(nebula.score, nebula.drivers);

    // 6. PULSAR — contradictions
    const contradictions = detectContradictions(signals);

    const output: OracleOutput = {
      entity,
      growth_signal:  nebula.score.growth_score,
      confidence:     nebula.score.confidence_score,
      growth_class:   quasar.growth_class,
      stability:      nebula.score.stability_score,
      drivers:        nebula.drivers,
      contradictions,
      prediction:     quasar.prediction,
      recommended_actions: quasar.recommended_actions,
      signals,
      computed_at: new Date().toISOString(),
    };

    return reply.send(output);
  });
}
