import { NextResponse } from "next/server";

export interface UrlCheckResult {
  reachable: boolean;
  embedsInline: boolean;
  previewFound: boolean;
  siteTitle?: string;
  metaDescription?: string;
  themeColor?: string;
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
      if (!value.split(/\s+/).includes("*")) {
        return false;
      }
    }
  }

  return true;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&rsquo;/gi, "'")
    .replace(/&lsquo;/gi, "'")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractMetaContent(html: string, names: string[]): string | undefined {
  for (const attrValue of names) {
    const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const forward = new RegExp(
      `<meta\\b[^>]*?(?:property|name)=["']${escaped}["'][^>]*?content=["']([^"']+)["'][^>]*>`,
      "i"
    );
    const reverse = new RegExp(
      `<meta\\b[^>]*?content=["']([^"']+)["'][^>]*?(?:property|name)=["']${escaped}["'][^>]*>`,
      "i"
    );
    const match = html.match(forward) ?? html.match(reverse);
    if (match?.[1]) {
      const cleaned = decodeHtmlEntities(match[1]);
      if (cleaned) return cleaned;
    }
  }
  return undefined;
}

function normalizeHexColor(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  const shortMatch = trimmed.match(/^#([0-9a-fA-F]{3})$/);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  const fullMatch = trimmed.match(/^#([0-9a-fA-F]{6})$/);
  if (fullMatch) {
    return `#${fullMatch[1].toLowerCase()}`;
  }
  return undefined;
}

function extractPreviewMetadata(htmlChunk: string): {
  previewFound: boolean;
  siteTitle?: string;
  metaDescription?: string;
  themeColor?: string;
} {
  const ogTitle = extractMetaContent(htmlChunk, ["og:title", "twitter:title"]);
  const titleMatch = htmlChunk.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const tagTitle = titleMatch?.[1]
    ? decodeHtmlEntities(titleMatch[1])
    : undefined;
  const siteTitle = ogTitle || tagTitle;

  const metaDescription = extractMetaContent(htmlChunk, [
    "description",
    "og:description",
    "twitter:description",
  ]);

  const metaThemeColor = extractMetaContent(htmlChunk, [
    "theme-color",
    "msapplication-TileColor",
  ]);
  const cssPrimaryMatch = htmlChunk.match(
    /--(?:primary|brand|accent)(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,6})\b/i
  );
  const themeColor =
    normalizeHexColor(metaThemeColor) ??
    normalizeHexColor(cssPrimaryMatch?.[1]);

  const hasPreviewCardTag =
    /<meta\b[^>]*(?:property|name)=["'](?:og:(?:title|description|image)|twitter:(?:title|description|image|card))["'][^>]*>/i.test(
      htmlChunk
    );

  return {
    previewFound: Boolean(metaDescription || hasPreviewCardTag),
    siteTitle,
    metaDescription,
    themeColor,
  };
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

    if (
      contentType.includes("text/html") ||
      contentType.includes("application/xhtml+xml")
    ) {
      const headChunk = await readHeadChunk(response);
      const metadata = extractPreviewMetadata(headChunk);
      return NextResponse.json<UrlCheckResult>({
        reachable: true,
        embedsInline,
        ...metadata,
      });
    }

    await response.body?.cancel().catch(() => {});
    return NextResponse.json<UrlCheckResult>({
      reachable: true,
      embedsInline,
      previewFound: false,
    });
  } catch {
    return NextResponse.json<UrlCheckResult>({
      reachable: false,
      embedsInline: false,
      previewFound: false,
    });
  }
}
