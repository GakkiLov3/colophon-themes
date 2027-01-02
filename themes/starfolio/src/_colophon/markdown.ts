/**
 * Colophon universal Markdown extensions shared by all themes:
 * - Admonitions (:::note/tip/important/warning/caution + GitHub > [!NOTE])
 * - GitHub repo cards ::github{repo="owner/repo"}
 * - Spoiler :spoiler[...]
 * - Video ::video{src="..."} (YouTube / Bilibili responsive 16:9, safe fallback)
 *
 * Supports both the remark/rehype pipeline (Astro 4/5) and Satteri (Astro 7).
 * The module has no runtime imports so every theme can use it unchanged.
 */

type AnyNode = Record<string, any>;

const ADMONITION_TYPES = new Set(["note", "tip", "important", "warning", "caution"]);
let cardSeq = 0;

interface GithubCardInfo {
  description?: string;
  stars?: number;
  forks?: number;
  language?: string;
  license?: string;
  avatarUrl?: string;
}

interface MarkdownLabels {
  videoTitle: string;
  githubLoading: string;
  githubFailure: string;
  githubNoDescription: string;
  githubCards?: Record<string, GithubCardInfo>;
}

const DEFAULT_LABELS: MarkdownLabels = {
  videoTitle: "Embedded video",
  githubLoading: "Loading repository…",
  githubFailure: "Repository details are unavailable right now.",
  githubNoDescription: "No description",
};

/** Read the optional build-time GitHub card map injected by build-multilingual.mjs. */
function githubCardsFromEnv(): Record<string, GithubCardInfo> | undefined {
  try {
    const raw = typeof process !== "undefined" ? process.env?.COLOPHON_GITHUB_CARDS : "";
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, GithubCardInfo>) : undefined;
  } catch {
    return undefined;
  }
}

function markdownLabels(options: Partial<MarkdownLabels> = {}): MarkdownLabels {
  const out: MarkdownLabels = { ...DEFAULT_LABELS };
  for (const key of ["videoTitle", "githubLoading", "githubFailure", "githubNoDescription"] as const) {
    const value = String(options[key] ?? "").trim();
    if (value) out[key] = value;
  }
  const cards = options.githubCards ?? githubCardsFromEnv();
  if (cards && Object.keys(cards).length > 0) out.githubCards = cards;
  return out;
}

/** Localized labels for shared Markdown extensions (video iframe, GitHub cards, task checkboxes). */
export function colophonMarkdownLabels(lang: string): MarkdownLabels {
  const key = String(lang || "en").toLowerCase().replace(/-/g, "_");
  const videoTitle = colophonVideoTitle(lang);
  if (key.startsWith("zh_tw") || key.startsWith("zh_hk")) {
    return {
      videoTitle,
      githubLoading: "正在載入儲存庫…",
      githubFailure: "儲存庫資訊暫時無法取得。",
      githubNoDescription: "沒有描述",
    };
  }
  if (key.startsWith("zh")) {
    return {
      videoTitle,
      githubLoading: "正在加载仓库…",
      githubFailure: "仓库信息暂时不可用。",
      githubNoDescription: "暂无描述",
    };
  }
  if (key.startsWith("ko")) {
    return {
      videoTitle,
      githubLoading: "저장소를 불러오는 중…",
      githubFailure: "저장소 정보를 지금 불러올 수 없습니다.",
      githubNoDescription: "설명 없음",
    };
  }
  if (key.startsWith("ja")) {
    return {
      videoTitle,
      githubLoading: "リポジトリを読み込み中…",
      githubFailure: "リポジトリ情報を一時的に取得できません。",
      githubNoDescription: "説明なし",
    };
  }
  return { ...DEFAULT_LABELS, videoTitle };
}

/** 共享 iframe 标题与 GFM 任务复选框标签，跟随站点构建语言。 */
export function colophonVideoTitle(lang: string): string {
  const key = String(lang || "en").toLowerCase().replace(/-/g, "_");
  if (key.startsWith("zh_tw") || key.startsWith("zh_hk")) return "嵌入影片";
  if (key.startsWith("zh")) return "嵌入视频";
  if (key.startsWith("ko")) return "임베드된 동영상";
  if (key.startsWith("ja")) return "埋め込み動画";
  return DEFAULT_LABELS.videoTitle;
}

