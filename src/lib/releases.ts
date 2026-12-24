// Build-time GitHub Releases data for the landing site.
//
// Pulls the latest release (version + downloadable assets) and the full release
// list (for the changelog) from the GitHub API while Astro builds the static
// site, so the version, download links, and changelog always track the repo's
// real releases. The API allows few anonymous requests per address and a build
// server shares its address, so when it refuses, the latest version comes from
// GitHub's own "latest release" page. If that fails too, a CI build stops (the
// site stays as it was, with its working links) and a local one takes
// `constants.ts`.

const REPO = 'suenot/vasyaapp';
const API = `https://api.github.com/repos/${REPO}/releases`;
const LATEST_PAGE = `https://github.com/${REPO}/releases/latest`;
const APP_CHANGELOG = 'https://raw.githubusercontent.com/suenot/vasyaapp/master/CHANGELOG.md';

interface AppChangelogEntry {
  version: string;
  date: string;
  body: string;
}

export interface ReleaseAsset {
  name: string;
  url: string;
}

export interface ReleaseInfo {
  version: string; // "0.8.0"
  tag: string; // "v0.8.0"
  htmlUrl: string;
  date: string; // "2026-06-13"
  body: string; // markdown release notes
  assets: ReleaseAsset[];
}

let cache: ReleaseInfo[] | null | undefined;

async function fetchReleases(): Promise<ReleaseInfo[] | null> {
  if (cache !== undefined) return cache;
  try {
    const res = await fetch(`${API}?per_page=30`, {
      signal: AbortSignal.timeout(15_000),
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'vasya-landing' },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const raw = (await res.json()) as any[];
    cache = raw
      .filter((r) => !r.draft)
      .map((r) => ({
        version: String(r.tag_name || '').replace(/^v/, ''),
        tag: String(r.tag_name || ''),
        htmlUrl: String(r.html_url || ''),
        date: String(r.published_at || r.created_at || '').slice(0, 10),
        body: String(r.body || ''),
        assets: (r.assets || []).map((a: any) => ({ name: a.name, url: a.browser_download_url })),
      }));
  } catch (e) {
    console.warn('[releases] GitHub API failed:', (e as Error).message);
    cache = null;
  }
  return cache;
}

export async function getReleases(): Promise<ReleaseInfo[] | null> {
  return fetchReleases();
}

/** Read versioned notes from the app repository, including source-only versions. */
export async function getAppChangelog(): Promise<AppChangelogEntry[]> {
  try {
    const res = await fetch(APP_CHANGELOG, { signal: AbortSignal.timeout(8_000) });
    if (!res.ok) throw new Error(`GitHub changelog ${res.status}`);
    const markdown = (await res.text()).replace(/\r\n/g, '\n');
    return markdown.split(/^## /m).flatMap((section) => {
      const [heading, ...lines] = section.split('\n');
      const version = heading.match(/^\[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})$/);
      const body = lines.join('\n').trim();
      return version && body ? [{ version: version[1], date: version[2], body }] : [];
    });
  } catch (error) {
    console.warn('[changelog] GitHub changelog fetch failed:', (error as Error).message);
    return [];
  }
}

/** The release that GitHub's "latest release" page redirects to. It names no files, so `assets` is empty. */
async function latestFromPage(): Promise<ReleaseInfo | null> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(LATEST_PAGE, { redirect: 'manual', signal: AbortSignal.timeout(15_000) });
      const htmlUrl = res.headers.get('location') ?? '';
      const tag = htmlUrl.match(/\/releases\/tag\/(v\d+\.\d+\.\d+)$/)?.[1];
      if (!tag) throw new Error(`no version in the answer ${res.status}`);
      return { version: tag.slice(1), tag, htmlUrl, date: '', body: '', assets: [] };
    } catch (e) {
      console.warn(`[releases] GitHub page failed (${attempt} of 3):`, (e as Error).message);
    }
  }
  return null;
}

let latest: Promise<ReleaseInfo | null> | undefined;

async function findLatest(): Promise<ReleaseInfo | null> {
  const found = (await fetchReleases())?.[0] ?? (await latestFromPage());
  if (!found && process.env.CI) throw new Error('The latest release is unknown; publishing would put old download links on the site.');
  return found;
}

/** Newest non-draft release (GitHub returns them newest-first). */
export function getLatest(): Promise<ReleaseInfo | null> {
  latest ??= findLatest();
  return latest;
}

/** First asset whose filename matches `re`, else undefined. */
export function pickAsset(assets: ReleaseAsset[], re: RegExp): string | undefined {
  return assets.find((a) => re.test(a.name))?.url;
}

/** Minimal Markdown → HTML for GitHub release bodies (headings, lists, bold,
 *  inline code, links). The bodies are authored in-repo so this is trusted. */
export function mdToHtml(md: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = (s: string) =>
    esc(s)
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');

  const out: string[] = [];
  let inList = false;
  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };
  for (const rawLine of md.replace(/\r/g, '').split('\n')) {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      closeList();
      continue;
    }
    const h = line.match(/^#{2,4}\s+(.*)$/);
    if (h) {
      closeList();
      out.push(`<h3 class="changeGroupTitle">${inline(h[1])}</h3>`);
      continue;
    }
    const li = line.match(/^\s*[-*]\s+(.*)$/);
    if (li) {
      if (!inList) {
        out.push('<ul class="changeList">');
        inList = true;
      }
      out.push(`<li>${inline(li[1])}</li>`);
      continue;
    }
    closeList();
    out.push(`<p>${inline(line)}</p>`);
  }
  closeList();
  return out.join('\n');
}
