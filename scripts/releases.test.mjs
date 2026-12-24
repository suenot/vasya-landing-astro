import { afterEach, expect, test } from 'bun:test';

const realFetch = globalThis.fetch;
const realCI = process.env.CI;
let copy = 0;

afterEach(() => {
  globalThis.fetch = realFetch;
  if (realCI === undefined) delete process.env.CI;
  else process.env.CI = realCI;
});

/** The module keeps what it found, so every test takes its own copy. */
async function latestWith({ api, page, ci }) {
  globalThis.fetch = async (url) => (String(url).startsWith('https://api.github.com/') ? api() : page());
  if (ci) process.env.CI = '1';
  else delete process.env.CI;
  const { getLatest } = await import(`../src/lib/releases.ts?copy=${++copy}`);
  return getLatest();
}

const refused = () => new Response('rate limit exceeded', { status: 403 });
const redirect = () => new Response(null, { status: 302, headers: { location: 'https://github.com/suenot/vasyaapp/releases/tag/v9.8.7' } });
const offline = () => { throw new Error('offline'); };

test('the API names the release and its files; a draft is skipped', async () => {
  const release = (tag, draft) => ({ tag_name: tag, draft, assets: [{ name: 'a.dmg', browser_download_url: 'https://example.com/a.dmg' }] });
  const found = await latestWith({ api: () => Response.json([release('v9.9.0', true), release('v9.8.7', false)]), page: offline, ci: true });
  expect(found.tag).toBe('v9.8.7');
  expect(found.assets).toEqual([{ name: 'a.dmg', url: 'https://example.com/a.dmg' }]);
});

test('when the API refuses, the version comes from the latest release page', async () => {
  const found = await latestWith({ api: refused, page: redirect, ci: true });
  expect(found).toMatchObject({ tag: 'v9.8.7', version: '9.8.7', assets: [] });
});

test('a CI build stops when nobody names the release', async () => {
  await expect(latestWith({ api: refused, page: offline, ci: true })).rejects.toThrow('latest release is unknown');
});

test('a local build without GitHub goes on', async () => {
  expect(await latestWith({ api: offline, page: offline, ci: false })).toBeNull();
});
