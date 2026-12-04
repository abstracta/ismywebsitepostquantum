import crypto from "node:crypto";
import net from "node:net";
import {
  getProbeKeyMaterial,
  normalizeDomain,
  parseServerHelloFromBuffer,
  resolvePublicIp,
  type KeyExchangeProbeResult,
  type TriState,
} from "./tls-probe";

// Handshake compatibility analysis: what different client generations negotiate with a
// host, whether a ClientHello that spans several TCP segments gets through, and what the
// post-quantum key exchange costs in bytes and time. Runs on demand, separately from the
// score, and never changes it.

const GROUP_X25519MLKEM768 = 0x11ec;
const GROUP_SECP384R1MLKEM1024 = 0x11ed;
const GROUP_MLKEM1024 = 0x0202;
const GROUP_X25519 = 0x001d;
const CLASSICAL_GROUPS = [GROUP_X25519, 0x0017, 0x0018, 0x0019];

const TLS13_CIPHERS = [0x1302, 0x1303, 0x1301];
const TLS12_CIPHERS = [
  0xc02c, 0xc030, 0xcca9, 0xcca8, 0xc02b, 0xc02f, 0xc013, 0xc014, 0xc009, 0xc00a, 0x009d, 0x009c,
];

const PROBE_TIMEOUT_MS = 4000;
const TIMING_SAMPLES = 3;
// Where the fragmentation probe cuts the ClientHello: inside the ML-KEM key share.
const SPLIT_OFFSET = 700;
const SPLIT_DELAY_MS = 200;

function u16(val: number): Buffer {
  const b = Buffer.alloc(2);
  b.writeUInt16BE(val, 0);
  return b;
}

function ext(type: number, body: Buffer): Buffer {
  return Buffer.concat([u16(type), u16(body.length), body]);
}

interface HelloOptions {
  /** Offer TLS 1.3 (with TLS 1.2 as fallback) or TLS 1.2 only. */
  tls13: boolean;
  groups: number[];
  /** Key shares sent up front. An empty list asks the server to pick a group (HelloRetryRequest). */
  shares: number[];
}

function buildHello(hostname: string, opts: HelloOptions): Buffer {
  const { x25519Pub, x25519Mlkem768Share } = getProbeKeyMaterial();
  const ciphers = opts.tls13 ? [...TLS13_CIPHERS, ...TLS12_CIPHERS] : TLS12_CIPHERS;
  const cipherBuf = Buffer.concat(ciphers.map(u16));
  const sessionId = opts.tls13 ? crypto.randomBytes(32) : Buffer.alloc(0);

  const extensions: Buffer[] = [];
  const hostBytes = Buffer.from(hostname, "ascii");
  const sniEntry = Buffer.concat([Buffer.from([0x00]), u16(hostBytes.length), hostBytes]);
  extensions.push(ext(0x0000, Buffer.concat([u16(sniEntry.length), sniEntry])));

  const groupBuf = Buffer.concat(opts.groups.map(u16));
  extensions.push(ext(0x000a, Buffer.concat([u16(groupBuf.length), groupBuf])));
  extensions.push(ext(0x000b, Buffer.from([0x01, 0x00])));

  const sigAlgs = [
    0x0403, 0x0804, 0x0401, 0x0503, 0x0805, 0x0501, 0x0603, 0x0806, 0x0601, 0x0807,
  ];
  const sigAlgBuf = Buffer.concat(sigAlgs.map(u16));
  extensions.push(ext(0x000d, Buffer.concat([u16(sigAlgBuf.length), sigAlgBuf])));

  const alpn = Buffer.concat([
    Buffer.from([0x02]),
    Buffer.from("h2", "ascii"),
    Buffer.from([0x08]),
    Buffer.from("http/1.1", "ascii"),
  ]);
  extensions.push(ext(0x0010, Buffer.concat([u16(alpn.length), alpn])));

  if (opts.tls13) {
    extensions.push(ext(0x002b, Buffer.from([0x04, 0x03, 0x04, 0x03, 0x03])));
    extensions.push(ext(0x002d, Buffer.from([0x01, 0x01])));
    const shares = opts.shares.map((group) => {
      const key = group === GROUP_X25519MLKEM768 ? x25519Mlkem768Share : x25519Pub;
      return Buffer.concat([u16(group), u16(key.length), key]);
    });
    const sharesBuf = Buffer.concat(shares);
    extensions.push(ext(0x0033, Buffer.concat([u16(sharesBuf.length), sharesBuf])));
  }

  const extBuf = Buffer.concat(extensions);
  const body = Buffer.concat([
    Buffer.from([0x03, 0x03]),
    crypto.randomBytes(32),
    Buffer.from([sessionId.length]),
    sessionId,
    u16(cipherBuf.length),
    cipherBuf,
    Buffer.from([0x01, 0x00]),
    u16(extBuf.length),
    extBuf,
  ]);
  const handshake = Buffer.concat([
    Buffer.from([0x01, (body.length >> 16) & 0xff, (body.length >> 8) & 0xff, body.length & 0xff]),
    body,
  ]);
  return Buffer.concat([Buffer.from([0x16, 0x03, 0x01]), u16(handshake.length), handshake]);
}

