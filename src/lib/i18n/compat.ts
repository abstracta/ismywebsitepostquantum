import type { ClientOutcome, ClientProfileId } from "@/lib/compat";
import type { Locale } from "./ui";

// Strings for the handshake compatibility analysis. Placeholders: {group}, {ms}, {n}.
const en = {
  title: "Handshake compatibility and impact",
  body: "See what each generation of clients negotiates with this host, whether a large ClientHello gets through, and what post-quantum key exchange costs in bytes and time.",
  button: "Analyze handshake",
  running: "Analyzing handshake",
  runAgain: "Run again",
  colClient: "Client",
  colResult: "What it negotiates",
  clients: {
    modern: {
      label: "Current browsers",
      hint: "Chrome, Edge, Firefox and Safari, which send a post-quantum key share up front",
    },
    pqNoShare: {
      label: "Post-quantum clients without an upfront key share",
      hint: "They offer X25519MLKEM768 but send only a classical key share",
    },
    tls13Classical: {
      label: "TLS 1.3 without post-quantum",
      hint: "OpenSSL before 3.5, Go before 1.24 and browsers released before 2024",
    },
    tls12: {
      label: "TLS 1.2 only",
      hint: "Android 9 and earlier, legacy runtimes and devices",
    },
  } satisfies Record<ClientProfileId, { label: string; hint: string }>,
  outcomes: {
    pq: "Post-quantum",
    "pq-retry": "Post-quantum, one extra round trip",
    classical: "Classical",
    "classical-retry": "Classical, one extra round trip",
    tls12: "Connects with TLS 1.2 (classical)",
    rejected: "Cannot connect",
    inconclusive: "Inconclusive",
  } satisfies Record<ClientOutcome, string>,
  findingsTitle: "What it means",
  pqDirect:
    "Current browsers get post-quantum key exchange ({group}) without an extra round trip.",
  pqAfterRetry:
    "Current browsers get post-quantum key exchange ({group}) only after the server asks them to retry, which adds one round trip to every new connection.",
  pqMissing:
    "The server stays on classical key exchange even when the client offers post-quantum. Traffic recorded today can be decrypted later.",
  retryEnforced:
    "The server prefers post-quantum. A client that offers {group} without sending its key share is asked to retry (HelloRetryRequest), which adds one round trip, about {ms} ms from our scanner, to each new connection.",
  retryNotEnforced:
    "The server uses whichever key share the client sends first. Clients that offer post-quantum without sending its key share up front stay on classical key exchange.",
  splitAccepted:
    "A ClientHello delivered in two TCP segments is accepted. The post-quantum key share makes the ClientHello larger than one packet, which some firewalls and load balancers mishandle.",
  splitRejected:
    "A ClientHello delivered in two TCP segments got no ServerHello, while the same ClientHello in one segment did. Browsers with post-quantum key exchange send a ClientHello that spans two packets, so review the firewalls, load balancers and inspection devices in front of this host.",
  splitInconclusive: "The fragmented ClientHello test was inconclusive. Run the analysis again.",
  legacyOk:
    "Clients without post-quantum support still connect with classical key exchange, so post-quantum does not leave them out.",
  tls12Rejected:
    "TLS 1.2-only clients cannot connect. This host requires TLS 1.3, so confirm that no integration depends on older clients.",
  tls13ClassicalRejected:
    "TLS 1.3 clients without post-quantum support cannot connect. Confirm that this is intended before relying on it.",
  mlkem1024Accepted:
    "The server also accepts {group}, the ML-KEM-1024 level that CNSA 2.0 requires.",
  mlkem1024Rejected:
    "ML-KEM-1024 groups, the level that CNSA 2.0 requires, are not accepted. Browsers use X25519MLKEM768 today.",
  impactTitle: "Impact of the post-quantum handshake",
  impactClientHello: "ClientHello size",
  impactServerShare: "Server key share",
  impactTime: "Time to ServerHello",
  impactRoundTrip: "Network round trip",
  bytes: "{n} bytes",
  versus: "{pq} post-quantum, {classical} classical",
  timeVersus: "{pq} ms post-quantum, {classical} ms classical (median of {n})",
  timeSameKex:
    "{pq} ms with the large ClientHello, {classical} ms with the small one (median of {n})",
  timeUnavailable: "Not measured",
  ms: "{n} ms",
  note: "Measured from our scanner on new connections to the public address of this host. Times depend on where each visitor is and are indicative. The analysis does not cover proxies or firewalls on the client's side, and it does not change the score.",
};

export type CompatStrings = typeof en;

