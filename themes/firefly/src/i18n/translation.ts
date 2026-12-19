import { siteConfig } from "../config";
import { createI18n, resolveBuildLang } from "../_colophon/i18n";
import siteOptions from "../data/site.json";
import type I18nKey from "./i18nKey";
import { en } from "./languages/en";
import { es } from "./languages/es";
import { ja } from "./languages/ja";
import { ko } from "./languages/ko";
import { ru } from "./languages/ru";
import { zh_CN } from "./languages/zh_CN";
import { zh_TW } from "./languages/zh_TW";

export type Translation = {
	[K in I18nKey]: string;
};

const defaultTranslation = en;
const sharedI18n = createI18n({ lang: resolveBuildLang(String((siteOptions as { lang?: string }).lang ?? "zh_CN")) });

const map: { [key: string]: Translation } = {
	en: en,
	en_us: en,
	en_gb: en,
	en_au: en,
	zh_cn: zh_CN,
	zh_tw: zh_TW,
	ja: ja,
	ja_jp: ja,
	ru: ru,
	ru_ru: ru,
	ko: ko,
	ko_kr: ko,
	es: es,
	es_es: es,
};

export function getTranslation(lang: string): Translation {
	return map[lang.toLowerCase()] || defaultTranslation;
}

export function i18n(key: I18nKey): string {
	const lang = siteConfig.lang || "en";
	const currentLang = getTranslation(lang);
	const value = currentLang[key];

	if (value) return value;
	const shared = sharedI18n.t(key as string);
	if (shared && shared !== key) return shared;
	return defaultTranslation[key] || key;
}
