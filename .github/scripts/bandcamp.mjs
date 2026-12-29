// Copies new and changed Bandcamp releases into content/releases.json.
//
// Alex's own edits win. content/bandcamp-seen.json remembers what Bandcamp said last time, so:
// - a release that was removed from the site is not added again
// - a changed title, cover or link is copied only if nobody has edited that field on the site
// Nothing is ever removed or reordered here. New releases go to the top.
//
// Usage: node .github/scripts/bandcamp.mjs [--dry-run]
import { readFile, writeFile, access } from "node:fs/promises";

const HOME = "https://alexirvine.bandcamp.com";
const RELEASES = "content/releases.json";
const SEEN = "content/bandcamp-seen.json";
const dryRun = process.argv.includes("--dry-run");

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const decode = (text) => text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) =>
  hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(+dec) : ENTITIES[name] ?? all);

const attribute = (html, name) => {
  const value = html.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  return value === undefined ? undefined : decode(value);
};

// The site writes names in capitals, such as FLY ON BY, as Fly On By.
export const clean = (text) => {
  text = text.replace(/\s+/g, " ").trim();
  const capitals = /\p{Lu}{4}/u.test(text) && !/\p{Ll}/u.test(text);
  return capitals ? text.toLowerCase().replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (all, before, letter) => before + letter.toUpperCase()) : text;
};

// "artist" feeds the filter buttons, so reuse a name the site already has: "Alex Irvine and Figaro"
// is filed under Alex Irvine, with the full name as the credit.
export function credit(name, known) {
  name = clean(name.replace(/\(compilation\)\s*$/i, ""));
  const artist = known.find((k) => name.toLowerCase() === k.toLowerCase());
  if (artist) return { artist };
  const lead = known.find((k) => /^(,| and | & | x | with | feat| ft)/i.test(name.slice(k.length)) && name.toLowerCase().startsWith(k.toLowerCase()));
  return lead ? { artist: lead, credit: name } : { artist: name };
}

// Bandcamp's music page lists the first releases as HTML and the rest as JSON on the same list.
export function parseGrid(html) {
  const start = html.search(/<ol[^>]*\sid="music-grid"/);
  if (start < 0) throw new Error("Bandcamp's music page has no release list. The page may have changed, or Bandcamp may be blocking this request.");
  const list = html.slice(start, html.indexOf("</ol>", start));
  const items = new Map();
  for (const [, block] of list.matchAll(/(<li\s[\s\S]*?)<\/li>/g)) {
    const [type, id] = attribute(block, "data-item-id")?.split("-") ?? [];
    const title = block.match(/<p class="title">([\s\S]*?)(?:<br|<span|<\/p>)/)?.[1];
    const art = block.match(/\/img\/a(\d+)_/)?.[1];
    const href = attribute(block, "href");
    if (id && title && href) items.set(`${type}=${id}`, { title: clean(decode(title)), link: address(href), art: art && String(+art) });
  }
  for (const item of JSON.parse(attribute(list, "data-client-items") || "[]")) {
    items.set(`${item.type}=${item.id}`, { title: clean(item.title), link: address(item.page_url), art: item.art_id && String(item.art_id) });
  }
  for (const key of items.keys()) if (!/^(album|track)=\d+$/.test(key)) items.delete(key);
  if (!items.size) throw new Error("No releases could be read from Bandcamp's music page.");
  return items;
}

function address(href) {
  const url = new URL(href, HOME);
  if (url.protocol !== "https:") throw new Error(`Unexpected release address: ${href}`);
  return url.origin + url.pathname;
}

export function parseRelease(html) {
  const data = JSON.parse(attribute(html, "data-tralbum") || "null");
  if (!data?.current) throw new Error("A Bandcamp release page could not be read.");
  const date = new Date(data.current.release_date || data.album_release_date || data.current.publish_date);
  const tracks = data.trackinfo?.length || 1;
  return {
    artist: data.artist,
    kind: data.item_type === "track" ? "Track" : `${tracks} track${tracks === 1 ? "" : "s"}`,
    date,
    upcoming: Boolean(data.is_preorder || data.album_is_preorder || date > new Date()),
  };
}

