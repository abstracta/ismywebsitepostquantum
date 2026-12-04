import type { PillarEvaluation, SiteScoreReport } from "@/lib/scoring";

/**
 * Spanish translation layer for scan reports.
 *
 * The scoring engine (`scoring.ts`) and the probe (`tls-probe.ts`) emit English text and are
 * kept identical to the upstream project so upstream changes merge cleanly. This module
 * translates the emitted strings after the fact by matching them against the templates below.
 * Any string without a matching template is returned unchanged (in English).
 *
 * Templates use `{name}` placeholders. Placeholder names select a transform:
 *   {cd}    countdown ("in 101 days", "today", "3 days ago")
 *   {role}  CA role ("intermediate" / "root")
 *   {tail}  optional trailing clause about the P-256 leaf key
 *   {err}   nested error message (translated recursively)
 *   other   copied verbatim
 */

function countdownEs(value: string): string {
  let m = value.match(/^in (\d+) days$/);
  if (m) return `en ${m[1]} días`;
  if (value === "tomorrow") return "mañana";
  if (value === "today") return "hoy";
  if (value === "1 day ago") return "hace 1 día";
  m = value.match(/^(\d+) days ago$/);
  if (m) return `hace ${m[1]} días`;
  return value;
}

function roleEs(value: string): string {
  if (value === "intermediate") return "intermedia";
  if (value === "root") return "raíz";
  return value;
}

const P256_TAIL_EN = ", and migrate your server leaf key off P-256 as well";
const P256_TAIL_ES = " y migra también la clave hoja de tu servidor fuera de P-256";

