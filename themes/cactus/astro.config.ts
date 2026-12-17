import fs from "node:fs";
import { satteri, satteriHeadingIdsPlugin } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwind from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";
import expressiveCode from "astro-expressive-code";
import icon from "astro-icon";
import robotsTxt from "astro-robots-txt";
import webmanifest from "astro-webmanifest";
import { satteriImgMetaPlugin } from "./src/_colophon/images";
import { colophonKatexWoff2Plugin } from "./src/_colophon/katex";
import {
	colophonTaskLabels,
	colophonVideoTitle,
	satteriColophonMdastPlugins,
} from "./src/_colophon/markdown";
import { robotsPolicy } from "./src/_colophon/robots";
import {
	satteriAutolinkHeadingsPlugin,
	satteriExternalLinksPlugin,
	satteriFootnoteLabelPlugin,
	satteriKatexPlugin,
	satteriReadingTimePlugin,
	satteriTaskCheckboxPlugin,
	satteriUnwrapImagesPlugin,
} from "./src/plugins/satteri";
import { expressiveCodeOptions, siteBuildLang, siteConfig, siteFeatures } from "./src/site.config";

const taskLabels = colophonTaskLabels(siteBuildLang);
const videoTitle = colophonVideoTitle(siteBuildLang);

// https://astro.build/config
export default defineConfig({
	site: process.env.SITE_URL || siteConfig.url,
	base: process.env.BASE_PATH || "/",
	outDir: process.env.SITE_OUT_DIR || "dist",
	image: {
		domains: ["webmention.io"],
	},
	integrations: [
		expressiveCode(expressiveCodeOptions),
		icon(),
		sitemap({ lastmod: new Date() }),
		mdx(),
		robotsTxt({
			// 站点是否允许收录，由 site.json#features.robots 决定
			policy: robotsPolicy(siteFeatures.robots),
			sitemap: siteFeatures.robots === false ? false : true,
		}),
		webmanifest({
			// See: https://github.com/alextim/astro-lib/blob/main/packages/astro-webmanifest/README.md
			name: siteConfig.title,
			description: siteConfig.description,
			lang: siteConfig.lang,
			icon: "public/icon.svg", // the source for generating favicon & icons
			icons: [
				{
					src: "icons/apple-touch-icon.png", // used in src/components/BaseHead.astro L:26
					sizes: "180x180",
					type: "image/png",
				},
				{
					src: "icons/icon-192.png",
					sizes: "192x192",
					type: "image/png",
				},
				{
					src: "icons/icon-512.png",
					sizes: "512x512",
					type: "image/png",
				},
			],
			start_url: process.env.BASE_PATH || "/",
			background_color: "#1d1f21",
			theme_color: "#2bbc8a",
			display: "standalone",
			config: {
				insertFaviconLinks: false,
				insertThemeColorMeta: false,
				insertManifestLink: false,
			},
		}),
	],
	markdown: {
		processor: satteri({
			features: { directive: true, ...(siteFeatures.katex ? { math: true } : {}) },
			mdastPlugins: [
				satteriUnwrapImagesPlugin(),
				satteriReadingTimePlugin(),
				...satteriColophonMdastPlugins({ videoTitle }),
			],
			hastPlugins: [
				...(siteFeatures.katex ? [satteriKatexPlugin()] : []),
				satteriHeadingIdsPlugin(),
				satteriAutolinkHeadingsPlugin(),
				satteriFootnoteLabelPlugin(),
				satteriExternalLinksPlugin(),
				satteriImgMetaPlugin(),
				satteriTaskCheckboxPlugin(taskLabels),
			],
		}),
	},
	vite: {
		plugins: [colophonKatexWoff2Plugin(), tailwind(), rawFonts([".ttf", ".woff"])],
	},
	env: {
		schema: {
			WEBMENTION_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
			WEBMENTION_URL: envField.string({ context: "client", access: "public", optional: true }),
			WEBMENTION_PINGBACK: envField.string({ context: "client", access: "public", optional: true }),
		},
	},
});

function rawFonts(ext: string[]) {
	return {
		name: "vite-plugin-raw-fonts",
		// @ts-expect-error:next-line
		transform(_, id) {
			if (ext.some((e) => id.endsWith(e))) {
				const buffer = fs.readFileSync(id);
				return {
					code: `export default ${JSON.stringify(buffer)}`,
					map: null,
					moduleType: "js",
				};
			}
		},
	};
}