type Exchange =
  | { kind: "hello"; result: KeyExchangeProbeResult; connectMs: number; helloMs: number }
  | { kind: "refused" } // TLS alert, reset or close after the ClientHello was sent
  | { kind: "timeout" } // connected, ClientHello sent, no answer
  | { kind: "unreachable" };

function exchange(ip: string, hello: Buffer, splitAt?: number): Promise<Exchange> {
  return new Promise((resolve) => {
    const started = performance.now();
    const socket = net.connect({ host: ip, port: 443 });
    socket.setNoDelay(true);
    let buffer = Buffer.alloc(0);
    let settled = false;
    let connectedAt: number | null = null;
    let sentAt = 0;
    let splitTimer: NodeJS.Timeout | undefined;

    const done = (value: Exchange) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(splitTimer);
      socket.destroy();
      resolve(value);
    };
    const timer = setTimeout(
      () => done(connectedAt === null ? { kind: "unreachable" } : { kind: "timeout" }),
      PROBE_TIMEOUT_MS
    );

    socket.on("connect", () => {
      connectedAt = performance.now();
      if (splitAt && splitAt < hello.length) {
        socket.write(hello.subarray(0, splitAt));
        splitTimer = setTimeout(() => {
          sentAt = performance.now();
          socket.write(hello.subarray(splitAt));
        }, SPLIT_DELAY_MS);
      } else {
        sentAt = connectedAt;
        socket.write(hello);
      }
    });
    socket.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
      let parsed: ReturnType<typeof parseServerHelloFromBuffer>;
      try {
        parsed = parseServerHelloFromBuffer(buffer);
      } catch {
        done({ kind: "refused" });
        return;
      }
      if (parsed === "need-more") {
        if (buffer.length > 65536) done({ kind: "refused" });
        return;
      }
      if ("alert" in parsed) {
        done({ kind: "refused" });
        return;
      }
      done({
        kind: "hello",
        result: parsed,
        connectMs: connectedAt! - started,
        helloMs: performance.now() - sentAt,
      });
    });
    socket.on("error", () => done(connectedAt === null ? { kind: "unreachable" } : { kind: "refused" }));
    socket.on("close", () => done(connectedAt === null ? { kind: "unreachable" } : { kind: "refused" }));
  });
}

export type ClientProfileId = "modern" | "pqNoShare" | "tls13Classical" | "tls12";

export type ClientOutcome =
  | "pq" // post-quantum key exchange, no extra round trip
  | "pq-retry" // post-quantum after a HelloRetryRequest (one extra round trip)
  | "classical" // classical key exchange
  | "classical-retry" // classical after a HelloRetryRequest
  | "tls12" // connected with TLS 1.2
  | "rejected"
  | "inconclusive";

export interface ClientResult {
  id: ClientProfileId;
  outcome: ClientOutcome;
  tlsVersion: string | null;
  group: string | null;
}

export interface CompatReport {
  domain: string;
  resolvedIp: string;
  scannedAt: string;
  durationMs: number;
  clients: ClientResult[];
  /** A post-quantum ClientHello delivered in two TCP segments. */
  splitClientHello: TriState;
  /** ML-KEM-1024 groups (CNSA 2.0), detected through the server's group selection. */
  mlkem1024: { state: TriState; group: string | null };
  sizes: {
    clientHelloPq: number;
    clientHelloClassical: number;
    serverSharePq: number | null;
    serverShareClassical: number | null;
  };
  timing: {
    samples: number;
    /** Median TCP connect time: one network round trip from the scanner. */
    roundTripMs: number | null;
    /** Median time from ClientHello to ServerHello. */
    pqHelloMs: number | null;
    classicalHelloMs: number | null;
  };
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const value = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return Math.round(value * 10) / 10;
}

function classify(id: ClientProfileId, ex: Exchange): ClientResult {
  if (ex.kind === "refused") return { id, outcome: "rejected", tlsVersion: null, group: null };
  if (ex.kind !== "hello") return { id, outcome: "inconclusive", tlsVersion: null, group: null };
  const { result } = ex;
  const group = result.keyExchangeGroup;
  const base = { id, tlsVersion: result.tlsVersion, group: group?.name ?? null };
  if (result.tlsVersion !== "TLSv1.3") {
    return { ...base, outcome: result.tlsVersion === "TLSv1.2" ? "tls12" : "inconclusive" };
  }
  const pq = group?.category === "pq-hybrid" || group?.category === "pq-pure";
  if (result.helloRetryRequest) return { ...base, outcome: pq ? "pq-retry" : "classical-retry" };
  return { ...base, outcome: pq ? "pq" : "classical" };
}