const TEMPLATES: [string, string][] = [
  // --- Verdicts ---
  ["Fully post-quantum", "Totalmente poscuántico"],
  [
    "Post-quantum traffic, P-256 CA losing Chrome trust",
    "Tráfico poscuántico, CA P-256 a punto de perder la confianza de Chrome",
  ],
  [
    "Post-quantum traffic, P-256 CA untrusted in Chrome",
    "Tráfico poscuántico, CA P-256 no confiable en Chrome",
  ],
  ["Post-quantum traffic, classical certificates", "Tráfico poscuántico, certificados clásicos"],
  ["Legacy post-quantum draft", "Borrador poscuántico previo al estándar"],
  ["Classical TLS only (not yet post-quantum)", "Solo TLS clásico (aún no poscuántico)"],
  ["Legacy TLS stack", "Stack TLS heredado"],

  // --- Overall summaries ---
  [
    "Both traffic encryption and certificate authentication use standardized post-quantum cryptography.",
    "Tanto el cifrado del tráfico como la autenticación por certificados usan criptografía poscuántica estandarizada.",
  ],
  [
    "Traffic encryption is post-quantum, but this certificate chains to an ECDSA P-256 CA ({subject}). Chrome stops trusting P-256 CAs on March 15, 2027 ({cd}) and will show a full-page warning to visitors. See the steps below to replace it.",
    "El cifrado del tráfico es poscuántico, pero este certificado encadena a una CA ECDSA P-256 ({subject}). Chrome deja de confiar en las CA P-256 el 15 de marzo de 2027 ({cd}) y mostrará una advertencia a página completa a quienes visiten el sitio. Consulta los pasos de abajo para reemplazarlo.",
  ],
  [
    "Traffic encryption is post-quantum, but this certificate chains to an ECDSA P-256 CA ({subject}). Chrome stopped trusting P-256 CAs on March 15, 2027 ({cd}) and shows a full-page warning to visitors. See the steps below to replace it.",
    "El cifrado del tráfico es poscuántico, pero este certificado encadena a una CA ECDSA P-256 ({subject}). Chrome dejó de confiar en las CA P-256 el 15 de marzo de 2027 ({cd}) y muestra una advertencia a página completa a quienes visitan el sitio. Consulta los pasos de abajo para reemplazarlo.",
  ],
  [
    "Browsers that support post-quantum key exchange are protected here, which is the most important step you can take on the open web today. Public WebPKI post-quantum certificates are not available yet. Browsers are targeting Merkle Tree Certificates around 2027. Until then, the steps below can strengthen your current certificate setup.",
    "Los navegadores compatibles con intercambio de claves poscuántico quedan protegidos aquí, que es el paso más importante que se puede dar hoy en la web abierta. Los certificados poscuánticos para la WebPKI pública todavía no están disponibles. Los navegadores apuntan a Merkle Tree Certificates hacia 2027. Hasta entonces, los pasos de abajo pueden fortalecer tu configuración actual de certificados.",
  ],
  [
    "This site negotiates the pre-standard Kyber draft instead of standardized ML-KEM (X25519MLKEM768). Update your TLS termination stack to match current browsers.",
    "Este sitio negocia el borrador de Kyber previo al estándar en lugar de ML-KEM estandarizado (X25519MLKEM768). Actualiza tu stack de terminación TLS para alinearlo con los navegadores actuales.",
  ],
  [
    "Connections use valid TLS 1.3, but still rely on classical key exchange without ML-KEM. Enabling X25519MLKEM768 at your CDN, load balancer, or TLS library is the primary action to take.",
    "Las conexiones usan TLS 1.3 válido, pero todavía dependen de intercambio de claves clásico sin ML-KEM. Habilitar X25519MLKEM768 en tu CDN, balanceador de carga o biblioteca TLS es la acción principal.",
  ],
  [
    "This site does not negotiate TLS 1.3 or post-quantum key exchange. Upgrading the TLS termination layer should be prioritized.",
    "Este sitio no negocia TLS 1.3 ni intercambio de claves poscuántico. Conviene priorizar la actualización de la capa de terminación TLS.",
  ],
  [
    "In addition, this certificate chains to an ECDSA P-256 CA ({subject}), which Chrome stops trusting on March 15, 2027 ({cd}).",
    "Además, este certificado encadena a una CA ECDSA P-256 ({subject}), en la que Chrome deja de confiar el 15 de marzo de 2027 ({cd}).",
  ],
  [
    "In addition, this certificate chains to an ECDSA P-256 CA ({subject}), which Chrome stopped trusting on March 15, 2027 ({cd}).",
    "Además, este certificado encadena a una CA ECDSA P-256 ({subject}), en la que Chrome dejó de confiar el 15 de marzo de 2027 ({cd}).",
  ],

  // --- Traffic pillar ---
  ["Post-quantum active", "Poscuántico activo"],
  ["Legacy PQ draft", "Borrador PQ previo al estándar"],
  ["Classical interim", "Clásico interino"],
  ["Classical 256-bit ECC", "ECC clásico de 256 bits"],
  ["Classical key exchange", "Intercambio de claves clásico"],
  ["No forward secrecy", "Sin forward secrecy"],
  [
    "Browsers that support {group} (current Chrome, Edge, Firefox, and Safari) get post-quantum key exchange here, which protects recorded traffic from known future decryption. Older clients still use classical key exchange.",
    "Los navegadores compatibles con {group} (las versiones actuales de Chrome, Edge, Firefox y Safari) usan aquí intercambio de claves poscuántico, lo que protege el tráfico grabado frente a un descifrado futuro. Los clientes más antiguos siguen usando intercambio de claves clásico.",
  ],
  [
    "Negotiates the pre-standard Kyber draft rather than standardized ML-KEM (X25519MLKEM768). Update your TLS stack to the final NIST standard.",
    "Negocia el borrador de Kyber previo al estándar en lugar de ML-KEM estandarizado (X25519MLKEM768). Actualiza tu stack TLS al estándar final de NIST.",
  ],
  [
    "Uses classical {group} key exchange with no ML-KEM, so traffic recorded today could be decrypted later. Enabling X25519MLKEM768 is the highest-impact fix, and it is usually a setting at your CDN, load balancer, or TLS library.",
    "Usa intercambio de claves clásico {group} sin ML-KEM, por lo que el tráfico grabado hoy podría descifrarse más adelante. Habilitar X25519MLKEM768 es la mejora de mayor impacto y suele ser una opción de configuración en tu CDN, balanceador de carga o biblioteca TLS.",
  ],
  [
    "Provides classical forward secrecy, with no post-quantum key exchange negotiated.",
    "Ofrece forward secrecy clásico, sin negociar intercambio de claves poscuántico.",
  ],
  [
    "Connection lacks forward secrecy and post-quantum key exchange. Upgrade to TLS 1.3 with ML-KEM hybrid key exchange.",
    "La conexión no tiene forward secrecy ni intercambio de claves poscuántico. Actualiza a TLS 1.3 con intercambio de claves híbrido ML-KEM.",
  ],
  ["Key exchange", "Intercambio de claves"],
  ["Protocol", "Protocolo"],
  ["Min TLS version", "Versión mínima de TLS"],
  ["Symmetric cipher", "Cifrado simétrico"],
  ["Forward secrecy", "Forward secrecy"],
  ["TLS 1.2 RSA key exchange", "Intercambio de claves RSA en TLS 1.2"],
  ["Classical", "Clásico"],
  ["Inconclusive (probe timed out)", "No concluyente (la prueba agotó el tiempo)"],
  ["{version} (deprecated)", "{version} (obsoleto)"],
  ["{algorithm} ({bits}-bit)", "{algorithm} ({bits} bits)"],
  ["Enabled", "Habilitado"],
  ["Not enabled", "No habilitado"],
  ["Accepted (non-PFS)", "Aceptado (sin PFS)"],
  ["Disabled", "Deshabilitado"],
  ["Inconclusive", "No concluyente"],

  // --- Certificates pillar ---
  ["Unavailable", "No disponible"],
  ["Inspection failed", "Inspección fallida"],
  ["Untrusted chain", "Cadena no confiable"],
  ["Expired", "Vencido"],
  ["Weak cryptography", "Criptografía débil"],
  ["Chrome distrusts P-256 CA {cd}", "Chrome deja de confiar en la CA P-256 {cd}"],
  ["Untrusted in Chrome (P-256 CA)", "No confiable en Chrome (CA P-256)"],
  ["Post-quantum certified", "Certificación poscuántica"],
  ["PQ leaf / interim intermediate", "Hoja PQ / intermedia interina"],
  ["Strong classical interim", "Clásico fuerte interino"],
  ["PQ leaf / RSA-2048 CA", "Hoja PQ / CA RSA-2048"],
  ["Classical RSA-2048", "RSA-2048 clásico"],
  ["Weakest link: {key} intermediate", "Eslabón más débil: intermedia {key}"],
  ["Classical {key}", "{key} clásico"],
  [
    "The standard TLS certificate handshake did not complete (for example, on a server restricted to legacy TLS 1.0/1.1 or non-standard groups).",
    "El handshake TLS estándar para obtener el certificado no se completó (por ejemplo, en un servidor restringido a TLS 1.0/1.1 o a grupos no estándar).",
  ],
  [
    "Certificate chain failed validation ({err}).",
    "La cadena de certificados no pasó la validación ({err}).",
  ],
  ["The server certificate is expired.", "El certificado del servidor está vencido."],
  [
    "Certificate chain uses weak or deprecated cryptographic parameters (such as RSA < 2048 or SHA-1).",
    "La cadena de certificados usa parámetros criptográficos débiles u obsoletos (como RSA < 2048 o SHA-1).",
  ],
  [
    "This certificate chains to an ECDSA P-256 {role} CA ({subject}). Chrome stops trusting P-256 CA keys on March 15, 2027 ({cd}) and will display a full-page warning to visitors. Replace it with a certificate from a CNSA 1.0 compliant CA (P-384 or RSA-3072+).",
    "Este certificado encadena a una CA {role} ECDSA P-256 ({subject}). Chrome deja de confiar en las claves de CA P-256 el 15 de marzo de 2027 ({cd}) y mostrará una advertencia a página completa a quienes visiten el sitio. Reemplázalo por un certificado de una CA compatible con CNSA 1.0 (P-384 o RSA-3072+).",
  ],
  [
    "This certificate chains to an ECDSA P-256 {role} CA ({subject}). Chrome stopped trusting P-256 CA keys on March 15, 2027 ({cd}) and displays a full-page warning to visitors. Replace it immediately with a certificate from a CNSA 1.0 compliant CA (P-384 or RSA-3072+).",
    "Este certificado encadena a una CA {role} ECDSA P-256 ({subject}). Chrome dejó de confiar en las claves de CA P-256 el 15 de marzo de 2027 ({cd}) y muestra una advertencia a página completa a quienes visitan el sitio. Reemplázalo de inmediato por un certificado de una CA compatible con CNSA 1.0 (P-384 o RSA-3072+).",
  ],
  [
    "The full presented certificate chain uses standardized post-quantum signatures (ML-DSA or SLH-DSA).",
    "Toda la cadena de certificados presentada usa firmas poscuánticas estandarizadas (ML-DSA o SLH-DSA).",
  ],
  [
    "Uses P-384, P-521, or RSA-3072+ across the leaf and intermediate chain, aligning with NSA interim guidance while public WebPKI transitions to Merkle Tree Certificates.",
    "Usa P-384, P-521 o RSA-3072+ en el certificado hoja y en las intermedias, en línea con la guía interina de la NSA mientras la WebPKI pública avanza hacia Merkle Tree Certificates.",
  ],
  [
    "RSA-2048 is the most common certificate type today. NSA guidance prefers RSA-3072 or P-384, and allows 2048-bit only for legacy roots.",
    "RSA-2048 es el tipo de certificado más común hoy. La guía de la NSA prefiere RSA-3072 o P-384 y admite 2048 bits solo para raíces heredadas.",
  ],
  [
    "Although the leaf uses {key}, its intermediate ({subject}) uses {key2}. Authentication is only as strong as the weakest key in the chain.",
    "Aunque el certificado hoja usa {key}, su intermedia ({subject}) usa {key2}. La autenticación es tan fuerte como la clave más débil de la cadena.",
  ],
  [
    "This server certificate uses an ECDSA P-256 leaf key under a non-P-256 CA. While Chrome's March 15, 2027 distrust deadline specifically targets P-256 CAs, Chrome and the NSA advisory strongly encourage migrating server keys off P-256 to P-384 or RSA-3072+.",
    "Este certificado de servidor usa una clave hoja ECDSA P-256 bajo una CA que no es P-256. Si bien la fecha límite de Chrome del 15 de marzo de 2027 apunta específicamente a las CA P-256, Chrome y el aviso de la NSA recomiendan con énfasis migrar las claves de servidor de P-256 a P-384 o RSA-3072+.",
  ],
  [
    "The NSA advisory asks organizations to replace elliptic curves other than P-384 and P-521 (and EdDSA), and independent analysis suggests 256-bit curves are the main concern. If your CA supports it, issue P-384 or RSA-3072 certificates.",
    "El aviso de la NSA pide a las organizaciones reemplazar las curvas elípticas distintas de P-384 y P-521 (y EdDSA), y un análisis independiente sugiere que las curvas de 256 bits son la principal preocupación. Si tu CA lo permite, emite certificados P-384 o RSA-3072.",
  ],
  ["Certificate probe", "Prueba de certificado"],
  ["Could not complete handshake", "No se pudo completar el handshake"],
  ["Leaf public key", "Clave pública de la hoja"],
  ["P-256 root CA", "CA raíz P-256"],
  ["P-256 intermediate", "Intermedia P-256"],
  ["Chrome CA trust", "Confianza de Chrome en la CA"],
  ["Ends today (Mar 15, 2027)", "Termina hoy (15 mar 2027)"],
  ["Ends Mar 15, 2027 ({cd})", "Termina el 15 mar 2027 ({cd})"],
  ["Ended Mar 15, 2027 ({cd})", "Terminó el 15 mar 2027 ({cd})"],
  ["Weakest intermediate", "Intermedia más débil"],
  ["Leaf signature", "Firma de la hoja"],
  ["Validity (rotation proxy)", "Validez (indicador de rotación)"],
  ["{days} days ({remaining}d remaining)", "{days} días (quedan {remaining} d)"],
  ["Chain trust", "Confianza de la cadena"],
  ["Valid ({count} certificates)", "Válida ({count} certificados)"],
  ["Untrusted ({err})", "No confiable ({err})"],
  ["Certificate", "Certificado"],
  ["None presented", "No se presentó ninguno"],

  // --- Recommendations ---
  ["Upgrade to TLS 1.3", "Actualiza a TLS 1.3"],
  [
    "Negotiated {version}. Post-quantum hybrid key exchange (X25519MLKEM768) requires TLS 1.3.",
    "Se negoció {version}. El intercambio de claves híbrido poscuántico (X25519MLKEM768) requiere TLS 1.3.",
  ],
  [
    "Enable X25519MLKEM768 hybrid key exchange",
    "Habilita el intercambio de claves híbrido X25519MLKEM768",
  ],
  [
    "Turn on standardized ML-KEM hybrid TLS 1.3 key exchange (RFC 10024) at your CDN, reverse proxy, or load balancer so browsers that support it get post-quantum key exchange. OpenSSL 3.5+ and Go 1.24+ enable it by default.",
    "Activa el intercambio de claves híbrido ML-KEM estandarizado para TLS 1.3 (RFC 10024) en tu CDN, proxy inverso o balanceador de carga, de modo que los navegadores compatibles usen intercambio de claves poscuántico. OpenSSL 3.5+ y Go 1.24+ lo habilitan por defecto.",
  ],
  [
    "Traffic encryption is post-quantum ready",
    "El cifrado del tráfico ya es poscuántico",
  ],
  [
    "Current browsers send {group} by default, so their connections here are post-quantum.",
    "Los navegadores actuales envían {group} por defecto, por lo que sus conexiones aquí son poscuánticas.",
  ],
  [
    "Disable non-forward-secret RSA key exchange on TLS 1.2",
    "Deshabilita el intercambio de claves RSA sin forward secrecy en TLS 1.2",
  ],
  [
    "This server still accepts static RSA key exchange ({cipher}). Older TLS 1.2 clients that negotiate it lack forward secrecy, leaving recorded traffic decryptable if the server key is ever compromised.",
    "Este servidor todavía acepta intercambio de claves RSA estático ({cipher}). Los clientes TLS 1.2 antiguos que lo negocian no tienen forward secrecy, por lo que el tráfico grabado podría descifrarse si la clave del servidor se ve comprometida.",
  ],
  ["Fix certificate chain trust", "Corrige la confianza de la cadena de certificados"],
  [
    "The certificate chain failed validation ({err}). Serve a complete, valid certificate chain from a trusted CA.",
    "La cadena de certificados no pasó la validación ({err}). Publica una cadena completa y válida emitida por una CA confiable.",
  ],
  ["Renew expired certificate", "Renueva el certificado vencido"],
  [
    "The server leaf certificate is expired and will be rejected by browsers.",
    "El certificado hoja del servidor está vencido y los navegadores lo rechazarán.",
  ],
  ["Replace weak certificate cryptography", "Reemplaza la criptografía débil del certificado"],
  [
    "A certificate in the chain uses weak parameters (such as RSA < 2048 or SHA-1). Reissue with P-384 or RSA-3072+.",
    "Un certificado de la cadena usa parámetros débiles (como RSA < 2048 o SHA-1). Vuelve a emitirlo con P-384 o RSA-3072+.",
  ],
  [
    "Replace P-256 CA certificate before March 15, 2027 ({cd})",
    "Reemplaza el certificado de CA P-256 antes del 15 de marzo de 2027 ({cd})",
  ],
  [
    "Replace distrusted P-256 CA certificate immediately",
    "Reemplaza de inmediato el certificado de CA P-256 no confiable",
  ],
  [
    'Your certificate chains to ECDSA P-256 {role} CA "{subject}". Chrome stops trusting P-256 CA keys on March 15, 2027 ({cd}) and will display a full-page interstitial to visitors. Work with your CA or hosting provider to reissue under a CNSA 1.0 compliant CA (P-384 or RSA-3072+){tail}.',
    'Tu certificado encadena a la CA {role} ECDSA P-256 "{subject}". Chrome deja de confiar en las claves de CA P-256 el 15 de marzo de 2027 ({cd}) y mostrará un aviso a página completa a quienes visiten el sitio. Trabaja con tu CA o proveedor de hosting para volver a emitirlo bajo una CA compatible con CNSA 1.0 (P-384 o RSA-3072+){tail}.',
  ],
  [
    'Your certificate chains to ECDSA P-256 {role} CA "{subject}". Chrome stopped trusting P-256 CA keys on March 15, 2027 ({cd}) and displays a full-page interstitial to visitors. Reissue immediately under a CNSA 1.0 compliant CA (P-384 or RSA-3072+){tail}.',
    'Tu certificado encadena a la CA {role} ECDSA P-256 "{subject}". Chrome dejó de confiar en las claves de CA P-256 el 15 de marzo de 2027 ({cd}) y muestra un aviso a página completa a quienes visitan el sitio. Vuelve a emitirlo de inmediato bajo una CA compatible con CNSA 1.0 (P-384 o RSA-3072+){tail}.',
  ],
  [
    "Move server certificate key off P-256 to P-384 or RSA-3072",
    "Migra la clave del certificado del servidor de P-256 a P-384 o RSA-3072",
  ],
  [
    'Your leaf is {key}, but intermediate "{subject}" uses {key2}. Choose a CA chain whose intermediate is also P-384 or RSA-3072+, and keep issuance automated for Merkle Tree Certificates (Chrome targets 2027).',
    'Tu certificado hoja es {key}, pero la intermedia "{subject}" usa {key2}. Elige una cadena de CA cuya intermedia también sea P-384 o RSA-3072+ y mantén la emisión automatizada de cara a Merkle Tree Certificates (Chrome apunta a 2027).',
  ],
  [
    "While Chrome's March 15, 2027 distrust deadline specifically targets P-256 CAs, Chrome and the NSA advisory strongly encourage migrating server leaf keys off P-256 to P-384 or RSA-3072+. Keep issuance automated for Merkle Tree Certificates (Chrome targets 2027).",
    "Si bien la fecha límite de Chrome del 15 de marzo de 2027 apunta específicamente a las CA P-256, Chrome y el aviso de la NSA recomiendan con énfasis migrar las claves hoja de servidor de P-256 a P-384 o RSA-3072+. Mantén la emisión automatizada de cara a Merkle Tree Certificates (Chrome apunta a 2027).",
  ],
  ["Consider RSA-3072 or P-384 certificates", "Evalúa certificados RSA-3072 o P-384"],
  [
    "Keep issuance automated so you can switch to Merkle Tree Certificates when browsers support them (Chrome targets 2027).",
    "Mantén la emisión automatizada para poder pasar a Merkle Tree Certificates cuando los navegadores los admitan (Chrome apunta a 2027).",
  ],
  ["Strong interim certificate posture", "Postura interina de certificados sólida"],
  [
    "Your leaf and intermediate chain align with NSA interim PKI guidance while browsers prepare Merkle Tree Certificates (targeting 2027).",
    "Tu certificado hoja y tus intermedias están en línea con la guía interina de PKI de la NSA mientras los navegadores preparan Merkle Tree Certificates (con 2027 como objetivo).",
  ],
  [
    "Shorten certificate lifetime to 100 days or less",
    "Reduce la vigencia del certificado a 100 días o menos",
  ],
  [
    "Current certificate validity is {days} days. The CA/Browser Forum maximum is 200 days today and drops to 100 days in March 2027. Automated short-lived certs make algorithm transitions fast.",
    "La validez actual del certificado es de {days} días. El máximo del CA/Browser Forum es de 200 días hoy y baja a 100 días en marzo de 2027. Los certificados de corta duración automatizados agilizan las transiciones de algoritmos.",
  ],
  [
    "Disable deprecated {version} (enforce TLS 1.2 minimum)",
    "Deshabilita {version}, que está obsoleto (exige TLS 1.2 como mínimo)",
  ],
  [
    "TLS 1.0 and 1.1 are deprecated (RFC 8996), and NSA guidance requires TLS 1.3, or TLS 1.2 configured to CNSA 1.0. Old clients that use them get weak, non-post-quantum encryption.",
    "TLS 1.0 y 1.1 están obsoletos (RFC 8996), y la guía de la NSA exige TLS 1.3, o TLS 1.2 configurado según CNSA 1.0. Los clientes antiguos que los usan obtienen un cifrado débil y no poscuántico.",
  ],

  // --- Probe and API errors ---
  [
    "Please enter a valid domain name (e.g. example.com).",
    "Ingresa un nombre de dominio válido (por ejemplo, example.com).",
  ],
  [
    "Please enter a domain name rather than a raw IP address.",
    "Ingresa un nombre de dominio en lugar de una dirección IP.",
  ],
  [
    "Please enter a valid public domain name (e.g. example.com).",
    "Ingresa un nombre de dominio público válido (por ejemplo, example.com).",
  ],
  [
    "Local and internal domains cannot be scanned.",
    "No es posible analizar dominios locales ni internos.",
  ],
  ['Could not resolve DNS for "{host}".', 'No se pudo resolver el DNS de "{host}".'],
  ['No DNS records found for "{host}".', 'No se encontraron registros DNS para "{host}".'],
  [
    '"{host}" resolves to a private or non-routable address.',
    '"{host}" resuelve a una dirección privada o no enrutable.',
  ],
  [
    "The server rejected our handshake because it only supports an unsupported or legacy TLS version.",
    "El servidor rechazó el handshake porque solo admite una versión de TLS heredada o no compatible.",
  ],
  [
    "The server rejected our handshake. It may require cipher suites or signature algorithms we do not offer.",
    "El servidor rechazó el handshake. Es posible que requiera suites de cifrado o algoritmos de firma que no ofrecemos.",
  ],
  [
    "The server did not recognize this hostname over TLS (SNI mismatch).",
    "El servidor no reconoció este nombre de host en TLS (el SNI no coincide).",
  ],
  [
    "The server aborted the TLS handshake with a protocol alert.",
    "El servidor abortó el handshake TLS con una alerta de protocolo.",
  ],
  [
    "Connection refused on port 443. This host may not serve HTTPS.",
    "Conexión rechazada en el puerto 443. Es posible que este host no ofrezca HTTPS.",
  ],
  [
    "Connection timed out on port 443. Please try again.",
    "La conexión al puerto 443 agotó el tiempo de espera. Vuelve a intentarlo.",
  ],
  [
    "The server closed the connection before completing the TLS handshake.",
    "El servidor cerró la conexión antes de completar el handshake TLS.",
  ],
  [
    "Could not complete a TLS handshake with this host on port 443.",
    "No se pudo completar un handshake TLS con este host en el puerto 443.",
  ],
  [
    "Automated requests are blocked. Please run checks from a browser.",
    "Las solicitudes automatizadas están bloqueadas. Ejecuta los chequeos desde un navegador.",
  ],
  ["Missing domain.", "Falta el dominio."],
  ["Unable to scan this domain.", "No se pudo analizar este dominio."],
  ["Failed to inspect domain.", "No se pudo inspeccionar el dominio."],
];

