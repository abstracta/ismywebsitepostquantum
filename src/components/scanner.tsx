"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, FileDown, Loader2 } from "lucide-react";
import type { PillarStatus, SiteScoreReport } from "@/lib/scoring";
import { ProviderMark } from "@/components/provider-logo";
import { HandshakeCompat } from "@/components/handshake-compat";
import { OrgInventory } from "@/components/org-inventory";
import { getProviderFixes } from "@/lib/remediation";
import {
  BRAND_CONTACT_URL,
  BRAND_URL,
  BRAND_WATERMARK,
  SCORING_TABLE_URL,
  SITE_NAME,
  UPSTREAM_REPO_URL,
} from "@/lib/brand";
import { translateReport, translateText } from "@/lib/i18n/report";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_STORAGE_KEY,
  UI,
  detectBrowserLocale,
  isLocale,
  type Locale,
} from "@/lib/i18n/ui";

const PRESET_DOMAINS = [
  "google.com",
  "cloudflare.com",
  "github.com",
  "wikipedia.org",
  "amazon.com",
  "apple.com",
];

const AUTHORITY_LINKS: { phrase: string; url: string }[] = [
  {
    phrase: "O Chrome deixa de confiar nas chaves de CA P-256",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "O Chrome deixou de confiar nas chaves de CA P-256",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "O Chrome deixa de confiar nas CAs P-256",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "O Chrome deixou de confiar nas CAs P-256",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "o Chrome deixa de confiar",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "o Chrome deixou de confiar",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "prazo do Chrome de 15 de março de 2027",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "orientação interina de PKI da NSA",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "orientação interina da NSA",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "orientação da NSA",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "aviso da NSA",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "análise independente",
    url: "https://words.filippo.io/nsa-advisory/",
  },
  {
    phrase: "padrão final do NIST",
    url: "https://csrc.nist.gov/pubs/fips/203/final",
  },
  {
    phrase: "passos abaixo",
    url: "#next-steps",
  },
  {
    phrase: "Chrome deja de confiar en las claves de CA P-256",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome dejó de confiar en las claves de CA P-256",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome deja de confiar en las CA P-256",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome dejó de confiar en las CA P-256",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome deja de confiar",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome dejó de confiar",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "fecha límite de Chrome del 15 de marzo de 2027",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "guía interina de PKI de la NSA",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "guía interina de la NSA",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "guía de la NSA",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "aviso de la NSA",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "análisis independiente",
    url: "https://words.filippo.io/nsa-advisory/",
  },
  {
    phrase: "estándar final de NIST",
    url: "https://csrc.nist.gov/pubs/fips/203/final",
  },
  {
    phrase: "pasos de abajo",
    url: "#next-steps",
  },
  {
    phrase: "X25519MLKEM768",
    url: "https://en.wikipedia.org/wiki/Transport_Layer_Security#Post-quantum_key_exchange",
  },
  {
    phrase: "SecP256r1MLKEM768",
    url: "https://en.wikipedia.org/wiki/Transport_Layer_Security#Post-quantum_key_exchange",
  },
  {
    phrase: "SecP384r1MLKEM1024",
    url: "https://en.wikipedia.org/wiki/Transport_Layer_Security#Post-quantum_key_exchange",
  },
  {
    phrase: "Chrome stops trusting P-256 CA keys",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome stopped trusting P-256 CA keys",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome stops trusting P-256 CAs",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome stopped trusting P-256 CAs",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome stops trusting",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome stopped trusting",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "Chrome's March 15, 2027 distrust deadline",
    url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  },
  {
    phrase: "The NSA advisory",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "the NSA advisory",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "NSA interim PKI guidance",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "NSA interim guidance",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "NSA guidance",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "independent analysis",
    url: "https://words.filippo.io/nsa-advisory/",
  },
  {
    phrase: "Merkle Tree Certificates",
    url: "https://blog.google/security/cultivating-a-robust-and-efficient-quantum-safe-https/",
  },
  {
    phrase: "RFC 10024",
    url: "https://www.rfc-editor.org/info/rfc10024/",
  },
  {
    phrase: "RFC 8996",
    url: "https://www.rfc-editor.org/info/rfc8996/",
  },
  {
    phrase: "CA/Browser Forum",
    url: "https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/",
  },
  {
    phrase: "CNSA 1.0",
    url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF",
  },
  {
    phrase: "final NIST standard",
    url: "https://csrc.nist.gov/pubs/fips/203/final",
  },
  {
    phrase: "steps below",
    url: "#next-steps",
  },
];

