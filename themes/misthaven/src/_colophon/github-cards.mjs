/**
 * Shared GitHub card build-time enrichment (theme floor, best effort).
 *
 * Scan Markdown content for ::github{repo="owner/name"} directives and
 * pre-fetch public repository metadata once before Astro builds. The result is
 * passed to markdown.ts through COLOPHON_GITHUB_CARDS so cards render fully in
 * static HTML without a third-party request at read time. If fetching fails or
 * times out, an existing cache entry is reused; otherwise the card falls back
 * to the original runtime-fetch presentation. This helper never throws and
 * bounds all network work to a short wall-clock deadline (4 s by default) with
 * bounded concurrency, so unreachable hosts cannot stall a build. No token is
 * required (GITHUB_TOKEN is optional on CI).
 */
import fs from "node:fs";
import path from "node:path";

export const GITHUB_CARD_CACHE_FILE = path.join("node_modules", ".cache", "colophon-github-cards.json");
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_REPOS = 50;
const DEFAULT_TIMEOUT_MS = 2000;
const DEFAULT_TOTAL_TIMEOUT_MS = 4000;
const FETCH_CONCURRENCY = 4;

export function normalizeGithubRepo(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\/+$/, "");
}

export function isValidGithubRepo(repo) {
  const normalized = normalizeGithubRepo(repo);
  return /^[\w.-]+\/[\w.-]+$/.test(normalized) && !normalized.includes("..");
}