async function get(url, tries = 3) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "alexirvinemusic.com release sync (+https://alexirvinemusic.com)" },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`${url} answered ${response.status}`);
    return response;
  } catch (error) {
    if (tries <= 1) throw error;
    await new Promise((done) => setTimeout(done, 20_000));
    return get(url, tries - 1);
  }
}

const exists = (path) => access(path).then(() => true, () => false);

async function saveCover(link, art) {
  if (!art) throw new Error(`${link} has no cover art`);
  const slug = link.split("/").pop().toLowerCase().replace(/[^a-z0-9-]/g, "") || "release";
  let path = `img/covers/${slug}.jpg`;
  if (await exists(path)) path = `img/covers/${slug}-${art}.jpg`;
  if (dryRun) return `/${path}`;
  const response = await get(`https://f4.bcbits.com/img/a${art}_10.jpg`);
  if (response.headers.get("content-type") !== "image/jpeg") throw new Error(`The cover of ${link} is not a JPEG`);
  await writeFile(path, Buffer.from(await response.arrayBuffer()));
  return `/${path}`;
}

async function main() {
  const file = JSON.parse(await readFile(RELEASES, "utf8"));
  const seen = JSON.parse(await readFile(SEEN, "utf8"));
  const before = JSON.stringify([file, seen]);
  const grid = parseGrid(await (await get(`${HOME}/music`)).text());
  console.log(`Bandcamp lists ${grid.size} releases.`);

  const idOf = (release) => (release.player?.match(/track=\d+/) || release.player?.match(/album=\d+/))?.[0];
  const artists = [...new Set(file.releases.map((r) => r.artist))];
  const added = [];
  for (const [id, now] of grid) {
    const old = seen[id];
    let cover = old?.cover; // the last cover this script put on the site
    const onSite = file.releases.find((r) => idOf(r) === id || r.link === now.link);
    if (!old && !onSite) {
      const { artist, kind, date, upcoming } = parseRelease(await (await get(now.link)).text());
      if (upcoming) {
        console.log(`Waiting for the release date: ${now.title}`);
        continue;
      }
      cover = await saveCover(now.link, now.art);
      added.push({ date, release: { title: now.title, ...credit(artist, artists), kind, year: date.getUTCFullYear(), cover, link: now.link, player: id } });
      console.log(`New: ${now.title}`);
    } else if (old && onSite) {
      for (const field of ["title", "link"]) {
        if (now[field] !== old[field] && onSite[field] === old[field]) {
          onSite[field] = now[field];
          console.log(`Changed ${field}: ${now.title}`);
        }
      }
      if (now.art && now.art !== old.art && onSite.cover === old.cover) {
        onSite.cover = cover = await saveCover(now.link, now.art);
        console.log(`Changed cover: ${now.title}`);
      }
    }
    seen[id] = { ...now, cover };
  }
  for (const id of Object.keys(seen)) {
    if (!grid.has(id) && file.releases.some((r) => idOf(r) === id)) console.log(`No longer listed on Bandcamp but still on the site: ${seen[id].title}`);
  }

  added.sort((a, b) => b.date - a.date);
  file.releases.unshift(...added.map((a) => a.release));
  if (JSON.stringify([file, seen]) === before) return console.log("Nothing to update.");
  if (dryRun) return console.log("Dry run, so nothing was saved.");
  await writeFile(RELEASES, JSON.stringify(file, null, 2) + "\n");
  await writeFile(SEEN, JSON.stringify(seen, null, 2) + "\n");
}

if (import.meta.main ?? process.argv[1]?.endsWith("bandcamp.mjs")) await main();
