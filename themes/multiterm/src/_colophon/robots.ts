/**
 * Shared robots.txt policy + response.
 * features.robots === false -> Disallow: / and no Sitemap line.
 */

export interface RobotsPolicyEntry {
  userAgent: string;
  allow?: string | string[];
  disallow?: string | string[];
}

export function robotsPolicy(enabled: boolean): RobotsPolicyEntry[] {
  return enabled ? [{ userAgent: "*", allow: "/" }] : [{ userAgent: "*", disallow: "/" }];
}

/** In a language shell build, robots.txt should point at the merged root sitemap. */
export function rootSiteBase(baseUrl: string): string {
  let base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const env = typeof process !== "undefined" ? process.env : undefined;
  const current = env?.SITE_LANG ?? "";
  const languages = (env?.SITE_LANGUAGES ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const fallback = languages[0] ?? "";
  if (current && fallback && current !== fallback && base.endsWith(`/${current}/`)) {
    base = base.slice(0, -(`${current}/`.length));
  }
  return base;
}

export function robotsText(options: { enabled: boolean; siteUrl: string | URL; baseUrl: string }): string {
  if (!options.enabled) {
    return "User-agent: *\nDisallow: /\n";
  }
  const base = rootSiteBase(options.baseUrl);
  const sitemapUrl = new URL(`${base.replace(/\/+$/, "")}/sitemap-index.xml`, options.siteUrl).href;
  const assetsPath = `${base.replace(/\/+$/, "")}/_astro/`;
  return `User-agent: *\nAllow: /\nDisallow: ${assetsPath}\n\nSitemap: ${sitemapUrl}\n`;
}

export function robotsResponse(options: { enabled: boolean; siteUrl: string | URL; baseUrl: string }): Response {
  return new Response(robotsText(options), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