export function colophonTaskLabels(lang: string): { done: string; todo: string } {
  const key = String(lang || "en").toLowerCase().replace(/-/g, "_");
  if (key.startsWith("zh_tw") || key.startsWith("zh_hk")) return { done: "已完成任務", todo: "未完成任務" };
  if (key.startsWith("zh")) return { done: "已完成任务", todo: "未完成任务" };
  if (key.startsWith("ko")) return { done: "완료된 작업", todo: "완료되지 않은 작업" };
  if (key.startsWith("ja")) return { done: "完了したタスク", todo: "未完了のタスク" };
  return { done: "Completed task", todo: "Incomplete task" };
}

function element(tagName: string, properties: Record<string, unknown>, children: unknown[] = []): AnyNode {
  return {
    type: "paragraph",
    children,
    data: { hName: tagName, hProperties: properties },
  };
}

function textNode(value: string): AnyNode {
  return { type: "text", value };
}

function parseAttributes(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([\w-]+)\s*=\s*(?:"([^"]*)"|“([^”]*)”|'([^']*)'|([^\s}]+))/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(source))) {
    attrs[match[1]!] = match[2] ?? match[3] ?? match[4] ?? match[5] ?? "";
  }
  return attrs;
}

function extractDirectiveText(node: AnyNode): string {
  if (!node) return "";
  if (node.type === "break") return "\n";
  if (typeof node.value === "string") return node.value;
  if (Array.isArray(node.children)) return node.children.map(extractDirectiveText).join("");
  return "";
}

function extractText(node: AnyNode): string {
  if (!node) return "";
  if (node.type === "break") return "\n";
  if (typeof node.value === "string") return node.value;
  if (Array.isArray(node.children)) return node.children.map(extractText).join("");
  return "";
}

type DirectiveSegment =
  | { kind: "nodes"; nodes: AnyNode[] }
  | { kind: "directive"; name: "github" | "video"; attrs: string };

/** Split paragraph inline children around literal ::github{...} / ::video{...} without flattening formatting nodes. */
function segmentInlineDirectives(nodes: AnyNode[]): DirectiveSegment[] | null {
  const segments: DirectiveSegment[] = [];
  let current: AnyNode[] = [];
  let found = false;
  const flush = () => {
    if (current.length > 0) {
      segments.push({ kind: "nodes", nodes: current });
      current = [];
    }
  };
  for (const node of nodes) {
    if (!node || typeof node !== "object") continue;
    if (node.type !== "text" || typeof node.value !== "string") {
      current.push(node);
      continue;
    }
    const re = /::(github|video)\{([\s\S]*?)\}/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(node.value))) {
      found = true;
      const before = node.value.slice(last, match.index);
      if (before) current.push(textNode(before));
      flush();
      segments.push({ kind: "directive", name: match[1] as "github" | "video", attrs: match[2] ?? "" });
      last = match.index + match[0].length;
    }
    const after = node.value.slice(last);
    if (after) current.push(textNode(after));
  }
  flush();
  return found ? segments : null;
}

