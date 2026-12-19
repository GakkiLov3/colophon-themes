/**
 * Shared multilingual helpers: language list, base-aware languagePath,
 * first-paint language redirect, hreflang entries and footer switcher data.
 *
 * Rules:
 * - default language lives at the site root (/), every other language under /<code>/
 * - switching only changes the URL prefix and never doubles the site base
 * - 404 pages must not run the language redirect
 */

export const LANGUAGE_LABELS: Record<string, string> = {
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

export function normalizeLangCode(lang: string): string {
  return String(lang || "").trim().replace(/-/g, "_");
}

/** Resolve declared language list: default language first, deduplicated. */
export function resolveSiteLanguages(defaultLang: string, envList?: string, declared?: string[]): string[] {
  const fromEnv = String(envList ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const raw = fromEnv.length > 0 ? fromEnv : (declared ?? []).map((item) => String(item).trim()).filter(Boolean);
  const base = normalizeLangCode(defaultLang || raw[0] || "zh_CN");
  const seen = new Set<string>();
  const unique = raw.map((item) => normalizeLangCode(item)).filter((item) => {
    if (!item || seen.has(item)) return false;
    seen.add(item);
    return true;
  });
  const rest = unique.filter((item) => item !== base);
  return unique.includes(base) ? [base, ...rest] : [base, ...unique];
}

export function normalizeBase(baseUrl: string): string {
  const clean = String(baseUrl || "/");
  return clean.endsWith("/") ? clean : `${clean}/`;
}

/**
 * Path of the current page in another language build.
 *
 * In a non-default language build BASE_URL already contains the language
 * prefix (/site/en/), so strip it before adding the target prefix.
 */
export function languagePath(
  target: string,
  current: string,
  defaultLanguage: string,
  baseUrl: string,
  pathname: string,
): string {
  const base = normalizeBase(baseUrl);
  const rawPath = pathname || "/";
  const rest = rawPath.startsWith(base) ? rawPath.slice(base.length) : rawPath.replace(/^\//, "");
  const currentPrefix = current && current !== defaultLanguage ? `${current}/` : "";
  const root = currentPrefix && base.endsWith(currentPrefix) ? base.slice(0, -currentPrefix.length) : base;
  const prefix = target && target !== defaultLanguage ? `${target}/` : "";
  const restClean = rest.replace(/^\/+/, "");
  const joined = `${root}${prefix}${restClean}`.replace(/\/{2,}/g, "/");
  return joined.startsWith("/") ? joined : `/${joined}`;
}

/** URL path on the default language root for a built page. */
export function siteRootBase(baseUrl: string, current: string, defaultLanguage: string): string {
  const base = normalizeBase(baseUrl);
  const currentPrefix = current && current !== defaultLanguage ? `${current}/` : "";
  return currentPrefix && base.endsWith(currentPrefix) ? base.slice(0, -currentPrefix.length) : base;
}

export interface LanguageLink {
  code: string;
  label: string;
  href: string;
  current: boolean;
}

export function languageLinks(args: {
  languages: string[];
  current: string;
  defaultLanguage: string;
  baseUrl: string;
  pathname: string;
}): LanguageLink[] {
  return args.languages.map((code) => ({
    code,
    label: LANGUAGE_LABELS[code] ?? code,
    href: languagePath(code, args.current, args.defaultLanguage, args.baseUrl, args.pathname),
    current: code === args.current,
  }));
}

/**
 * Inline script for default-language pages: stored manual choice first,
 * then navigator.languages exact match, then primary language match, then default.
 */
export function initialLanguageScript(args: {
  base: string;
  langs: string[];
  def: string;
  current: string;
}): string {
  const payload = JSON.stringify(args).replace(/</g, "\\u003c");
  return `(function(){var o=${payload};var KEY="colophon-lang";var pref=null;try{pref=localStorage.getItem(KEY)}catch(e){}var target=null;if(pref&&o.langs.indexOf(pref)>=0)target=pref;if(!target){var list=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||""];var norm=function(c){return String(c||"").toLowerCase().replace(/_/g,"-")};for(var pass=0;pass<2&&!target;pass++){for(var i=0;i<list.length&&!target;i++){var want=norm(list[i]);for(var j=0;j<o.langs.length;j++){var have=norm(o.langs[j]);var hit=pass===0?want===have:want.split("-")[0]===have.split("-")[0];if(hit){target=o.langs[j];break}}}}}if(!target||target===o.current)return;var base=o.base||"/";if(base.charAt(base.length-1)!=="/")base+="/";var rest=location.pathname.indexOf(base)===0?location.pathname.slice(base.length):location.pathname.replace(/^\\//,"");location.replace(base+target+"/"+rest+location.search+location.hash)})();`;
}