const AUTHORITY_REGEX = new RegExp(
  `(${AUTHORITY_LINKS.map((item) => item.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
  "g"
);

const AUTHORITY_URL_MAP = new Map(AUTHORITY_LINKS.map((item) => [item.phrase, item.url]));

function LinkedCopy({ text }: { text: string }) {
  const parts = text.split(AUTHORITY_REGEX);
  return (
    <>
      {parts.map((part, idx) => {
        const url = AUTHORITY_URL_MAP.get(part);
        if (!url) return <Fragment key={idx}>{part}</Fragment>;
        const isHash = url.startsWith("#");
        return (
          <a
            key={idx}
            href={url}
            target={isHash ? undefined : "_blank"}
            rel={isHash ? undefined : "noreferrer"}
            className="underline decoration-[#AB98E5] underline-offset-2 transition hover:text-[#171717] hover:decoration-[#754BDE]"
          >
            {part}
          </a>
        );
      })}
    </>
  );
}

function gradeColor(grade: SiteScoreReport["grade"]) {
  if (grade.startsWith("A")) return "text-[#0a7f53]";
  if (grade === "C") return "text-[#b45309]";
  if (grade === "D" || grade === "F") return "text-[#cb2431]";
  return "text-[#171717]";
}

function barColor(status: PillarStatus) {
  if (status === "post-quantum") return "bg-[#0a7f53]";
  if (status === "weak") return "bg-[#cb2431]";
  if (status === "interim") return "bg-[#3C1464]";
  return "bg-[#b45309]";
}

function statusTextColor(status: PillarStatus) {
  if (status === "post-quantum") return "text-[#0a7f53]";
  if (status === "weak") return "text-[#cb2431]";
  if (status === "interim") return "text-[#666666]";
  return "text-[#b45309]";
}

function dotColor(status: "pass" | "info" | "warn" | "fail") {
  switch (status) {
    case "pass":
      return "bg-[#0a7f53]";
    case "info":
      return "bg-[#a3a3a3]";
    case "warn":
      return "bg-[#b45309]";
    case "fail":
      return "bg-[#cb2431]";
  }
}

export function Scanner({ initialDomain }: { initialDomain?: string }) {
  const [loading, setLoading] = useState(Boolean(initialDomain));
  const [rawError, setError] = useState<string | null>(null);
  const [rawReport, setReport] = useState<SiteScoreReport | null>(null);
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  const t = UI[locale];
  const report = useMemo(
    () => (rawReport ? translateReport(rawReport, locale) : rawReport),
    [rawReport, locale]
  );
  const [copied, setCopied] = useState(false);
  const [showWatermark, setShowWatermark] = useState(false);
  const [showMaxTooltip, setShowMaxTooltip] = useState(false);
  const fixes = useMemo(
    () => (rawReport ? getProviderFixes(rawReport, locale) : []),
    [rawReport, locale]
  );
  const error = rawError ? translateText(rawError, locale) : rawError;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const watermarkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const metaHeldRef = useRef(false);
  const lastMetaTsRef = useRef(0);
  const motionTrailRef = useRef<{ x: number; y: number; t: number }[]>([]);

  const flashWatermark = useCallback((durationMs = 4500) => {
    setShowWatermark(true);
    if (watermarkTimerRef.current) {
      clearTimeout(watermarkTimerRef.current);
    }
    watermarkTimerRef.current = setTimeout(() => {
      if (!metaHeldRef.current) {
        setShowWatermark(false);
      }
    }, durationMs);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Meta" || e.metaKey || e.key === "PrintScreen") {
        if (e.key === "Meta") metaHeldRef.current = true;
        lastMetaTsRef.current = performance.now();
        flashWatermark(5500);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Meta") {
        metaHeldRef.current = false;
        flashWatermark(2500);
      }
    };
    const onBlur = () => {
      // macOS Cmd+Shift+4/5 blurs the browser right after Meta is pressed
      if (metaHeldRef.current || performance.now() - lastMetaTsRef.current < 1500) {
        metaHeldRef.current = false;
        flashWatermark(6000);
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const trail = motionTrailRef.current;
      trail.push({ x: e.clientX, y: e.clientY, t: now });
      // Keep ~1.4s of recent pointer motion
      while (trail.length > 0 && now - trail[0].t > 1400) {
        trail.shift();
      }
      if (trail.length < 8) return;

      const start = trail[0];
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);

      // Require a wide, deliberate straight diagonal sweep matching a full-card screenshot box
      if (adx >= 320 && ady >= 180) {
        const slope = ady / adx;
        if (slope >= 0.3 && slope <= 2.2) {
          let pathLen = 0;
          for (let i = 1; i < trail.length; i++) {
            pathLen += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
          }
          const netDist = Math.hypot(dx, dy);
          if (pathLen > 0 && netDist / pathLen >= 0.85) {
            flashWatermark(4500);
            motionTrailRef.current = [];
          }
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pointermove", onPointerMove);
      if (watermarkTimerRef.current) clearTimeout(watermarkTimerRef.current);
    };
  }, [flashWatermark]);

  // Resolve the locale on the client: ?lang= wins, then the saved choice, then the first
  // supported language in the browser's ordered preference list.
  useEffect(() => {
    let next: Locale = DEFAULT_LOCALE;
    try {
      const fromQuery = new URLSearchParams(window.location.search).get("lang");
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(fromQuery)) next = fromQuery;
      else if (isLocale(saved)) next = saved;
      else {
        const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
        next = detectBrowserLocale(preferred.filter(Boolean)) ?? DEFAULT_LOCALE;
      }
    } catch {
      // ignore storage or URL access errors
    }
    setLocale(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const switchLocale = (next: Locale) => {
    setLocale(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      const url = new URL(window.location.href);
      url.searchParams.delete("lang");
      window.history.replaceState({}, "", url.pathname + url.search);
    } catch {
      // ignore
    }
  };

  const runCheck = useCallback(async (targetDomain: string, updateUrl = true) => {
    const trimmed = targetDomain.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (inputRef.current) {
      inputRef.current.value = trimmed;
    }
    setLoading(true);
    setError(null);
    setShowMaxTooltip(false);

    if (updateUrl && typeof window !== "undefined") {
      const clean = trimmed
        .toLowerCase()
        .replace(/^https?:\/\//, "")
        .split("/")[0];
      window.history.replaceState({}, "", `/${encodeURIComponent(clean)}`);
      document.title = `${clean} - ${SITE_NAME}`;
    }

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: trimmed }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to scan this domain.");
      }
      const nextReport = data as SiteScoreReport;
      setReport(nextReport);
      if (typeof document !== "undefined") {
        document.title = `${nextReport.domain} - ${SITE_NAME}`;
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setReport(null);
      setError(err instanceof Error ? err.message : "Failed to inspect domain.");
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const el = inputRef.current;
    // Desktop-only autofocus fallback (handles SPA/bfcache restores where the pre-hydration script did not run)
    const active = document.activeElement;
    if (
      el &&
      typeof window !== "undefined" &&
      window.matchMedia?.("(hover: hover) and (pointer: fine)").matches &&
      (!active || active === document.body || active === document.documentElement)
    ) {
      el.focus({ preventScroll: true });
      if (el.value) {
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }

    // Support both /<domain> (ISR) and legacy /?domain=<domain> links without forcing SSR on /
    const queryDomain =
      !initialDomain && typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("domain")?.trim()
        : undefined;
    const autoDomain = initialDomain || queryDomain;

    // If the user already typed a different domain before hydration, do not clobber it with initialDomain
    const currentValue = el?.value.trim() ?? "";
    if (autoDomain && (!currentValue || currentValue === autoDomain.trim())) {
      void runCheck(autoDomain, Boolean(queryDomain));
    } else if (initialDomain) {
      setLoading(false);
    }
  }, [initialDomain, runCheck]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawValue = inputRef.current?.value ?? "";
    if (!rawValue.trim()) {
      inputRef.current?.focus();
      return;
    }
    void runCheck(rawValue);
  };

  const handleCopyShare = async () => {
    if (!report || typeof window === "undefined") return;
    const langSuffix = locale === DEFAULT_LOCALE ? "" : `?lang=${locale}`;
    const shareUrl = `${window.location.origin}/${encodeURIComponent(report.domain)}${langSuffix}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  // PDF export uses the browser's print engine with the print stylesheet in globals.css.
  // The document title becomes the suggested file name.
  const handleExportPdf = () => {
    if (!report || typeof window === "undefined") return;
    const previousTitle = document.title;
    const restore = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    document.title = `${t.pdfFileName}-${report.domain}`;
    window.print();
  };

  const handleReset = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    abortRef.current?.abort();
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    setReport(null);
    setError(null);
    setLoading(false);
    setCopied(false);
    setShowMaxTooltip(false);
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", "/");
      document.title = SITE_NAME;
      if (window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
        inputRef.current?.focus({ preventScroll: true });
      }
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 pt-6 pb-10 sm:px-6 sm:pt-20 sm:pb-12 print:min-h-0 print:max-w-none print:p-0">
      {/* Centered Hero */}
      <header className="mx-auto w-full text-center">
        <div
          role="group"
          aria-label={t.languageLabel}
          className="mb-4 flex justify-end gap-1 font-mono text-[12px] sm:mb-2 print:hidden"
        >
          {LOCALES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => switchLocale(code)}
              aria-pressed={locale === code}
              className={`rounded px-1.5 py-0.5 uppercase transition ${
                locale === code
                  ? "bg-[#F5F0FF] font-medium text-[#3C1464]"
                  : "text-[#8f8f8f] hover:text-[#3C1464]"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
        <a
          href={BRAND_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Abstracta"
          className="mb-5 inline-block sm:mb-8 print:mb-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/abstracta-logo.svg" alt="Abstracta" width={136} height={34} />
        </a>
        <h1 className="print:hidden whitespace-nowrap text-[clamp(20px,5.3vw,44px)] leading-[1.15] font-semibold tracking-[-0.03em] text-[#3C1464]">
          <a
            href="/"
            onClick={handleReset}
            className="text-inherit no-underline hover:no-underline focus:outline-none"
          >
            {t.title}
          </a>
        </h1>
        {/* Print-only report heading (PDF export) */}
        {report && (
          <div className="hidden print:block">
            <p className="text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] text-[#3C1464]">
              {t.pdfTitle}
            </p>
            <p className="mt-1.5 text-[12px] text-[#595959]">
              {t.pdfChecked.replace(
                "{date}",
                new Date(report.scannedAt).toLocaleString(locale, {
                  dateStyle: "long",
                  timeStyle: "short",
                })
              )}
            </p>
          </div>
        )}
        <p className="print:hidden mx-auto mt-2 max-w-lg text-[14px] leading-[1.55] text-[#666666] sm:mt-4 sm:text-[15px] sm:leading-[1.6]">
          {t.introBefore}
          <a
            href="https://en.wikipedia.org/wiki/Transport_Layer_Security#Post-quantum_key_exchange"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[13px] text-[#171717] underline decoration-[#AB98E5] underline-offset-2 transition hover:decoration-[#754BDE]"
          >
            X25519MLKEM768
          </a>
          {t.introAfter}
        </p>

        {/* Centered Search Input */}
        <form
          action="/"
          method="get"
          onSubmit={handleSubmit}
          className="mx-auto mt-4 flex max-w-xl flex-col gap-2 sm:mt-8 sm:flex-row print:hidden"
        >
          <input
            ref={inputRef}
            id="domain-input"
            name="domain"
            type="text"
            defaultValue={initialDomain ?? ""}
            placeholder={t.inputPlaceholder}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="url"
            enterKeyHint="go"
            aria-label={t.inputLabel}
            className="h-11 w-full appearance-none rounded-md border border-[#e5e5e5] bg-white px-3.5 font-mono text-[16px] text-[#171717] outline-none transition placeholder:text-[#a3a3a3] focus:border-[#754BDE] sm:flex-1 sm:text-[14px]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-md bg-[#754BDE] px-4 text-[14px] font-medium text-white transition hover:bg-[#3C1464] disabled:cursor-not-allowed disabled:opacity-40 sm:w-32"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.checking}
              </>
            ) : (
              t.check
            )}
          </button>
        </form>

        {/* Minimal Preset Links */}
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[13px] text-[#666666] sm:mt-4 sm:gap-x-3.5 sm:gap-y-1 print:hidden">
          {PRESET_DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => void runCheck(d)}
              className="whitespace-nowrap py-1 font-mono text-[12px] text-[#666666] underline-offset-4 transition hover:text-[#171717] hover:underline"
            >
              {d}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Slot (flex-1 keeps footer anchored consistently without jumping) */}
      <div className="w-full flex-1">
        {/* Error */}
        {error && (
          <div className="mt-6 w-full border-t border-[#eaeaea] pt-6 text-center sm:mt-14 sm:pt-10">
            <p className="text-[14px] font-medium text-[#cb2431]">{t.errorTitle}</p>
            <p className="mt-1 text-[14px] text-[#666666]">{error}</p>
          </div>
        )}

        {/* Loading (first scan) */}
        {loading && !report && (
          <div className="mt-6 w-full border-t border-[#eaeaea] pt-8 text-center sm:mt-14 sm:pt-10">
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#666666]" />
            <p className="mt-3 text-[14px] text-[#666666]">
              {t.loadingText}
            </p>
          </div>
        )}

        {/* Results */}
        {report && (
          <div
            className={`mt-6 w-full border-t border-[#eaeaea] pt-5 transition-opacity duration-150 sm:mt-14 sm:pt-10 print:mt-6 print:pt-6 ${
              loading ? "opacity-50" : "opacity-100"
            }`}
          >
          {/* Top Answer & Score (score sits above summary on mobile so it stays above the fold) */}
          <section className="flex flex-col gap-3 sm:grid sm:grid-cols-[1fr_auto] sm:items-start sm:gap-x-8 sm:gap-y-0">
            <div className="min-w-0 sm:col-start-1 sm:row-start-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="font-mono text-[16px] font-medium text-[#171717]">
                  {report.domain}
                </h2>
                {report.provider && <ProviderMark provider={report.provider} />}
                <span className="font-mono text-[12px] text-[#8f8f8f]">
                  {report.resolvedIp} · {report.durationMs}ms
                </span>
              </div>

              <p
                className={`mt-1.5 text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] sm:mt-2 sm:text-[24px] ${
                  report.noActionNeeded ? "text-[#0a7f53]" : "text-[#171717]"
                }`}
              >
                {report.verdict}
              </p>
            </div>

            <div className="flex w-full shrink-0 items-end justify-between gap-4 sm:col-start-2 sm:row-start-1 sm:row-span-2 sm:w-auto sm:flex-col sm:items-end sm:gap-2">
              <div className="text-left sm:text-right">
                <div
                  aria-hidden={!showWatermark}
                  className={`mb-1 h-4 select-none pointer-events-none font-mono text-[12px] tracking-[-0.01em] text-[#666666] transition-opacity duration-150 ${
                    showWatermark ? "block opacity-100" : "hidden sm:block opacity-0"
                  }`}
                >
                  {BRAND_WATERMARK}
                </div>
                <div className="flex items-baseline gap-2 tabular-nums sm:justify-end">
                  <span
                    className={`text-[40px] leading-none font-semibold tracking-[-0.03em] ${gradeColor(report.grade)}`}
                  >
                    {report.overallScore}
                  </span>
                  <span className="text-[15px] text-[#8f8f8f]">/ 100</span>
                  <span className={`ml-1 text-[20px] font-semibold ${gradeColor(report.grade)}`}>
                    {report.grade}
                  </span>
                </div>
                {report.traffic.score === 60 && report.certificates.score === 36 && (
                  <div className="relative mt-1 inline-block">
                    <button
                      type="button"
                      onClick={() => setShowMaxTooltip((v) => !v)}
                      onBlur={() => setShowMaxTooltip(false)}
                      aria-describedby="max-score-tooltip"
                      className="peer cursor-help text-[11px] text-[#737373] underline decoration-dotted decoration-[#cccccc] underline-offset-2 transition hover:text-[#171717] hover:decoration-[#737373] focus:outline-none"
                    >
                      {t.highestPossible}
                    </button>
                    <div
                      id="max-score-tooltip"
                      role="tooltip"
                      className={`pointer-events-none absolute top-full left-0 z-20 mt-2 w-64 rounded-md border border-[#e5e5e5] bg-white px-3 py-2 text-left text-[12px] leading-[1.5] text-[#4d4d4d] shadow-sm transition-opacity duration-150 sm:left-auto sm:right-0 sm:w-72 ${
                        showMaxTooltip
                          ? "opacity-100"
                          : "opacity-0 peer-hover:opacity-100 peer-focus-visible:opacity-100"
                      }`}
                    >
                      {t.highestPossibleTooltip}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 text-[12px] text-[#666666] print:hidden">
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1 transition hover:text-[#171717]"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  {t.downloadPdf}
                </button>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1 transition hover:text-[#171717]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0a7f53]" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t.copyLink}
                    </>
                  )}
                </button>
                <a
                  href={`/api/check?domain=${encodeURIComponent(report.domain)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono transition hover:text-[#171717]"
                >
                  JSON
                </a>
              </div>
            </div>

            <p className="mt-1 max-w-xl text-[15px] leading-[1.6] text-[#4d4d4d] sm:col-start-1 sm:row-start-2 sm:mt-2.5">
              <LinkedCopy text={report.summary} />
            </p>
          </section>

          {/* Shared-scale Square Score Bars */}
          <section className="mt-8 grid grid-cols-1 gap-4 border-t border-[#eaeaea] pt-6 sm:grid-cols-2 sm:gap-8">
            <div>
              <div className="mb-2 flex items-baseline justify-between text-[13px]">
                <span className="font-medium text-[#171717]">{t.trafficEncryption}</span>
                <span className="tabular-nums text-[#666666]">
                  <strong className="font-medium text-[#171717]">{report.traffic.score}</strong> /{" "}
                  {report.traffic.maxScore}
                </span>
              </div>
              <div className="flex h-2 w-full bg-[#f0f0f0]">
                <div
                  className={`h-full transition-all duration-500 ${barColor(report.traffic.status)}`}
                  style={{
                    width: `${(report.traffic.score / report.traffic.maxScore) * 100}%`,
                  }}
                />
              </div>
              <p className={`mt-2 text-[12px] ${statusTextColor(report.traffic.status)}`}>
                {report.traffic.label}
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between text-[13px]">
                <span className="font-medium text-[#171717]">{t.certificates}</span>
                <span className="tabular-nums text-[#666666]">
                  <strong className="font-medium text-[#171717]">
                    {report.certificates.score}
                  </strong>{" "}
                  / {report.certificates.maxScore}
                </span>
              </div>
              <div className="flex h-2 w-full bg-[#f0f0f0]">
                <div
                  className={`h-full transition-all duration-500 ${barColor(report.certificates.status)}`}
                  style={{
                    width: `${(report.certificates.score / report.certificates.maxScore) * 100}%`,
                  }}
                />
              </div>
              <p className={`mt-2 text-[12px] ${statusTextColor(report.certificates.status)}`}>
                {report.certificates.label}
              </p>
            </div>
          </section>

          {/* Detailed Two-Column Evidence */}
          <section className="mt-10 grid grid-cols-1 gap-10 border-t border-[#eaeaea] pt-8 sm:grid-cols-2">
            {/* Traffic Encryption */}
            <div>
              <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[#171717]">
                {t.trafficEncryption}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[#666666]">
                <LinkedCopy text={report.traffic.summary} />
              </p>

              <dl className="mt-5 divide-y divide-[#f0f0f0] border-t border-[#f0f0f0] text-[13px]">
                {report.traffic.checks.map((c) => (
                  <div key={c.label} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="flex items-center gap-2 text-[#666666]">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor(c.status)}`} />
                      <span>{c.label}</span>
                    </dt>
                    <dd
                      className={`text-right text-[#171717] ${
                        c.mono ? "font-mono text-[12px]" : ""
                      }`}
                    >
                      {c.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Certificates */}
            <div>
              <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[#171717]">
                {t.certificates}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[#666666]">
                <LinkedCopy text={report.certificates.summary} />
              </p>

              <dl className="mt-5 divide-y divide-[#f0f0f0] border-t border-[#f0f0f0] text-[13px]">
                {report.certificates.checks.map((c) => (
                  <div key={c.label} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="flex items-center gap-2 text-[#666666]">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor(c.status)}`} />
                      <span>{c.label}</span>
                    </dt>
                    <dd
                      className={`text-right text-[#171717] ${
                        c.mono ? "font-mono text-[12px]" : ""
                      }`}
                    >
                      {c.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Certificate Chain Table */}
          {report.chain.length > 0 && (
            <section className="mt-10 border-t border-[#eaeaea] pt-8">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[#171717]">
                  {t.certificateChain}
                </h3>
                <span
                  aria-hidden={!showWatermark}
                  className={`select-none pointer-events-none font-mono text-[12px] tracking-[-0.01em] text-[#666666] transition-opacity duration-150 ${
                    showWatermark ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {BRAND_WATERMARK}
                </span>
              </div>

              <div className="-mx-4 mt-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#eaeaea] text-[12px] font-medium text-[#666666]">
                      <th scope="col" className="pb-2.5 pr-4 font-medium">
                        {t.colRole}
                      </th>
                      <th scope="col" className="pb-2.5 pr-4 font-medium">
                        {t.colSubject}
                      </th>
                      <th scope="col" className="pb-2.5 pr-4 font-medium">
                        {t.colPublicKey}
                      </th>
                      <th scope="col" className="pb-2.5 pr-4 font-medium">
                        {t.colSignature}
                      </th>
                      <th scope="col" className="pb-2.5 text-right font-medium">
                        {t.colLifetime}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f2f2]">
                    {report.chain.map((cert, i) => {
                      const isDeprecatedP256Ca = Boolean(
                        cert.fingerprint256 &&
                          report.chromeP256CaDeprecation?.caFingerprints.includes(
                            cert.fingerprint256
                          )
                      );
                      return (
                        <tr key={cert.fingerprint256 || i} className="align-baseline">
                          <td className="py-2.5 pr-4 text-[#666666]">
                            {cert.role === "leaf"
                              ? t.roleLeaf
                              : cert.role === "root"
                                ? t.roleRoot
                                : t.roleIntermediate}
                          </td>
                          <td className="py-2.5 pr-4 text-[#171717]">
                            <div className="max-w-[240px] truncate" title={cert.subject}>
                              {cert.subject}
                            </div>
                          </td>
                          <td
                            className={`py-2.5 pr-4 font-mono text-[12px] whitespace-nowrap ${
                              isDeprecatedP256Ca ? "text-[#cb2431]" : "text-[#171717]"
                            }`}
                          >
                            <div>{cert.crypto.publicKeyLabel}</div>
                            {isDeprecatedP256Ca && (
                              <div className="mt-0.5 font-sans text-[11px] text-[#cb2431]">
                                {t.chromeCutoff}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 pr-4 font-mono text-[12px] whitespace-nowrap text-[#666666]">
                            {cert.crypto.signatureAlgorithm}
                          </td>
                          <td className="py-2.5 text-right tabular-nums whitespace-nowrap text-[#666666]">
                            {cert.lifetimeDays.toLocaleString(locale)}
                            {t.daysSuffix}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Next Steps */}
          {report.recommendations.length > 0 && (
            <section id="next-steps" className="mt-10 scroll-mt-8 border-t border-[#eaeaea] pt-8">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[#171717]">
                  {report.noActionNeeded ? t.status : t.nextSteps}
                </h3>
                <span
                  aria-hidden={!showWatermark}
                  className={`select-none pointer-events-none font-mono text-[12px] tracking-[-0.01em] text-[#666666] transition-opacity duration-150 ${
                    showWatermark ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {BRAND_WATERMARK}
                </span>
              </div>

              <ul className="mt-4 divide-y divide-[#f2f2f2]">
                {report.recommendations.map((rec) => (
                  <li key={rec.title} className="py-3 first:pt-0">
                    <p
                      className={`text-[14px] font-medium ${
                        rec.priority === "good"
                          ? "text-[#0a7f53]"
                          : rec.priority === "now"
                            ? "text-[#cb2431]"
                            : "text-[#171717]"
                      }`}
                    >
                      {rec.title}
                    </p>
                    <p className="mt-1 text-[13px] leading-[1.6] text-[#666666]">
                      <LinkedCopy text={rec.detail} />
                    </p>
                  </li>
                ))}
              </ul>

              {fixes.length > 0 && (
                <div className="print-keep mt-6 rounded-xl bg-[#F5F0FF] px-5 py-5 sm:px-6">
                  <h4 className="text-[14px] font-semibold text-[#3C1464]">
                    {report.provider
                      ? t.fixTitleProvider.replace("{provider}", report.provider.name)
                      : t.fixTitleSelfManaged}
                  </h4>
                  <ul className="mt-3 space-y-4">
                    {fixes.map((fix) => (
                      <li key={fix.topic}>
                        <p className="text-[13px] font-medium text-[#171717]">
                          {fix.topic === "pq"
                            ? t.fixTopicPq
                            : fix.topic === "minTls"
                              ? t.fixTopicMinTls
                              : t.fixTopicCert}
                        </p>
                        <p className="mt-1 text-[13px] leading-[1.6] text-[#4D4D4D]">
                          {fix.text}
                          {fix.url && (
                            <>
                              {" "}
                              <a
                                href={fix.url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium whitespace-nowrap text-[#754BDE] underline underline-offset-2 transition hover:text-[#3C1464]"
                              >
                                {t.fixDocs}
                              </a>
                            </>
                          )}
                        </p>
                        {fix.code && (
                          <pre className="mt-2 overflow-x-auto rounded-md bg-white px-3 py-2 font-mono text-[12px] leading-[1.6] text-[#171717]">
                            {fix.code}
                          </pre>
                        )}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-[12px] leading-[1.5] text-[#595959]">
                    {t.fixDisclaimer}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Handshake compatibility analysis */}
          {rawReport && (
            <HandshakeCompat key={`compat-${rawReport.domain}`} domain={rawReport.domain} locale={locale} />
          )}

          {/* Organization-wide inventory */}
          {rawReport && (
            <OrgInventory key={rawReport.domain} domain={rawReport.domain} locale={locale} t={t} />
          )}
        </div>
      )}
      </div>

      {/* Abstracta call to action */}
      <section
        aria-label={t.ctaLabel}
        className="print-keep mt-10 rounded-xl bg-[#F5F0FF] px-5 py-6 sm:mt-16 print:mt-10 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:px-8 sm:py-7"
      >
        <div className="max-w-md">
          <h2 className="text-[17px] leading-[1.3] font-semibold tracking-[-0.01em] text-[#3C1464]">
            {t.ctaTitle}
          </h2>
          <p className="mt-1.5 text-[13px] leading-[1.6] text-[#4D4D4D]">
            {t.ctaBody}
          </p>
          <p className="mt-2 text-[13px] leading-[1.6] text-[#4D4D4D]">
            {t.learnMorePrompt}{" "}
            <a
              href={t.learnMoreUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#754BDE] underline underline-offset-2 transition hover:text-[#3C1464]"
            >
              {t.learnMoreLink}
            </a>
          </p>
        </div>
        <a
          href={BRAND_CONTACT_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex h-11 shrink-0 items-center justify-center rounded-md bg-[#754BDE] px-5 text-[14px] font-medium text-white transition hover:bg-[#3C1464] sm:mt-0"
        >
          {t.ctaButton}
        </a>
      </section>

      {/* Minimal Footer */}
      <footer className="mt-8 text-center">
        <p className="mx-auto max-w-xl text-[13px] leading-[1.6] text-[#595959]">
          {t.footerScoresBefore}
          <a href={SCORING_TABLE_URL} target="_blank" rel="noreferrer" className="text-[#333333] underline underline-offset-2 transition hover:text-[#754BDE]">
            {t.footerScoringTable}
          </a>
          {t.footerScoresAfter}
        </p>
        <p className="mx-auto mt-3 max-w-xl text-[12px] leading-[1.6] text-[#8f8f8f]">
          {t.footerProvidedBy}{" "}
          <a href={BRAND_URL} target="_blank" rel="noreferrer" className="text-[#333333] underline underline-offset-2 transition hover:text-[#754BDE]">
            Abstracta
          </a>
          {t.footerTagline}{" "}
          <a href={UPSTREAM_REPO_URL} target="_blank" rel="noreferrer" className="text-[#333333] underline underline-offset-2 transition hover:text-[#754BDE]">
            ismywebsitepostquantum
          </a>{" "}
          {t.footerProjectBy}
        </p>
      </footer>
    </div>
  );
}