function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function resolveVideo(src: string): { provider: "youtube" | "bilibili"; embedUrl: string } | null {
  const raw = String(src || "").trim();
  if (!raw || !isSafeHttpUrl(raw)) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host === "youtu.be" || host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    let id = "";
    if (host === "youtu.be") id = url.pathname.replace(/^\/+/, "").split("/")[0] ?? "";
    else if (url.pathname.startsWith("/watch")) id = url.searchParams.get("v") ?? "";
    else if (url.pathname.startsWith("/shorts/")) id = url.pathname.split("/")[2] ?? "";
    else if (url.pathname.startsWith("/embed/")) id = url.pathname.split("/")[2] ?? "";
    else if (url.pathname.startsWith("/live/")) id = url.pathname.split("/")[2] ?? "";
    id = id.replace(/[^\w-]/g, "");
    if (id.length >= 6) {
      return { provider: "youtube", embedUrl: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    return null;
  }
  if (host === "bilibili.com" || host === "m.bilibili.com" || host === "player.bilibili.com") {
    if (host === "player.bilibili.com") {
      const bvid = (url.searchParams.get("bvid") ?? "").replace(/[^\w]/g, "");
      const aid = (url.searchParams.get("aid") ?? "").replace(/[^\d]/g, "");
      if (bvid) return { provider: "bilibili", embedUrl: `https://player.bilibili.com/player.html?bvid=${bvid}&page=1` };
      if (aid) return { provider: "bilibili", embedUrl: `https://player.bilibili.com/player.html?aid=${aid}&page=1` };
      return null;
    }
    const match = url.pathname.match(/\/video\/(BV[\w]+|av\d+)/i);
    if (!match) return null;
    const id = match[1]!;
    if (/^bv/i.test(id)) {
      return { provider: "bilibili", embedUrl: `https://player.bilibili.com/player.html?bvid=${id}&page=1` };
    }
    const aid = id.replace(/^av/i, "");
    return { provider: "bilibili", embedUrl: `https://player.bilibili.com/player.html?aid=${aid}&page=1` };
  }
  return null;
}

function videoNode(src: string, labels: MarkdownLabels = DEFAULT_LABELS): AnyNode {
  const raw = String(src || "").trim();
  const resolved = resolveVideo(raw);
  if (!resolved) {
    const safe = isSafeHttpUrl(raw);
    return element(
      safe ? "a" : "span",
      safe
        ? { className: ["colophon-video-fallback"], href: raw, target: "_blank", rel: "noopener noreferrer" }
        : { className: ["colophon-video-fallback"] },
      [textNode(raw || "Invalid video URL")],
    );
  }
  return element("div", { className: ["colophon-video"], "data-video-provider": resolved.provider }, [
    element("iframe", {
      src: resolved.embedUrl,
      title: labels.videoTitle,
      loading: "lazy",
      allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
      allowFullscreen: true,
      referrerPolicy: "strict-origin-when-cross-origin",
    }),
  ]);
}

function compactNumber(value: unknown): string {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "0";
  try {
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  } catch {
    return String(Math.round(n));
  }
}

function githubCardNode(repoInput: string, labels: MarkdownLabels = DEFAULT_LABELS): AnyNode {
  let repo = String(repoInput || "").trim();
  repo = repo.replace(/^https?:\/\/github\.com\//i, "").replace(/\/+$/, "");
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    return element("span", { className: ["colophon-github-card-invalid"] }, [textNode(repoInput || "")]);
  }
  const uid = `cg${++cardSeq}-${repo.replace(/[^\w-]/g, "-")}`;
  const [owner, name] = repo.split("/");
  const prefetched = labels.githubCards?.[repo.toLowerCase()];
  const staticData = prefetched && typeof prefetched === "object" ? prefetched : null;

  if (staticData) {
    const description = String(staticData.description || "").trim().replace(/:[a-zA-Z0-9_]+:/g, "") || labels.githubNoDescription;
    const avatar = typeof staticData.avatarUrl === "string" && /^https?:\/\//i.test(staticData.avatarUrl) ? staticData.avatarUrl : "";
    return element(
      "a",
      {
        id: uid,
        className: ["colophon-github-card"],
        href: `https://github.com/${repo}`,
        target: "_blank",
        rel: "noopener noreferrer",
        "data-repo": repo,
        "data-github-source": "build",
      },
      [
        element("div", { className: ["cg-titlebar"] }, [
          element("span", { className: ["cg-repo"] }, [
            element("span", {
              className: ["cg-avatar"],
              style: avatar ? `background-image:url(${JSON.stringify(avatar)})` : undefined,
            }, []),
            textNode(`${owner}/${name}`),
          ]),
          element("span", { className: ["cg-arrow"] }, [textNode("↗")]),
        ]),
        element("div", { className: ["cg-description"] }, [textNode(description)]),
        element("div", { className: ["cg-stats"] }, [
          element("span", { className: ["cg-stars"] }, [textNode(`★ ${compactNumber(staticData.stars)}`)]),
          element("span", { className: ["cg-forks"] }, [textNode(`⑂ ${compactNumber(staticData.forks)}`)]),
          element("span", { className: ["cg-language"] }, [textNode(String(staticData.language || ""))]),
          element("span", { className: ["cg-license"] }, [textNode(String(staticData.license || ""))]),
        ]),
      ],
    );
  }

  const script = `(function(){var repo=${JSON.stringify(repo)};var id=${JSON.stringify(uid)};var labels=${JSON.stringify({ loading: labels.githubLoading, failure: labels.githubFailure, noDescription: labels.githubNoDescription })};fetch("https://api.github.com/repos/"+repo,{referrerPolicy:"no-referrer"}).then(function(r){if(!r.ok)throw new Error("http");return r.json()}).then(function(d){var root=document.getElementById(id);if(!root)return;root.classList.remove("cg-loading");root.classList.remove("cg-failed");var desc=root.querySelector(".cg-description");if(desc)desc.textContent=(d.description||labels.noDescription).replace(/:[a-zA-Z0-9_]+:/g,"");var av=root.querySelector(".cg-avatar");if(av&&d.owner&&d.owner.avatar_url)av.style.backgroundImage="url("+d.owner.avatar_url+")";var fmt=function(n){return new Intl.NumberFormat("en",{notation:"compact",maximumFractionDigits:1}).format(Number(n||0))};var stars=root.querySelector(".cg-stars");if(stars)stars.textContent="★ "+fmt(d.stargazers_count);var forks=root.querySelector(".cg-forks");if(forks)forks.textContent="⑂ "+fmt(d.forks);var lang=root.querySelector(".cg-language");if(lang)lang.textContent=d.language||"";var lic=root.querySelector(".cg-license");if(lic)lic.textContent=(d.license&&d.license.spdx_id)||"";}).catch(function(){var root=document.getElementById(id);if(!root)return;root.classList.remove("cg-loading");root.classList.add("cg-failed");var desc=root.querySelector(".cg-description");if(desc)desc.textContent=labels.failure;var stats=root.querySelector(".cg-stats");if(stats)stats.style.display="none"})})();`;

  return element(
    "a",
    {
      id: uid,
      className: ["colophon-github-card", "cg-loading"],
      href: `https://github.com/${repo}`,
      target: "_blank",
      rel: "noopener noreferrer",
      "data-repo": repo,
      "data-github-source": "runtime",
    },
    [
      element("div", { className: ["cg-titlebar"] }, [
        element("span", { className: ["cg-repo"] }, [
          element("span", { className: ["cg-avatar"] }, []),
          textNode(`${owner}/${name}`),
        ]),
        element("span", { className: ["cg-arrow"] }, [textNode("↗")]),
      ]),
      element("div", { className: ["cg-description"] }, [textNode(labels.githubLoading)]),
      element("div", { className: ["cg-stats"] }, [
        element("span", { className: ["cg-stars"] }, [textNode("★ …")]),
        element("span", { className: ["cg-forks"] }, [textNode("⑂ …")]),
        element("span", { className: ["cg-language"] }, [textNode("")]),
        element("span", { className: ["cg-license"] }, [textNode("")]),
      ]),
      element("script", { type: "text/javascript" }, [textNode(script)]),
    ],
  );
}

function admonitionNode(type: string, title: string, children: AnyNode[]): AnyNode {
  const label = title.trim() || type.toUpperCase();
  return element(
    "aside",
    { className: ["colophon-admonition"], "data-admonition-type": type, "aria-label": label },
    [
      element("div", { className: ["colophon-admonition-title"] }, [textNode(label)]),
      element("div", { className: ["colophon-admonition-content"] }, children),
    ],
  );
}

function spoilerNode(children: AnyNode[]): AnyNode {
  return element("span", { className: ["colophon-spoiler"], tabindex: 0 }, children);
}

/* ------------------------------------------------------------------ */
/* Remark / rehype plugin (Astro 4/5)                                  */
/* ------------------------------------------------------------------ */

function splitSpoilersInText(value: string): AnyNode[] | null {
  const re = /:spoiler\[([^\]]+)\]/g;
  if (!re.test(value)) return null;
  re.lastIndex = 0;
  const out: AnyNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(value))) {
    if (match.index > last) out.push(textNode(value.slice(last, match.index)));
    out.push(spoilerNode([textNode(match[1] ?? "")]));
    last = match.index + match[0].length;
  }
  if (last < value.length) out.push(textNode(value.slice(last)));
  return out;
}

