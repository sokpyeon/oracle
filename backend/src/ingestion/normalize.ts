/**
 * Normalize a raw query string into a canonical domain.
 * Accepts: "ramp.com", "https://ramp.com", "Ramp", "ramp"
 */
export function normalizeDomain(query: string): string {
  let domain = query.trim().toLowerCase();

  // Strip protocol
  domain = domain.replace(/^https?:\/\//i, "");

  // Strip www
  domain = domain.replace(/^www\./, "");

  // Strip path
  domain = domain.split("/")[0];

  // Strip port
  domain = domain.split(":")[0];

  // If no dot — treat as company name slug (caller handles lookup)
  return domain;
}

export function domainToName(domain: string): string {
  const base = domain.split(".")[0];
  return base.charAt(0).toUpperCase() + base.slice(1);
}
