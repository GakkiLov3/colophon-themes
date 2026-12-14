import type { APIRoute } from "astro";
import { siteFeatures } from "@/config";
import { robotsResponse } from "../_colophon/robots";

export const GET: APIRoute = () =>
	robotsResponse({ enabled: siteFeatures.robots, siteUrl: import.meta.env.SITE || "https://example.com/", baseUrl: import.meta.env.BASE_URL });
