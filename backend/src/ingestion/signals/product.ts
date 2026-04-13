/**
 * PRODUCT signal — analyses the company's public web presence for
 * product maturity indicators: pricing page, docs, API docs, changelog,
 * status page, blog recency.
 */

import axios from "axios";
import * as cheerio from "cheerio";
import type { RawSignal } from "../../models/types";

const MATURITY_PATHS = [
  "/pricing",
  "/docs",
  "/api",
  "/changelog",
  "/blog",
  "/status",
  "/careers",
  "/about",
];

async function checkPath(base: string, path: string): Promise<boolean> {
  try {
    const resp = await axios.head(`https://${base}${path}`, {
      timeout: 4000,
      maxRedirects: 2,
      validateStatus: s => s < 500,
    });
    return resp.status < 400;
  } catch {
    return false;
  }
}

export async function fetchProductSignal(domain: string): Promise<RawSignal> {
  const meta: Record<string, unknown> = { domain };

  try {
    // Check key maturity pages in parallel
    const results = await Promise.allSettled(
      MATURITY_PATHS.map(p => checkPath(domain, p))
    );

    const hits = results.map((r, i) => ({
      path: MATURITY_PATHS[i],
      exists: r.status === "fulfilled" && r.value,
    }));

    const found = hits.filter(h => h.exists);
    meta.maturity_pages = found.map(h => h.path);

    // Weight key pages higher
    const weights: Record<string, number> = {
      "/pricing": 0.2,
      "/docs":    0.2,
      "/api":     0.15,
      "/changelog": 0.15,
      "/blog":    0.1,
      "/status":  0.1,
      "/careers": 0.05,
      "/about":   0.05,
    };

    const score = found.reduce((acc, h) => acc + (weights[h.path] || 0), 0);

    return {
      type: "product",
      value: parseFloat(Math.min(1.0, score).toFixed(3)),
      source: "web_probe",
      confidence: 0.75,
      metadata: meta,
    };

  } catch (err: any) {
    meta.error = err.message;
    return {
      type: "product",
      value: 0,
      source: "web_probe",
      confidence: 0.2,
      metadata: meta,
    };
  }
}
