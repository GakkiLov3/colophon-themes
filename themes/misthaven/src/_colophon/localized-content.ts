/**
 * 单篇文章 / 作品多语言（Colophon 0.5.5 地板能力）。
 *
 * 约定：
 * - 主条目：src/content/{posts,projects}/<slug>.md，可选 frontmatter lang 声明主语言；
 * - 译文：同目录 <slug>.<locale>.md，frontmatter 含 translationOf: <slug>、lang: <locale>，
 *   title / description / Markdown 正文为译文；封面、标签、日期、链接、时段等共享字段始终以主条目为准；
 * - 主题按本次构建语言（SITE_LANG / siteBuildLang）选译文；没有对应译文时回退主条目。
 * - 译文文件不参与列表 / 归档 / 标签 / 搜索 / RSS / sitemap / 路由生成。
 */

type AnyEntry = {
  id?: string;
  slug?: string;
  body?: string;
  collection?: string;
  data: Record<string, any>;
  render?: (...args: any[]) => Promise<any>;
};

const LOCALIZED_KEYS = new Set(["title", "description", "lang", "translationOf"]);

export function normalizeContentLocale(language: string | undefined | null): string {
  return String(language ?? "").trim().replace(/-/g, "_").toLowerCase();
}

export function isTranslationEntry(entry: AnyEntry | null | undefined): boolean {
  return Boolean(entry && typeof entry.data?.translationOf === "string" && entry.data.translationOf.trim());
}

export function primarySlugOf(entry: AnyEntry): string {
  return String(entry.data?.translationOf || entry.id || entry.slug || "").trim();
}

function localizedWrapper<T extends AnyEntry>(primary: T, translation: T, baseSlug: string): T {
  const mergedData: Record<string, any> = { ...translation.data };
  // 共享字段以主条目为准，避免译文文件里过期的封面 / 标签 / 时段覆盖主条目
  for (const [key, value] of Object.entries(primary.data)) {
    if (!LOCALIZED_KEYS.has(key)) mergedData[key] = value;
  }
  mergedData.title = translation.data.title ?? primary.data.title ?? "";
  mergedData.description = translation.data.description ?? primary.data.description ?? "";
  mergedData.lang = translation.data.lang ?? primary.data.lang;
  const wrapper: Record<string, any> = {
    ...translation,
    id: baseSlug,
    slug: baseSlug,
    data: mergedData,
  };
  if (typeof translation.render === "function") {
    const renderTranslation = translation.render.bind(translation);
    wrapper.render = (...args: any[]) => renderTranslation(...args);
  } else if (typeof primary.render === "function") {
    const renderPrimary = primary.render.bind(primary);
    wrapper.render = (...args: any[]) => renderPrimary(...args);
  }
  return wrapper as T;
}

/**
 * 把集合里的主条目 + 译文条目整理成「每个逻辑条目一个当前语言视图」：
 * - 返回数组只包含主条目，顺序沿用输入里的主条目顺序；
 * - 条目的 id / slug 总是主条目 slug（路由、链接、上一篇下一篇都用它）；
 * - 当前构建语言有译文时，data 的 title / description 与 render()/body 切到译文，
 *   共享字段仍来自主条目；没有译文时返回主条目本身（即使 UI 是英文，也显示主语言）。
 */
export function localizeEntries<T extends AnyEntry>(entries: T[], buildLang: string | undefined): T[] {
  const list = Array.isArray(entries) ? entries : [];
  const primaries: T[] = [];
  const primaryBySlug = new Map<string, T>();
  const translations = new Map<string, T>();

  for (const entry of list) {
    if (isTranslationEntry(entry)) {
      const parent = primarySlugOf(entry);
      const locale = normalizeContentLocale(entry.data?.lang);
      if (!parent || !locale) continue;
      const key = `${parent}\u0000${locale}`;
      if (!translations.has(key)) translations.set(key, entry);
    } else {
      primaries.push(entry);
      const slug = primarySlugOf(entry);
      if (slug && !primaryBySlug.has(slug)) primaryBySlug.set(slug, entry);
    }
  }

  const locale = normalizeContentLocale(buildLang);
  return primaries.map((primary) => {
    const slug = primarySlugOf(primary);
    if (!slug || !locale) return primary;
    const translation = translations.get(`${slug}\u0000${locale}`);
    if (!translation) return primary;
    return localizedWrapper(primary, translation, slug);
  });
}

/** 单条查找（例如需要按 slug 取当前语言版本时）；找不到返回 undefined。 */
export function findLocalizedEntry<T extends AnyEntry>(entries: T[], slug: string, buildLang: string | undefined): T | undefined {
  const localized = localizeEntries(entries, buildLang);
  return localized.find((entry) => primarySlugOf(entry) === slug || entry.id === slug);
}

/** 内容语言属性：译文用译文语言，主语言缺省时回退站点默认语言，并转为 BCP-47（zh_CN → zh-CN）。 */
export function contentLangAttr(lang: string | undefined | null, fallback: string): string {
  const value = (lang && lang.trim()) || (fallback && fallback.trim()) || "zh_CN";
  return value.replace(/_/g, "-");
}
