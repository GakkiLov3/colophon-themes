import type { CollectionEntry } from "astro:content"
import { createEffect, createMemo, createSignal, For, onMount } from "solid-js"
import Fuse from "fuse.js"
import ArrowCard from "@components/ArrowCard"
import { cn } from "@lib/utils"
import SearchBar from "@components/SearchBar"
import { formatShowingCount, t } from "../i18n"

type Props = {
  entry_name: "posts" | "projects"
  tags: string[]
  data: CollectionEntry<"posts">[] | CollectionEntry<"projects">[]
}

export default function SearchCollection({ entry_name, data, tags }: Props) {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "")
  const coerced = data.map((entry) => entry as CollectionEntry<"posts">)

  const [query, setQuery] = createSignal("")
  const [filter, setFilter] = createSignal(new Set<string>())
  const [descending, setDescending] = createSignal(false)

  const fuse = new Fuse(coerced, {
    keys: ["slug", "data.title", "data.description", "data.tags"],
    includeMatches: true,
    minMatchCharLength: 1,
    threshold: 0.4,
  })

  const collection = createMemo<CollectionEntry<"posts">[]>(() => {
    const filtered = (query().trim().length < 1
      ? coerced
      : fuse.search(query()).map((result) => result.item)
    ).filter((entry) =>
      Array.from(filter()).every((value) =>
        entry.data.tags.some((tag: string) =>
          tag.toLowerCase() === String(value).toLowerCase()
        )
      )
    )
    return descending() ? [...filtered].reverse() : filtered
  })

  function toggleDescending() {
    setDescending(!descending())
  }

  function toggleTag(tag: string) {
    setFilter((prev) =>
      new Set(prev.has(tag)
        ? [...prev].filter((item) => item !== tag)
        : [...prev, tag]
      )
    )
  }

  function clearFilters() {
    setFilter(new Set<string>())
  }

  function syncUrl() {
    if (typeof window === "undefined") return
    try {
      const params = new URLSearchParams(window.location.search)
      const q = query().trim()
      if (q) params.set("q", q); else params.delete("q")
      params.delete("tag")
      for (const tag of filter()) params.append("tag", tag)
      if (descending()) params.set("sort", "oldest"); else params.delete("sort")
      const next = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}${window.location.hash}`
      window.history.replaceState(null, "", next)
    } catch {}
  }

  const onSearchInput = (e: Event) => {
    const target = e.target as HTMLInputElement
    setQuery(target.value)
  }

  onMount(() => {
    const wrapper = document.getElementById("search-collection-wrapper")
    if (wrapper) wrapper.style.minHeight = "unset"
    try {
      const params = new URLSearchParams(window.location.search)
      const q = params.get("q")
      if (q) setQuery(q)
      const selected = params.getAll("tag").filter((tag) => tags.includes(tag))
      if (selected.length > 0) setFilter(new Set(selected))
      if (params.get("sort") === "oldest") setDescending(true)
    } catch {}
  })

  createEffect(() => {
    query(); filter(); descending(); syncUrl()
  })

  const placeholder = entry_name === "posts" ? t("searchPostsPlaceholder") : t("searchProjectsPlaceholder")

  return (
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <div class="col-span-3 sm:col-span-1">
        <div class="sticky top-24 mt-7">
          <SearchBar onSearchInput={onSearchInput} query={query} setQuery={setQuery} placeholderText={placeholder} />
          <div class="relative flex flex-row justify-between w-full">
            <p class="text-sm font-semibold uppercase my-4 text-black dark:text-white">{t("tags")}</p>
            {filter().size > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                aria-label={t("clearFilters")}
                class="absolute flex justify-center items-center h-full w-10 right-0 top-0 stroke-neutral-400 dark:stroke-neutral-500 hover:stroke-neutral-600 hover:dark:stroke-neutral-300"
              >
                <svg class="size-5">
                  <use href={`${base}/ui.svg#x`} />
                </svg>
              </button>
            )}
          </div>
          <ul class="flex flex-wrap sm:flex-col gap-1.5">
            <For each={tags}>
              {(tag) => (
                <li class="sm:w-full">
                  <button
                    type="button"
                    aria-pressed={filter().has(tag)}
                    onClick={() => toggleTag(tag)}
                    class={cn(
                      "w-full px-2 py-1 rounded",
                      "flex gap-2 items-center",
                      "bg-black/5 dark:bg-white/10",
                      "hover:bg-black/10 hover:dark:bg-white/15",
                      "transition-colors duration-300 ease-in-out",
                      filter().has(tag) && "text-black dark:text-white"
                    )}
                  >
                    <svg
                      class={cn(
                        "shrink-0 size-5 fill-black/50 dark:fill-white/50",
                        "transition-colors duration-300 ease-in-out",
                        filter().has(tag) && "fill-black dark:fill-white"
                      )}
                    >
                      <use
                        href={`${base}/ui.svg#square`}
                        class={cn(!filter().has(tag) ? "block" : "hidden")}
                      />
                      <use
                        href={`${base}/ui.svg#square-check`}
                        class={cn(filter().has(tag) ? "block" : "hidden")}
                      />
                    </svg>

                    <span class="truncate block min-w-0 pt-[2px]">
                      {tag}
                    </span>
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
      <div class="col-span-3 sm:col-span-2">
        <div class="flex flex-col">
          <div class="flex justify-between flex-row mb-2">
            <div class="text-sm">
              {formatShowingCount(collection().length, data.length, entry_name)}
            </div>
            <button type="button" aria-label={`${t("ascending")} / ${t("descending")}`} aria-pressed={descending()} onClick={toggleDescending} class="flex flex-row gap-1 stroke-neutral-400 dark:stroke-neutral-500 hover:stroke-neutral-600 hover:dark:stroke-neutral-300 text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 hover:dark:text-neutral-300">
              <div class="text-sm">
                {descending() ? t("descending") : t("ascending")}
              </div>
              <svg class="size-5 left-2 top-[0.45rem]">
                <use href={`${base}/ui.svg#sort-descending`} class={descending() ? "block" : "hidden"}></use>
                <use href={`${base}/ui.svg#sort-ascending`} class={descending() ? "hidden" : "block"}></use>
              </svg>
            </button>
          </div>
          {collection().length === 0 ? (
            <p class="text-sm opacity-75 py-4">
              {entry_name === "posts" ? t("noPosts") : t("noProjects")}
            </p>
          ) : (
            <ul class="flex flex-col gap-3">
              {collection().map((entry) => (
                <li>
                  <ArrowCard entry={entry} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