export function extractGithubReposFromText(text) {
  const repos = [];
  const pattern = /::github\s*\{([^}]*)\}/g;
  let match;
  while ((match = pattern.exec(String(text || "")))) {
    const attrs = match[1] || "";
    const repoMatch = attrs.match(/\brepo\s*=\s*(?:"([^"]*)"|“([^”]*)”|'([^']*)'|([^\s}]+))/);
    const repo = normalizeGithubRepo(repoMatch?.[1] ?? repoMatch?.[2] ?? repoMatch?.[3] ?? repoMatch?.[4] ?? "");
    if (isValidGithubRepo(repo)) repos.push(repo);
  }
  return repos;
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (entry.isFile() && /\.(?:md|mdx|markdown)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

export function collectGithubReposFromContent(root) {
  const found = new Map();
  for (const file of walkFiles(path.join(root, "src", "content"))) {
    let source = "";
    try {
      source = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const repo of extractGithubReposFromText(source)) {
      if (!found.has(repo.toLowerCase())) found.set(repo.toLowerCase(), repo);
    }
  }
  const unique = [...found.values()].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  return unique.slice(0, MAX_REPOS);
}

function validCard(card) {
  if (!card || typeof card !== "object" || Array.isArray(card)) return false;
  if (typeof card.description !== "string" && card.description !== undefined) return false;
  if (card.avatarUrl !== undefined && !/^https:\/\//i.test(String(card.avatarUrl))) return false;
  return true;
}

function readCache(cachePath) {
  try {
    const parsed = JSON.parse(fs.readFileSync(cachePath, "utf8"));
    if (!parsed || typeof parsed !== "object" || !parsed.cards || typeof parsed.cards !== "object") return {};
    const now = Date.now();
    const out = {};
    for (const [key, value] of Object.entries(parsed.cards)) {
      const card = value && typeof value === "object" && value.card ? value.card : value;
      const at = value && typeof value === "object" && typeof value.at === "number" ? value.at : now;
      if (!validCard(card)) continue;
      // Keep stale entries as fallback; caller applies TTL before deciding whether to refetch.
      out[key] = { card, at };
    }
    return out;
  } catch {
    // ignore missing / corrupt cache
  }
  return {};
}

function writeCache(cachePath, entries) {
  try {
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    const tmp = `${cachePath}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const cards = {};
    for (const key of Object.keys(entries).sort()) {
      const entry = entries[key];
      cards[key] = { card: entry.card, at: entry.at };
    }
    fs.writeFileSync(tmp, `${JSON.stringify({ version: 2, cards }, null, 2)}\n`, { mode: 0o600 });
    fs.renameSync(tmp, cachePath);
  } catch {
    // Cache is optional; never fail the build.
  }
}

function safeText(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function normalizeApiResponse(data) {
  if (!data || typeof data !== "object") return null;
  const description = safeText(data.description, 280);
  const stars = Number.isFinite(Number(data.stargazers_count)) ? Number(data.stargazers_count) : 0;
  const forks = Number.isFinite(Number(data.forks)) ? Number(data.forks) : 0;
  const language = safeText(data.language, 40);
  const license = safeText(data.license?.spdx_id, 40);
  const avatarUrl =
    typeof data.owner?.avatar_url === "string" && /^https:\/\//i.test(data.owner.avatar_url)
      ? data.owner.avatar_url.slice(0, 500)
      : "";
  return { description, stars, forks, language, license, avatarUrl };
}

async function fetchRepo(repo, timeoutMs, fetchImpl, token, parentSignal) {
  const [owner, name] = repo.split("/");
  if (!owner || !name) return null;
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Colophon-GitHub-Cards",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const fetchFn = fetchImpl || globalThis.fetch;
  if (typeof fetchFn !== "function") return null;
  const timeoutSignal = AbortSignal.timeout(Math.max(300, timeoutMs));
  const signal = parentSignal ? AbortSignal.any([parentSignal, timeoutSignal]) : timeoutSignal;
  const response = await fetchFn(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
    { headers, signal },
  );
  if (!response || !response.ok) return null;
  const data = await response.json();
  return normalizeApiResponse(data);
}

/**
 * Best-effort build preparation.
 * @param {{ root?: string, cachePath?: string, timeoutMs?: number, totalTimeoutMs?: number, fetchImpl?: typeof fetch, token?: string }} [options]
 */
export async function prepareGithubCards(options = {}) {
  const root = options.root || process.cwd();
  const cachePath = options.cachePath || path.join(root, GITHUB_CARD_CACHE_FILE);
  const envMs = (name, fallback, min, max) => {
    const raw = Number(process.env[name]);
    return Number.isFinite(raw) && raw > 0 ? Math.min(max, Math.max(min, raw)) : fallback;
  };
  const timeoutMs = Number.isFinite(options.timeoutMs)
    ? Math.min(10000, Math.max(300, options.timeoutMs))
    : envMs("COLOPHON_GITHUB_CARDS_TIMEOUT_MS", DEFAULT_TIMEOUT_MS, 300, 10000);
  const totalTimeoutMs = Number.isFinite(options.totalTimeoutMs)
    ? Math.min(15000, Math.max(100, options.totalTimeoutMs))
    : envMs("COLOPHON_GITHUB_CARDS_TOTAL_TIMEOUT_MS", DEFAULT_TOTAL_TIMEOUT_MS, 300, 15000);
  const token = (options.token ?? process.env.GITHUB_TOKEN ?? "").trim();
  const repos = collectGithubReposFromContent(root);
  const cached = readCache(cachePath);
  const now = Date.now();
  const cards = {};
  for (const [key, entry] of Object.entries(cached)) {
    if (entry && now - entry.at <= CACHE_TTL_MS) cards[key] = entry.card;
  }
  let fetched = 0;
  let failed = 0;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), totalTimeoutMs);
  const queue = [...repos];
  try {
    const worker = async () => {
      while (queue.length > 0 && !controller.signal.aborted) {
        const repo = queue.shift();
        if (!repo || controller.signal.aborted) return;
        const key = repo.toLowerCase();
        try {
          const info = await fetchRepo(repo, timeoutMs, options.fetchImpl, token, controller.signal);
          if (info) {
            cards[key] = info;
            fetched += 1;
          } else {
            const stale = cached[key]?.card;
            if (stale) cards[key] = stale;
            failed += 1;
          }
        } catch {
          const stale = cached[key]?.card;
          if (stale) cards[key] = stale;
          failed += 1;
        }
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(FETCH_CONCURRENCY, queue.length) }, () => worker()),
    );
  } finally {
    clearTimeout(timer);
  }
  failed += queue.length; // repos skipped after the overall deadline count as fallbacks
  for (const repo of queue) {
    const stale = cached[repo.toLowerCase()]?.card;
    if (stale) cards[repo.toLowerCase()] = stale;
  }
  queue.length = 0;

  // Only expose and persist entries for repos actually referenced by this project's content.
  const referenced = {};
  const toStore = {};
  for (const repo of repos) {
    const key = repo.toLowerCase();
    if (!cards[key]) continue;
    referenced[key] = cards[key];
    toStore[key] = { card: cards[key], at: now };
  }
  const changed = Object.keys(toStore).some(
    (key) => !cached[key] || JSON.stringify(cached[key].card) !== JSON.stringify(toStore[key].card),
  );
  if (fetched > 0 || changed || Object.keys(cached).length === 0) writeCache(cachePath, toStore);
  return { cards: referenced, repos: repos.length, fetched, failed, usedCache: Object.keys(cached).length };
}
