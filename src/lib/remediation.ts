import type { ProviderId } from "@/components/provider-logo";
import type { SiteScoreReport } from "@/lib/scoring";
import type { Locale } from "@/lib/i18n/ui";

/**
 * Provider-specific remediation steps shown under "Recommended next steps".
 *
 * Every statement below was checked against the provider's public documentation in
 * December 2026 (see `url` on each step). Providers change consoles and defaults often:
 * when updating a step, re-read the linked page rather than editing from memory, and leave
 * a topic out when the provider does not document it (the generic fallback is used instead).
 */

export type FixTopic = "pq" | "minTls" | "cert";

interface Step {
  en: string;
  es: string;
  /** Optional configuration lines, shown in monospace. Not translated. */
  code?: string;
  url?: string;
}

type Guide = Partial<Record<FixTopic, Step>>;

export interface ProviderFix {
  topic: FixTopic;
  text: string;
  code?: string;
  url?: string;
}

const ACM_NOTE_EN =
  "ACM assigns its intermediate CA at random and does not disclose it, so check the chain again after reissuing.";
const ACM_NOTE_ES =
  "ACM asigna su CA intermedia al azar y no la informa, así que vuelve a comprobar la cadena después de emitirlo.";

const GUIDES: Partial<Record<ProviderId, Guide>> = {
  cloudflare: {
    pq: {
      en: "Post-quantum key agreement is already on for every site served through Cloudflare over TLS 1.3, with no setting. If this check shows classical key exchange, confirm that TLS 1.3 is enabled under SSL/TLS > Edge Certificates and that the hostname is proxied.",
      es: "El intercambio de claves poscuántico ya está activo en todos los sitios servidos por Cloudflare sobre TLS 1.3, sin ninguna opción que configurar. Si este chequeo muestra intercambio de claves clásico, confirma que TLS 1.3 esté habilitado en SSL/TLS > Edge Certificates y que el hostname esté en modo proxy.",
      url: "https://developers.cloudflare.com/ssl/post-quantum-cryptography/",
    },
    minTls: {
      en: "In the dashboard, go to SSL/TLS > Edge Certificates > Minimum TLS Version and set it to TLS 1.2.",
      es: "En el panel, ve a SSL/TLS > Edge Certificates > Minimum TLS Version y selecciona TLS 1.2.",
      url: "https://developers.cloudflare.com/ssl/edge-certificates/additional-options/minimum-tls/",
    },
    cert: {
      en: "Universal SSL picks the certificate authority for you. To choose it, order an advanced certificate (SSL/TLS > Edge Certificates > Order Advanced Certificate) and select a different certificate authority, or upload a custom certificate (Business and Enterprise plans). Cloudflare does not document the key type of each CA's intermediates, so check the chain again after the change.",
      es: "Universal SSL elige la autoridad certificadora por ti. Para elegirla, solicita un certificado avanzado (SSL/TLS > Edge Certificates > Order Advanced Certificate) y selecciona otra autoridad certificadora, o sube un certificado propio (planes Business y Enterprise). Cloudflare no documenta el tipo de clave de las intermedias de cada CA, así que vuelve a comprobar la cadena después del cambio.",
      url: "https://developers.cloudflare.com/ssl/edge-certificates/advanced-certificate-manager/manage-certificates/",
    },
  },
  cloudfront: {
    pq: {
      en: "CloudFront negotiates X25519MLKEM768 on TLS 1.3 with no opt-in, and every security policy includes TLS 1.3. If key exchange is classical here, something other than CloudFront is probably terminating TLS for this hostname.",
      es: "CloudFront negocia X25519MLKEM768 en TLS 1.3 sin necesidad de activarlo, y todas las políticas de seguridad incluyen TLS 1.3. Si aquí el intercambio de claves es clásico, es probable que otro componente distinto de CloudFront esté terminando TLS para este hostname.",
      url: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/secure-connections-supported-viewer-protocols-ciphers.html",
    },
    minTls: {
      en: "In the distribution settings, set Security policy (minimum SSL/TLS version) to TLSv1.2_2021 or TLSv1.2_2025. This requires a custom certificate with SNI; the default *.cloudfront.net certificate forces TLSv1.",
      es: "En la configuración de la distribución, define Security policy (minimum SSL/TLS version) en TLSv1.2_2021 o TLSv1.2_2025. Requiere un certificado propio con SNI; el certificado por defecto *.cloudfront.net fuerza TLSv1.",
      url: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistValuesGeneral.html",
    },
    cert: {
      en: `The certificate comes from ACM in us-east-1. Request it with the ECDSA P-384 key algorithm, or import a certificate (RSA 3072/4096 or P-384) from another CA. ${ACM_NOTE_EN}`,
      es: `El certificado proviene de ACM en us-east-1. Solicítalo con el algoritmo de clave ECDSA P-384, o importa un certificado (RSA 3072/4096 o P-384) de otra CA. ${ACM_NOTE_ES}`,
      url: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html",
    },
  },
  aws: {
    pq: {
      en: "If TLS terminates on an Application or Network Load Balancer: on the listener, select a security policy with PQ in its name; AWS recommends the one below. Listeners created with the CLI, CloudFormation, or CDK default to ELBSecurityPolicy-2016-08, which has no post-quantum key exchange. If TLS terminates on your own server on EC2, change the server's TLS library and group list instead.",
      es: "Si TLS termina en un Application o Network Load Balancer: en el listener, selecciona una política de seguridad con PQ en el nombre; AWS recomienda la de abajo. Los listeners creados con CLI, CloudFormation o CDK usan por defecto ELBSecurityPolicy-2016-08, que no incluye intercambio de claves poscuántico. Si TLS termina en tu propio servidor en EC2, cambia en su lugar la biblioteca TLS y la lista de grupos del servidor.",
      code: "ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09",
      url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html",
    },
    minTls: {
      en: "Any ELBSecurityPolicy-TLS13-1-2-* listener security policy enforces a TLS 1.2 minimum.",
      es: "Cualquier política de seguridad de listener ELBSecurityPolicy-TLS13-1-2-* exige TLS 1.2 como mínimo.",
      url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html",
    },
    cert: {
      en: `In ACM, request the certificate with the EC_secp384r1 key algorithm; RSA 3072/4096 certificates can only be imported. ${ACM_NOTE_EN}`,
      es: `En ACM, solicita el certificado con el algoritmo de clave EC_secp384r1; los certificados RSA 3072/4096 solo se pueden importar. ${ACM_NOTE_ES}`,
      url: "https://docs.aws.amazon.com/acm/latest/userguide/acm-certificate-characteristics.html",
    },
  },
  akamai: {
    pq: {
      en: 'In Property Manager, the behavior "Post Quantum Cryptography (PQC) Client to Edge" must be On (it is on by default), and TLS 1.3 must be enabled in the certificate\'s deployment settings.',
      es: 'En Property Manager, el behavior "Post Quantum Cryptography (PQC) Client to Edge" debe estar en On (lo está por defecto), y TLS 1.3 debe estar habilitado en la configuración de despliegue del certificado.',
      url: "https://techdocs.akamai.com/property-mgr/docs/pqc-client-to-edge",
    },
    minTls: {
      en: "In CPS, open the certificate and go to Actions > View and Edit Deployment Settings > TLS Protocol Versions > Disable specific TLS versions, then select TLS 1.0 and TLS 1.1.",
      es: "En CPS, abre el certificado y ve a Actions > View and Edit Deployment Settings > TLS Protocol Versions > Disable specific TLS versions; luego selecciona TLS 1.0 y TLS 1.1.",
      url: "https://techdocs.akamai.com/cps/docs/view-edit-network-deploy-settings",
    },
    cert: {
      en: "In CPS, a third-party certificate lets you control the CA and the chain: Akamai generates the CSR and any CA can sign it. The key type (ECDSA or RSA) is chosen in the certificate enrollment.",
      es: "En CPS, un certificado de terceros te permite controlar la CA y la cadena: Akamai genera el CSR y cualquier CA puede firmarlo. El tipo de clave (ECDSA o RSA) se elige en la solicitud del certificado.",
      url: "https://techdocs.akamai.com/cps/docs/welcome-cps",
    },
  },
  fastly: {
    pq: {
      en: "Post-quantum key exchange is automatic on TLS 1.3. Make sure the domain uses a TLS 1.3 configuration: Domains > your domain > TLS > Add TLS configuration > HTTP/3 & TLS v1.3.",
      es: "El intercambio de claves poscuántico es automático en TLS 1.3. Verifica que el dominio use una configuración con TLS 1.3: Domains > tu dominio > TLS > Add TLS configuration > HTTP/3 & TLS v1.3.",
      url: "https://www.fastly.com/documentation/guides/getting-started/domains/securing-domains/enabling-tls-1-3-through-fastly/",
    },
    minTls: {
      en: "Fastly's default minimum is already TLS 1.2. If older versions are accepted, the service has a non-default TLS setting; ask Fastly support to change it.",
      es: "El mínimo por defecto de Fastly ya es TLS 1.2. Si se aceptan versiones anteriores, el servicio tiene una configuración de TLS distinta de la estándar; solicita el cambio al soporte de Fastly.",
      url: "https://www.fastly.com/documentation/guides/getting-started/domains/securing-domains/tls-prerequisites-and-limitations/",
    },
    cert: {
      en: "For Fastly-managed certificates you select the CA (Certainly, Let's Encrypt, or GlobalSign) and can use 384-bit ECDSA keys. You can also upload your own certificate.",
      es: "En los certificados administrados por Fastly puedes seleccionar la CA (Certainly, Let's Encrypt o GlobalSign) y usar claves ECDSA de 384 bits. También puedes subir tu propio certificado.",
      url: "https://docs.fastly.com/products/tls-service-options",
    },
  },
  google: {
    pq: {
      en: "Post-quantum key exchange is on by default on Google Cloud load balancers. If it is off, an SSL policy has post-quantum-key-exchange set to DEFERRED; remove that setting.",
      es: "El intercambio de claves poscuántico está activo por defecto en los balanceadores de carga de Google Cloud. Si está desactivado, hay una política SSL con post-quantum-key-exchange en DEFERRED; quita esa opción.",
      url: "https://docs.cloud.google.com/load-balancing/docs/post-quantum-tls",
    },
    minTls: {
      en: "Without an SSL policy, the load balancer uses the COMPATIBLE profile with a TLS 1.0 minimum. Create an SSL policy with minimum TLS version 1.2 (profile MODERN or RESTRICTED) and attach it to the target proxy.",
      es: "Sin una política SSL, el balanceador usa el perfil COMPATIBLE con TLS 1.0 como mínimo. Crea una política SSL con versión mínima TLS 1.2 (perfil MODERN o RESTRICTED) y asóciala al target proxy.",
      url: "https://docs.cloud.google.com/load-balancing/docs/ssl-policies-concepts",
    },
    cert: {
      en: "Google-managed certificates are RSA-2048 with no choice of algorithm. For RSA-3072/4096 or ECDSA P-384, upload a self-managed certificate through Certificate Manager.",
      es: "Los certificados administrados por Google son RSA-2048, sin opción de algoritmo. Para RSA-3072/4096 o ECDSA P-384, sube un certificado autoadministrado mediante Certificate Manager.",
      url: "https://docs.cloud.google.com/load-balancing/docs/ssl-certificates",
    },
  },
  azure: {
    pq: {
      en: "On Azure Front Door, the default Standard TLS key exchange policy already includes X25519MLKEM768; review the key exchange policy of the custom domain. For Azure Application Gateway, Microsoft does not document a post-quantum key exchange setting.",
      es: "En Azure Front Door, la política de intercambio de claves TLS Standard (la predeterminada) ya incluye X25519MLKEM768; revisa la política de intercambio de claves del dominio personalizado. Para Azure Application Gateway, Microsoft no documenta una opción de intercambio de claves poscuántico.",
      url: "https://learn.microsoft.com/en-us/azure/frontdoor/tls-key-exchange-policy",
    },
    minTls: {
      en: "Front Door: profile > Settings > Domains > TLS policy (the default, TLSv1.2_2023, already enforces TLS 1.2). Application Gateway: Listeners > SSL policy, using AppGwSslPolicy20220101 or newer.",
      es: "Front Door: perfil > Settings > Domains > TLS policy (la predeterminada, TLSv1.2_2023, ya exige TLS 1.2). Application Gateway: Listeners > SSL policy, con AppGwSslPolicy20220101 o posterior.",
      url: "https://learn.microsoft.com/en-us/azure/frontdoor/tls-policy",
    },
    cert: {
      en: "Front Door managed certificates come from DigiCert with no choice of CA or key. You can bring your own through Key Vault, but only RSA: Front Door does not support elliptic curve certificates. Application Gateway always uses a certificate you upload.",
      es: "Los certificados administrados de Front Door provienen de DigiCert, sin opción de CA ni de clave. Puedes usar uno propio mediante Key Vault, pero solo RSA: Front Door no admite certificados de curva elíptica. Application Gateway siempre usa un certificado que subes tú.",
      url: "https://learn.microsoft.com/en-us/azure/frontdoor/domain",
    },
  },
  vercel: {
    pq: {
      en: "Vercel offers X25519MLKEM768 on every deployment with no configuration. If key exchange is classical here, another proxy in front of Vercel is terminating TLS.",
      es: "Vercel ofrece X25519MLKEM768 en todos los despliegues, sin configuración. Si aquí el intercambio de claves es clásico, hay otro proxy delante de Vercel terminando TLS.",
      url: "https://vercel.com/docs/cdn-security/encryption",
    },
    minTls: {
      en: "This is not configurable: Vercel only supports TLS 1.2 and 1.3. If older versions are accepted, another proxy in front of Vercel is terminating TLS.",
      es: "No es configurable: Vercel solo admite TLS 1.2 y 1.3. Si se aceptan versiones anteriores, hay otro proxy delante de Vercel terminando TLS.",
      url: "https://vercel.com/docs/cdn-security/encryption",
    },
    cert: {
      en: "Managed certificates are issued by Let's Encrypt with no choice of CA or key. Enterprise teams can upload a custom certificate.",
      es: "Los certificados administrados los emite Let's Encrypt, sin opción de CA ni de clave. Los equipos Enterprise pueden subir un certificado propio.",
      url: "https://vercel.com/docs/domains/custom-ssl-certificate",
    },
  },
  netlify: {
    cert: {
      en: "Managed certificates are issued by Let's Encrypt. To use a different CA or key, upload your own under Domain management > HTTPS > Set Custom Certificate.",
      es: "Los certificados administrados los emite Let's Encrypt. Para usar otra CA u otra clave, sube uno propio en Domain management > HTTPS > Set Custom Certificate.",
      url: "https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/",
    },
  },
  bunny: {
    minTls: {
      en: "In the Pull Zone, go to Security > SSL and turn off the TLS Version 1.0 and TLS Version 1.1 toggles.",
      es: "En la Pull Zone, ve a Security > SSL y desactiva las opciones TLS Version 1.0 y TLS Version 1.1.",
      url: "https://bunny.net/docs/cdn/security/ssl",
    },
    cert: {
      en: "Free certificates are issued by Let's Encrypt. To use a different CA or key, go to Pull Zone > Hostnames > Upload your own certificate.",
      es: "Los certificados gratuitos los emite Let's Encrypt. Para usar otra CA u otra clave, ve a Pull Zone > Hostnames > Upload your own certificate.",
      url: "https://bunny.net/docs/cdn/ssl-setup",
    },
  },
  fly: {
    minTls: {
      en: "In fly.toml, set the accepted versions under [http_service.tls_options] and redeploy.",
      es: "En fly.toml, define las versiones aceptadas en [http_service.tls_options] y vuelve a desplegar.",
      code: 'versions = ["TLSv1.2", "TLSv1.3"]',
      url: "https://docs.fly.io/reference/configuration",
    },
    cert: {
      en: "Managed certificates are issued by Let's Encrypt. To use a different CA or key, import your own with fly certs import.",
      es: "Los certificados administrados los emite Let's Encrypt. Para usar otra CA u otra clave, importa uno propio con fly certs import.",
      url: "https://docs.fly.io/networking/custom-domain",
    },
  },
};

