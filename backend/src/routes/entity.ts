import type { FastifyInstance } from "fastify";
import db from "../db/client";

export async function entityRoutes(app: FastifyInstance) {
  app.get<{ Params: { id: string } }>("/entity/:id", async (request, reply) => {
    const entity = db.prepare("SELECT * FROM entities WHERE id = ?").get(request.params.id) as any;
    if (!entity) return reply.status(404).send({ error: "Entity not found" });

    const signals = db.prepare(
      "SELECT * FROM signals WHERE entity_id = ? ORDER BY timestamp DESC LIMIT 20"
    ).all(request.params.id);

    const score = db.prepare(
      "SELECT * FROM scores WHERE entity_id = ?"
    ).get(request.params.id);

    return reply.send({ entity, signals, score });
  });

  app.get("/entities", async (_request, reply) => {
    const entities = db.prepare(
      "SELECT e.*, s.growth_score, s.confidence_score FROM entities e LEFT JOIN scores s ON e.id = s.entity_id ORDER BY s.growth_score DESC"
    ).all();
    return reply.send(entities);
  });
}
