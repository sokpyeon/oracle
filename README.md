# ORACLE — COSMIC Market Intelligence Engine

Decision-grade market intelligence. Not a dashboard.

## Architecture

```
Input → METEOR (entity resolution)
      → ASTRAL (signal normalization)
      → NEBULA (probabilistic scoring)
      → QUASAR (ranking + classification)
      → PULSAR (contradiction detection)
      → Output
```

## Signals

| Signal   | Source              | Confidence |
|----------|---------------------|------------|
| Traffic  | Tranco rank list    | 0.8        |
| Hiring   | LinkedIn public     | 0.7        |
| Infra    | Direct HTTP probe   | 0.9        |
| Product  | Web path analysis   | 0.75       |

## Output

```json
{
  "entity": { "name": "Ramp", "canonical_domain": "ramp.com" },
  "growth_class": "BREAKOUT",
  "growth_signal": 0.82,
  "confidence": 0.76,
  "prediction": "...",
  "recommended_actions": ["..."],
  "contradictions": [],
  "drivers": [...]
}
```

## Run

```bash
# Backend
cd backend && npm install && npm run dev

# Frontend
cd frontend && npm install && npm run dev
```

API: `http://localhost:4000`  
UI:  `http://localhost:3001`

## API

```bash
curl -X POST http://localhost:4000/analyze \
  -H "Content-Type: application/json" \
  -d '{"query": "ramp.com"}'
```