function mapInlineChildren(nodes: AnyNode[], labels: MarkdownLabels = DEFAULT_LABELS): AnyNode[] {
  const out: AnyNode[] = [];
  for (const node of nodes) {
    if (!node || typeof node !== "object") continue;
    if (node.type === "textDirective") {
      out.push(textDirectiveNode(node));
      continue;
    }
    if (node.type === "leafDirective") {
      out.push(leafFromDirective(node, labels));
      continue;
    }
    if (node.type === "text" && typeof node.value === "string") {
      const parts = splitSpoilersInText(node.value);
      if (parts) {
        out.push(...parts);
        continue;
      }
      out.push(node);
      continue;
    }
    if (
      Array.isArray(node.children) &&
      node.type !== "code" &&
      node.type !== "inlineCode" &&
      node.type !== "html" &&
      node.type !== "script" &&
      node.type !== "style"
    ) {
      node.children = mapInlineChildren(node.children, labels);
    }
    out.push(node);
  }
  return out;
}

function directiveType(node: AnyNode): string | null {
  const name = String(node?.name || "").toLowerCase();
  return ADMONITION_TYPES.has(name) ? name : null;
}

function asideFromDirective(node: AnyNode): AnyNode {
  const type = directiveType(node) || String(node?.name || "note").toLowerCase();
  let children: AnyNode[] = Array.isArray(node.children) ? [...node.children] : [];
  let title = "";
  const first = children[0];
  if (first && first.type === "paragraph" && first.data && first.data.directiveLabel) {
    title = extractText(first);
    children = children.slice(1);
  }
  return admonitionNode(type, title, children);
}

