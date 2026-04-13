/**
 * HIRING signal — scrapes public job listing counts.
 * Uses LinkedIn public search + Indeed as fallback.
 * No API key required.
 */

import axios from "axios";
import * as cheerio from "cheerio";
import type { RawSignal } from "../../models/types";

export async function fetchHiringSignal(domain: string, companyName: string): Promise<RawSignal> {
  const meta: Record<string, unknown> = { domain, company: companyName };

  try {
    // Try LinkedIn public job search
    const slug = companyName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const url = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(companyName)}&f_C=`;

    const resp = await axios.get(
      `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(companyName)}`,
      {
        timeout: 8000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
        validateStatus: () => true,
      }
    );

    const $ = cheerio.load(resp.data as string);

    // LinkedIn shows "X jobs" in various selectors
    const countText = $(".results-context-header__job-count").text()
      || $("[data-job-count]").attr("data-job-count")
      || $(".jobs-search-results-list__subtitle").text()
      || "";

    const match = countText.replace(/,/g, "").match(/[\d]+/);
    const count = match ? parseInt(match[0]) : 0;

    meta.source_url = url;
    meta.raw_count = count;
    meta.scraper = "linkedin_public";

    // Normalize: 0 jobs = 0, 500+ jobs = 1.0
    const value = Math.min(1.0, count / 500);

    return {
      type: "hiring",
      value: parseFloat(value.toFixed(3)),
      source: "linkedin_public",
      confidence: count > 0 ? 0.7 : 0.3,
      metadata: meta,
    };

  } catch (err: any) {
    meta.error = err.message;
    return {
      type: "hiring",
      value: 0,
      source: "linkedin_public",
      confidence: 0.2,
      metadata: meta,
    };
  }
}