/** Platforms where the customer cannot configure TLS at all. */
const FULLY_MANAGED: ProviderId[] = ["github", "render", "shopify", "squarespace", "wix"];

const FALLBACK: Record<"managed" | "undocumented", { en: string; es: string }> = {
  managed: {
    en: "{provider} manages TLS for you and offers no setting for this. Raise it with their support, or place a CDN that you control in front of the site.",
    es: "{provider} administra TLS por ti y no ofrece una opción para esto. Plantéalo a su soporte, o coloca delante del sitio un CDN que controles.",
  },
  undocumented: {
    en: "{provider} does not document a setting for this. Ask their support how to change it for your account.",
    es: "{provider} no documenta una opción para esto. Consulta a su soporte cómo cambiarlo en tu cuenta.",
  },
};

/** Used when no provider is detected: the organization most likely runs its own TLS server. */
const SELF_MANAGED: Guide = {
  pq: {
    en: "Use a TLS library with ML-KEM support and keep its default groups: OpenSSL 3.5+ and Go 1.24+ offer X25519MLKEM768 by default, and an explicit older group list removes it. If you set the list explicitly, put the hybrid group first (nginx and HAProxy shown).",
    es: "Usa una biblioteca TLS con soporte de ML-KEM y conserva sus grupos por defecto: OpenSSL 3.5+ y Go 1.24+ ofrecen X25519MLKEM768 por defecto, y una lista explícita de grupos más antigua lo elimina. Si defines la lista de forma explícita, pon primero el grupo híbrido (se muestran nginx y HAProxy).",
    code: "ssl_ecdh_curve X25519MLKEM768:X25519:prime256v1;\nssl-default-bind-curves X25519MLKEM768:X25519:P-384:P-256",
    url: "https://blog.nginx.org/blog/pqc-nginx",
  },
  minTls: {
    en: "Restrict the accepted protocol versions in the server configuration (nginx, Apache httpd, and HAProxy shown).",
    es: "Restringe las versiones de protocolo aceptadas en la configuración del servidor (se muestran nginx, Apache httpd y HAProxy).",
    code: "ssl_protocols TLSv1.2 TLSv1.3;\nSSLProtocol -all +TLSv1.2 +TLSv1.3\nssl-default-bind-options ssl-min-ver TLSv1.2",
    url: "https://nginx.org/en/docs/http/ngx_http_ssl_module.html#ssl_protocols",
  },
  cert: {
    en: "Reissue the certificate with a P-384 or RSA-3072+ key from a CA whose intermediates are also P-384 or RSA-3072+, and keep issuance automated. Then check the chain again here.",
    es: "Vuelve a emitir el certificado con una clave P-384 o RSA-3072+ desde una CA cuyas intermedias también sean P-384 o RSA-3072+, y mantén la emisión automatizada. Luego vuelve a comprobar la cadena aquí.",
  },
};