interface CompiledTemplate {
  regex: RegExp;
  names: string[];
  target: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compile([source, target]: [string, string]): CompiledTemplate {
  const names: string[] = [];
  const parts = source.split(/\{(\w+)\}/g);
  let pattern = "";
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      pattern += escapeRegex(part);
    } else {
      names.push(part);
      pattern += part === "tail" ? "(.*?)" : "(.+?)";
    }
  });
  return { regex: new RegExp(`^${pattern}$`, "s"), names, target };
}

const COMPILED = TEMPLATES.map(compile);
const EXACT = new Map(TEMPLATES.filter(([s]) => !s.includes("{")).map(([s, t]) => [s, t]));

const IN_ADDITION_RE = /^(.*?[.!?]) (In addition, this certificate chains to .*)$/s;

function transform(name: string, value: string): string {
  switch (name) {
    case "cd":
      return countdownEs(value);
    case "role":
      return roleEs(value);
    case "tail":
      return value === P256_TAIL_EN ? P256_TAIL_ES : value;
    case "err":
      return translateTextEs(value);
    default:
      return value;
  }
}

/** Translates one engine-emitted string to Spanish; returns it unchanged when unknown. */
export function translateTextEs(text: string): string {
  if (!text) return text;
  const exact = EXACT.get(text);
  if (exact !== undefined) return exact;

  for (const tpl of COMPILED) {
    if (tpl.names.length === 0) continue;
    const match = tpl.regex.exec(text);
    if (!match) continue;
    const values = new Map(tpl.names.map((name, i) => [name, transform(name, match[i + 1])]));
    return tpl.target.replace(/\{(\w+)\}/g, (_, name: string) => values.get(name) ?? "");
  }

  // The overall summary may carry an appended "In addition, ..." sentence.
  const split = IN_ADDITION_RE.exec(text);
  if (split) {
    return `${translateTextEs(split[1])} ${translateTextEs(split[2])}`;
  }
  return text;
}

function translatePillar(pillar: PillarEvaluation): PillarEvaluation {
  return {
    ...pillar,
    label: translateTextEs(pillar.label),
    summary: translateTextEs(pillar.summary),
    checks: pillar.checks.map((check) => ({
      ...check,
      label: translateTextEs(check.label),
      // Monospace values are wire-level identifiers, except the few that carry English words.
      value: translateTextEs(check.value),
    })),
  };
}

/** Returns a copy of the report with every human-readable field translated to Spanish. */
export function translateReportEs(report: SiteScoreReport): SiteScoreReport {
  return {
    ...report,
    verdict: translateTextEs(report.verdict),
    summary: translateTextEs(report.summary),
    traffic: translatePillar(report.traffic),
    certificates: translatePillar(report.certificates),
    recommendations: report.recommendations.map((rec) => ({
      ...rec,
      title: translateTextEs(rec.title),
      detail: translateTextEs(rec.detail),
    })),
  };
}
