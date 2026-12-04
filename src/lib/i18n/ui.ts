export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["en", "es"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "pq-check-locale";

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "es";
}

const en = {
  title: "Is my website post-quantum?",
  introBefore: "Check whether a domain protects visitor traffic with hybrid post-quantum TLS (",
  introAfter: ") and inspect its certificate chain.",
  inputLabel: "Website domain",
  inputPlaceholder: "yourcompany.com",
  check: "Check",
  checking: "Checking",
  languageLabel: "Language",
  errorTitle: "Unable to inspect domain",
  errorFallback: "Unable to scan this domain.",
  errorInspect: "Failed to inspect domain.",
  loadingText: "Running live TLS 1.3 handshake and inspecting certificate chain",
  highestPossible: "Highest possible today",
  highestPossibleTooltip:
    "The last 4 points are reserved for native post-quantum web certificates (like Merkle Tree Certificates), which browsers and CAs are targeting for 2027, making 96/100 the highest score any public site can hit today.",
  copied: "Copied",
  copyLink: "Copy link",
  trafficEncryption: "Traffic encryption",
  certificates: "Certificates",
  certificateChain: "Certificate chain",
  colRole: "Role",
  colSubject: "Subject",
  colPublicKey: "Public key",
  colSignature: "Signature",
  colLifetime: "Lifetime",
  roleLeaf: "Leaf",
  roleIntermediate: "Intermediate",
  roleRoot: "Root",
  chromeCutoff: "Chrome cutoff Mar 15, 2027",
  daysSuffix: "d",
  status: "Status",
  nextSteps: "Recommended next steps",
  ctaLabel: "Work with Abstracta",
  ctaTitle: "Reduce the risk of your post-quantum migration",
  ctaBody:
    "We help teams keep performance, compatibility, and integrations under control by validating TLS and certificate changes end to end before they reach production.",
  ctaButton: "Talk to our team",
  learnMorePrompt: "New to post-quantum cryptography?",
  learnMoreLink: "Read our guide",
  learnMoreUrl: "https://abstracta.us/blog/banking/post-quantum-encryption",
  footerScoresBefore:
    "Scores combine traffic encryption (60 pts) and X.509 certificate chain readiness (40 pts) based on observable network checks (",
  footerScoringTable: "scoring table",
  footerScoresAfter:
    "). Results are derived from the best available public guidance and do not replace a full security assessment.",
  footerProvidedBy: "Provided by",
  footerTagline:
    ", AI-powered quality engineering for teams building complex software. Based on the open source",
  footerProjectBy: "project by Guillermo Rauch (MIT license).",
};

export type UiStrings = typeof en;

const es: UiStrings = {
  title: "¿Mi sitio web es poscuántico?",
  introBefore:
    "Comprueba si un dominio protege el tráfico de sus visitantes con TLS híbrido poscuántico (",
  introAfter: ") e inspecciona su cadena de certificados.",
  inputLabel: "Dominio del sitio web",
  inputPlaceholder: "tuempresa.com",
  check: "Comprobar",
  checking: "Comprobando",
  languageLabel: "Idioma",
  errorTitle: "No se pudo inspeccionar el dominio",
  errorFallback: "No se pudo analizar este dominio.",
  errorInspect: "No se pudo inspeccionar el dominio.",
  loadingText: "Ejecutando un handshake TLS 1.3 real e inspeccionando la cadena de certificados",
  highestPossible: "Máximo posible hoy",
  highestPossibleTooltip:
    "Los últimos 4 puntos están reservados para certificados web poscuánticos nativos (como Merkle Tree Certificates), que navegadores y CA prevén para 2027. Por eso, 96/100 es el puntaje más alto que puede alcanzar hoy un sitio público.",
  copied: "Copiado",
  copyLink: "Copiar enlace",
  trafficEncryption: "Cifrado del tráfico",
  certificates: "Certificados",
  certificateChain: "Cadena de certificados",
  colRole: "Rol",
  colSubject: "Sujeto",
  colPublicKey: "Clave pública",
  colSignature: "Firma",
  colLifetime: "Vigencia",
  roleLeaf: "Hoja",
  roleIntermediate: "Intermedia",
  roleRoot: "Raíz",
  chromeCutoff: "Corte de Chrome: 15 mar 2027",
  daysSuffix: " d",
  status: "Estado",
  nextSteps: "Próximos pasos recomendados",
  ctaLabel: "Trabaja con Abstracta",
  ctaTitle: "Reduce el riesgo de tu migración poscuántica",
  ctaBody:
    "Ayudamos a los equipos a mantener bajo control la performance, la compatibilidad y las integraciones mediante la validación de punta a punta de los cambios de TLS y certificados antes de que lleguen a producción.",
  ctaButton: "Habla con nuestro equipo",
  learnMorePrompt: "¿Quieres entender mejor la criptografía poscuántica?",
  learnMoreLink: "Lee nuestra guía",
  learnMoreUrl: "https://abstracta.us/es/blog/banking/criptografia-post-cuantica",
  footerScoresBefore:
    "El puntaje combina el cifrado del tráfico (60 pts) y la preparación de la cadena de certificados X.509 (40 pts) a partir de comprobaciones de red observables (",
  footerScoringTable: "tabla de puntaje, en inglés",
  footerScoresAfter:
    "). Los resultados se basan en la mejor guía pública disponible y no reemplazan una evaluación de seguridad completa.",
  footerProvidedBy: "Una herramienta de",
  footerTagline:
    ", ingeniería de calidad potenciada por IA para equipos que desarrollan software complejo. Basada en el proyecto open source",
  footerProjectBy: "de Guillermo Rauch (licencia MIT).",
};

export const UI: Record<Locale, UiStrings> = { en, es };
