import type { CollectionEntry } from "astro:content"
import { createEffect, createSignal } from "solid-js"
import Fuse from "fuse.js"
import ArrowCard from "@components/ArrowCard"
import SearchBar from "@components/SearchBar"
import { formatFoundResults, t } from "../i18n"

type Props = {
  data: CollectionEntry<"posts">[]
}

export default function Search({ data }: Props) {
  const [query, setQuery] = createSignal("")
  const [results, setResults] = createSignal<CollectionEntry<"posts">[]>([])

  const fuse = new Fuse(data, {
    keys: ["slug", "data.title", "data.description", "data.tags"],
    includeMatches: true,
    minMatchCharLength: 1,
    threshold: 0.4,
  })

  createEffect(() => {
    if (query().trim().length < 1) {
      setResults([])
    } else {
      setResults(fuse.search(query()).map((result) => result.item))
    }
  })

  const onSearchInput = (e: Event) => {
    const target = e.target as HTMLInputElement
    setQuery(target.value)
  }

  return (
    <div class="flex flex-col">
      <SearchBar onSearchInput={onSearchInput} query={query} setQuery={setQuery} placeholderText={t("searchPlaceholder")} />

      <div role="status" aria-live="polite">
        {(query().trim().length >= 1 && results().length === 0) && (
          <p class="mt-4 text-sm opacity-75">{t("noResults")}</p>
        )}
        {(query().trim().length >= 1 && results().length >= 1) && (
          <div class="mt-12">
            <div class="text-sm mb-2">
              {formatFoundResults(results().length, query())}
            </div>
            <ul class="flex flex-col gap-3">
              {results().map(result => (
                <li>
                  <ArrowCard entry={result} pill={true} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
