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

// Shows disappear the day after they happen
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
$$(".tour").forEach((section) => {
  $$(".shows li", section).forEach((li) => { if (li.dataset.date < today) li.remove(); });
  section.querySelector(".no-shows").hidden = Boolean(section.querySelector(".shows li"));
});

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
