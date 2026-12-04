export type Locale = "en" | "es" | "pt";

export const LOCALES: Locale[] = ["en", "es", "pt"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "pq-check-locale";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as string[]).includes(value);
}

/**
 * Picks the first supported language from the browser's ordered preference list
 * (for example ["pt-BR", "en-US"] resolves to "pt"). Returns null when none is supported.
 */
export function detectBrowserLocale(preferred: readonly string[]): Locale | null {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split("-")[0];
    if (isLocale(base)) return base;
  }
  return null;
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
  orgTitle: "Check the whole organization",
  orgBody:
    "The most sensitive traffic rarely goes through the main website. Find this organization's public hosts (login, APIs, apps) and check each one.",
  orgButton: "Check all hosts",
  orgRunAgain: "Run again",
  orgDiscovering: "Finding hosts",
  orgDiscoveringHint:
    "Looking up public certificate records. This usually takes 10 to 20 seconds.",
  orgChecking: "Checking {done} of {total}",
  orgStatHosts: "Hosts checked",
  orgStatNoPq: "Without post-quantum key exchange",
  orgStatP256: "With a P-256 CA losing Chrome trust",
  orgStatLegacyTls: "Still accepting TLS 1.0 or 1.1",
  orgColHost: "Host",
  orgColScore: "Score",
  orgColKeyExchange: "Key exchange",
  orgUnreachable: "Could not be checked",
  orgTruncated: "Showing {shown} of {total} active hosts, most sensitive names first.",
  orgComplete: "{total} active hosts found.",
  orgSourceUnavailable:
    "Certificate records were unavailable, so only the main hosts were checked. Try again in a few minutes.",
  orgSourceNote:
    "Hosts come from public Certificate Transparency logs; only names that are already public are checked.",
  fixTitleProvider: "How to fix it on {provider}",
  fixTitleSelfManaged: "How to fix it on your own TLS server",
  fixTopicPq: "Post-quantum key exchange",
  fixTopicMinTls: "Minimum TLS version",
  fixTopicCert: "Certificate",
  fixDocs: "Documentation",
  fixDisclaimer:
    "Steps based on each provider's public documentation as of December 2026. Consoles and defaults change, so confirm them in your account.",
  downloadPdf: "Download PDF",
  pdfTitle: "Post-quantum readiness report",
  pdfChecked: "Checked on {date}",
  pdfFileName: "post-quantum-report",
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
  orgTitle: "Comprueba toda la organización",
  orgBody:
    "El tráfico más sensible rara vez pasa por el sitio principal. Encuentra los hosts públicos de esta organización (login, APIs, apps) y comprueba cada uno.",
  orgButton: "Comprobar todos los hosts",
  orgRunAgain: "Volver a ejecutar",
  orgDiscovering: "Buscando hosts",
  orgDiscoveringHint:
    "Consultando registros públicos de certificados. Suele tardar entre 10 y 20 segundos.",
  orgChecking: "Comprobando {done} de {total}",
  orgStatHosts: "Hosts comprobados",
  orgStatNoPq: "Sin intercambio de claves poscuántico",
  orgStatP256: "Con una CA P-256 que pierde la confianza de Chrome",
  orgStatLegacyTls: "Aún aceptan TLS 1.0 o 1.1",
  orgColHost: "Host",
  orgColScore: "Puntaje",
  orgColKeyExchange: "Intercambio de claves",
  orgUnreachable: "No se pudo comprobar",
  orgTruncated: "Se muestran {shown} de {total} hosts activos, primero los nombres más sensibles.",
  orgComplete: "Se encontraron {total} hosts activos.",
  orgSourceUnavailable:
    "Los registros de certificados no estaban disponibles, así que solo se comprobaron los hosts principales. Vuelve a intentarlo en unos minutos.",
  orgSourceNote:
    "Los hosts provienen de registros públicos de Certificate Transparency; solo se comprueban nombres que ya son públicos.",
  fixTitleProvider: "Cómo corregirlo en {provider}",
  fixTitleSelfManaged: "Cómo corregirlo en tu propio servidor TLS",
  fixTopicPq: "Intercambio de claves poscuántico",
  fixTopicMinTls: "Versión mínima de TLS",
  fixTopicCert: "Certificado",
  fixDocs: "Documentación",
  fixDisclaimer:
    "Pasos basados en la documentación pública de cada proveedor a diciembre de 2026. Las consolas y los valores por defecto cambian, así que confírmalos en tu cuenta.",
  downloadPdf: "Descargar PDF",
  pdfTitle: "Reporte de preparación poscuántica",
  pdfChecked: "Comprobado el {date}",
  pdfFileName: "reporte-poscuantico",
};

