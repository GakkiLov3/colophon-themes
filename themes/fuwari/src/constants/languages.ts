/** 站点语言在界面上的显示名。key 与 site.json#lang 的取值一致。 */
export const LANGUAGE_LABELS: { [key: string]: string } = {
	zh_CN: "中文",
	zh_TW: "繁體中文",
	en: "English",
	ja: "日本語",
	ko: "한국어",
	es: "Español",
	id: "Bahasa Indonesia",
	th: "ไทย",
	tr: "Türkçe",
	vi: "Tiếng Việt",
};

/**
 * 同一页面在指定语言下的地址。默认语言不带前缀。
 *
 * 非默认语言的构建里 BASE_URL 已经带上了语言前缀（/site/en/），
 * 所以先按 BASE_URL 剥掉，再加目标语言的前缀，否则会出现 /site/en/en/。
 */
export function languagePath(
	target: string,
	current: string,
	defaultLanguage: string,
	baseUrl: string,
	pathname: string,
): string {
	const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
	const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, "");
	const currentPrefix = current === defaultLanguage ? "" : `${current}/`;
	const root = currentPrefix && base.endsWith(currentPrefix) ? base.slice(0, -currentPrefix.length) : base;
	const prefix = target === defaultLanguage ? "" : `${target}/`;
	return `${root}${prefix}${rest}`.replace(/\/{2,}/g, "/");
}
