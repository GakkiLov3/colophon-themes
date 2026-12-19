import type { APIRoute } from "astro";
import { robotsResponse } from "../_colophon/robots";
import { siteRobots } from "../site";

export const GET: APIRoute = () =>
  robotsResponse({
    enabled: siteRobots,
    siteUrl: import.meta.env.SITE || "https://example.com/",
    baseUrl: import.meta.env.BASE_URL,
  });
