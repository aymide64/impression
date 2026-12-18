import "server-only";

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export class UrlInspectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UrlInspectionError";
  }
}

function isPublicIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);

  if (parts.length !== 4 || parts.some((part) => part < 0 || part > 255)) {
    return false;
  }

  const [a, b, c] = parts;

  if (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 192 && b === 88 && c === 99) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    (a === 255 && b === 255 && c === 255)
  ) {
    return false;
  }

  return true;
}

function isPublicIPv6(ip: string): boolean {
  const address = ip.toLowerCase().split("%")[0];

  if (
    address === "::" ||
    address === "::1" ||
    address.startsWith("fc") ||
    address.startsWith("fd") ||
    address.startsWith("fe8") ||
    address.startsWith("fe9") ||
    address.startsWith("fea") ||
    address.startsWith("feb") ||
    address.startsWith("ff")
  ) {
    return false;
  }

  // Reject IPv4-mapped IPv6 addresses unless their IPv4 address is public.
  if (address.startsWith("::ffff:")) {
    const mapped = address.slice(7);

    if (isIP(mapped) === 4) {
      return isPublicIPv4(mapped);
    }

    const groups = mapped.split(":");

    if (groups.length === 2) {
      const first = parseInt(groups[0], 16);
      const second = parseInt(groups[1], 16);

      if (Number.isNaN(first) || Number.isNaN(second)) {
        return false;
      }

      return isPublicIPv4(
        `${first >> 8}.${first & 255}.${second >> 8}.${second & 255}`
      );
    }

    return false;
  }

  // Only globally routable unicast IPv6 addresses are accepted.
  return address.startsWith("2") || address.startsWith("3");
}

function isPublicIP(ip: string): boolean {
  const version = isIP(ip);

  if (version === 4) return isPublicIPv4(ip);
  if (version === 6) return isPublicIPv6(ip);

  return false;
}

export async function inspectProjectUrl(input: string) {
  let url: URL;

  try {
    url = new URL(input);
  } catch {
    throw new UrlInspectionError("Invalid project URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new UrlInspectionError("Only HTTP and HTTPS URLs are allowed.");
  }

  if (url.username || url.password) {
    throw new UrlInspectionError("URLs containing credentials are not allowed.");
  }

  if (url.port && !["80", "443"].includes(url.port)) {
    throw new UrlInspectionError("Only standard web ports are allowed.");
  }

  const hostname = url.hostname.toLowerCase();

  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    !hostname.includes(".")
  ) {
    throw new UrlInspectionError("This hostname is not allowed.");
  }

  if (isIP(hostname)) {
    if (!isPublicIP(hostname)) {
      throw new UrlInspectionError("Private or reserved IP addresses are not allowed.");
    }

    return {
      url: url.toString(),
      hostname,
      addresses: [hostname],
    };
  }

  let records;

  try {
    records = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new UrlInspectionError("The project hostname could not be resolved.");
  }

  if (records.length === 0 || records.some((record) => !isPublicIP(record.address))) {
    throw new UrlInspectionError("The hostname resolves to a restricted IP address.");
  }

  return {
    url: url.toString(),
    hostname,
    addresses: records.map((record) => record.address),
  };
}
