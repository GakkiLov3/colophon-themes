<script lang="ts">
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { url } from "@utils/url-utils.ts";
import { onMount } from "svelte";
import type { SearchResult } from "@/global";

let keywordDesktop = "";
let keywordMobile = "";
let result: SearchResult[] = [];
let isSearching = false;
let pagefindLoaded = false;
let initialized = false;

const fakeResult: SearchResult[] = [
	{
		url: url("/"),
		meta: {
			title: "This Is a Fake Search Result",
		},
		excerpt:
			"Because the search cannot work in the <mark>dev</mark> environment.",
	},
	{
		url: url("/"),
		meta: {
			title: "If You Want to Test the Search",
		},
		excerpt: "Try running <mark>npm build && npm preview</mark> instead.",
	},
];

const setPanelVisibility = (show: boolean): void => {
	const panel = document.getElementById("search-panel");
	if (!panel) return;

	panel.classList.toggle("float-panel-closed", !show);
	panel.toggleAttribute("inert", !show);
	panel.setAttribute("aria-hidden", String(!show));
	document.getElementById("search-switch")?.setAttribute("aria-expanded", String(show));
};

const togglePanel = () => {
	const panel = document.getElementById("search-panel");
	if (!panel) return;
	const show = panel.classList.contains("float-panel-closed");
	setPanelVisibility(show);
	if (show) {
		requestAnimationFrame(() => {
			panel.querySelector<HTMLInputElement>("#search-bar-inside input")?.focus();
		});
	}
};

const search = async (keyword: string, _isDesktop: boolean): Promise<void> => {
	if (!keyword.trim()) {
		setPanelVisibility(false);
		result = [];
		return;
	}

	if (!initialized) {
		return;
	}

	isSearching = true;

	try {
		let searchResults: SearchResult[] = [];

		if (import.meta.env.PROD && pagefindLoaded && window.pagefind) {
			const response = await window.pagefind.search(keyword);
			searchResults = await Promise.all(
				response.results.map((item) => item.data()),
			);
		} else if (import.meta.env.DEV) {
			searchResults = fakeResult;
		} else {
			searchResults = [];
			console.error("Pagefind is not available in production environment.");
		}

		result = searchResults;
		setPanelVisibility(keyword.trim().length > 0);
	} catch (error) {
		console.error("Search error:", error);
		result = [];
		setPanelVisibility(keyword.trim().length > 0);
	} finally {
		isSearching = false;
	}
};

onMount(() => {
	const initializeSearch = () => {
		initialized = true;
		pagefindLoaded =
			typeof window !== "undefined" &&
			!!window.pagefind &&
			typeof window.pagefind.search === "function";
		console.log("Pagefind status on init:", pagefindLoaded);
		if (keywordDesktop) search(keywordDesktop, true);
		if (keywordMobile) search(keywordMobile, false);
	};

	if (import.meta.env.DEV) {
		console.log(
			"Pagefind is not available in development mode. Using mock data.",
		);
		initializeSearch();
	} else {
		document.addEventListener("pagefindready", () => {
			console.log("Pagefind ready event received.");
			initializeSearch();
		});
		document.addEventListener("pagefindloaderror", () => {
			console.warn(
				"Pagefind load error event received. Search functionality will be limited.",
			);
			initializeSearch(); // Initialize with pagefindLoaded as false
		});

		// Fallback in case events are not caught or pagefind is already loaded by the time this script runs
		setTimeout(() => {
			if (!initialized) {
				console.log("Fallback: Initializing search after timeout.");
				initializeSearch();
			}
		}, 2000); // Adjust timeout as needed
	}
});

$: if (initialized && keywordDesktop) {
	(async () => {
		await search(keywordDesktop, true);
	})();
}

$: if (initialized && keywordMobile) {
	(async () => {
		await search(keywordMobile, false);
	})();
}
</script>

