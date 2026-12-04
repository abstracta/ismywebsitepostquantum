# Is my website post-quantum? (Abstracta edition)

Abstracta-branded version of the open source [ismywebsitepostquantum](https://github.com/rauchg/ismywebsitepostquantum) project by Guillermo Rauch (MIT license). It runs a live TLS 1.3 handshake probe and an X.509 certificate chain inspection, and scores any public website on post-quantum readiness.

The probe and the scoring engine are unchanged from the original project. This edition changes the branding (logo, Sora typeface, Abstracta palette), adds a contact section, and removes links to the original deployment.

## Configuration

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the deployment, used for Open Graph metadata. Defaults to `http://localhost:3000`. |

Branding values (contact URL, watermark, names) live in [`src/lib/brand.ts`](./src/lib/brand.ts).

## Organization inventory

Below a report, "Check all hosts" finds the organization's public hostnames and checks each one, worst score first, with totals for hosts without post-quantum key exchange, hosts chaining to a P-256 CA, and hosts still accepting TLS 1.0 or 1.1.

- **Discovery** (`POST /api/discover`, [`src/lib/discover.ts`](./src/lib/discover.ts)): reads public Certificate Transparency logs through crt.sh and Cert Spotter, keeps names with a currently valid certificate that resolve in DNS, and returns up to 20 hosts, prioritizing names that suggest sensitive traffic (login, API, app, and similar). Nothing is guessed or brute-forced. The organization domain is sent to those two third-party services.
- **Checks**: the browser then calls `POST /api/check` for each host, three at a time, so every host goes through the same cache, bot protection, and SSRF validation as a single check.
- Discovery results are cached for one hour on Vercel. If both sources are unavailable, only the main domain and its `www` host are checked.

## Provider-specific fixes

Under "Recommended next steps", the report adds a "How to fix it on <provider>" block with the concrete setting to change for the detected provider (Cloudflare, CloudFront, AWS load balancers, Akamai, Fastly, Google Cloud, Azure, Vercel, and others), covering post-quantum key exchange, minimum TLS version, and the certificate. When no provider is detected, it shows configuration lines for self-managed servers (nginx, Apache httpd, HAProxy).

The steps live in [`src/lib/remediation.ts`](./src/lib/remediation.ts), in English and Spanish, each with a link to the provider documentation it was checked against (December 2026). A topic the provider does not document falls back to a generic message instead of a guess. When updating a step, re-read the linked page.

## PDF export

"Download PDF" on a report opens the browser's print dialog with a print layout: Abstracta header, report title and check date, the full report, the provider-specific fixes, and the contact section. The organization inventory is included when it has been run. Choose "Save as PDF" as the destination.

The layout is plain CSS (`@media print` in [`src/app/globals.css`](./src/app/globals.css) and Tailwind `print:` classes), so the PDF always matches the report on screen and needs no server-side rendering. The suggested file name is `post-quantum-report-<domain>`.

## Handshake compatibility analysis

Each report can run an on-demand analysis that answers what a team asks before enabling post-quantum key exchange: what breaks, and what it costs. It is implemented in [`src/lib/compat.ts`](./src/lib/compat.ts), served by `POST /api/compat` and never changes the score.

- **Client profiles.** Four ClientHello variants show what each generation negotiates: current browsers (post-quantum key share up front), post-quantum clients that send only a classical share, TLS 1.3 clients without post-quantum, and TLS 1.2-only clients.
- **HelloRetryRequest.** Detects whether the server insists on post-quantum, at the cost of one extra round trip, or takes the classical share the client sent.
- **Fragmented ClientHello.** Sends the post-quantum ClientHello in two TCP segments. The ML-KEM key share makes the ClientHello larger than one packet, which some firewalls, load balancers and inspection devices mishandle.
- **ML-KEM-1024.** Checks whether the server accepts the groups CNSA 2.0 requires, read from its group selection without completing a handshake.
- **Impact.** ClientHello and server key share sizes, and the median time to ServerHello of the post-quantum and classical handshakes over three fresh connections each.

The analysis opens about a dozen connections to the target and is cached for 5 minutes. Timings are taken from the scanner's network, so they are indicative, and the test reaches the public address of the host: it does not cover proxies or firewalls on the client's side.

## Languages

The interface and the report are available in English, Spanish and Portuguese. The language is resolved in the browser: `?lang=es`, `?lang=pt` or `?lang=en` wins, then the visitor's saved choice, then the first supported language in the browser's ordered preference list (`navigator.languages`), and English otherwise. Share a translated report with `/<domain>?lang=es` or `/<domain>?lang=pt`.

The scoring engine emits English text and is kept identical to the upstream project. Translation is applied afterwards by [`src/lib/i18n/report.ts`](./src/lib/i18n/report.ts), which matches each emitted string against the template table of the active language ([`report-es.ts`](./src/lib/i18n/report-es.ts), [`report-pt.ts`](./src/lib/i18n/report-pt.ts)); a string without a template is shown in English. When upstream changes or adds report text, add the matching template to each table. Interface strings live in [`src/lib/i18n/ui.ts`](./src/lib/i18n/ui.ts) and provider steps in [`src/lib/remediation.ts`](./src/lib/remediation.ts). To add a language, extend `Locale` in `ui.ts`, add its template table and register it in `report.ts`. Social preview cards and page titles remain in English, and the Portuguese interface links to the English guide.

On Vercel, results are cached for 5 minutes with Runtime Cache and fresh scans are protected with BotID. Outside Vercel both degrade gracefully (no cache, no bot verification), so add rate limiting before exposing it publicly on other hosting.

---

## Scoring Algorithm (100 points)

TLS does two independent jobs: **scrambling traffic** (key exchange and protocol settings) and **proving website identity** (certificate authentication). Every domain is scored strictly on observable wire-level facts from a live TLS handshake and X.509 certificate chain inspection.

The total score is the sum of two pillars:

```text
Total Score (0–100) = Traffic Encryption (0–60) + Certificates (0–40)
```

Implementation: [`src/lib/scoring.ts`](./src/lib/scoring.ts) · Wire probe: [`src/lib/tls-probe.ts`](./src/lib/tls-probe.ts) · ASN.1 DER parser: [`src/lib/asn1.ts`](./src/lib/asn1.ts).

> **Note on public WebPKI certificates:** Post-quantum certificates are not yet available for public websites. Chrome has no immediate plan to add standalone ML-DSA X.509 roots to its main root store and instead targets **Merkle Tree Certificates** in a separate root store starting around Q3 2027. Because of this, **A+** (`97–100`) is reserved for full post-quantum certificates and is not reachable on the public web today. **A** (`88–96`) is the highest grade achievable for public websites right now.

### 1. Traffic Encryption (60 points)

Evaluated by sending a real raw TLS 1.3 `ClientHello` on port `443` containing a genuine `X25519MLKEM768` (`0x11ec`) key share (generated with `@noble/post-quantum` ML-KEM-768 + X25519) alongside `X25519` fallback, and advertising `X25519MLKEM768`, `SecP256r1MLKEM768`, `SecP384r1MLKEM1024`, pure `MLKEM1024`/`768`/`512`, `X25519Kyber768Draft00`, `X25519`, `P-256`, `P-384`, and `P-521`. Both `ServerHello` and `HelloRetryRequest` are parsed directly from the wire.

In parallel, separate raw `ClientHello` probes test:
- Whether deprecated `TLSv1.0` (`0x0301`) or `TLSv1.1` (`0x0302`) are accepted, and whether `TLSv1.2` (`0x0303`) is supported, to determine the server's minimum TLS version (`inconclusive` if a probe times out rather than assuming disabled).
- Whether non-forward-secret static RSA key exchange (`TLS_RSA_WITH_*`) is accepted on `TLSv1.2`.

#### Key Exchange (45 points)

| Negotiated Group | Wire ID | Points | Rationale |
| --- | --- | ---: | --- |
| `X25519MLKEM768`, `SecP256r1MLKEM768`, `SecP384r1MLKEM1024`, `MLKEM1024`/`768`/`512` | `0x11ec`, `0x11eb`, `0x11ed`, `0x0200–0x0202` | 45 | Standardized NIST ML-KEM hybrid (RFC 10024) or pure ML-KEM, protecting recorded traffic from known future decryption |
| `X25519Kyber768Draft00` | `0x6399` | 30 | Pre-standard Kyber draft, should be updated to standardized ML-KEM |
| `secp384r1` (`P-384`), `secp521r1` (`P-521`) | `0x0018`, `0x0019` | 18 | Larger classical curves accepted by NSA interim guidance (CNSA 1.0 specifies `P-384`, and the advisory also allows `P-521`), not yet PQ |
| `X25519`, `secp256r1` (`P-256`) | `0x001d`, `0x0017` | 0 | Classical 256-bit ECC key exchange excluded from the NSA's approved list, with independent analysis pointing to 256-bit curves as the primary concern |
| Other classical / non-PFS | n/a | 0 | No post-quantum or strong interim key exchange |

#### Protocol, Minimum Version & Forward Secrecy (15 points)

| Negotiated Protocol & Minimum Version | Points | Rationale |
| --- | ---: | --- |
| `TLSv1.3` with `TLSv1.2+` minimum (`TLSv1.0`/`TLSv1.1` disabled) | 15 | Modern TLS with mandatory forward secrecy and deprecated protocols (RFC 8996) disabled |
| `TLSv1.3`, with deprecated `TLSv1.0` or `TLSv1.1` still accepted | 5 | Deducts 10 pts until minimum TLS version is raised to `TLSv1.2+` |
| `TLSv1.2` with `ECDHE` forward secrecy (`TLSv1.2` min) | 8 | Classical forward secrecy, but cannot negotiate ML-KEM hybrids (`0` pts if `TLSv1.0`/`1.1` enabled) |
| Older TLS (`TLSv1.0`/`TLSv1.1` only) or non-PFS cipher suites | 0 | Deprecated protocol or lacks forward secrecy |

---

### 2. Certificates (Authentication Chain, 40 points)

Evaluated by inspecting the full presented X.509 DER certificate chain (leaf, intermediates, and root) and parsing exact `SubjectPublicKeyInfo` and `signatureAlgorithm` OIDs.

#### Algorithm Strength & Chrome CA Trust (28 points)

Authentication is only as strong as the weakest key in the chain. In addition, Chrome announced on December 3, 2026 that it will **stop trusting Certification Authority (CA) keys using ECDSA P-256 (`secp256r1`) starting March 15, 2027**, displaying a full-page interstitial to visitors. Any site chaining to an ECDSA P-256 intermediate or terminating root CA receives **0 / 40** on Certificates (no lifetime bonus), and is capped at **F** on and after March 15, 2027.

| Certificate Chain Posture | Points | Rationale |
| --- | ---: | --- |
| Full post-quantum chain (`ML-DSA` / `SLH-DSA`) | 28 | Standardized NIST post-quantum signatures across leaf and intermediates |
| Strong classical interim (`P-384`, `P-521`, `RSA-3072+`) | 24 | Aligns with NSA interim PKI guidance while public browsers prepare Merkle Tree Certificates |
| Classical `RSA-2048` | 18 | Most common classical certificate today (NSA guidance prefers `RSA-3072`/`P-384` and allows `RSA-2048` only for legacy roots, serving as a practical stopgap on the public web) |
| Non-CNSA ECC / EdDSA leaf under non-P-256 CA (`ECDSA P-256` leaf, `Ed25519`, `Ed448`) | 2 | Excluded from the NSA's approved interim list; Chrome also strongly encourages migrating server leaf keys off P-256 |
| Chains to an `ECDSA P-256` CA (intermediate or terminating root) | 0 | Chrome stops trusting P-256 CA keys on March 15, 2027 (full-page warning); also forfeits the 12-point lifetime bonus (`0 / 40` total), and caps overall grade at `F` on/after March 15, 2027 |
| Weak (`RSA < 2048`, `SHA-1`/`MD5` on leaf or intermediate), expired, or untrusted chain | 0–4 | Fails baseline trust or uses deprecated cryptography (`0` if expired/untrusted, no lifetime bonus) |

#### Certificate Lifetime: Rotation Agility Proxy (12 points)

Certificate lifetime is largely set by the CA and serves as a proxy for automated issuance and rotation readiness. The CA/Browser Forum maximum lifetime is **200 days** in 2026 (dropping to **100 days** in March 2027 and **47 days** in 2029). Awarded only when the chain is valid, non-weak, and does not chain to a P-256 CA:

| Leaf Certificate Lifetime | Points |
| --- | ---: |
| `≤ 100` days (ready for the March 2027 CA/B Forum limit) | 12 |
| `101–200` days (within the current 200-day CA/B Forum limit) | 8 |
| `201–400` days | 4 |
| `> 400` days, P-256 CA chain, or invalid/expired chain | 0 |

---

### Letter Grades

| Grade | Score Range | What It Means |
| --- | --- | --- |
| **A+** | `97–100` | Full `ML-KEM` traffic + post-quantum certificate chain (not yet reachable on the public WebPKI) |
| **A** | `88–96` | `ML-KEM` traffic active (`TLSv1.2+` min) + strong interim (`P-384`/`RSA-3072+`) or short-lived `RSA-2048` chain |
| **A-** | `82–87` | `ML-KEM` traffic active + longer-lived `RSA-2048` chain |
| **B+** | `75–81` | `ML-KEM` traffic active + `RSA-2048` with `TLSv1.0`/`1.1` still enabled |
| **B** | `65–74` | Partial post-quantum adoption (e.g. legacy Kyber draft, or `ML-KEM` + `P-256` leaf under a non-P-256 CA) |
| **C** | `50–64` | `ML-KEM` traffic + `P-256` CA losing Chrome trust on March 15, 2027, or classical TLS with stronger interim curves |
| **D** | `35–49` | Classical TLS only (e.g. `X25519` + `RSA-2048` cert) |
| **F** | `0–34` | Pure 256-bit ECC end-to-end (`X25519`/`P-256` key exchange + `P-256` chain), broken/legacy TLS, or any `P-256` CA chain on/after March 15, 2027 |

### Reference Benchmarks

| Example Posture | Traffic | Certificates | Total | Grade |
| --- | ---: | ---: | ---: | --- |
| `X25519MLKEM768` + `ML-DSA` chain (90d) | 60 / 60 | 40 / 40 | 100 | **A+** |
| `X25519MLKEM768` + `P-384` / `RSA-3072` chain (90d) | 60 / 60 | 36 / 40 | 96 | **A** |
| `X25519MLKEM768` + `RSA-2048` chain (90d) | 60 / 60 | 30 / 40 | 90 | **A** |
| `X25519MLKEM768` (`TLSv1.0` min) + `RSA-2048` (90d) | 50 / 60 | 30 / 40 | 80 | **B+** |
| `X25519MLKEM768` + `ECDSA P-256` leaf under non-P-256 CA (90d) | 60 / 60 | 14 / 40 | 74 | **B** |
| `X25519MLKEM768` + `ECDSA P-256` CA in chain (before Mar 15, 2027) | 60 / 60 | 0 / 40 | 60 | **C** |
| `X25519MLKEM768` + `ECDSA P-256` CA in chain (on/after Mar 15, 2027) | 60 / 60 | 0 / 40 | 60 (capped) | **F** |
| `X25519` + `RSA-2048` (200d) | 15 / 60 | 26 / 40 | 41 | **D** |
| `X25519` + `ECDSA P-256` CA in chain | 15 / 60 | 0 / 40 | 15 | **F** |

---

## Changelog

- **2026-12-04:** Penalized ECDSA P-256 CAs (intermediate or terminating root) to `0 / 40` certificate points with a live countdown to [Chrome's March 15, 2027 P-256 CA distrust deadline](https://blog.google/security/keeping-https-connections-safe-in-chrome/) (and `F` grade cap on/after March 15, 2027), and tightened P-256 leaf key scoring (`2` pts, down from `6`).
- **2026-12-03:** Launched live TLS 1.3 `X25519MLKEM768` handshake probe and X.509 certificate chain inspector.

---

## Caching, Abuse Protection, and JSON API

- **Vercel Runtime Cache (`@vercel/functions`):** Complete scan results are cached regionally for 5 minutes per normalized domain so repeated checks do not hammer target origins. Inconclusive or partial probes are not cached.
- **Vercel BotID (`botid`):** Fresh scan submissions (`POST /api/check`) are verified with `checkBotId()`, failing closed in production.
- **SSRF protection:** The probe resolves DNS once, rejects private, loopback, link-local, NAT64 (`64:ff9b::/96`), documentation/test, and reserved IP ranges, and pins all outbound sockets to the validated IP.
- **JSON view:** Recently scanned domains can be read directly via `GET /api/check?domain=vercel.com` from Runtime Cache.

## Local Development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Contributing

Issues and pull requests are welcome, especially around:
- New post-quantum TLS named groups or certificate OIDs (e.g. Merkle Tree Certificates, Composite signatures, `ML-DSA` variants)
- Edge CDN / provider detection accuracy (outermost TLS-terminating CDN headers must always take precedence over forwarded origin headers)
- Scoring rubric refinements as NIST, IETF, CA/Browser Forum, and browser WebPKI timelines evolve

## License

[MIT](./LICENSE)
