/**
 * KaTeX 与 Fontsource 的 CSS 同时声明 woff2 / woff / ttf 字体回退。
 * Colophon 目标为支持 woff2 的现代浏览器，在 Vite 处理 CSS 前去掉 woff/ttf 回退，
 * 构建只复制 woff2 字体（仍保留原 CSS 的 woff2 src）。
 */
export function colophonKatexWoff2Plugin(): {
  name: string;
  enforce: "pre";
  transform(code: string, id: string): { code: string; map: null } | null;
} {
  return {
    name: "colophon-katex-woff2-only",
    enforce: "pre" as const,
    transform(code: string, id: string) {
      const clean = id.split("?")[0]!.replace(/\\/g, "/");
      const isKatex = clean.endsWith("/katex/dist/katex.css") || clean.endsWith("/katex/dist/katex.min.css");
      const isFontsource = clean.includes("/@fontsource/") && clean.endsWith(".css");
      if (!isKatex && !isFontsource) return null;
      const next = code
        .replace(/,\s*url\([^)]*\.woff\)\s*format\(\s*["']woff["']\s*\)/g, "")
        .replace(/,\s*url\([^)]*\.ttf\)\s*format\(\s*["']truetype["']\s*\)/g, "");
      return next === code ? null : { code: next, map: null };
    },
  };
}
