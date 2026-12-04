import { promises as dns } from "node:dns";
import { getCache } from "@vercel/functions";
import { normalizeDomain } from "@/lib/tls-probe";

/**
 * Discovers public hostnames of an organization from Certificate Transparency (CT) logs.
 * CT logs are public records of every certificate issued by publicly trusted CAs, so this
 * only surfaces hostnames that are already public. Nothing is guessed or brute-forced.
 */

export const MAX_HOSTS = 20;
const MAX_CANDIDATES = 200;
const SOURCE_TIMEOUT_MS = 20_000;
const DNS_TIMEOUT_MS = 2_500;
const DNS_CONCURRENCY = 25;
const CACHE_NAMESPACE = "pq-discover-v1";
const CACHE_TTL_SECONDS = 3600;

export interface DiscoveryResult {
  domain: string;
  hosts: string[];
  /** Distinct hostnames found in CT logs with a currently valid certificate. */
  totalFound: number;
  /** Hostnames that currently resolve in DNS. */
  totalResolving: number;
  truncated: boolean;
  /** CT sources that answered. Empty when discovery was unavailable. */
  sources: string[];
}

// Hostnames that usually carry the most sensitive traffic are checked first.
const SENSITIVE_KEYWORDS = [
  "login",
  "auth",
  "sso",
  "id",
  "account",
  "secure",
  "bank",
  "online",
  "pay",
  "checkout",
  "api",
  "app",
  "mobile",
  "portal",
  "admin",
  "vpn",
  "mail",
];

const HOSTNAME_RE =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

export function organizationDomain(input: string): string {
  return normalizeDomain(input).replace(/^www\./, "");
}

async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(SOURCE_TIMEOUT_MS),
    headers: { Accept: "application/json", "User-Agent": "pq-readiness-check/1.0" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fromCrtSh(domain: string): Promise<string[]> {
  const data = await fetchJson(
    `https://crt.sh/?q=${encodeURIComponent(`%.${domain}`)}&output=json&exclude=expired`
  );
  if (!Array.isArray(data)) return [];
  const names: string[] = [];
  for (const row of data) {
    const value = (row as { name_value?: unknown }).name_value;
    if (typeof value === "string") names.push(...value.split("\n"));
  }
  return names;
}

async function fromCertSpotter(domain: string): Promise<string[]> {
  const data = await fetchJson(
    `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(domain)}&include_subdomains=true&expand=dns_names`
  );
  if (!Array.isArray(data)) return [];
  const now = Date.now();
  const names: string[] = [];
  for (const row of data) {
    const item = row as { dns_names?: unknown; not_after?: unknown };
    if (typeof item.not_after === "string" && Date.parse(item.not_after) < now) continue;
    if (Array.isArray(item.dns_names)) {
      for (const name of item.dns_names) if (typeof name === "string") names.push(name);
    }
  }
  return names;
}

function cleanNames(rawNames: string[], domain: string): string[] {
  const suffix = `.${domain}`;
  const out = new Set<string>();
  for (const raw of rawNames) {
    // A wildcard certificate (*.example.com) tells us nothing beyond its parent name.
    const name = raw.trim().toLowerCase().replace(/^\*\./, "").replace(/\.$/, "");
    if (name !== domain && !name.endsWith(suffix)) continue;
    if (name.length > 253 || !HOSTNAME_RE.test(name)) continue;
    out.add(name);
  }
  return [...out];
}

function priority(host: string, domain: string): number {
  if (host === domain) return 0;
  if (host === `www.${domain}`) return 1;
  const labels = host.slice(0, -(domain.length + 1)).split(/[.-]/);
  const sensitive = labels.some((label) => SENSITIVE_KEYWORDS.includes(label));
  const depth = host.split(".").length - domain.split(".").length;
  return (sensitive ? 10 : 100) + depth;
}

async function resolves(host: string): Promise<boolean> {
  try {
    const lookup = dns.lookup(host, { all: true });
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), DNS_TIMEOUT_MS)
    );
    const addresses = await Promise.race([lookup, timeout]);
    return addresses.length > 0;
  } catch {
    return false;
  }
}

async function filterResolving(hosts: string[]): Promise<string[]> {
  const result: boolean[] = new Array(hosts.length).fill(false);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(DNS_CONCURRENCY, hosts.length) }, async () => {
      while (next < hosts.length) {
        const index = next++;
        result[index] = await resolves(hosts[index]);
      }
    })
  );
  return hosts.filter((_, i) => result[i]);
}

export async function discoverHosts(rawDomain: string): Promise<DiscoveryResult> {
  const domain = organizationDomain(rawDomain);

  try {
    const cached = await getCache({ namespace: CACHE_NAMESPACE }).get(domain);
    if (cached && typeof cached === "object" && "hosts" in cached) {
      return cached as DiscoveryResult;
    }
  } catch {
    // Runtime Cache is unavailable outside Vercel
  }

  const settled = await Promise.allSettled([fromCrtSh(domain), fromCertSpotter(domain)]);
  const sourceNames = ["crt.sh", "certspotter"];
  const sources: string[] = [];
  const rawNames: string[] = [];
  settled.forEach((outcome, i) => {
    if (outcome.status === "fulfilled") {
      sources.push(sourceNames[i]);
      rawNames.push(...outcome.value);
    }
  });

  const found = cleanNames(rawNames, domain);
  // The organization domain and its www host are always checked, even if CT is unavailable.
  const candidates = [...new Set([domain, `www.${domain}`, ...found])]
    .sort((a, b) => priority(a, domain) - priority(b, domain) || a.localeCompare(b))
    .slice(0, MAX_CANDIDATES);

  const resolving = await filterResolving(candidates);
  const result: DiscoveryResult = {
    domain,
    hosts: resolving.slice(0, MAX_HOSTS),
    totalFound: found.length,
    totalResolving: resolving.length,
    truncated: resolving.length > MAX_HOSTS || found.length + 2 > MAX_CANDIDATES,
    sources,
  };

  if (sources.length > 0) {
    try {
      await getCache({ namespace: CACHE_NAMESPACE }).set(domain, result, {
        ttl: CACHE_TTL_SECONDS,
        tags: ["pq-discover"],
        name: domain,
      });
    } catch {
      // Non-fatal
    }
  }
  return result;
}
