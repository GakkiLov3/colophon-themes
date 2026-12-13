import type { APIRoute } from "astro";
import { siteFeatures } from "@/config";
import { url } from "@utils/url-utils";

const robotsTxt = siteFeatures.robots
	? `
User-agent: *
Disallow: /_astro/

Sitemap: ${new URL(url("/sitemap-index.xml"), import.meta.env.SITE).href}
`.trim()
	: `
User-agent: *
Disallow: /
`.trim();

export const GET: APIRoute = () => {
	return new Response(robotsTxt, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
		},
	});
};
