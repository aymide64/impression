import { NextResponse } from "next/server";

export interface UrlCheckResult {
  reachable: boolean;
  embedsInline: boolean;
  previewFound: boolean;
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower === "[::1]" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }

  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4Match) {
    return !lower.includes(".");
  }

  const [, aStr, bStr] = ipv4Match;
  const a = Number(aStr);
  const b = Number(bStr);

  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;

  return false;
}

function allowsInlineEmbed(headers: Headers): boolean {
  const xFrame = headers.get("x-frame-options")?.toLowerCase().trim();
  if (xFrame) {
    if (
      xFrame.includes("deny") ||
      xFrame.includes("sameorigin") ||
      xFrame.includes("allow-from")
    ) {
      return false;
    }
  }

  const csp = headers.get("content-security-policy")?.toLowerCase();
  if (csp) {
    const directives = csp.split(";").map((part) => part.trim());
    const frameAncestors = directives.find((d) =>
      d.startsWith("frame-ancestors")
    );
    if (frameAncestors) {
      const value = frameAncestors.slice("frame-ancestors".length).trim();
      if (value !== "*") {
        return false;
      }
    }
  }

  return true;
}

function hasPreviewMetadata(htmlChunk: string): boolean {
  const hasOg =
    /<meta\b[^>]*(?:property|name)=["'](?:og:(?:title|description|image)|twitter:(?:title|description|image|card))["'][^>]*>/i.test(
      htmlChunk
    );
  if (hasOg) return true;

  const hasMetaDescription =
    /<meta\b(?=[^>]*\bname=["']description["'])(?=[^>]*\bcontent=["'][^"']+["'])[^>]*>/i.test(
      htmlChunk
    );
  return hasMetaDescription;
}

async function readHeadChunk(response: Response): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let result = "";

  try {
    while (result.length < 65536) {
      const { value, done } = await reader.read();
      if (done) break;
      result += decoder.decode(value, { stream: true });
      if (/<\/head>/i.test(result)) break;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }

  return result;
}

export async function POST(request: Request) {
  let rawUrl = "";
  try {
    const body = (await request.json()) as { url?: unknown };
    if (typeof body.url === "string") {
      rawUrl = body.url.trim();
    }
  } catch {
    return NextResponse.json<UrlCheckResult>({
      reachable: false,
      embedsInline: false,
      previewFound: false,
    });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json<UrlCheckResult>({
      reachable: false,
      embedsInline: false,
      previewFound: false,
    });
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return NextResponse.json<UrlCheckResult>({
      reachable: false,
      embedsInline: false,
      previewFound: false,
    });
  }

  if (isBlockedHostname(parsed.hostname)) {
    return NextResponse.json<UrlCheckResult>({
      reachable: false,
      embedsInline: false,
      previewFound: false,
    });
  }

  try {
    const response = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ImpressionLinkChecker/1.0; +https://impression-seven.vercel.app)",
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
      },
    });

    const reachable = response.ok;
    if (!reachable) {
      await response.body?.cancel().catch(() => {});
      return NextResponse.json<UrlCheckResult>({
        reachable: false,
        embedsInline: false,
        previewFound: false,
      });
    }

    const embedsInline = allowsInlineEmbed(response.headers);
    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    let previewFound = false;

    if (contentType.includes("text/html") || contentType.includes("application/xhtml+xml")) {
      const headChunk = await readHeadChunk(response);
      previewFound = hasPreviewMetadata(headChunk);
    } else {
      await response.body?.cancel().catch(() => {});
    }

    return NextResponse.json<UrlCheckResult>({
      reachable: true,
      embedsInline,
      previewFound,
    });
  } catch {
    return NextResponse.json<UrlCheckResult>({
      reachable: false,
      embedsInline: false,
      previewFound: false,
    });
  }
}