function leafFromDirective(node: AnyNode, labels: MarkdownLabels = DEFAULT_LABELS): AnyNode {
  const name = String(node?.name || "").toLowerCase();
  const attrs = (node.attributes || {}) as Record<string, string>;
  if (name === "github") {
    return githubCardNode(attrs.repo ?? attrs.user ?? "", labels);
  }
  if (name === "video") {
    return videoNode(attrs.src ?? attrs.url ?? "", labels);
  }
  return element("span", {}, [textNode(`::${name}{...}`)]);
}

function textDirectiveNode(node: AnyNode): AnyNode {
  const name = String(node?.name || "").toLowerCase();
  const children: AnyNode[] = Array.isArray(node.children) ? [...node.children] : [];
  if (name === "spoiler") return spoilerNode(children);
  return element("span", {}, children.length > 0 ? children : [textNode(`:${name}`)]);
}

function inlineAdmonitionFromRaw(raw: string, labels: MarkdownLabels = DEFAULT_LABELS): AnyNode | null {
  const match = raw.match(/^:::(note|tip|important|warning|caution)\b([^\n]*)\r?\n([\s\S]*?)\r?\n:::$/i);
  if (!match) return null;
  let title = (match[2] ?? "").trim();
  if (title.startsWith("[") && title.endsWith("]")) title = title.slice(1, -1);
  const body = (match[3] ?? "")
    .split(/\r?\n\s*\r?\n/)
    .filter(Boolean)
    .map((part) => ({ type: "paragraph", children: mapInlineChildren([textNode(part)], labels) }));
  return admonitionNode(match[1]!.toLowerCase(), title, body);
}


function stripInlineChars(nodes: AnyNode[], count: number, fromEnd: boolean): number {
  let remaining = count;
  const visit = (node: AnyNode): boolean => {
    if (!node || remaining <= 0) return true;
    if ((node.type === "text" || node.type === "inlineCode" || node.type === "code") && typeof node.value === "string") {
      if (node.value.length <= remaining) {
        remaining -= node.value.length;
        node.value = "";
      } else if (fromEnd) {
        node.value = node.value.slice(0, node.value.length - remaining);
        remaining = 0;
      } else {
        node.value = node.value.slice(remaining);
        remaining = 0;
      }
      return node.value.length > 0;
    }
    if (Array.isArray(node.children)) {
      if (fromEnd) {
        for (let i = node.children.length - 1; i >= 0; i -= 1) {
          if (!visit(node.children[i])) node.children.splice(i, 1);
          if (remaining <= 0) break;
        }
      } else {
        for (let i = 0; i < node.children.length; ) {
          if (!visit(node.children[i])) node.children.splice(i, 1);
          else i += 1;
          if (remaining <= 0) break;
        }
      }
    }
    return !(Array.isArray(node.children) && node.children.length === 0 && node.type !== "text");
  };
  const wrapper = { children: nodes };
  visit(wrapper as AnyNode);
  return remaining;
}

