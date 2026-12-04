"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { ClientOutcome, CompatReport } from "@/lib/compat";
import { COMPAT_UI } from "@/lib/i18n/compat";
import { translateText } from "@/lib/i18n/report";
import type { Locale } from "@/lib/i18n/ui";

type Tone = "good" | "warn" | "bad" | "neutral";

const TONE_TEXT: Record<Tone, string> = {
  good: "text-[#0a7f53]",
  warn: "text-[#b45309]",
  bad: "text-[#cb2431]",
  neutral: "text-[#4D4D4D]",
};

const TONE_DOT: Record<Tone, string> = {
  good: "bg-[#0a7f53]",
  warn: "bg-[#b45309]",
  bad: "bg-[#cb2431]",
  neutral: "bg-[#AB98E5]",
};

const OUTCOME_TONE: Record<ClientOutcome, Tone> = {
  pq: "good",
  "pq-retry": "warn",
  classical: "neutral",
  "classical-retry": "warn",
  tls12: "neutral",
  rejected: "bad",
  inconclusive: "neutral",
};

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

export function HandshakeCompat({ domain, locale }: { domain: string; locale: Locale }) {
  const t = COMPAT_UI[locale];
  const [phase, setPhase] = useState<"idle" | "running" | "done" | "error">("idle");
  const [report, setReport] = useState<CompatReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const run = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("running");
    setError(null);
    try {
      const res = await fetch("/api/compat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to scan this domain.");
      setReport(data as CompatReport);
      setPhase("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Unable to scan this domain.");
      setPhase("error");
    }
  };

  const num = (n: number) => n.toLocaleString(locale);
  const findings: { tone: Tone; text: string }[] = [];
  let timeText = t.timeUnavailable;

  if (report) {
    const byId = Object.fromEntries(report.clients.map((c) => [c.id, c]));
    const modern = byId.modern;
    const noShare = byId.pqNoShare;
    const rtt = report.timing.roundTripMs;
    const serverIsPq = modern.outcome === "pq" || modern.outcome === "pq-retry";

    if (modern.outcome === "pq") {
      findings.push({ tone: "good", text: fill(t.pqDirect, { group: modern.group ?? "" }) });
    } else if (modern.outcome === "pq-retry") {
      findings.push({ tone: "warn", text: fill(t.pqAfterRetry, { group: modern.group ?? "" }) });
    } else if (modern.outcome !== "inconclusive") {
      findings.push({ tone: "bad", text: t.pqMissing });
    }

    if (serverIsPq && noShare.outcome === "pq-retry") {
      findings.push({
        tone: "neutral",
        text: fill(t.retryEnforced, {
          group: noShare.group ?? "",
          ms: rtt === null ? "?" : num(Math.round(rtt)),
        }),
      });
    } else if (serverIsPq && noShare.outcome === "classical") {
      findings.push({ tone: "warn", text: t.retryNotEnforced });
    }

    findings.push(
      report.splitClientHello === "accepted"
        ? { tone: "good", text: t.splitAccepted }
        : report.splitClientHello === "rejected"
          ? { tone: "bad", text: t.splitRejected }
          : { tone: "neutral", text: t.splitInconclusive }
    );

    if (byId.tls13Classical.outcome === "rejected") {
      findings.push({ tone: "warn", text: t.tls13ClassicalRejected });
    } else if (serverIsPq && byId.tls13Classical.outcome === "classical") {
      findings.push({ tone: "good", text: t.legacyOk });
    }
    if (byId.tls12.outcome === "rejected") {
      findings.push({ tone: "neutral", text: t.tls12Rejected });
    }

    if (report.mlkem1024.state === "accepted") {
      findings.push({
        tone: "good",
        text: fill(t.mlkem1024Accepted, { group: report.mlkem1024.group ?? "ML-KEM-1024" }),
      });
    } else if (report.mlkem1024.state === "rejected" && serverIsPq) {
      findings.push({ tone: "neutral", text: t.mlkem1024Rejected });
    }

    const { pqHelloMs, classicalHelloMs, samples } = report.timing;
    if (pqHelloMs !== null && classicalHelloMs !== null) {
      timeText = fill(serverIsPq ? t.timeVersus : t.timeSameKex, {
        pq: num(pqHelloMs),
        classical: num(classicalHelloMs),
        n: samples,
      });
    }
  }

  const bytes = (n: number | null) => (n === null ? "?" : fill(t.bytes, { n: num(n) }));

  return (
    <section
      className={`mt-10 border-t border-[#eaeaea] pt-8 ${report ? "" : "print:hidden"}`}
    >
      <div className="sm:flex sm:items-start sm:justify-between sm:gap-8">
        <div className="max-w-md">
          <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[#171717]">
            {t.title}
          </h3>
          <p className="mt-1.5 text-[13px] leading-[1.6] text-[#666666]">{t.body}</p>
        </div>
        <button
          type="button"
          onClick={() => void run()}
          disabled={phase === "running"}
          className="mt-4 inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-[#754BDE] px-4 text-[13px] font-medium text-[#754BDE] transition hover:bg-[#F5F0FF] disabled:cursor-not-allowed disabled:opacity-50 sm:mt-0 print:hidden"
        >
          {phase === "running" && <Loader2 className="h-4 w-4 animate-spin" />}
          {phase === "running" ? t.running : report ? t.runAgain : t.button}
        </button>
      </div>

      {phase === "error" && error && (
        <p className="mt-4 text-[13px] text-[#cb2431]">{translateText(error, locale)}</p>
      )}

      {report && (
        <>
          <div className="-mx-4 mt-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#eaeaea] text-[12px] text-[#666666]">
                  <th scope="col" className="pb-2.5 pr-4 font-medium">
                    {t.colClient}
                  </th>
                  <th scope="col" className="pb-2.5 font-medium">
                    {t.colResult}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f2f2]">
                {report.clients.map((client) => (
                  <tr key={client.id} className="align-top">
                    <td className="py-2.5 pr-4">
                      <div className="font-medium text-[#171717]">{t.clients[client.id].label}</div>
                      <div className="mt-0.5 text-[12px] leading-[1.5] text-[#8f8f8f]">
                        {t.clients[client.id].hint}
                      </div>
                    </td>
                    <td className="py-2.5">
                      <div
                        className={`font-medium ${
                          // A retry is a cost for browsers, but for a client that held back its
                          // post-quantum share it means the server insisted on post-quantum.
                          TONE_TEXT[
                            client.id === "pqNoShare" && client.outcome === "pq-retry"
                              ? "good"
                              : OUTCOME_TONE[client.outcome]
                          ]
                        }`}
                      >
                        {t.outcomes[client.outcome]}
                      </div>
                      {client.group && (
                        <div className="mt-0.5 font-mono text-[12px] text-[#666666]">
                          {client.group} · {client.tlsVersion}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h4 className="mt-6 text-[13px] font-semibold text-[#171717]">{t.findingsTitle}</h4>
          <ul className="mt-2.5 space-y-2.5">
            {findings.map((finding) => (
              <li key={finding.text} className="flex gap-2.5 text-[13px] leading-[1.6] text-[#4D4D4D]">
                <span
                  aria-hidden
                  className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT[finding.tone]}`}
                />
                <span>{finding.text}</span>
              </li>
            ))}
          </ul>

          <div className="print-keep mt-6 rounded-xl bg-[#F5F0FF] px-5 py-5 sm:px-6">
            <h4 className="text-[13px] font-semibold text-[#3C1464]">{t.impactTitle}</h4>
            <dl className="mt-3 space-y-2 text-[13px]">
              {[
                {
                  label: t.impactClientHello,
                  value: fill(t.versus, {
                    pq: bytes(report.sizes.clientHelloPq),
                    classical: bytes(report.sizes.clientHelloClassical),
                  }),
                },
                ...(report.sizes.serverSharePq !== null &&
                report.sizes.serverSharePq !== report.sizes.serverShareClassical
                  ? [
                      {
                        label: t.impactServerShare,
                        value: fill(t.versus, {
                          pq: bytes(report.sizes.serverSharePq),
                          classical: bytes(report.sizes.serverShareClassical),
                        }),
                      },
                    ]
                  : []),
                { label: t.impactTime, value: timeText },
                ...(report.timing.roundTripMs !== null
                  ? [
                      {
                        label: t.impactRoundTrip,
                        value: fill(t.ms, { n: num(report.timing.roundTripMs) }),
                      },
                    ]
                  : []),
              ].map((row) => (
                <div key={row.label} className="sm:flex sm:gap-4">
                  <dt className="shrink-0 text-[#595959] sm:w-48">{row.label}</dt>
                  <dd className="text-[#171717] tabular-nums">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="mt-4 text-[12px] leading-[1.6] text-[#8f8f8f]">{t.note}</p>
        </>
      )}
    </section>
  );
}