export async function analyzeCompatibility(rawDomain: string): Promise<CompatReport> {
  const started = Date.now();
  const domain = normalizeDomain(rawDomain);
  const { ip } = await resolvePublicIp(domain);

  const hellos = {
    modern: buildHello(domain, {
      tls13: true,
      groups: [GROUP_X25519MLKEM768, ...CLASSICAL_GROUPS],
      shares: [GROUP_X25519MLKEM768, GROUP_X25519],
    }),
    pqNoShare: buildHello(domain, {
      tls13: true,
      groups: [GROUP_X25519MLKEM768, ...CLASSICAL_GROUPS],
      shares: [GROUP_X25519],
    }),
    tls13Classical: buildHello(domain, {
      tls13: true,
      groups: CLASSICAL_GROUPS,
      shares: [GROUP_X25519],
    }),
    tls12: buildHello(domain, { tls13: false, groups: CLASSICAL_GROUPS, shares: [] }),
    mlkem1024: buildHello(domain, {
      tls13: true,
      groups: [GROUP_SECP384R1MLKEM1024, GROUP_MLKEM1024],
      shares: [],
    }),
  };

  const [modern, pqNoShare, tls13Classical, tls12, mlkem1024] = await Promise.all([
    exchange(ip, hellos.modern),
    exchange(ip, hellos.pqNoShare),
    exchange(ip, hellos.tls13Classical),
    exchange(ip, hellos.tls12),
    exchange(ip, hellos.mlkem1024),
  ]);

  if (
    [modern, pqNoShare, tls13Classical, tls12].every((ex) => ex.kind === "unreachable")
  ) {
    throw new Error(`Could not connect to ${domain} on port 443.`);
  }

  // Fragmentation: retry once so a single lost packet is not reported as a failure.
  let split = await exchange(ip, hellos.modern, SPLIT_OFFSET);
  if (split.kind !== "hello") split = await exchange(ip, hellos.modern, SPLIT_OFFSET);
  const splitClientHello: TriState =
    split.kind === "hello"
      ? "accepted"
      : modern.kind === "hello" && split.kind !== "unreachable"
        ? "rejected"
        : "inconclusive";

  // Timing: only a ServerHello that answers the first ClientHello over TLS 1.3 is a fair
  // sample. A HelloRetryRequest arrives before any key exchange work, and TLS 1.2 is a
  // different handshake, so either one would skew the comparison.
  type Hello = Extract<Exchange, { kind: "hello" }>;
  const direct = (ex: Exchange): ex is Hello =>
    ex.kind === "hello" && ex.result.tlsVersion === "TLSv1.3" && !ex.result.helloRetryRequest;
  const pqTimes: number[] = [];
  const classicalTimes: number[] = [];
  const connectTimes: number[] = [modern, pqNoShare, tls13Classical, tls12]
    .filter((ex): ex is Hello => ex.kind === "hello")
    .map((ex) => ex.connectMs);
  const comparable = direct(modern) && direct(tls13Classical);
  if (comparable) {
    pqTimes.push(modern.helloMs);
    classicalTimes.push(tls13Classical.helloMs);
    // Alternate both handshakes on fresh connections so drift affects them equally.
    for (let i = 1; i < TIMING_SAMPLES; i++) {
      const pq = await exchange(ip, hellos.modern);
      if (direct(pq)) {
        pqTimes.push(pq.helloMs);
        connectTimes.push(pq.connectMs);
      }
      const classical = await exchange(ip, hellos.tls13Classical);
      if (direct(classical)) {
        classicalTimes.push(classical.helloMs);
        connectTimes.push(classical.connectMs);
      }
    }
  }

  const mlkemGroup =
    mlkem1024.kind === "hello" ? (mlkem1024.result.keyExchangeGroup?.name ?? null) : null;

  return {
    domain,
    resolvedIp: ip,
    scannedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    clients: [
      classify("modern", modern),
      classify("pqNoShare", pqNoShare),
      classify("tls13Classical", tls13Classical),
      classify("tls12", tls12),
    ],
    splitClientHello,
    mlkem1024: {
      state:
        mlkem1024.kind === "hello" && mlkem1024.result.tlsVersion === "TLSv1.3" && mlkemGroup
          ? "accepted"
          : mlkem1024.kind === "refused" || mlkem1024.kind === "hello"
            ? "rejected"
            : "inconclusive",
      group: mlkemGroup,
    },
    sizes: {
      clientHelloPq: hellos.modern.length,
      clientHelloClassical: hellos.tls13Classical.length,
      serverSharePq: modern.kind === "hello" ? modern.result.serverKeyShareBytes : null,
      serverShareClassical:
        tls13Classical.kind === "hello" ? tls13Classical.result.serverKeyShareBytes : null,
    },
    timing: {
      samples: comparable ? Math.min(pqTimes.length, classicalTimes.length) : 0,
      roundTripMs: median(connectTimes),
      pqHelloMs: comparable ? median(pqTimes) : null,
      classicalHelloMs: comparable ? median(classicalTimes) : null,
    },
  };
}