/** Topics that need action, derived from wire-level facts (independent of report language). */
export function topicsNeedingAction(report: SiteScoreReport): FixTopic[] {
  const topics: FixTopic[] = [];
  if (report.traffic.status !== "post-quantum") topics.push("pq");
  if (report.raw.minTlsVersion === "TLSv1.0" || report.raw.minTlsVersion === "TLSv1.1") {
    topics.push("minTls");
  }
  if (
    report.raw.certificatesAvailable &&
    (report.chromeP256CaDeprecation ||
      report.certificates.status === "classical" ||
      report.certificates.status === "weak")
  ) {
    topics.push("cert");
  }
  return topics;
}

export function getProviderFixes(report: SiteScoreReport, locale: Locale): ProviderFix[] {
  const topics = topicsNeedingAction(report);
  const provider = report.provider;

  return topics.map((topic) => {
    if (!provider) {
      const step = SELF_MANAGED[topic]!;
      return { topic, text: step[locale], code: step.code, url: step.url };
    }
    const step = GUIDES[provider.id]?.[topic];
    if (step) return { topic, text: step[locale], code: step.code, url: step.url };

    const kind = FULLY_MANAGED.includes(provider.id) ? "managed" : "undocumented";
    return { topic, text: FALLBACK[kind][locale].replace("{provider}", provider.name) };
  });
}
