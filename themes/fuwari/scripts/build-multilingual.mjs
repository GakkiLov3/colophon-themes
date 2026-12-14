#!/usr/bin/env node
/**
 * 多语言站点构建。
 *
 * 内容只有一份（src/content/*），外壳按语言各构建一次：
 *   - 默认语言 → dist/                 （无前缀，/posts/x/）
 *   - 其它语言 → dist/<code>/          （/en/posts/x/）
 *
 * 语言清单来自仓库根的 .site.json#languages（由 Colophon 写入），
 * 默认语言来自 src/data/site.json#lang。
 *
 * 每套语言都有自己的 pagefind 索引，所以搜索不会串味。
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const readJson = (file, fallback) => {
	try {
		return JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
	} catch {
		return fallback;
	}
};

const site = readJson("src/data/site.json", {});
const manifest = readJson(".site.json", {});
const fallback = typeof site.lang === "string" && site.lang ? site.lang : "zh_CN";
const fromEnv = (process.env.SITE_LANGUAGES ?? "").split(",").map((item) => item.trim()).filter(Boolean);
const declared = fromEnv.length > 0
	? fromEnv
	: Array.isArray(manifest.languages)
		? manifest.languages.filter((item) => typeof item === "string" && item)
		: [];
const languages = declared.length > 0 ? [...new Set([fallback, ...declared])] : [fallback];
const defaultLanguage = fallback;

const baseInput = process.env.BASE_PATH || "/";
const basePath = baseInput.endsWith("/") ? baseInput : `${baseInput}/`;
const outDir = process.env.SITE_OUT_DIR || "dist";

const bin = (name) => {
	const local = path.join(root, "node_modules", ".bin", name);
	return fs.existsSync(local) ? local : name;
};

const run = (command, args, env) =>
	new Promise((resolve, reject) => {
		const child = spawn(command, args, { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });
		child.on("error", reject);
		child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`))));
	});

/**
 * 把产物里的根绝对路径（/uploads/x.png、/posts/y/）加上本次语言的前缀。
 *
 * 正文里的图片和链接是学生按「站内路径」写的（Colophon 上传后返回 /uploads/…），
 * Astro 不会给它们补 base；不补的话项目站（/repo/）上全部 404。
 * 必须是幂等的：Astro 已经加过 base 的路径（/_astro/…）不能再加一次。
 */
const rewriteRootUrls = async (dir, basePathForLanguage) => {
	const base = basePathForLanguage.replace(/\/+$/, "");
	if (!base) return;
	// 站点根 base（/repo）与本次语言 base（/repo/en）。已经是站点根绝对路径的链接
	// （语言切换、sitemap、跨语言链接）不能再加语言前缀，只有学生写的 /uploads、/posts 这类才补。
	const rootBase = basePath.replace(/\/+$/, "");
	const hasBase = (value, valueBase) => value === valueBase || value.startsWith(`${valueBase}/`);
	const addBase = (value) => {
		if (rootBase && hasBase(value, rootBase)) return value;
		if (hasBase(value, base)) return value;
		return `${base}${value}`;
	};
	const exts = new Set([".html", ".css"]);

	const patch = async (file) => {
		const before = await fs.promises.readFile(file, "utf8");
		let out = before;
		out = out.replace(/(href|src|action)="(\/(?!\/)[^"]*)"/g, (_, attr, value) => `${attr}="${addBase(value)}"`);
		out = out.replace(/(srcset|imagesrcset)="([^"]*)"/g, (_, attr, value) => {
			const next = value.replace(/(^|,\s*)(\/(?!\/)[^\s,]*)/g, (m, sep, p) => sep + addBase(p));
			return `${attr}="${next}"`;
		});
		out = out.replace(/url\(\s*(\/(?!\/)[^)]*?)\s*\)/g, (_, value) => `url(${addBase(value)})`);
		if (out !== before) await fs.promises.writeFile(file, out);
	};

	const walk = async (input) => {
		for (const entry of await fs.promises.readdir(input, { withFileTypes: true })) {
			const full = path.join(input, entry.name);
			if (entry.isDirectory()) await walk(full);
			else if (exts.has(path.extname(entry.name))) await patch(full);
		}
	};

	await walk(path.join(root, dir));
};

const build = async (language, target, basePathForLanguage) => {
	console.log(`\n▶ building ${language} → ${target} (base ${basePathForLanguage})`);
	await run(bin("astro"), ["build"], {
		SITE_LANG: language,
		SITE_LANGUAGES: languages.join(","),
		BASE_PATH: basePathForLanguage,
		SITE_OUT_DIR: target,
	});
	await rewriteRootUrls(target, basePathForLanguage);
	await run(bin("pagefind"), ["--site", target]);
};

const targets = languages.map((code) => ({
	code,
	dir: code === defaultLanguage ? outDir : path.join(".build", code),
	base: code === defaultLanguage ? basePath : `${basePath}${code}/`,
}));

fs.rmSync(path.join(root, ".build"), { recursive: true, force: true });

// Astro 不支持在同一个项目里并发构建（会抢 .astro 缓存），只能一种语言接一种
for (const target of targets) {
	await build(target.code, target.dir, target.base);
}

for (const target of targets) {
	if (target.code === defaultLanguage) continue;
	const dest = path.join(outDir, target.code);
	fs.rmSync(dest, { recursive: true, force: true });
	fs.cpSync(target.dir, dest, { recursive: true });
	fs.rmSync(target.dir, { recursive: true, force: true });
}

mergeSitemaps(targets.filter((target) => target.code !== defaultLanguage).map((target) => target.code));

function mergeSitemaps(codes) {
	const main = path.join(outDir, "sitemap-0.xml");
	if (!fs.existsSync(main)) return;
	let xml = fs.readFileSync(main, "utf8");
	for (const code of codes) {
		const dir = path.join(outDir, code);
		const extra = path.join(dir, "sitemap-0.xml");
		if (fs.existsSync(extra)) {
			const urls = [...fs.readFileSync(extra, "utf8").matchAll(/<url>[\s\S]*?<\/url>/g)].map((match) => match[0]);
			xml = xml.replace("</urlset>", `${urls.join("\n")}\n</urlset>`);
		}
		for (const file of ["sitemap-0.xml", "sitemap-index.xml"]) {
			fs.rmSync(path.join(dir, file), { force: true });
		}
	}
	fs.writeFileSync(main, xml);
}
