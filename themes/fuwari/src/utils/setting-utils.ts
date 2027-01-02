import {
	AUTO_MODE,
	DARK_MODE,
	DEFAULT_THEME,
	LIGHT_MODE,
} from "@constants/constants.ts";
import { expressiveCodeConfig } from "@/config";
import type { LIGHT_DARK_MODE } from "@/types/config";

export function getDefaultHue(): number {
	const fallback = "250";
	if (typeof document === "undefined") return Number.parseInt(fallback, 10);
	const configCarrier = document.getElementById("config-carrier");
	return Number.parseInt(configCarrier?.dataset.hue || fallback, 10);
}

function validHue(value: number): number {
	return Number.isFinite(value) && value >= 0 && value <= 360 ? value : getDefaultHue();
}

export function getHue(): number {
	if (typeof localStorage === "undefined") return getDefaultHue();
	let stored: string | null = null;
	try { stored = localStorage.getItem("hue"); } catch {}
	return stored ? validHue(Number.parseInt(stored, 10)) : getDefaultHue();
}

export function setHue(hue: number): void {
	if (typeof document === "undefined") return;
	const safe = validHue(hue);
	try { localStorage.setItem("hue", String(safe)); } catch {}
	const r = document.querySelector(":root") as HTMLElement;
	if (!r) return;
	r.style.setProperty("--hue", String(safe));
}

export function applyThemeToDocument(theme: LIGHT_DARK_MODE): void {
	switch (theme) {
		case LIGHT_MODE:
			document.documentElement.classList.remove("dark");
			break;
		case DARK_MODE:
			document.documentElement.classList.add("dark");
			break;
		case AUTO_MODE:
			if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
				document.documentElement.classList.add("dark");
			} else {
				document.documentElement.classList.remove("dark");
			}
			break;
	}

	// Set the theme for Expressive Code
	document.documentElement.setAttribute(
		"data-theme",
		expressiveCodeConfig.theme,
	);
}

export function setTheme(theme: LIGHT_DARK_MODE): void {
	try { localStorage.setItem("colophon.theme", theme); } catch {}
	applyThemeToDocument(theme);
}

export function getStoredTheme(): LIGHT_DARK_MODE {
	try {
		return ((localStorage.getItem("colophon.theme") ?? localStorage.getItem("theme")) as LIGHT_DARK_MODE) || DEFAULT_THEME;
	} catch {
		return DEFAULT_THEME;
	}
}
