/**
 * Shared /archive/ URL filter:
 * - #posts / #projects show one timeline
 * - ?tag=<tag> filters posts / projects by tag (and shows an empty state when nothing matches)
 * Works in default and prefixed language shells because it only reads location + DOM attributes.
 */

function setHidden(el: Element | null, hidden: boolean): void {
  if (!(el instanceof HTMLElement)) return;
  el.hidden = hidden;
  el.style.display = hidden ? "none" : "";
}

function normTag(value: string): string {
  return value.normalize("NFC").trim().toLowerCase();
}

function parseTags(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (Array.isArray(value)) return value.filter((v): v is string => typeof v === "string").map(normTag);
  } catch {
    return raw.split("|").map(normTag).filter(Boolean);
  }
  return [];
}

export function initArchiveFilter(root: ParentNode = document): void {
  const panel = root.querySelector<HTMLElement>("[data-archive-filter]");
  if (!panel) return;
  const posts = root.querySelector<HTMLElement>('[data-timeline="posts"]');
  const projects = root.querySelector<HTMLElement>('[data-timeline="projects"]');
  const empty = panel.querySelector<HTMLElement>("[data-archive-filter-empty]");
  const active = panel.querySelector<HTMLElement>("[data-archive-filter-active]");
  const clear = panel.querySelector<HTMLElement>("[data-archive-filter-clear]");
  const tagLabel = panel.dataset.tagLabel || "Tag";
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-tag-item]"));
  const filterLinks = Array.from(panel.querySelectorAll<HTMLElement>("[data-archive-filter-link]"));
  const sections: Array<{ key: "posts" | "projects"; el: HTMLElement | null }> = [
    { key: "posts", el: posts },
    { key: "projects", el: projects },
  ];

  const timelineOf = (item: HTMLElement): "posts" | "projects" =>
    item.closest('[data-timeline="projects"]') ? "projects" : "posts";

  const apply = (): void => {
    const hash = location.hash === "#projects" ? "projects" : location.hash === "#posts" ? "posts" : "";
    const tag = (new URLSearchParams(location.search).get("tag") ?? "").trim();
    const wantTag = normTag(tag);

    for (const link of filterLinks) {
      const which = link.dataset.archiveFilterLink || "all";
      const isActive = wantTag ? false : which === "all" ? !hash : which === hash;
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    if (active) {
      active.hidden = !wantTag;
      active.textContent = wantTag ? `${tagLabel}: ${tag}` : "";
    }
    setHidden(clear, !(hash || wantTag));

    if (wantTag) {
      let any = false;
      for (const item of items) {
        const inScope = !hash || timelineOf(item) === hash;
        const match = inScope && parseTags(item.dataset.tags).includes(wantTag);
        setHidden(item, !match);
        if (match) any = true;
      }
      for (const group of Array.from(root.querySelectorAll<HTMLElement>("[data-archive-group]"))) {
        const hasVisible = Array.from(group.querySelectorAll<HTMLElement>("[data-tag-item]")).some((item) => !item.hidden);
        setHidden(group, !hasVisible);
      }
      for (const { key, el } of sections) {
        if (!el) continue;
        const hasVisible = Array.from(el.querySelectorAll<HTMLElement>("[data-tag-item]")).some((item) => !item.hidden);
        const allowedByHash = !hash || hash === key;
        setHidden(el, !allowedByHash || !hasVisible);
      }
      setHidden(empty, any);
    } else {
      for (const item of items) setHidden(item, false);
      for (const group of Array.from(root.querySelectorAll<HTMLElement>("[data-archive-group]"))) setHidden(group, false);
      for (const { key, el } of sections) {
        if (!el) continue;
        setHidden(el, !!hash && hash !== key);
      }
      setHidden(empty, true);
    }
  };

  for (const link of filterLinks) {
    // 某些浏览器 / 场景下锚点点击只更新 URL 而不派发 hashchange；点击后再同步一次
    link.addEventListener("click", (event) => {
      if (
        event instanceof MouseEvent &&
        (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      ) {
        return;
      }
      queueMicrotask(apply);
      window.setTimeout(apply, 0);
    });
  }
  if (clear) {
    clear.addEventListener("click", (event) => {
      event.preventDefault();
      history.replaceState(null, "", location.pathname);
      apply();
    });
  }
  window.addEventListener("hashchange", apply);
  window.addEventListener("popstate", apply);
  apply();
}
