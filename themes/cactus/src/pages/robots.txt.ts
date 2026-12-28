import type { APIRoute } from "astro";
import { robotsResponse } from "../_colophon/robots";
import { siteConfig, siteFeatures } from "../site.config";

export const GET: APIRoute = ({ site }) =>
	robotsResponse({
		enabled: siteFeatures.robots,
		siteUrl: site ?? siteConfig.url,
		baseUrl: import.meta.env.BASE_URL,
	});
