import type { ReportLocale } from "@/lib/i18n/report";

// Portuguese templates for engine-emitted report strings. See report.ts for how they are applied.
// Keep the English source strings identical to the ones in report-es.ts.

function countdown(value: string): string {
  let m = value.match(/^in (\d+) days$/);
  if (m) return `em ${m[1]} dias`;
  if (value === "tomorrow") return "amanhã";
  if (value === "today") return "hoje";
  if (value === "1 day ago") return "há 1 dia";
  m = value.match(/^(\d+) days ago$/);
  if (m) return `há ${m[1]} dias`;
  return value;
}

function role(value: string): string {
  if (value === "intermediate") return "intermediária";
  if (value === "root") return "raiz";
  return value;
}

const TEMPLATES: [string, string][] = [
  [
    "Fully post-quantum",
    "Totalmente pós-quântico",
  ],
  [
    "Post-quantum traffic, P-256 CA losing Chrome trust",
    "Tráfego pós-quântico, CA P-256 prestes a perder a confiança do Chrome",
  ],
  [
    "Post-quantum traffic, P-256 CA untrusted in Chrome",
    "Tráfego pós-quântico, CA P-256 não confiável no Chrome",
  ],
  [
    "Post-quantum traffic, classical certificates",
    "Tráfego pós-quântico, certificados clássicos",
  ],
  [
    "Legacy post-quantum draft",
    "Rascunho pós-quântico anterior ao padrão",
  ],
  [
    "Classical TLS only (not yet post-quantum)",
    "Apenas TLS clássico (ainda não pós-quântico)",
  ],
  [
    "Legacy TLS stack",
    "Stack TLS legado",
  ],
  [
    "Both traffic encryption and certificate authentication use standardized post-quantum cryptography.",
    "Tanto a criptografia do tráfego quanto a autenticação por certificados usam criptografia pós-quântica padronizada.",
  ],
  [
    "Traffic encryption is post-quantum, but this certificate chains to an ECDSA P-256 CA ({subject}). Chrome stops trusting P-256 CAs on March 15, 2027 ({cd}) and will show a full-page warning to visitors. See the steps below to replace it.",
    "A criptografia do tráfego é pós-quântica, mas este certificado encadeia a uma CA ECDSA P-256 ({subject}). O Chrome deixa de confiar nas CAs P-256 em 15 de março de 2027 ({cd}) e exibirá um aviso de página inteira a quem visitar o site. Consulte os passos abaixo para substituí-lo.",
  ],
  [
    "Traffic encryption is post-quantum, but this certificate chains to an ECDSA P-256 CA ({subject}). Chrome stopped trusting P-256 CAs on March 15, 2027 ({cd}) and shows a full-page warning to visitors. See the steps below to replace it.",
    "A criptografia do tráfego é pós-quântica, mas este certificado encadeia a uma CA ECDSA P-256 ({subject}). O Chrome deixou de confiar nas CAs P-256 em 15 de março de 2027 ({cd}) e exibe um aviso de página inteira a quem visita o site. Consulte os passos abaixo para substituí-lo.",
  ],
  [
    "Browsers that support post-quantum key exchange are protected here, which is the most important step you can take on the open web today. Public WebPKI post-quantum certificates are not available yet. Browsers are targeting Merkle Tree Certificates around 2027. Until then, the steps below can strengthen your current certificate setup.",
    "Os navegadores compatíveis com troca de chaves pós-quântica ficam protegidos aqui, que é o passo mais importante que se pode dar hoje na web aberta. Os certificados pós-quânticos para a WebPKI pública ainda não estão disponíveis. Os navegadores miram Merkle Tree Certificates por volta de 2027. Até lá, os passos abaixo podem fortalecer sua configuração atual de certificados.",
  ],
  [
    "This site negotiates the pre-standard Kyber draft instead of standardized ML-KEM (X25519MLKEM768). Update your TLS termination stack to match current browsers.",
    "Este site negocia o rascunho do Kyber anterior ao padrão em vez do ML-KEM padronizado (X25519MLKEM768). Atualize seu stack de terminação TLS para alinhá-lo aos navegadores atuais.",
  ],
  [
    "Connections use valid TLS 1.3, but still rely on classical key exchange without ML-KEM. Enabling X25519MLKEM768 at your CDN, load balancer, or TLS library is the primary action to take.",
    "As conexões usam TLS 1.3 válido, mas ainda dependem de troca de chaves clássica sem ML-KEM. Habilitar X25519MLKEM768 em sua CDN, balanceador de carga ou biblioteca TLS é a ação principal.",
  ],
  [
    "This site does not negotiate TLS 1.3 or post-quantum key exchange. Upgrading the TLS termination layer should be prioritized.",
    "Este site não negocia TLS 1.3 nem troca de chaves pós-quântica. Convém priorizar a atualização da camada de terminação TLS.",
  ],
  [
    "In addition, this certificate chains to an ECDSA P-256 CA ({subject}), which Chrome stops trusting on March 15, 2027 ({cd}).",
    "Além disso, este certificado encadeia a uma CA ECDSA P-256 ({subject}), na qual o Chrome deixa de confiar em 15 de março de 2027 ({cd}).",
  ],
  [
    "In addition, this certificate chains to an ECDSA P-256 CA ({subject}), which Chrome stopped trusting on March 15, 2027 ({cd}).",
    "Além disso, este certificado encadeia a uma CA ECDSA P-256 ({subject}), na qual o Chrome deixou de confiar em 15 de março de 2027 ({cd}).",
  ],
  [
    "Post-quantum active",
    "Pós-quântico ativo",
  ],
  [
    "Legacy PQ draft",
    "Rascunho PQ anterior ao padrão",
  ],
  [
    "Classical interim",
    "Clássico interino",
  ],
  [
    "Classical 256-bit ECC",
    "ECC clássico de 256 bits",
  ],
  [
    "Classical key exchange",
    "Troca de chaves clássica",
  ],
  [
    "No forward secrecy",
    "Sem forward secrecy",
  ],
  [
    "Browsers that support {group} (current Chrome, Edge, Firefox, and Safari) get post-quantum key exchange here, which protects recorded traffic from known future decryption. Older clients still use classical key exchange.",
    "Os navegadores compatíveis com {group} (as versões atuais do Chrome, Edge, Firefox e Safari) usam aqui troca de chaves pós-quântica, o que protege o tráfego gravado contra uma decifração futura. Os clientes mais antigos continuam usando troca de chaves clássica.",
  ],
  [
    "Negotiates the pre-standard Kyber draft rather than standardized ML-KEM (X25519MLKEM768). Update your TLS stack to the final NIST standard.",
    "Negocia o rascunho do Kyber anterior ao padrão em vez do ML-KEM padronizado (X25519MLKEM768). Atualize seu stack TLS para o padrão final do NIST.",
  ],
  [
    "Uses classical {group} key exchange with no ML-KEM, so traffic recorded today could be decrypted later. Enabling X25519MLKEM768 is the highest-impact fix, and it is usually a setting at your CDN, load balancer, or TLS library.",
    "Usa troca de chaves clássica {group} sem ML-KEM, de modo que o tráfego gravado hoje poderia ser decifrado mais adiante. Habilitar X25519MLKEM768 é a melhoria de maior impacto e costuma ser uma opção de configuração em sua CDN, balanceador de carga ou biblioteca TLS.",
  ],
  [
    "Provides classical forward secrecy, with no post-quantum key exchange negotiated.",
    "Oferece forward secrecy clássico, sem negociar troca de chaves pós-quântica.",
  ],
  [
    "Connection lacks forward secrecy and post-quantum key exchange. Upgrade to TLS 1.3 with ML-KEM hybrid key exchange.",
    "A conexão não tem forward secrecy nem troca de chaves pós-quântica. Atualize para TLS 1.3 com troca de chaves híbrida ML-KEM.",
  ],
  [
    "Key exchange",
    "Troca de chaves",
  ],
  [
    "Protocol",
    "Protocolo",
  ],
  [
    "Min TLS version",
    "Versão mínima de TLS",
  ],
  [
    "Symmetric cipher",
    "Cifra simétrica",
  ],
  [
    "Forward secrecy",
    "Forward secrecy",
  ],
  [
    "TLS 1.2 RSA key exchange",
    "Troca de chaves RSA em TLS 1.2",
  ],
  [
    "Classical",
    "Clássico",
  ],
  [
    "Inconclusive (probe timed out)",
    "Inconclusivo (o teste excedeu o tempo)",
  ],
  [
    "{version} (deprecated)",
    "{version} (obsoleto)",
  ],
  [
    "{algorithm} ({bits}-bit)",
    "{algorithm} ({bits} bits)",
  ],
  [
    "Enabled",
    "Habilitado",
  ],
  [
    "Not enabled",
    "Não habilitado",
  ],
  [
    "Accepted (non-PFS)",
    "Aceito (sem PFS)",
  ],
  [
    "Disabled",
    "Desabilitado",
  ],
  [
    "Inconclusive",
    "Inconclusivo",
  ],
  [
    "Unavailable",
    "Indisponível",
  ],
  [
    "Inspection failed",
    "Inspeção falhou",
  ],
  [
    "Untrusted chain",
    "Cadeia não confiável",
  ],
  [
    "Expired",
    "Expirado",
  ],
  [
    "Weak cryptography",
    "Criptografia fraca",
  ],
  [
    "Chrome distrusts P-256 CA {cd}",
    "O Chrome deixa de confiar na CA P-256 {cd}",
  ],
  [
    "Untrusted in Chrome (P-256 CA)",
    "Não confiável no Chrome (CA P-256)",
  ],
  [
    "Post-quantum certified",
    "Certificação pós-quântica",
  ],
  [
    "PQ leaf / interim intermediate",
    "Folha PQ / intermediária interina",
  ],
  [
    "Strong classical interim",
    "Clássico forte interino",
  ],
  [
    "PQ leaf / RSA-2048 CA",
    "Folha PQ / CA RSA-2048",
  ],
  [
    "Classical RSA-2048",
    "RSA-2048 clássico",
  ],
  [
    "Weakest link: {key} intermediate",
    "Elo mais fraco: intermediária {key}",
  ],
  [
    "Classical {key}",
    "{key} clássico",
  ],
  [
    "The standard TLS certificate handshake did not complete (for example, on a server restricted to legacy TLS 1.0/1.1 or non-standard groups).",
    "O handshake TLS padrão para obter o certificado não foi concluído (por exemplo, em um servidor restrito a TLS 1.0/1.1 ou a grupos não padronizados).",
  ],
  [
    "Certificate chain failed validation ({err}).",
    "A cadeia de certificados não passou na validação ({err}).",
  ],
  [
    "The server certificate is expired.",
    "O certificado do servidor está expirado.",
  ],
  [
    "Certificate chain uses weak or deprecated cryptographic parameters (such as RSA < 2048 or SHA-1).",
    "A cadeia de certificados usa parâmetros criptográficos fracos ou obsoletos (como RSA < 2048 ou SHA-1).",
  ],
  [
    "This certificate chains to an ECDSA P-256 {role} CA ({subject}). Chrome stops trusting P-256 CA keys on March 15, 2027 ({cd}) and will display a full-page warning to visitors. Replace it with a certificate from a CNSA 1.0 compliant CA (P-384 or RSA-3072+).",
    "Este certificado encadeia a uma CA {role} ECDSA P-256 ({subject}). O Chrome deixa de confiar nas chaves de CA P-256 em 15 de março de 2027 ({cd}) e exibirá um aviso de página inteira a quem visitar o site. Substitua-o por um certificado de uma CA compatível com CNSA 1.0 (P-384 ou RSA-3072+).",
  ],
  [
    "This certificate chains to an ECDSA P-256 {role} CA ({subject}). Chrome stopped trusting P-256 CA keys on March 15, 2027 ({cd}) and displays a full-page warning to visitors. Replace it immediately with a certificate from a CNSA 1.0 compliant CA (P-384 or RSA-3072+).",
    "Este certificado encadeia a uma CA {role} ECDSA P-256 ({subject}). O Chrome deixou de confiar nas chaves de CA P-256 em 15 de março de 2027 ({cd}) e exibe um aviso de página inteira a quem visita o site. Substitua-o imediatamente por um certificado de uma CA compatível com CNSA 1.0 (P-384 ou RSA-3072+).",
  ],
  [
    "The full presented certificate chain uses standardized post-quantum signatures (ML-DSA or SLH-DSA).",
    "Toda a cadeia de certificados apresentada usa assinaturas pós-quânticas padronizadas (ML-DSA ou SLH-DSA).",
  ],
  [
    "Uses P-384, P-521, or RSA-3072+ across the leaf and intermediate chain, aligning with NSA interim guidance while public WebPKI transitions to Merkle Tree Certificates.",
    "Usa P-384, P-521 ou RSA-3072+ no certificado folha e nas intermediárias, em linha com a orientação interina da NSA enquanto a WebPKI pública avança para Merkle Tree Certificates.",
  ],
  [
    "RSA-2048 is the most common certificate type today. NSA guidance prefers RSA-3072 or P-384, and allows 2048-bit only for legacy roots.",
    "RSA-2048 é o tipo de certificado mais comum hoje. A orientação da NSA prefere RSA-3072 ou P-384 e admite 2048 bits apenas para raízes legadas.",
  ],
  [
    "Although the leaf uses {key}, its intermediate ({subject}) uses {key2}. Authentication is only as strong as the weakest key in the chain.",
    "Embora o certificado folha use {key}, sua intermediária ({subject}) usa {key2}. A autenticação é tão forte quanto a chave mais fraca da cadeia.",
  ],
  [
    "This server certificate uses an ECDSA P-256 leaf key under a non-P-256 CA. While Chrome's March 15, 2027 distrust deadline specifically targets P-256 CAs, Chrome and the NSA advisory strongly encourage migrating server keys off P-256 to P-384 or RSA-3072+.",
    "Este certificado de servidor usa uma chave folha ECDSA P-256 sob uma CA que não é P-256. Embora o prazo do Chrome de 15 de março de 2027 mire especificamente as CAs P-256, o Chrome e o aviso da NSA recomendam fortemente migrar as chaves de servidor de P-256 para P-384 ou RSA-3072+.",
  ],
  [
    "The NSA advisory asks organizations to replace elliptic curves other than P-384 and P-521 (and EdDSA), and independent analysis suggests 256-bit curves are the main concern. If your CA supports it, issue P-384 or RSA-3072 certificates.",
    "O aviso da NSA pede às organizações que substituam as curvas elípticas diferentes de P-384 e P-521 (e EdDSA), e uma análise independente sugere que as curvas de 256 bits são a principal preocupação. Se sua CA permitir, emita certificados P-384 ou RSA-3072.",
  ],
  [
    "Certificate probe",
    "Teste de certificado",
  ],
  [
    "Could not complete handshake",
    "Não foi possível concluir o handshake",
  ],
  [
    "Leaf public key",
    "Chave pública da folha",
  ],
  [
    "P-256 root CA",
    "CA raiz P-256",
  ],
  [
    "P-256 intermediate",
    "Intermediária P-256",
  ],
  [
    "Chrome CA trust",
    "Confiança do Chrome na CA",
  ],
  [
    "Ends today (Mar 15, 2027)",
    "Termina hoje (15 mar 2027)",
  ],
  [
    "Ends Mar 15, 2027 ({cd})",
    "Termina em 15 mar 2027 ({cd})",
  ],
  [
    "Ended Mar 15, 2027 ({cd})",
    "Terminou em 15 mar 2027 ({cd})",
  ],
  [
    "Weakest intermediate",
    "Intermediária mais fraca",
  ],
  [
    "Leaf signature",
    "Assinatura da folha",
  ],
  [
    "Validity (rotation proxy)",
    "Validade (indicador de rotação)",
  ],
  [
    "{days} days ({remaining}d remaining)",
    "{days} dias (restam {remaining} d)",
  ],
  [
    "Chain trust",
    "Confiança da cadeia",
  ],
  [
    "Valid ({count} certificates)",
    "Válida ({count} certificados)",
  ],
  [
    "Untrusted ({err})",
    "Não confiável ({err})",
  ],
  [
    "Certificate",
    "Certificado",
  ],
  [
    "None presented",
    "Nenhum apresentado",
  ],
  [
    "Upgrade to TLS 1.3",
    "Atualize para TLS 1.3",
  ],
  [
    "Negotiated {version}. Post-quantum hybrid key exchange (X25519MLKEM768) requires TLS 1.3.",
    "Foi negociado {version}. A troca de chaves híbrida pós-quântica (X25519MLKEM768) requer TLS 1.3.",
  ],
  [
    "Enable X25519MLKEM768 hybrid key exchange",
    "Habilite a troca de chaves híbrida X25519MLKEM768",
  ],
  [
    "Turn on standardized ML-KEM hybrid TLS 1.3 key exchange (RFC 10024) at your CDN, reverse proxy, or load balancer so browsers that support it get post-quantum key exchange. OpenSSL 3.5+ and Go 1.24+ enable it by default.",
    "Ative a troca de chaves híbrida ML-KEM padronizada para TLS 1.3 (RFC 10024) em sua CDN, proxy reverso ou balanceador de carga, de modo que os navegadores compatíveis usem troca de chaves pós-quântica. OpenSSL 3.5+ e Go 1.24+ a habilitam por padrão.",
  ],
  [
    "Traffic encryption is post-quantum ready",
    "A criptografia do tráfego já é pós-quântica",
  ],
  [
    "Current browsers send {group} by default, so their connections here are post-quantum.",
    "Os navegadores atuais enviam {group} por padrão, de modo que suas conexões aqui são pós-quânticas.",
  ],
  [
    "Disable non-forward-secret RSA key exchange on TLS 1.2",
    "Desabilite a troca de chaves RSA sem forward secrecy em TLS 1.2",
  ],
  [
    "This server still accepts static RSA key exchange ({cipher}). Older TLS 1.2 clients that negotiate it lack forward secrecy, leaving recorded traffic decryptable if the server key is ever compromised.",
    "Este servidor ainda aceita troca de chaves RSA estática ({cipher}). Os clientes TLS 1.2 antigos que a negociam não têm forward secrecy, de modo que o tráfego gravado poderia ser decifrado se a chave do servidor for comprometida.",
  ],
  [
    "Fix certificate chain trust",
    "Corrija a confiança da cadeia de certificados",
  ],
  [
    "The certificate chain failed validation ({err}). Serve a complete, valid certificate chain from a trusted CA.",
    "A cadeia de certificados não passou na validação ({err}). Publique uma cadeia completa e válida emitida por uma CA confiável.",
  ],
  [
    "Renew expired certificate",
    "Renove o certificado expirado",
  ],
  [
    "The server leaf certificate is expired and will be rejected by browsers.",
    "O certificado folha do servidor está expirado e os navegadores vão rejeitá-lo.",
  ],
  [
    "Replace weak certificate cryptography",
    "Substitua a criptografia fraca do certificado",
  ],
  [
    "A certificate in the chain uses weak parameters (such as RSA < 2048 or SHA-1). Reissue with P-384 or RSA-3072+.",
    "Um certificado da cadeia usa parâmetros fracos (como RSA < 2048 ou SHA-1). Emita-o novamente com P-384 ou RSA-3072+.",
  ],
  [
    "Replace P-256 CA certificate before March 15, 2027 ({cd})",
    "Substitua o certificado de CA P-256 antes de 15 de março de 2027 ({cd})",
  ],
  [
    "Replace distrusted P-256 CA certificate immediately",
    "Substitua imediatamente o certificado de CA P-256 não confiável",
  ],
  [
    "Your certificate chains to ECDSA P-256 {role} CA \"{subject}\". Chrome stops trusting P-256 CA keys on March 15, 2027 ({cd}) and will display a full-page interstitial to visitors. Work with your CA or hosting provider to reissue under a CNSA 1.0 compliant CA (P-384 or RSA-3072+){tail}.",
    "Seu certificado encadeia à CA {role} ECDSA P-256 \"{subject}\". O Chrome deixa de confiar nas chaves de CA P-256 em 15 de março de 2027 ({cd}) e exibirá um aviso de página inteira a quem visitar o site. Trabalhe com sua CA ou provedor de hospedagem para emiti-lo novamente sob uma CA compatível com CNSA 1.0 (P-384 ou RSA-3072+){tail}.",
  ],
  [
    "Your certificate chains to ECDSA P-256 {role} CA \"{subject}\". Chrome stopped trusting P-256 CA keys on March 15, 2027 ({cd}) and displays a full-page interstitial to visitors. Reissue immediately under a CNSA 1.0 compliant CA (P-384 or RSA-3072+){tail}.",
    "Seu certificado encadeia à CA {role} ECDSA P-256 \"{subject}\". O Chrome deixou de confiar nas chaves de CA P-256 em 15 de março de 2027 ({cd}) e exibe um aviso de página inteira a quem visita o site. Emita-o novamente de imediato sob uma CA compatível com CNSA 1.0 (P-384 ou RSA-3072+){tail}.",
  ],
  [
    "Move server certificate key off P-256 to P-384 or RSA-3072",
    "Migre a chave do certificado do servidor de P-256 para P-384 ou RSA-3072",
  ],
  [
    "Your leaf is {key}, but intermediate \"{subject}\" uses {key2}. Choose a CA chain whose intermediate is also P-384 or RSA-3072+, and keep issuance automated for Merkle Tree Certificates (Chrome targets 2027).",
    "Seu certificado folha é {key}, mas a intermediária \"{subject}\" usa {key2}. Escolha uma cadeia de CA cuja intermediária também seja P-384 ou RSA-3072+ e mantenha a emissão automatizada com vistas a Merkle Tree Certificates (o Chrome mira 2027).",
  ],
  [
    "While Chrome's March 15, 2027 distrust deadline specifically targets P-256 CAs, Chrome and the NSA advisory strongly encourage migrating server leaf keys off P-256 to P-384 or RSA-3072+. Keep issuance automated for Merkle Tree Certificates (Chrome targets 2027).",
    "Embora o prazo do Chrome de 15 de março de 2027 mire especificamente as CAs P-256, o Chrome e o aviso da NSA recomendam fortemente migrar as chaves folha de servidor de P-256 para P-384 ou RSA-3072+. Mantenha a emissão automatizada com vistas a Merkle Tree Certificates (o Chrome mira 2027).",
  ],
  [
    "Consider RSA-3072 or P-384 certificates",
    "Avalie certificados RSA-3072 ou P-384",
  ],
  [
    "Keep issuance automated so you can switch to Merkle Tree Certificates when browsers support them (Chrome targets 2027).",
    "Mantenha a emissão automatizada para poder migrar para Merkle Tree Certificates quando os navegadores os aceitarem (o Chrome mira 2027).",
  ],
  [
    "Strong interim certificate posture",
    "Postura interina de certificados sólida",
  ],
  [
    "Your leaf and intermediate chain align with NSA interim PKI guidance while browsers prepare Merkle Tree Certificates (targeting 2027).",
    "Seu certificado folha e suas intermediárias estão em linha com a orientação interina de PKI da NSA enquanto os navegadores preparam Merkle Tree Certificates (com 2027 como meta).",
  ],
  [
    "Shorten certificate lifetime to 100 days or less",
    "Reduza a validade do certificado para 100 dias ou menos",
  ],
  [
    "Current certificate validity is {days} days. The CA/Browser Forum maximum is 200 days today and drops to 100 days in March 2027. Automated short-lived certs make algorithm transitions fast.",
    "A validade atual do certificado é de {days} dias. O máximo do CA/Browser Forum é de 200 dias hoje e cai para 100 dias em março de 2027. Certificados de curta duração automatizados agilizam as transições de algoritmos.",
  ],
  [
    "Disable deprecated {version} (enforce TLS 1.2 minimum)",
    "Desabilite {version}, que está obsoleto (exija TLS 1.2 como mínimo)",
  ],
  [
    "TLS 1.0 and 1.1 are deprecated (RFC 8996), and NSA guidance requires TLS 1.3, or TLS 1.2 configured to CNSA 1.0. Old clients that use them get weak, non-post-quantum encryption.",
    "TLS 1.0 e 1.1 estão obsoletos (RFC 8996), e a orientação da NSA exige TLS 1.3, ou TLS 1.2 configurado conforme CNSA 1.0. Os clientes antigos que os usam obtêm uma criptografia fraca e não pós-quântica.",
  ],
  [
    "Please enter a valid domain name (e.g. example.com).",
    "Informe um nome de domínio válido (por exemplo, example.com).",
  ],
  [
    "Please enter a domain name rather than a raw IP address.",
    "Informe um nome de domínio em vez de um endereço IP.",
  ],
  [
    "Please enter a valid public domain name (e.g. example.com).",
    "Informe um nome de domínio público válido (por exemplo, example.com).",
  ],
  [
    "Local and internal domains cannot be scanned.",
    "Não é possível analisar domínios locais ou internos.",
  ],
  [
    "Could not resolve DNS for \"{host}\".",
    "Não foi possível resolver o DNS de \"{host}\".",
  ],
  [
    "No DNS records found for \"{host}\".",
    "Nenhum registro DNS encontrado para \"{host}\".",
  ],
  [
    "\"{host}\" resolves to a private or non-routable address.",
    "\"{host}\" resolve para um endereço privado ou não roteável.",
  ],
  [
    "The server rejected our handshake because it only supports an unsupported or legacy TLS version.",
    "O servidor rejeitou o handshake porque só aceita uma versão de TLS legada ou não compatível.",
  ],
  [
    "The server rejected our handshake. It may require cipher suites or signature algorithms we do not offer.",
    "O servidor rejeitou o handshake. É possível que exija suítes de cifra ou algoritmos de assinatura que não oferecemos.",
  ],
  [
    "The server did not recognize this hostname over TLS (SNI mismatch).",
    "O servidor não reconheceu este nome de host em TLS (o SNI não coincide).",
  ],
  [
    "The server aborted the TLS handshake with a protocol alert.",
    "O servidor abortou o handshake TLS com um alerta de protocolo.",
  ],
  [
    "Connection refused on port 443. This host may not serve HTTPS.",
    "Conexão recusada na porta 443. É possível que este host não ofereça HTTPS.",
  ],
  [
    "Connection timed out on port 443. Please try again.",
    "A conexão à porta 443 excedeu o tempo de espera. Tente novamente.",
  ],
  [
    "The server closed the connection before completing the TLS handshake.",
    "O servidor fechou a conexão antes de concluir o handshake TLS.",
  ],
  [
    "Could not complete a TLS handshake with this host on port 443.",
    "Não foi possível concluir um handshake TLS com este host na porta 443.",
  ],
  [
    "Automated requests are blocked. Please run checks from a browser.",
    "As solicitações automatizadas estão bloqueadas. Execute as verificações a partir de um navegador.",
  ],
  [
    "Missing domain.",
    "Falta o domínio.",
  ],
  [
    "Unable to scan this domain.",
    "Não foi possível analisar este domínio.",
  ],
  [
    "Failed to inspect domain.",
    "Não foi possível inspecionar o domínio.",
  ],
];

export const reportPt: ReportLocale = {
  templates: TEMPLATES,
  countdown,
  role,
  p256Tail: " e migre também a chave folha do seu servidor para fora de P-256",
};
