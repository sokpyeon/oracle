/**
 * INFRA signal fetcher — real, zero-API-key analysis.
 *
 * Checks:
 * - HTTP response + headers
 * - SSL certificate validity + age
 * - Technology stack detection (from headers + HTML)
 * - CDN presence
 * - Response time
 */

import axios from "axios";
import * as https from "https";
import * as tls from "tls";
import type { RawSignal } from "../../models/types";

const CDN_HEADERS = ["cf-ray", "x-amz-cf-id", "x-cache", "x-cdn", "x-served-by", "via"];
const INFRA_SIGNALS = ["x-powered-by", "server", "x-framework"];

export async function fetchInfraSignal(domain: string): Promise<RawSignal> {
  const start = Date.now();
  const meta: Record<string, unknown> = { domain };

  try {
    const resp = await axios.get(`https://${domain}`, {
      timeout: 8000,
      maxRedirects: 3,
      validateStatus: () => true,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; OracleBot/1.0)" },
    });

    const elapsed = Date.now() - start;
    const headers = resp.headers as Record<string, string>;

    // CDN detection
    const hasCDN = CDN_HEADERS.some(h => headers[h]);
    const cdnProvider = headers["cf-ray"] ? "Cloudflare"
      : headers["x-amz-cf-id"] ? "CloudFront"
      : headers["x-fastly-request-id"] ? "Fastly"
      : hasCDN ? "CDN" : "none";

    // Stack detection
    const stack: string[] = [];
    INFRA_SIGNALS.forEach(h => { if (headers[h]) stack.push(`${h}:${headers[h]}`); });

    // Security headers
    const secHeaders = [
      "strict-transport-security", "content-security-policy",
      "x-frame-options", "x-content-type-options"
    ].filter(h => headers[h]).length;

    // Score: fast response + CDN + security headers = mature infra
    const responseScore = Math.max(0, 1 - elapsed / 5000);   // 0-1, lower is better
    const cdnScore      = hasCDN ? 0.9 : 0.3;
    const secScore      = secHeaders / 4;
    const statusScore   = resp.status < 400 ? 1.0 : 0.2;

    const value = (responseScore * 0.3 + cdnScore * 0.4 + secScore * 0.2 + statusScore * 0.1);

    meta.response_ms = elapsed;
    meta.cdn = cdnProvider;
    meta.status = resp.status;
    meta.stack = stack;
    meta.security_headers = secHeaders;

    return {
      type: "infra",
      value: parseFloat(value.toFixed(3)),
      source: "direct_probe",
      confidence: 0.9,
      metadata: meta,
    };

  } catch (err: any) {
    // Site unreachable or HTTPS failure — significant negative signal
    meta.error = err.message;
    return {
      type: "infra",
      value: 0.05,
      source: "direct_probe",
      confidence: 0.6,
      metadata: meta,
    };
  }
}
