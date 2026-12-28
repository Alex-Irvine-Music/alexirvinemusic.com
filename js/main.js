const $ = (selector) => document.querySelector(selector);
const bandcamp = "https://alexirvine.bandcamp.com/";

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function cover(release) {
  return el("img", { alt: `Cover of ${release.title}`, src: `img/covers/${release.art}` });
}

// The Bandcamp player loads only once someone presses play.
function play(release) {
  const frame = el("iframe", {
    title: `Bandcamp player: ${release.title}`,
    allow: "autoplay",
    src: `https://bandcamp.com/EmbeddedPlayer/${release.player}/size=large/bgcol=ffffff/linkcol=111111/tracklist=false/artwork=small/transparent=true/`,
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
$("#latest-title").textContent = latest.title;
$("#bar").textContent = `${latest.title} is out now`;
$("#bar").href = $("#latest-link").href = bandcamp + latest.page;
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
    el("h3", {}, el("a", { href: bandcamp + release.page, textContent: release.title })),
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
const upcoming = shows.filter((s) => s.date >= today).sort((a, b) => a.date.localeCompare(b.date));
if (upcoming.length) {
  $("#no-shows").hidden = true;
  $("#shows").append(...upcoming.map((show) => {
    const date = new Date(`${show.date}T12:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const row = el("li", {}, el("time", { dateTime: show.date, textContent: date }), el("strong", { textContent: show.venue }), el("span", { textContent: show.city }));
    if (show.tickets) row.append(el("a", { className: "button", href: show.tickets, textContent: "Tickets" }));
    return row;
  }));
}

if (shopUrl) {
  document.querySelectorAll(".shop").forEach((link) => { link.href = shopUrl; link.hidden = false; });
}