const es: CompatStrings = {
  title: "Compatibilidad e impacto del handshake",
  body: "Consulta qué negocia con este host cada generación de clientes, si un ClientHello grande llega a destino y cuánto cuesta el intercambio de claves poscuántico en bytes y en tiempo.",
  button: "Analizar handshake",
  running: "Analizando handshake",
  runAgain: "Volver a ejecutar",
  colClient: "Cliente",
  colResult: "Qué negocia",
  clients: {
    modern: {
      label: "Navegadores actuales",
      hint: "Chrome, Edge, Firefox y Safari, que envían la clave poscuántica desde el primer mensaje",
    },
    pqNoShare: {
      label: "Clientes poscuánticos que no envían la clave de entrada",
      hint: "Ofrecen X25519MLKEM768, pero solo envían una clave clásica",
    },
    tls13Classical: {
      label: "TLS 1.3 sin poscuántico",
      hint: "OpenSSL anterior a 3.5, Go anterior a 1.24 y navegadores publicados antes de 2024",
    },
    tls12: {
      label: "Solo TLS 1.2",
      hint: "Android 9 y anteriores, entornos de ejecución y dispositivos antiguos",
    },
  },
  outcomes: {
    pq: "Poscuántico",
    "pq-retry": "Poscuántico, con una ida y vuelta adicional",
    classical: "Clásico",
    "classical-retry": "Clásico, con una ida y vuelta adicional",
    tls12: "Conecta con TLS 1.2 (clásico)",
    rejected: "No puede conectarse",
    inconclusive: "No concluyente",
  },
  findingsTitle: "Qué significa",
  pqDirect:
    "Los navegadores actuales obtienen intercambio de claves poscuántico ({group}) sin una ida y vuelta adicional.",
  pqAfterRetry:
    "Los navegadores actuales obtienen intercambio de claves poscuántico ({group}) solo después de que el servidor les pide reintentar, lo que suma una ida y vuelta a cada conexión nueva.",
  pqMissing:
    "El servidor se queda en intercambio de claves clásico aunque el cliente ofrezca poscuántico. El tráfico grabado hoy puede descifrarse más adelante.",
  retryEnforced:
    "El servidor prefiere poscuántico. A un cliente que ofrece {group} sin enviar su clave le pide reintentar (HelloRetryRequest), lo que suma una ida y vuelta, unos {ms} ms desde nuestro escáner, a cada conexión nueva.",
  retryNotEnforced:
    "El servidor usa la primera clave que envía el cliente. Los clientes que ofrecen poscuántico sin enviar su clave de entrada se quedan en intercambio de claves clásico.",
  splitAccepted:
    "Un ClientHello entregado en dos segmentos TCP es aceptado. La clave poscuántica hace que el ClientHello no entre en un solo paquete, algo que algunos firewalls y balanceadores de carga manejan mal.",
  splitRejected:
    "Un ClientHello entregado en dos segmentos TCP no obtuvo ServerHello, mientras que el mismo ClientHello en un solo segmento sí. Los navegadores con intercambio de claves poscuántico envían un ClientHello que ocupa dos paquetes, por lo que conviene revisar los firewalls, balanceadores de carga y equipos de inspección que están delante de este host.",
  splitInconclusive:
    "La prueba del ClientHello fragmentado no fue concluyente. Ejecuta el análisis de nuevo.",
  legacyOk:
    "Los clientes sin soporte poscuántico se siguen conectando con intercambio de claves clásico, por lo que el poscuántico no los deja fuera.",
  tls12Rejected:
    "Los clientes que solo admiten TLS 1.2 no pueden conectarse. Este host exige TLS 1.3, por lo que conviene confirmar que ninguna integración depende de clientes más antiguos.",
  tls13ClassicalRejected:
    "Los clientes TLS 1.3 sin soporte poscuántico no pueden conectarse. Confirma que es lo esperado antes de depender de ello.",
  mlkem1024Accepted:
    "El servidor también acepta {group}, el nivel ML-KEM-1024 que exige CNSA 2.0.",
  mlkem1024Rejected:
    "No acepta grupos ML-KEM-1024, el nivel que exige CNSA 2.0. Los navegadores usan hoy X25519MLKEM768.",
  impactTitle: "Impacto del handshake poscuántico",
  impactClientHello: "Tamaño del ClientHello",
  impactServerShare: "Clave del servidor",
  impactTime: "Tiempo hasta el ServerHello",
  impactRoundTrip: "Ida y vuelta de red",
  bytes: "{n} bytes",
  versus: "{pq} poscuántico, {classical} clásico",
  timeVersus: "{pq} ms poscuántico, {classical} ms clásico (mediana de {n})",
  timeSameKex:
    "{pq} ms con el ClientHello grande, {classical} ms con el pequeño (mediana de {n})",
  timeUnavailable: "Sin medición",
  ms: "{n} ms",
  note: "Medido desde nuestro escáner en conexiones nuevas a la dirección pública de este host. Los tiempos dependen de la ubicación de cada visitante y son orientativos. El análisis no cubre proxies ni firewalls del lado del cliente y no modifica el puntaje.",
};

