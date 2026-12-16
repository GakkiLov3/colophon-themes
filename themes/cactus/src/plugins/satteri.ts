import fs from "node:fs";
import path from "node:path";
import katex from "katex";
import type { Image, Nodes, Parents } from "mdast";
import { toString as mdastToString } from "mdast-util-to-string";
import type { HastPluginDefinition, MdastPluginDefinition } from "satteri";

export function readImageSize(
	publicDir: string,
	src: unknown,
): { width: number; height: number } | null {
	if (typeof src !== "string") return null;
	const clean = src.split(/[?#]/)[0]?.trim() ?? "";
	if (
		!clean ||
		/^https?:\/\//i.test(clean) ||
		clean.startsWith("//") ||
		clean.startsWith("data:")
	) {
		return null;
	}
	let rel = clean.replace(/^\/+/, "");
	if (!rel) return null;
	try {
		rel = decodeURIComponent(rel);
	} catch {
		return null;
	}
	let realPublic: string;
	let realFull: string;
	try {
		realPublic = fs.realpathSync(publicDir);
		const candidate = path.resolve(realPublic, rel);
		realFull = fs.realpathSync(candidate);
	} catch {
		return null;
	}
	if (!realFull.startsWith(realPublic + path.sep)) return null;
	let buf: Buffer;
	try {
		if (!fs.statSync(realFull).isFile()) return null;
		buf = fs.readFileSync(realFull);
	} catch {
		return null;
	}
	if (buf.length < 10) return null;

	// PNG
	if (
		buf.length >= 24 &&
		buf[0] === 0x89 &&
		buf[1] === 0x50 &&
		buf[2] === 0x4e &&
		buf[3] === 0x47
	) {
		const width = buf.readUInt32BE(16);
		const height = buf.readUInt32BE(20);
		if (width > 0 && height > 0) return { width, height };
	}

	// GIF
	if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
		const width = buf.readUInt16LE(6);
		const height = buf.readUInt16LE(8);
		if (width > 0 && height > 0) return { width, height };
	}

	// WebP
	if (
		buf.length >= 30 &&
		buf.toString("ascii", 0, 4) === "RIFF" &&
		buf.toString("ascii", 8, 12) === "WEBP"
	) {
		const chunk = buf.toString("ascii", 12, 16);
		if (chunk === "VP8X") {
			const width = 1 + ((buf[24] ?? 0) | ((buf[25] ?? 0) << 8) | ((buf[26] ?? 0) << 16));
			const height = 1 + ((buf[27] ?? 0) | ((buf[28] ?? 0) << 8) | ((buf[29] ?? 0) << 16));
			if (width > 0 && height > 0) return { width, height };
		}
		if (chunk === "VP8 " && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
			const width = buf.readUInt16LE(26) & 0x3fff;
			const height = buf.readUInt16LE(28) & 0x3fff;
			if (width > 0 && height > 0) return { width, height };
		}
		if (chunk === "VP8L" && buf[20] === 0x2f) {
			const b0 = buf[21] ?? 0;
			const b1 = buf[22] ?? 0;
			const b2 = buf[23] ?? 0;
			const b3 = buf[24] ?? 0;
			const width = 1 + (((b1 & 0x3f) << 8) | b0);
			const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
			if (width > 0 && height > 0) return { width, height };
		}
	}

	// JPEG
	if (buf[0] === 0xff && buf[1] === 0xd8) {
		let i = 2;
		while (i + 9 < buf.length) {
			if (buf[i] !== 0xff) {
				i += 1;
				continue;
			}
			while (i < buf.length && buf[i] === 0xff) i += 1;
			if (i >= buf.length) break;
			const marker = buf[i++] ?? 0;
			if (marker === 0xd9 || marker === 0xda) break;
			if (i + 2 > buf.length) break;
			const segLen = buf.readUInt16BE(i);
			if (segLen < 2 || i + segLen > buf.length) break;
			const isSof =
				marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
			if (isSof && i + 7 < buf.length) {
				const height = buf.readUInt16BE(i + 3);
				const width = buf.readUInt16BE(i + 5);
				if (width > 0 && height > 0) return { width, height };
			}
			i += segLen;
		}
	}

	// SVG
	if (rel.toLowerCase().endsWith(".svg")) {
		const head = buf.toString("utf8", 0, Math.min(buf.length, 4096));
		const wMatch = head.match(/\bwidth\s*=\s*["']\s*(\d+(?:\.\d+)?)(?:px)?\s*["']/i);
		const hMatch = head.match(/\bheight\s*=\s*["']\s*(\d+(?:\.\d+)?)(?:px)?\s*["']/i);
		if (wMatch && hMatch) {
			const width = Math.round(Number(wMatch[1]));
			const height = Math.round(Number(hMatch[1]));
			if (width > 0 && height > 0) return { width, height };
		}
		const vb = head.match(
			/\bviewBox\s*=\s*["']\s*[\d.-]+\s+[\d.-]+\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*["']/i,
		);
		if (vb) {
			const width = Math.round(Number(vb[1]));
			const height = Math.round(Number(vb[2]));
			if (width > 0 && height > 0) return { width, height };
		}
	}

	return null;
}

export function satteriKatexPlugin(): HastPluginDefinition {
	const render = (tex: string, displayMode: boolean): string | null => {
		if (!tex) return null;
		try {
			return katex.renderToString(tex, {
				displayMode,
				throwOnError: false,
				output: "htmlAndMathml",
			});
		} catch {
			return null;
		}
	};
	const classList = (value: unknown): string[] => {
		if (Array.isArray(value)) return value.map(String);
		if (typeof value === "string") return value.split(/\s+/).filter(Boolean);
		return [];
	};
	return {
		name: "cactus-katex",
		element: [
			{
				filter: ["pre"],
				visit(node, ctx) {
					if (!Array.isArray(node.children)) return;
					const code = node.children.find(
						(child): child is Extract<typeof child, { type: "element" }> =>
							child.type === "element" && child.tagName === "code",
					);
					if (!code || code.type !== "element") return;
					const classes = classList(code.properties?.className);
					if (!classes.includes("language-math") || !classes.includes("math-display")) return;
					const html = render(ctx.textContent(code).trim(), true);
					if (!html) return;
					return { type: "raw", value: html };
				},
			},
			{
				filter: ["code"],
				visit(node, ctx) {
					const classes = classList(node.properties?.className);
					if (!classes.includes("language-math") || !classes.includes("math-inline")) return;
					const html = render(ctx.textContent(node).trim(), false);
					if (!html) return;
					return { type: "raw", value: html };
				},
			},
		],
	};
}

export function satteriImgMetaPlugin(): HastPluginDefinition {
	const publicDir = path.resolve(process.cwd(), "public");
	return {
		name: "cactus-img-meta",
		element: {
			filter: ["img"],
			visit(node, ctx) {
				const props = node.properties ?? {};
				if (!props.loading) ctx.setProperty(node, "loading", "lazy");
				if (!props.decoding) ctx.setProperty(node, "decoding", "async");
				if (props.width == null || props.height == null) {
					const size = readImageSize(publicDir, props.src);
					if (size) {
						if (props.width == null) ctx.setProperty(node, "width", size.width);
						if (props.height == null) ctx.setProperty(node, "height", size.height);
					}
				}
			},
		},
	};
}

export function satteriAutolinkHeadingsPlugin(): HastPluginDefinition {
	return {
		name: "cactus-autolink-headings",
		element: {
			filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
			visit(node) {
				const id = node.properties?.id;
				if (typeof id !== "string" || !id) return;
				return {
					...node,
					children: [
						{
							type: "element",
							tagName: "a",
							properties: { href: `#${id}`, className: ["not-prose"] },
							children: [...node.children],
						},
					],
				};
			},
		},
	};
}

export function satteriReadingTimePlugin(): () => MdastPluginDefinition {
	return () => {
		let done = false;
		return {
			name: "cactus-reading-time",
			text(node, ctx) {
				if (done) return;

				let root: Readonly<Nodes> = node;
				let parent: Readonly<Parents> | undefined = ctx.parent(root);
				while (parent) {
					root = parent;
					parent = ctx.parent(root);
				}

				done = true;
				const textOnPage = mdastToString(root);
				const cjkChars = (textOnPage.match(/[\u4e00-\u9fff]/g) ?? []).length;
				const nonCjkWords = textOnPage
					.replace(/[\u4e00-\u9fff]/g, " ")
					.split(/\s+/)
					.filter(Boolean).length;
				const minutes = Math.max(1, Math.round(cjkChars / 350 + nonCjkWords / 200));

				ctx.data.astro!.frontmatter.readingTime = `${minutes} min read`;
			},
		};
	};
}

export function satteriUnwrapImagesPlugin(): MdastPluginDefinition {
	return {
		name: "cactus-unwrap-images",
		paragraph(node): Image | undefined {
			const child = node.children[0];
			if (node.children.length === 1 && child?.type === "image") {
				return child;
			}
			return;
		},
	};
}

export function satteriFootnoteLabelPlugin(): HastPluginDefinition {
	return {
		name: "cactus-footnote-label",
		element: {
			filter: ["h2"],
			visit(node, ctx) {
				if (node.properties?.id !== "footnote-label") return;
				ctx.setProperty(node, "className", [""]);
			},
		},
	};
}

export function satteriExternalLinksPlugin(): HastPluginDefinition {
	return {
		name: "cactus-external-links",
		element: {
			filter: ["a"],
			visit(node, ctx) {
				const href = node.properties?.href;
				if (typeof href !== "string" || !href) return;

				let url: URL;
				try {
					url = new URL(href);
				} catch {
					return; // relative path or fragment, not "external"
				}

				if (url.protocol !== "http:" && url.protocol !== "https:") return;

				ctx.setProperty(node, "rel", ["noreferrer", "noopener"]);
				ctx.setProperty(node, "target", "_blank");
			},
		},
	};
}

export function satteriTaskCheckboxPlugin(
	labels: { done?: string; todo?: string } = {},
): HastPluginDefinition {
	const done = labels.done || "Completed task";
	const todo = labels.todo || "Incomplete task";
	return {
		name: "cactus-task-checkbox-labels",
		element: {
			filter: ["input"],
			visit(node, ctx) {
				if (node.properties?.type !== "checkbox") return;
				const classes = Array.isArray(node.properties.className)
					? [...node.properties.className]
					: [];
				if (!classes.includes("colophon-task-checkbox")) classes.push("colophon-task-checkbox");
				ctx.setProperty(node, "className", classes);
				const checked = node.properties.checked !== undefined && node.properties.checked !== false;
				ctx.setProperty(node, "aria-label", checked ? done : todo);
			},
		},
	};
}
