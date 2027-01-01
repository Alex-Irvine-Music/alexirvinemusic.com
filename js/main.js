const $ = (selector) => document.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const iframe = (props) => Object.assign(document.createElement("iframe"), props);

// The Bandcamp player loads only once someone presses play.
// data-play holds Bandcamp's embed code, or just the "track=123" part of it.
function play({ play: code, link, title }) {
  const id = code.match(/track=\d+/) || code.match(/album=\d+/);
  if (!id) return window.open(link, "_blank", "noopener");
  $(".frame").replaceChildren(iframe({
    title: `Bandcamp player: ${title}`,
    allow: "autoplay",
    src: `https://bandcamp.com/EmbeddedPlayer/${id[0]}/size=large/bgcol=ffffff/linkcol=111111/tracklist=false/artwork=small/transparent=true/`,
  }));
  $(".player").hidden = false;
  document.body.classList.add("playing");
}
$$("[data-play]").forEach((button) => button.addEventListener("click", () => play(button.dataset)));
$(".close").addEventListener("click", () => {
  $(".frame").replaceChildren();
  $(".player").hidden = true;
  document.body.classList.remove("playing");
});

// Filter releases by artist
$$(".filters").forEach((group) => {
  const buttons = $$("button", group);
  buttons.forEach((button) => button.addEventListener("click", () => {
    const { artist } = button.dataset;
    buttons.forEach((b) => b.setAttribute("aria-pressed", b === button));
    $$(".releases li", group.closest("section")).forEach((li) => { li.hidden = Boolean(artist) && li.dataset.artist !== artist; });
  }));
});

// Move shows that have happened since the site was last built to the past gigs
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
$$(".upcoming li").forEach((li) => {
  if (li.dataset.date >= today) return;
  li.querySelector(".button")?.remove();
  const past = $(".past");
  if (past) past.prepend(li);
  else li.remove();
});
$$(".tour").forEach((section) => { section.querySelector(".no-shows").hidden = Boolean(section.querySelector(".upcoming li")); });
$$(".past-gigs").forEach((section) => { section.hidden = !section.querySelector("li"); });

// Swap each YouTube link for its player
$$(".video").forEach((box) => {
  const id = box.querySelector("a").href.match(/(?:youtu\.be\/|v=|shorts\/|live\/|embed\/)([\w-]{11})/)?.[1];
  if (!id) return;
  box.replaceChildren(iframe({
    title: box.dataset.title,
    loading: "lazy",
    allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
    referrerPolicy: "strict-origin-when-cross-origin",
    allowFullscreen: true,
    src: `https://www.youtube-nocookie.com/embed/${id}`,
  }));
});

// Count plays and clicks on links that leave the site. Page views are counted by GoatCounter's own script.
function clickName(element) {
  if (element.dataset.play !== undefined) return `Play: ${element.dataset.title}`;
  if (element.protocol === "mailto:") return "Email";
  if (!element.protocol.startsWith("http") || element.host === location.host) return null;
  const show = element.closest(".shows li");
  if (show) return `Tickets: ${show.querySelector("strong").textContent}, ${show.dataset.date}`;
  return `Link: ${element.host.replace(/^www\./, "")}${element.pathname.replace(/\/$/, "")}`;
}
function countClick(event) {
  if (event.type === "auxclick" && event.button !== 1) return;
  const element = event.target.closest("a[href], [data-play]");
  const name = element && clickName(element);
  if (name) window.goatcounter?.count?.({ path: name, title: name, event: true });
}
document.addEventListener("click", countClick);
document.addEventListener("auxclick", countClick);