const pt: UiStrings = {
  title: "Meu site é pós-quântico?",
  introBefore:
    "Verifique se um domínio protege o tráfego de seus visitantes com TLS híbrido pós-quântico (",
  introAfter: ") e inspecione sua cadeia de certificados.",
  inputLabel: "Domínio do site",
  inputPlaceholder: "suaempresa.com",
  check: "Verificar",
  checking: "Verificando",
  languageLabel: "Idioma",
  errorTitle: "Não foi possível inspecionar o domínio",
  errorFallback: "Não foi possível analisar este domínio.",
  errorInspect: "Não foi possível inspecionar o domínio.",
  loadingText: "Executando um handshake TLS 1.3 real e inspecionando a cadeia de certificados",
  highestPossible: "Máximo possível hoje",
  highestPossibleTooltip:
    "Os últimos 4 pontos estão reservados para certificados web pós-quânticos nativos (como Merkle Tree Certificates), que navegadores e CAs preveem para 2027. Por isso, 96/100 é a pontuação mais alta que um site público pode alcançar hoje.",
  copied: "Copiado",
  copyLink: "Copiar link",
  trafficEncryption: "Criptografia do tráfego",
  certificates: "Certificados",
  certificateChain: "Cadeia de certificados",
  colRole: "Função",
  colSubject: "Titular",
  colPublicKey: "Chave pública",
  colSignature: "Assinatura",
  colLifetime: "Validade",
  roleLeaf: "Folha",
  roleIntermediate: "Intermediária",
  roleRoot: "Raiz",
  chromeCutoff: "Corte do Chrome: 15 mar 2027",
  daysSuffix: " d",
  status: "Status",
  nextSteps: "Próximos passos recomendados",
  ctaLabel: "Trabalhe com a Abstracta",
  ctaTitle: "Reduza o risco da sua migração pós-quântica",
  ctaBody:
    "Ajudamos as equipes a manter sob controle a performance, a compatibilidade e as integrações por meio da validação de ponta a ponta das mudanças de TLS e certificados antes que cheguem à produção.",
  ctaButton: "Fale com nossa equipe",
  learnMorePrompt: "Quer entender melhor a criptografia pós-quântica?",
  learnMoreLink: "Leia nosso guia (em inglês)",
  learnMoreUrl: "https://abstracta.us/blog/banking/post-quantum-encryption",
  footerScoresBefore:
    "A pontuação combina a criptografia do tráfego (60 pts) e a preparação da cadeia de certificados X.509 (40 pts) a partir de verificações de rede observáveis (",
  footerScoringTable: "tabela de pontuação, em inglês",
  footerScoresAfter:
    "). Os resultados se baseiam na melhor orientação pública disponível e não substituem uma avaliação de segurança completa.",
  footerProvidedBy: "Uma ferramenta da",
  footerTagline:
    ", engenharia de qualidade potencializada por IA para equipes que desenvolvem software complexo. Baseada no projeto open source",
  footerProjectBy: "de Guillermo Rauch (licença MIT).",
  orgTitle: "Verifique toda a organização",
  orgBody:
    "O tráfego mais sensível raramente passa pelo site principal. Encontre os hosts públicos desta organização (login, APIs, apps) e verifique cada um.",
  orgButton: "Verificar todos os hosts",
  orgRunAgain: "Executar novamente",
  orgDiscovering: "Buscando hosts",
  orgDiscoveringHint:
    "Consultando registros públicos de certificados. Costuma levar de 10 a 20 segundos.",
  orgChecking: "Verificando {done} de {total}",
  orgStatHosts: "Hosts verificados",
  orgStatNoPq: "Sem troca de chaves pós-quântica",
  orgStatP256: "Com uma CA P-256 que perde a confiança do Chrome",
  orgStatLegacyTls: "Ainda aceitam TLS 1.0 ou 1.1",
  orgColHost: "Host",
  orgColScore: "Pontuação",
  orgColKeyExchange: "Troca de chaves",
  orgUnreachable: "Não foi possível verificar",
  orgTruncated: "Exibindo {shown} de {total} hosts ativos, primeiro os nomes mais sensíveis.",
  orgComplete: "Foram encontrados {total} hosts ativos.",
  orgSourceUnavailable:
    "Os registros de certificados não estavam disponíveis, então apenas os hosts principais foram verificados. Tente novamente em alguns minutos.",
  orgSourceNote:
    "Os hosts vêm de registros públicos de Certificate Transparency; apenas nomes que já são públicos são verificados.",
  fixTitleProvider: "Como corrigir em {provider}",
  fixTitleSelfManaged: "Como corrigir no seu próprio servidor TLS",
  fixTopicPq: "Troca de chaves pós-quântica",
  fixTopicMinTls: "Versão mínima de TLS",
  fixTopicCert: "Certificado",
  fixDocs: "Documentação",
  fixDisclaimer:
    "Passos baseados na documentação pública de cada provedor em dezembro de 2026. Os consoles e os valores padrão mudam, portanto confirme-os na sua conta.",
  downloadPdf: "Baixar PDF",
  pdfTitle: "Relatório de preparação pós-quântica",
  pdfChecked: "Verificado em {date}",
  pdfFileName: "relatorio-pos-quantico",
};

export const UI: Record<Locale, UiStrings> = { en, es, pt };
