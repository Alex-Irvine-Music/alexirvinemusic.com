const $ = (selector) => document.querySelector(selector);

// Alex edits these files at alexirvinemusic.com/admin. "no-cache" makes edits show on the next visit.
const load = async (name) => {
  const response = await fetch(`content/${name}.json`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`content/${name}.json: ${response.status}`);
  return response.json();
};
const [{ releases }, { shows }, { videos }, site] =
  await Promise.all(["releases", "shows", "videos", "site"].map(load));

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function cover(release) {
  return el("img", { alt: `Cover of ${release.title}`, src: release.cover });
}

// The Bandcamp player loads only once someone presses play.
// "player" is Bandcamp's embed code, or just the "track=123" part of it.
function play(release) {
  const id = release.player?.match(/track=\d+/) || release.player?.match(/album=\d+/);
  if (!id) return window.open(release.link, "_blank", "noopener");
  const frame = el("iframe", {
    title: `Bandcamp player: ${release.title}`,
    allow: "autoplay",
    src: `https://bandcamp.com/EmbeddedPlayer/${id[0]}/size=large/bgcol=ffffff/linkcol=111111/tracklist=false/artwork=small/transparent=true/`,
  });
  $("#frame").replaceChildren(frame);
  $("#player").hidden = false;
  document.body.classList.add("playing");
}
$("#close").addEventListener("click", () => {
  $("#frame").replaceChildren();
  $("#player").hidden = true;
  document.body.classList.remove("playing");
});

// Featured release
const latest = releases[0];
$("#latest-kind").textContent = latest.kind === "Track" ? "New track" : "New release";
$("#latest-title").textContent = latest.title;
$("#bar").textContent = `${latest.title} is out now`;
$("#bar").href = $("#latest-link").href = latest.link;
$("#sleeve").append(cover(latest));
$("#latest-play").addEventListener("click", () => play(latest));

// Release grid
const cards = releases.map((release) => {
  const image = cover(release);
  image.loading = "lazy";
  const button = el("button", { className: "art", type: "button" }, image, el("span", { textContent: "Play" }));
  button.setAttribute("aria-label", `Play ${release.title}`);
  button.addEventListener("click", () => play(release));
  const card = el("li", {},
    button,
    el("h3", {}, el("a", { href: release.link, textContent: release.title })),
    el("p", { textContent: release.credit || release.artist }),
    el("p", { className: "quiet", textContent: `${release.kind}, ${release.year}` }));
  return { card, artist: release.artist };
});
$("#releases").append(...cards.map((c) => c.card));

const filters = ["All", ...new Set(releases.map((r) => r.artist))].map((name) => {
  const button = el("button", { type: "button", textContent: name });
  button.setAttribute("aria-pressed", name === "All");
  button.addEventListener("click", () => {
    filters.forEach((f) => f.setAttribute("aria-pressed", f === button));
    cards.forEach((c) => { c.card.hidden = name !== "All" && c.artist !== name; });
  });
  return button;
});
$("#filters").append(...filters);

// Tour dates
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
const upcoming = (shows || []).filter((s) => s.date >= today).sort((a, b) => a.date.localeCompare(b.date));
if (upcoming.length) {
  $("#no-shows").hidden = true;
  $("#shows").append(...upcoming.map((show) => {
    const date = new Date(`${show.date}T12:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const row = el("li", {}, el("time", { dateTime: show.date, textContent: date }), el("strong", { textContent: show.venue }), el("span", { textContent: show.city }));
    if (show.tickets) row.append(el("a", { className: "button", href: show.tickets, textContent: "Tickets" }));
    return row;
  }));
}

// Videos
const players = (videos || []).flatMap(({ title, link }) => {
  const id = link.match(/(?:youtu\.be\/|v=|shorts\/|live\/|embed\/)([\w-]{11})/)?.[1];
  if (!id) return [];
  const frame = el("iframe", {
    className: "video",
    title,
    loading: "lazy",
    allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
    referrerPolicy: "strict-origin-when-cross-origin",
    allowFullscreen: true,
    src: `https://www.youtube-nocookie.com/embed/${id}`,
  });
  return [frame, el("h3", { textContent: title })];
});
$("#videos").append(...players);
$("#video").hidden = !players.length;

// Banner, about, email and shop
if (site.banner?.title) {
  $("#banner h2").textContent = site.banner.title;
  $("#banner p").textContent = site.banner.text || "";
  $("#banner").hidden = false;
}
$("#photo").src = site.about.photo;
$("#about-text").append(...site.about.text.trim().split(/\n\s*\n/).map((textContent) => el("p", { textContent })));
$("#email").href = `mailto:${site.email}`;
$("#email").hidden = false;
if (site.shop) {
  document.querySelectorAll(".shop").forEach((link) => { link.href = site.shop; link.hidden = false; });
}

// The page fills in after loading, so go to the section named in the address again.
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