/** 无 remark-directive 时，`:::note` 会被解析成含行内节点的普通段落；直接剥离分隔符保留 strong/link 等。 */
function admonitionFromParagraphNode(node: AnyNode): AnyNode | null {
  if (node.type !== "paragraph") return null;
  const full = extractDirectiveText(node);
  const trimmed = full.trim();
  const match = trimmed.match(/^:::(note|tip|important|warning|caution)\b([^\n]*)\r?\n([\s\S]*?)\r?\n:::$/i);
  if (!match) return null;
  const firstNl = full.indexOf("\n");
  const lastClose = full.lastIndexOf("\n:::");
  if (firstNl < 0 || lastClose < 0) return null;
  const children = JSON.parse(JSON.stringify(node.children ?? [])) as AnyNode[];
  stripInlineChars(children, firstNl + 1, false);
  stripInlineChars(children, full.length - lastClose, true);
  const title = (match[2] ?? "").trim().replace(/^\[|\]$/g, "");
  const contentChildren = children.length > 0 ? [{ type: "paragraph", children }] : [];
  return admonitionNode(match[1]!.toLowerCase(), title, contentChildren);
}

function rawDirectiveNodes(raw: string, labels: MarkdownLabels = DEFAULT_LABELS): AnyNode[] {
  const out: AnyNode[] = [];
  if (!/::(github|video)\{/.test(raw)) return out;
  const re = /::(github|video)\{([\s\S]*?)\}/g;
  let last = 0;
  let matched = false;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    matched = true;
    const chunk = raw.slice(last, m.index).trim();
    if (chunk) {
      const admonition = inlineAdmonitionFromRaw(chunk, labels);
      if (admonition) out.push(admonition);
      else out.push({ type: "paragraph", children: mapInlineChildren([textNode(chunk)], labels) });
    }
    const attrs = parseAttributes(m[2] ?? "");
    out.push(m[1] === "github" ? githubCardNode(attrs.repo ?? attrs.user ?? "", labels) : videoNode(attrs.src ?? attrs.url ?? "", labels));
    last = m.index + m[0].length;
  }
  if (!matched) return [];
  const tail = raw.slice(last).trim();
  if (tail) {
    const admonition = inlineAdmonitionFromRaw(tail, labels);
    if (admonition) out.push(admonition);
    else out.push({ type: "paragraph", children: mapInlineChildren([textNode(tail)], labels) });
  }
  return out;
}

