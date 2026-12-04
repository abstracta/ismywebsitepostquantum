import type { PillarEvaluation, SiteScoreReport } from "@/lib/scoring";
import type { Locale } from "@/lib/i18n/ui";
import { reportEs } from "@/lib/i18n/report-es";
import { reportPt } from "@/lib/i18n/report-pt";

/**
 * Translation layer for scan reports.
 *
 * The scoring engine (`scoring.ts`) and the probe (`tls-probe.ts`) emit English text and are
 * kept identical to the upstream project so upstream changes merge cleanly. This module
 * translates the emitted strings after the fact by matching them against per-locale template
 * tables (`report-es.ts`, `report-pt.ts`). Any string without a matching template is returned
 * unchanged (in English).
 *
 * Templates use `{name}` placeholders. Placeholder names select a transform:
 *   {cd}    countdown ("in 101 days", "today", "3 days ago")
 *   {role}  CA role ("intermediate" / "root")
 *   {tail}  optional trailing clause about the P-256 leaf key
 *   {err}   nested error message (translated recursively)
 *   other   copied verbatim
 */

export interface ReportLocale {
  /** Pairs of [English source, translation]. */
  templates: [string, string][];
  countdown: (value: string) => string;
  role: (value: string) => string;
  /** Translation of the optional ", and migrate your server leaf key off P-256 as well" clause. */
  p256Tail: string;
}

const P256_TAIL_EN = ", and migrate your server leaf key off P-256 as well";
const IN_ADDITION_RE = /^(.*?[.!?]) (In addition, this certificate chains to .*)$/s;

const LOCALES: Partial<Record<Locale, ReportLocale>> = { es: reportEs, pt: reportPt };

interface CompiledTemplate {
  regex: RegExp;
  names: string[];
  target: string;
}

interface CompiledLocale {
  source: ReportLocale;
  exact: Map<string, string>;
  patterns: CompiledTemplate[];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compileTemplate([source, target]: [string, string]): CompiledTemplate {
  const names: string[] = [];
  let pattern = "";
  source.split(/\{(\w+)\}/g).forEach((part, i) => {
    if (i % 2 === 0) {
      pattern += escapeRegex(part);
    } else {
      names.push(part);
      pattern += part === "tail" ? "(.*?)" : "(.+?)";
    }
  });
  return { regex: new RegExp(`^${pattern}$`, "s"), names, target };
}

const compiledCache = new Map<Locale, CompiledLocale>();

function getCompiled(locale: Locale): CompiledLocale | null {
  const source = LOCALES[locale];
  if (!source) return null;
  let compiled = compiledCache.get(locale);
  if (!compiled) {
    compiled = {
      source,
      exact: new Map(source.templates.filter(([s]) => !s.includes("{"))),
      patterns: source.templates.filter(([s]) => s.includes("{")).map(compileTemplate),
    };
    compiledCache.set(locale, compiled);
  }
  return compiled;
}

/** Translates one engine-emitted string; returns it unchanged when unknown or for English. */
export function translateText(text: string, locale: Locale): string {
  const compiled = getCompiled(locale);
  if (!compiled || !text) return text;

  const exact = compiled.exact.get(text);
  if (exact !== undefined) return exact;

  const transform = (name: string, value: string): string => {
    switch (name) {
      case "cd":
        return compiled.source.countdown(value);
      case "role":
        return compiled.source.role(value);
      case "tail":
        return value === P256_TAIL_EN ? compiled.source.p256Tail : value;
      case "err":
        return translateText(value, locale);
      default:
        return value;
    }
  };

  for (const tpl of compiled.patterns) {
    const match = tpl.regex.exec(text);
    if (!match) continue;
    const values = new Map(tpl.names.map((name, i) => [name, transform(name, match[i + 1])]));
    return tpl.target.replace(/\{(\w+)\}/g, (_, name: string) => values.get(name) ?? "");
  }

  // The overall summary may carry an appended "In addition, ..." sentence.
  const split = IN_ADDITION_RE.exec(text);
  if (split) {
    return `${translateText(split[1], locale)} ${translateText(split[2], locale)}`;
  }
  return text;
}

function translatePillar(pillar: PillarEvaluation, locale: Locale): PillarEvaluation {
  return {
    ...pillar,
    label: translateText(pillar.label, locale),
    summary: translateText(pillar.summary, locale),
    checks: pillar.checks.map((check) => ({
      ...check,
      label: translateText(check.label, locale),
      value: translateText(check.value, locale),
    })),
  };
}

/** Returns a copy of the report with every human-readable field translated. */
export function translateReport(report: SiteScoreReport, locale: Locale): SiteScoreReport {
  if (!LOCALES[locale]) return report;
  return {
    ...report,
    verdict: translateText(report.verdict, locale),
    summary: translateText(report.summary, locale),
    traffic: translatePillar(report.traffic, locale),
    certificates: translatePillar(report.certificates, locale),
    recommendations: report.recommendations.map((rec) => ({
      ...rec,
      title: translateText(rec.title, locale),
      detail: translateText(rec.detail, locale),
    })),
  };
}
