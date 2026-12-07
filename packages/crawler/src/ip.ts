import { isIP } from "node:net";

/** IPv4-Bereiche, die nie abgerufen werden dürfen (privat, lokal, reserviert, Cloud-Metadaten). */
const BLOCKED_V4: [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

function v4ToInt(ip: string): number {
  return ip.split(".").reduce((n, part) => (n << 8) + Number(part), 0) >>> 0;
}

function inV4Range(ip: string, base: string, bits: number): boolean {
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return (v4ToInt(ip) & mask) === (v4ToInt(base) & mask);
}

/** Erweitert eine IPv6-Adresse auf 8 Gruppen (Zahlen). Eingebettetes IPv4 am Ende wird umgerechnet. */
function expandV6(ip: string): number[] | null {
  let addr = ip.split("%")[0] ?? "";
  const v4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(addr);
  if (v4?.[1]) {
    const n = v4ToInt(v4[1]);
    addr = addr.replace(v4[1], `${(n >>> 16).toString(16)}:${(n & 0xffff).toString(16)}`);
  }
  const [head = "", tail] = addr.split("::");
  const h = head ? head.split(":") : [];
  const t = tail !== undefined && tail !== "" ? tail.split(":") : [];
  const fill = tail !== undefined ? 8 - h.length - t.length : 0;
  const groups = [...h, ...Array<string>(Math.max(fill, 0)).fill("0"), ...t];
  if (groups.length !== 8) return null;
  return groups.map((g) => Number.parseInt(g || "0", 16));
}

/** true, wenn die IP-Adresse in einem gesperrten Bereich liegt (oder nicht auswertbar ist). */
export function isBlockedAddress(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return BLOCKED_V4.some(([base, bits]) => inV4Range(ip, base, bits));
  if (kind !== 6) return true;
  const g = expandV6(ip);
  if (!g) return true;
  const [a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, g6 = 0, h = 0] = g;
  const embeddedV4 = `${g6 >>> 8}.${g6 & 0xff}.${h >>> 8}.${h & 0xff}`;
  if (g.every((x) => x === 0)) return true; // ::
  if (a === 0 && b === 0 && c === 0 && d === 0 && e === 0 && f === 0 && g6 === 0 && h === 1) return true; // ::1
  if (a === 0 && b === 0 && c === 0 && d === 0 && e === 0 && f === 0xffff) return isBlockedAddress(embeddedV4); // ::ffff:0:0/96
  if (a === 0 && b === 0 && c === 0 && d === 0 && e === 0 && f === 0) return true; // ::/96 (veraltet IPv4-kompatibel)
  if (a === 0x64 && b === 0xff9b) return isBlockedAddress(embeddedV4); // NAT64
  if ((a & 0xfe00) === 0xfc00) return true; // fc00::/7
  if ((a & 0xffc0) === 0xfe80) return true; // fe80::/10
  if ((a & 0xff00) === 0xff00) return true; // Multicast
  if (a === 0x2001 && b === 0x0db8) return true; // Dokumentation
  if (a === 0x0100 && b === 0 && c === 0 && d === 0) return true; // Discard
  if (a === 0x2002) return isBlockedAddress(`${b >>> 8}.${b & 0xff}.${c >>> 8}.${c & 0xff}`); // 6to4
  return false;
}
