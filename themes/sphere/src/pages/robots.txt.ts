import type { APIRoute } from "astro"
import { robotsResponse } from "../_colophon/robots"
import { siteFeatures } from "@consts"

export const GET: APIRoute = () =>
  robotsResponse({
    enabled: siteFeatures.robots !== false,
    siteUrl: import.meta.env.SITE || "https://example.com/",
    baseUrl: import.meta.env.BASE_URL,
  })
