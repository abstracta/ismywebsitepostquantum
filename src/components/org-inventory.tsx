"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { SiteScoreReport } from "@/lib/scoring";
import type { DiscoveryResult } from "@/lib/discover";
import { translateTextEs } from "@/lib/i18n/report-es";
import { DEFAULT_LOCALE, type Locale, type UiStrings } from "@/lib/i18n/ui";

const CHECK_CONCURRENCY = 3;

type Row =
  | { host: string; state: "pending" }
  | { host: string; state: "done"; report: SiteScoreReport }
  | { host: string; state: "error"; error: string };

function gradeColor(grade: SiteScoreReport["grade"]) {
  if (grade.startsWith("A")) return "text-[#0a7f53]";
  if (grade === "C") return "text-[#b45309]";
  if (grade === "D" || grade === "F") return "text-[#cb2431]";
  return "text-[#171717]";
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

async function postJson<T>(url: string, body: unknown, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Unable to scan this domain.");
  return data as T;
}

export function OrgInventory({
  domain,
  locale,
  t,
}: {
  domain: string;
  locale: Locale;
  t: UiStrings;
}) {
  const [phase, setPhase] = useState<"idle" | "discovering" | "checking" | "done" | "error">(
    "idle"
  );
  const [discovery, setDiscovery] = useState<DiscoveryResult | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const tr = (text: string) => (locale === "es" ? translateTextEs(text) : text);

  const run = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("discovering");
    setError(null);
    setRows([]);
    setDiscovery(null);

    try {
      const found = await postJson<DiscoveryResult>(
        "/api/discover",
        { domain },
        controller.signal
      );
      setDiscovery(found);
      setRows(found.hosts.map((host) => ({ host, state: "pending" })));
      setPhase("checking");

      let next = 0;
      await Promise.all(
        Array.from({ length: Math.min(CHECK_CONCURRENCY, found.hosts.length) }, async () => {
          while (next < found.hosts.length) {
            const host = found.hosts[next++];
            let row: Row;
            try {
              const report = await postJson<SiteScoreReport>(
                "/api/check",
                { domain: host },
                controller.signal
              );
              row = { host, state: "done", report };
            } catch (err) {
              if ((err as Error).name === "AbortError") return;
              row = {
                host,
                state: "error",
                error: err instanceof Error ? err.message : "Unable to scan this domain.",
              };
            }
            setRows((current) => current.map((r) => (r.host === host ? row : r)));
          }
        })
      );
      if (!controller.signal.aborted) setPhase("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Unable to scan this domain.");
      setPhase("error");
    }
  };

  const done = rows.filter((r): r is Extract<Row, { state: "done" }> => r.state === "done");
  const failed = rows.filter((r) => r.state === "error").length;
  const noPq = done.filter((r) => r.report.traffic.status !== "post-quantum").length;
  const p256 = done.filter((r) => r.report.chromeP256CaDeprecation).length;
  const legacyTls = done.filter(
    (r) => r.report.raw.minTlsVersion === "TLSv1.0" || r.report.raw.minTlsVersion === "TLSv1.1"
  ).length;

  // Worst score first, then hosts still running, then hosts that could not be checked.
  const rank = (r: Row) => (r.state === "done" ? r.report.overallScore : r.state === "pending" ? 200 : 300);
  const sorted = [...rows].sort((a, b) => rank(a) - rank(b) || a.host.localeCompare(b.host));
  const langSuffix = locale === DEFAULT_LOCALE ? "" : `?lang=${locale}`;
  const busy = phase === "discovering" || phase === "checking";

  return (
    <section
      className={`mt-10 border-t border-[#eaeaea] pt-8 ${rows.length === 0 ? "print:hidden" : ""}`}
    >
      <div className="sm:flex sm:items-start sm:justify-between sm:gap-8">
        <div className="max-w-md">
          <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[#171717]">
            {t.orgTitle}
          </h3>
          <p className="mt-1.5 text-[13px] leading-[1.6] text-[#666666]">{t.orgBody}</p>
        </div>
        <button
          type="button"
          onClick={() => void run()}
          disabled={busy}
          className="mt-4 inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-[#754BDE] px-4 text-[13px] font-medium text-[#754BDE] transition hover:bg-[#F5F0FF] disabled:cursor-not-allowed disabled:opacity-50 sm:mt-0 print:hidden"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {phase === "discovering"
            ? t.orgDiscovering
            : phase === "checking"
              ? fill(t.orgChecking, { done: done.length + failed, total: rows.length })
              : phase === "done"
                ? t.orgRunAgain
                : t.orgButton}
        </button>
      </div>

      {phase === "discovering" && (
        <p className="mt-4 text-[13px] text-[#666666]">{t.orgDiscoveringHint}</p>
      )}

      {phase === "error" && error && (
        <p className="mt-4 text-[13px] text-[#cb2431]">{tr(error)}</p>
      )}

      {discovery && rows.length > 0 && (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: t.orgStatHosts, value: rows.length, bad: false },
              { label: t.orgStatNoPq, value: noPq, bad: noPq > 0 },
              { label: t.orgStatP256, value: p256, bad: p256 > 0 },
              { label: t.orgStatLegacyTls, value: legacyTls, bad: legacyTls > 0 },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg bg-[#F5F0FF] px-3.5 py-3">
                <dd
                  className={`text-[24px] leading-none font-semibold tabular-nums ${
                    stat.bad ? "text-[#cb2431]" : "text-[#3C1464]"
                  }`}
                >
                  {stat.value}
                </dd>
                <dt className="mt-1.5 text-[12px] leading-[1.4] text-[#4D4D4D]">{stat.label}</dt>
              </div>
            ))}
          </dl>

          <div className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#eaeaea] text-[12px] font-medium text-[#666666]">
                  <th scope="col" className="pb-2.5 pr-4 font-medium">
                    {t.orgColHost}
                  </th>
                  <th scope="col" className="pb-2.5 pr-4 font-medium">
                    {t.orgColScore}
                  </th>
                  <th scope="col" className="pb-2.5 pr-4 font-medium">
                    {t.orgColKeyExchange}
                  </th>
                  <th scope="col" className="pb-2.5 font-medium">
                    {t.certificates}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f2f2]">
                {sorted.map((row) => (
                  <tr key={row.host} className="align-baseline">
                    <td className="py-2.5 pr-4 font-mono text-[12px]">
                      <a
                        href={`/${encodeURIComponent(row.host)}${langSuffix}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#171717] underline decoration-[#AB98E5] underline-offset-2 transition hover:decoration-[#754BDE]"
                      >
                        {row.host}
                      </a>
                    </td>
                    {row.state === "done" ? (
                      <>
                        <td
                          className={`py-2.5 pr-4 font-semibold whitespace-nowrap tabular-nums ${gradeColor(row.report.grade)}`}
                        >
                          {row.report.overallScore} · {row.report.grade}
                        </td>
                        <td
                          className={`py-2.5 pr-4 font-mono text-[12px] whitespace-nowrap ${
                            row.report.traffic.status === "post-quantum"
                              ? "text-[#0a7f53]"
                              : "text-[#cb2431]"
                          }`}
                        >
                          {row.report.raw.keyExchangeGroup ?? tr("Classical")}
                        </td>
                        <td className="py-2.5 text-[#666666]">
                          {tr(row.report.certificates.label)}
                        </td>
                      </>
                    ) : row.state === "pending" ? (
                      <td colSpan={3} className="py-2.5 text-[#8f8f8f]">
                        <Loader2 className="inline h-3.5 w-3.5 animate-spin" />
                      </td>
                    ) : (
                      <td colSpan={3} className="py-2.5 text-[#8f8f8f]">
                        {t.orgUnreachable}: {tr(row.error)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-[12px] leading-[1.6] text-[#8f8f8f]">
            {discovery.sources.length === 0
              ? t.orgSourceUnavailable
              : discovery.truncated
                ? fill(t.orgTruncated, {
                    shown: rows.length,
                    total: discovery.totalResolving,
                  })
                : fill(t.orgComplete, { total: rows.length })}{" "}
            {t.orgSourceNote}
          </p>
        </>
      )}
    </section>
  );
}
