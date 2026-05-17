import type { ImprintIdProductSpec } from "@/lib/imprintid/types";

function firstMatch(html: string, pattern: RegExp) {
  const match = html.match(pattern);
  return match?.[1]?.trim() ?? null;
}

function parseNumber(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value.replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function parseDimensions(value: string | null) {
  if (!value) {
    return null;
  }

  const match = value.match(/(\d+(?:\.\d+)?)\s*(?:in|")?\s*[x×]\s*(\d+(?:\.\d+)?)\s*(?:in|")?\s*[x×]\s*(\d+(?:\.\d+)?)/i);
  if (!match) {
    return null;
  }

  return {
    boxLength: Number(match[1]),
    boxWidth: Number(match[2]),
    boxHeight: Number(match[3])
  };
}

export function parseImprintIdProductHtml(html: string, sku: string): Partial<ImprintIdProductSpec> | null {
  const title =
    firstMatch(html, /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ??
    firstMatch(html, /<h1[^>]*>([^<]+)<\/h1>/i);

  const dimensions =
    parseDimensions(firstMatch(html, /(?:carton|case|box|package)\s*(?:size|dimensions?)[:\s]+([^<\n]+)/i)) ??
    parseDimensions(firstMatch(html, /(\d+(?:\.\d+)?\s*(?:in|")?\s*[x×]\s*\d+(?:\.\d+)?\s*(?:in|")?\s*[x×]\s*\d+(?:\.\d+)?)/i));

  const unitsPerBox = parseNumber(
    firstMatch(html, /(?:units?\s*per\s*(?:box|carton|case)|case\s*pack|carton\s*qty)[:\s]+(\d+)/i)
  );

  const boxWeight = parseNumber(
    firstMatch(html, /(?:carton|case|box)\s*weight[:\s]+(\d+(?:\.\d+)?)\s*(?:lb|lbs|pounds?)?/i) ??
      firstMatch(html, /weight[:\s]+(\d+(?:\.\d+)?)\s*(?:lb|lbs|pounds?)/i)
  );

  if (!title && !dimensions && !unitsPerBox && !boxWeight) {
    return null;
  }

 return {
    sku: sku.toUpperCase(),
    name: title ?? sku.toUpperCase(),
    category: "Promotional Products",
    ...(unitsPerBox ? { unitsPerBox } : {}),
    ...(dimensions ?? {}),
    ...(boxWeight ? { boxWeight } : {})
  };
}