function transformRemarkTree(tree: AnyNode, labels: MarkdownLabels = DEFAULT_LABELS): void {
  const processBlockChildren = (nodes: AnyNode[]): AnyNode[] => {
    const out: AnyNode[] = [];
    let i = 0;
    while (i < nodes.length) {
      const node = nodes[i]!;
      if (!node || typeof node !== "object") {
        out.push(node);
        i += 1;
        continue;
      }
      if (node.type === "containerDirective") {
        if (node.data && (node.data.hName || Array.isArray((node.data.hProperties as AnyNode)?.className))) {
          node.children = processBlockChildren(node.children ?? []);
          out.push(node);
          i += 1;
          continue;
        }
        if (directiveType(node)) out.push(asideFromDirective(node));
        else {
          node.children = processBlockChildren(node.children ?? []);
          out.push(element("div", {}, node.children));
        }
        i += 1;
        continue;
      }
      if (node.type === "leafDirective") {
        out.push(leafFromDirective(node, labels));
        i += 1;
        continue;
      }
      if (node.type === "textDirective") {
        out.push(textDirectiveNode(node));
        i += 1;
        continue;
      }
      if (node.type === "paragraph") {
        const admonitionFromInline = admonitionFromParagraphNode(node);
        if (admonitionFromInline) {
          out.push(admonitionFromInline);
          i += 1;
          continue;
        }
        const inlineSegments = segmentInlineDirectives(node.children ?? []);
        if (inlineSegments) {
          for (const segment of inlineSegments) {
            if (segment.kind === "directive") {
              const attrs = parseAttributes(segment.attrs);
              out.push(
                segment.name === "github"
                  ? githubCardNode(attrs.repo ?? attrs.user ?? "", labels)
                  : videoNode(attrs.src ?? attrs.url ?? "", labels),
              );
              continue;
            }
            const chunkText = extractDirectiveText({ type: "root", children: segment.nodes }).trim();
            if (!chunkText) continue;
            if (/::(github|video)\{/.test(chunkText)) {
              const rawNodes = rawDirectiveNodes(chunkText, labels);
              if (rawNodes.length > 0) {
                out.push(...rawNodes);
                continue;
              }
            }
            const admonition = inlineAdmonitionFromRaw(chunkText, labels);
            if (admonition) out.push(admonition);
            else out.push({ type: "paragraph", children: mapInlineChildren(segment.nodes, labels) });
          }
          i += 1;
          continue;
        }
        const raw = extractDirectiveText(node).trim();
        // Paragraph containing one or more leaf directives (possibly mixed with text/inline spoilers)
        if (/::(github|video)\{/.test(raw)) {
          const rawNodes = rawDirectiveNodes(raw, labels);
          if (rawNodes.length > 0) {
            out.push(...rawNodes);
            i += 1;
            continue;
          }
        }
        // Multi-line paragraph made only of leaf directives (no blank lines in source)
        const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
        if (lines.length > 1 && lines.every((line) => /^::(github|video)\{[\s\S]*\}$/.test(line))) {
          for (const line of lines) {
            const m = line.match(/^::(github|video)\{([\s\S]*)\}$/)!;
            const attrs = parseAttributes(m[2] ?? "");
            out.push(m[1] === "github" ? githubCardNode(attrs.repo ?? attrs.user ?? "", labels) : videoNode(attrs.src ?? attrs.url ?? "", labels));
          }
          i += 1;
          continue;
        }
        const leaf = raw.match(/^::(github|video)\{([\s\S]*)\}$/);
        if (leaf) {
          const attrs = parseAttributes(leaf[2] ?? "");
          out.push(leaf[1] === "github" ? githubCardNode(attrs.repo ?? attrs.user ?? "", labels) : videoNode(attrs.src ?? attrs.url ?? "", labels));
          i += 1;
          continue;
        }
        // Single-paragraph container directive: :::note\nbody\n:::
        const inlineAdmonition = inlineAdmonitionFromRaw(raw, labels);
        if (inlineAdmonition) {
          out.push(inlineAdmonition);
          i += 1;
          continue;
        }
        const open = raw.match(/^:::(note|tip|important|warning|caution)\b(.*)$/i);
        if (open) {
          const type = open[1]!.toLowerCase();
          let title = (open[2] ?? "").trim();
          if (title.startsWith("[") && title.endsWith("]")) title = title.slice(1, -1);
          let j = i + 1;
          const inner: AnyNode[] = [];
          while (j < nodes.length) {
            const candidate = nodes[j]!;
            if (candidate.type === "paragraph" && extractText(candidate).trim() === ":::") break;
            inner.push(candidate);
            j += 1;
          }
          out.push(admonitionNode(type, title, processBlockChildren(inner)));
          i = j < nodes.length ? j + 1 : j;
          continue;
        }
      }
      if (node.type === "blockquote") {
        node.children = processBlockChildren(node.children ?? []);
        const first = node.children[0];
        if (first && first.type === "paragraph") {
          const raw = extractText(first).trim();
          const alert = raw.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
          if (alert) {
            const type = alert[1]!.toLowerCase();
            const markerLen = alert[0].length;
            let remaining = markerLen;
            const trimFirst = (current: AnyNode): void => {
              if (!current || !Array.isArray(current.children)) return;
              for (const child of current.children) {
                if (remaining <= 0) break;
                if (child.type === "text" && typeof child.value === "string") {
                  const cut = Math.min(child.value.length, remaining);
                  child.value = child.value.slice(cut);
                  remaining -= cut;
                } else {
                  trimFirst(child);
                }
              }
            };
            trimFirst(first);
            first.children = first.children.filter((c: AnyNode) => !(c.type === "text" && c.value === ""));
            if (first.children.length === 0) node.children.shift();
            out.push(admonitionNode(type, "", node.children));
            i += 1;
            continue;
          }
        }
      }
      if (Array.isArray(node.children)) {
        if (node.type === "paragraph" || node.type === "heading" || node.type === "tableCell" || node.type === "listItem") {
          node.children = mapInlineChildren(node.children, labels);
        } else if (node.type !== "code" && node.type !== "inlineCode" && node.type !== "html") {
          node.children = processBlockChildren(node.children);
        }
      }
      out.push(node);
      i += 1;
    }
    return out;
  };

  tree.children = processBlockChildren(tree.children ?? []);
}

function demoteMarkdownH1(node: AnyNode): void {
  if (!node || typeof node !== "object") return;
  if (node.type === "heading" && node.depth === 1) node.depth = 2;
  if (Array.isArray(node.children)) {
    for (const child of node.children) demoteMarkdownH1(child);
  }
}

export function colophonRemarkPlugin(options: Partial<MarkdownLabels> = {}) {
  const labels = markdownLabels(options);
  return (tree: AnyNode): void => {
    transformRemarkTree(tree, labels);
    demoteMarkdownH1(tree);
  };
}

/* ------------------------------------------------------------------ */
/* Satteri plugin definitions (Astro 7 / Cactus)                       */
/* ------------------------------------------------------------------ */

interface SatteriColophonMdastPlugin {
  name: string;
  heading(node: AnyNode): void;
  textDirective(node: AnyNode): void;
  leafDirective(node: AnyNode): void;
  containerDirective(node: AnyNode): void;
  blockquote(node: AnyNode): void;
}

export function satteriColophonMdastPlugins(
  options: Partial<MarkdownLabels> = {},
): SatteriColophonMdastPlugin[] {
  const labels = markdownLabels(options);
  return [
    {
      name: "colophon-text-directive",
      heading(node: AnyNode) {
        if (node?.depth === 1) return { ...node, depth: 2 };
        return undefined;
      },
      textDirective(node: AnyNode) {
        const name = String(node?.name || "").toLowerCase();
        if (name === "spoiler") {
          const children = Array.isArray(node.children) ? [...node.children] : [];
          return spoilerNode(children);
        }
        const children = Array.isArray(node.children) ? [...node.children] : [];
        return element("span", {}, children.length > 0 ? children : [textNode(`:${name}`)]);
      },
      leafDirective(node: AnyNode) {
        return leafFromDirective(node, labels);
      },
      containerDirective(node: AnyNode) {
        if (directiveType(node)) return asideFromDirective(node);
        const children = Array.isArray(node.children) ? [...node.children] : [];
        return element("div", {}, children);
      },
      blockquote(node: AnyNode) {
        const raw = extractText(node).trim();
        const alert = raw.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
        if (!alert) return undefined;
        const type = alert[1]!.toLowerCase();
        let remaining = alert[0].length;
        const children: AnyNode[] = JSON.parse(JSON.stringify(node.children ?? []));
        const trimFirst = (current: AnyNode): void => {
          if (!current || !Array.isArray(current.children)) return;
          for (const child of current.children) {
            if (remaining <= 0) break;
            if (child.type === "text" && typeof child.value === "string") {
              const cut = Math.min(child.value.length, remaining);
              child.value = child.value.slice(cut);
              remaining -= cut;
            } else {
              trimFirst(child);
            }
          }
        };
        trimFirst(children[0] ?? {});
        if (children[0]?.type === "paragraph") {
          children[0].children = children[0].children.filter((c: AnyNode) => !(c.type === "text" && c.value === ""));
          if (children[0].children.length === 0) children.shift();
        }
        return admonitionNode(type, "", children);
      },
    },
  ];
}

/* Rehype pass: label GFM task-list checkboxes so screen readers get task state. */
function addTaskCheckboxLabels(node: AnyNode, done: string, todo: string): void {
  if (!node || typeof node !== "object") return;
  if (node.type === "element" && node.tagName === "input" && node.properties?.type === "checkbox") {
    const classes = Array.isArray(node.properties.className) ? node.properties.className : [];
    if (!classes.includes("colophon-task-checkbox")) classes.push("colophon-task-checkbox");
    node.properties.className = classes;
    const checked = node.properties.checked !== undefined && node.properties.checked !== false;
    node.properties["aria-label"] = checked ? done : todo;
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) addTaskCheckboxLabels(child, done, todo);
  }
}

export function colophonTaskCheckboxRehype(options: { done?: string; todo?: string } = {}) {
  const done = options.done || "Completed task";
  const todo = options.todo || "Incomplete task";
  return (tree: AnyNode): void => {
    addTaskCheckboxLabels(tree, done, todo);
  };
}