<!-- search bar for desktop view -->
<div id="search-bar" class="hidden lg:flex transition-all items-center h-11 mr-2 rounded-lg
      bg-black/[0.04] hover:bg-black/[0.06] focus-within:bg-black/[0.06]
      dark:bg-white/5 dark:hover:bg-white/10 dark:focus-within:bg-white/10
">
    <Icon icon="material-symbols:search" class="absolute text-[1.25rem] pointer-events-none ml-3 transition my-auto text-black/50 dark:text-white/50" aria-hidden="true"></Icon>
    <input type="search" name="q" autocomplete="off" spellcheck="false" aria-label={i18n(I18nKey.search)} placeholder={`${i18n(I18nKey.search)}…`} bind:value={keywordDesktop} on:focus={() => search(keywordDesktop, true)}
           class="search-input transition-all pl-10 text-sm bg-transparent
         h-full w-40 active:w-60 focus:w-60 text-black/70 dark:text-white/70"
    >
</div>

<!-- toggle btn for phone/tablet view -->
<button type="button" on:click={togglePanel} aria-label={i18n(I18nKey.searchPanel)} aria-controls="search-panel" aria-expanded="false" id="search-switch"
        class="btn-plain scale-animation lg:!hidden rounded-lg w-11 h-11 active:scale-90">
    <Icon icon="material-symbols:search" class="text-[1.25rem]" aria-hidden="true"></Icon>
</button>

<!-- search panel -->
<div id="search-panel" inert aria-hidden="true" role="region" aria-label={i18n(I18nKey.searchPanel)} class="float-panel float-panel-closed search-panel absolute md:w-[30rem]
top-20 left-4 md:left-[unset] right-4 shadow-2xl rounded-2xl p-2">

    <!-- search bar inside panel for phone/tablet -->
    <div id="search-bar-inside" class="flex relative lg:hidden transition-all items-center h-11 rounded-xl
      bg-black/[0.04] hover:bg-black/[0.06] focus-within:bg-black/[0.06]
      dark:bg-white/5 dark:hover:bg-white/10 dark:focus-within:bg-white/10
  ">
        <Icon icon="material-symbols:search" class="absolute text-[1.25rem] pointer-events-none ml-3 transition my-auto text-black/50 dark:text-white/50" aria-hidden="true"></Icon>
        <input type="search" name="q" autocomplete="off" spellcheck="false" aria-label={i18n(I18nKey.search)} placeholder={`${i18n(I18nKey.search)}…`} bind:value={keywordMobile}
               class="search-input pl-10 absolute inset-0 text-sm bg-transparent
               focus:w-60 text-black/70 dark:text-white/70"
        >
    </div>

    <div role="status" aria-live="polite" class="px-3 py-2 text-sm text-50">
        {#if isSearching}
            {i18n(I18nKey.searching)}
        {:else if result.length > 0}
            {i18n(I18nKey.searchResults).replace("{count}", String(result.length))}
        {:else if (keywordDesktop.trim().length > 0 || keywordMobile.trim().length > 0)}
            {i18n(I18nKey.noResults)}
        {/if}
    </div>

    <!-- search results -->
    {#each result as item}
        <a href={item.url}
           class="transition first-of-type:mt-2 lg:first-of-type:mt-0 group block
       rounded-xl text-lg px-3 py-2 hover:bg-[var(--btn-plain-bg-hover)] active:bg-[var(--btn-plain-bg-active)]">
            <div class="transition text-90 inline-flex font-bold group-hover:text-[var(--primary)]">
                {item.meta.title}<Icon icon="fa6-solid:chevron-right" class="transition text-[0.75rem] translate-x-1 my-auto text-[var(--primary)]" aria-hidden="true"></Icon>
            </div>
            <div class="transition text-sm text-50">
                {@html item.excerpt}
            </div>
        </a>
    {/each}
</div>

<style>
  .search-input:focus {
    outline: 0;
  }
  .search-input:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -2px;
    border-radius: 0.5rem;
  }
  .search-panel {
    max-height: calc(100vh - 100px);
    overflow-y: auto;
  }
</style>