const pt: CompatStrings = {
  title: "Compatibilidade e impacto do handshake",
  body: "Veja o que cada geração de clientes negocia com este host, se um ClientHello grande chega ao destino e quanto custa a troca de chaves pós-quântica em bytes e em tempo.",
  button: "Analisar handshake",
  running: "Analisando handshake",
  runAgain: "Executar novamente",
  colClient: "Cliente",
  colResult: "O que negocia",
  clients: {
    modern: {
      label: "Navegadores atuais",
      hint: "Chrome, Edge, Firefox e Safari, que enviam a chave pós-quântica já na primeira mensagem",
    },
    pqNoShare: {
      label: "Clientes pós-quânticos que não enviam a chave de início",
      hint: "Oferecem X25519MLKEM768, mas enviam apenas uma chave clássica",
    },
    tls13Classical: {
      label: "TLS 1.3 sem pós-quântico",
      hint: "OpenSSL anterior à 3.5, Go anterior à 1.24 e navegadores lançados antes de 2024",
    },
    tls12: {
      label: "Somente TLS 1.2",
      hint: "Android 9 e anteriores, ambientes de execução e dispositivos antigos",
    },
  },
  outcomes: {
    pq: "Pós-quântico",
    "pq-retry": "Pós-quântico, com uma ida e volta adicional",
    classical: "Clássico",
    "classical-retry": "Clássico, com uma ida e volta adicional",
    tls12: "Conecta com TLS 1.2 (clássico)",
    rejected: "Não consegue se conectar",
    inconclusive: "Inconclusivo",
  },
  findingsTitle: "O que significa",
  pqDirect:
    "Os navegadores atuais obtêm troca de chaves pós-quântica ({group}) sem uma ida e volta adicional.",
  pqAfterRetry:
    "Os navegadores atuais obtêm troca de chaves pós-quântica ({group}) somente depois que o servidor pede uma nova tentativa, o que acrescenta uma ida e volta a cada conexão nova.",
  pqMissing:
    "O servidor permanece na troca de chaves clássica mesmo quando o cliente oferece pós-quântico. O tráfego gravado hoje pode ser decifrado mais adiante.",
  retryEnforced:
    "O servidor prefere pós-quântico. A um cliente que oferece {group} sem enviar sua chave, ele pede uma nova tentativa (HelloRetryRequest), o que acrescenta uma ida e volta, cerca de {ms} ms a partir do nosso scanner, a cada conexão nova.",
  retryNotEnforced:
    "O servidor usa a primeira chave que o cliente envia. Os clientes que oferecem pós-quântico sem enviar sua chave de início permanecem na troca de chaves clássica.",
  splitAccepted:
    "Um ClientHello entregue em dois segmentos TCP é aceito. A chave pós-quântica faz com que o ClientHello não caiba em um único pacote, algo que alguns firewalls e balanceadores de carga tratam mal.",
  splitRejected:
    "Um ClientHello entregue em dois segmentos TCP não obteve ServerHello, enquanto o mesmo ClientHello em um único segmento obteve. Os navegadores com troca de chaves pós-quântica enviam um ClientHello que ocupa dois pacotes, portanto convém revisar os firewalls, balanceadores de carga e equipamentos de inspeção que ficam na frente deste host.",
  splitInconclusive:
    "O teste do ClientHello fragmentado foi inconclusivo. Execute a análise novamente.",
  legacyOk:
    "Os clientes sem suporte pós-quântico continuam se conectando com troca de chaves clássica, portanto o pós-quântico não os deixa de fora.",
  tls12Rejected:
    "Os clientes que só aceitam TLS 1.2 não conseguem se conectar. Este host exige TLS 1.3, portanto convém confirmar que nenhuma integração depende de clientes mais antigos.",
  tls13ClassicalRejected:
    "Os clientes TLS 1.3 sem suporte pós-quântico não conseguem se conectar. Confirme que isso é o esperado antes de depender disso.",
  mlkem1024Accepted:
    "O servidor também aceita {group}, o nível ML-KEM-1024 exigido pela CNSA 2.0.",
  mlkem1024Rejected:
    "Não aceita grupos ML-KEM-1024, o nível exigido pela CNSA 2.0. Os navegadores usam hoje X25519MLKEM768.",
  impactTitle: "Impacto do handshake pós-quântico",
  impactClientHello: "Tamanho do ClientHello",
  impactServerShare: "Chave do servidor",
  impactTime: "Tempo até o ServerHello",
  impactRoundTrip: "Ida e volta de rede",
  bytes: "{n} bytes",
  versus: "{pq} pós-quântico, {classical} clássico",
  timeVersus: "{pq} ms pós-quântico, {classical} ms clássico (mediana de {n})",
  timeSameKex:
    "{pq} ms com o ClientHello grande, {classical} ms com o pequeno (mediana de {n})",
  timeUnavailable: "Sem medição",
  ms: "{n} ms",
  note: "Medido a partir do nosso scanner em conexões novas ao endereço público deste host. Os tempos dependem da localização de cada visitante e são indicativos. A análise não cobre proxies nem firewalls do lado do cliente e não altera a pontuação.",
};

export const COMPAT_UI: Record<Locale, CompatStrings> = { en, es, pt };
