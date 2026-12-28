// Everything on the site that changes often lives in this file.

// Add a show by copying the example line into the list and removing the //.
// Shows disappear by themselves the day after they happen.
const shows = [
  // { date: "2027-03-14", venue: "Venue name", city: "Norwich, UK", tickets: "https://..." },
];

// When the Big Cartel shop opens, paste its address between the quotes.
// A Shop link then appears in the menu and the footer.
const shopUrl = "";

// Newest first. The first release is the one featured at the top of the page.
// "art" is a file in img/covers. "player" is the number in Bandcamp's embed address.
const releases = [
  { title: "In Your Arms (Kate Bush Remix)", artist: "Alex Irvine", kind: "Track", year: 2026, art: "in-your-arms-kate-bush-remix.jpg", player: "track=3753749727", page: "track/in-your-arms-kate-bush-remix" },
  { title: "Jealousy", artist: "Alex Irvine", kind: "Track", year: 2026, art: "jealousy.jpg", player: "track=943236609", page: "track/jealousy" },
  { title: "The Fade Out", artist: "Alex Irvine", kind: "Track", year: 2026, art: "the-fade-out.jpg", player: "track=1331737512", page: "track/the-fade-out" },
  { title: "3 Feet From Gold", artist: "Alex Irvine", kind: "Track", year: 2026, art: "3-feet-from-gold.jpg", player: "track=2224215199", page: "track/3-feet-from-gold" },
  { title: "Twist Of Fate", artist: "Alex Irvine", kind: "Track", year: 2026, art: "twist-of-fate.jpg", player: "track=1149107869", page: "track/twist-of-fate" },
  { title: "The Chronicles Of Figaro", artist: "Alex Irvine", credit: "Alex Irvine and Figaro", kind: "8 tracks", year: 2026, art: "the-chronicles-of-figaro.jpg", player: "album=2769735280", page: "album/the-chronicles-of-figaro" },
  { title: "Panic Monster", artist: "Mercy Giants", kind: "4 tracks", year: 2026, art: "panic-monster.jpg", player: "album=141311283", page: "album/panic-monster" },
  { title: "Envy ft. Taryn Everdeen", artist: "Mercy Giants", kind: "Track", year: 2026, art: "envy-ft-taryn-everdeen.jpg", player: "track=2642189111", page: "track/envy-ft-taryn-everdeen" },
  { title: "Mercy Giants", artist: "Mercy Giants", kind: "10 tracks", year: 2024, art: "mercy-giants.jpg", player: "album=1856390784", page: "album/mercy-giants" },
  { title: "The Mighty Midnight Fix", artist: "Xarnda", kind: "18 tracks", year: 2023, art: "the-mighty-midnight-fix.jpg", player: "album=1112034386", page: "album/the-mighty-midnight-fix" },
  { title: "Calm It Down", artist: "Xarnda", kind: "16 tracks", year: 2020, art: "calm-it-down.jpg", player: "album=2188387876", page: "album/calm-it-down" },
  { title: "At The Tone", artist: "Xarnda", kind: "14 tracks", year: 2019, art: "at-the-tone.jpg", player: "album=2236628876", page: "album/at-the-tone" },
  { title: "Return Of The Fire Rabbit", artist: "Alex Irvine", kind: "12 tracks", year: 2026, art: "return-of-the-fire-rabbit-2.jpg", player: "album=3396267323", page: "album/return-of-the-fire-rabbit-2" },
  { title: "Imposter", artist: "Xarnda", kind: "9 tracks", year: 2016, art: "imposter.jpg", player: "album=2109216973", page: "album/imposter" },
  { title: "Fly On By", artist: "Xarnda", kind: "13 tracks", year: 2014, art: "fly-on-by.jpg", player: "album=3507236906", page: "album/fly-on-by" },
  { title: "Spectrum", artist: "Xarnda", kind: "14 tracks", year: 2013, art: "spectrum.jpg", player: "album=3339408318", page: "album/spectrum" },
  { title: "Over There", artist: "Xarnda", kind: "15 tracks", year: 2026, art: "over-there-2.jpg", player: "album=3626373339", page: "album/over-there-2" },
  { title: "The Duckman Years", artist: "Xarnda", kind: "12 tracks", year: 2026, art: "the-duckman-years.jpg", player: "album=2066489592", page: "album/the-duckman-years" },
];
