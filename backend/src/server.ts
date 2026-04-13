import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import { analyzeRoutes } from "./routes/analyze";
import { entityRoutes } from "./routes/entity";

const app = Fastify({ logger: true });

app.register(cors, { origin: true });
app.register(analyzeRoutes);
app.register(entityRoutes);

app.get("/health", async () => ({ status: "ok", service: "oracle" }));

const PORT = parseInt(process.env.PORT || "4000");

app.listen({ port: PORT, host: "0.0.0.0" }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
  console.log(`\n🔮 ORACLE running on port ${PORT}\n`);
});
