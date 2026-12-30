const $ = (selector) => document.querySelector(selector);
const icons = {
  pause: "M9 5v14M15 5v14",
  play: "M7 4l12 8-12 8Z",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  out: "M5 19 19 5M6 5h13v13",
  close: "M6 6l12 12M6 18 18 6",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  solo: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2",
  group:
    "M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 4q6 3 0 7M18 15q4 1 4 6",
};
const icon = (key, size = 19) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
function destination(g) {
  return g.page
    ? 'href="' + g.page + '"'
    : 'href="' + liveURL + '" rel="noopener noreferrer" target="_blank"';
}
const liveURL = "https://virtual-pookalam-gray.vercel.app/";
const kt = "https://www.keralatourism.org/";
const onam = kt + "onam/onam-games/";
const games = [
  {
    art: "boat",
    live: true,
    page: "vallam.html",
    name: ["Vallam Kali", "വള്ളംകളി"],
    type: ["Snake boat race", "തുഴച്ചിൽ മത്സരം"],
    mode: "both",
    duration: ["Solo or teams", "ഒറ്റയ്ക്കോ ടീമിലോ"],
    pitch: [
      "Find the rhythm of the oars and race your crew across the backwaters.",
      "താളത്തിൽ തുഴയൂ. കായൽപ്പരപ്പിൽ നിങ്ങളുടെ ചുണ്ടൻ വള്ളത്തെ മുന്നിലെത്തിക്കൂ.",
    ],
    source: kt + "kerala-article/2020/vallamkali-resplendent-water-regattas-of-kerala/1017",
  },
  {
    art: "pot",
    live: true,
    page: "uriyadi.html",
    name: ["Uriyadi", "ഉറിയടി"],
    type: ["Pot smashing", "കലം പൊട്ടിക്കൽ"],
    mode: "solo",
    duration: ["Solo · 3 tries", "ഒറ്റയ്ക്ക് · 3 അവസരം"],
    pitch: [
      "Watch the pot swing. Can you strike before the rope lifts it out of reach?",
      "കലം ഉയരുന്നതിനുമുമ്പ് കൃത്യസമയത്ത് അടിക്കാമോ?",
    ],
    how: [
      "Watch the rope tighten and tap once or press Space when the pot swings past your stick. Break as many pots as you can in three swings.",
      "കയറിന്റെ ചലനം ശ്രദ്ധിക്കുക. കലം വടിക്കരികിൽ എത്തുമ്പോൾ തൊടുക. മൂന്നടിയിൽ കഴിയുന്നത്ര കലങ്ങൾ പൊട്ടിക്കുക.",
    ],
    note: [
      "In one festival version, a helper raises and lowers the pot while people splash water. Here, a twitch of the rope warns you before each lift.",
      "ഉറിയടിയിൽ കലം കയറിൽ ഉയർത്തുകയും താഴ്ത്തുകയും ചെയ്യും. കളിയിൽ കലം ഉയരുന്നതിനു മുമ്പ് കയർ ചെറുതായി അനങ്ങും.",
    ],
    source: onam + "uriyadi",
  },
  {
    art: "flower",
    name: ["Virtual Pookalam", "വെർച്വൽ പൂക്കളം"],
    type: ["Flower art", "പൂക്കളമൊരുക്കൽ"],
    mode: "friends",
    duration: ["Co-op", "ഒരുമിച്ച്"],
    live: true,
    pitch: [
      "Gather your friends around a carpet of petals. Pick a design and fill it together.",
      "കൂട്ടുകാർക്കൊപ്പം പൂക്കളം ഒരുക്കൂ. ഇഷ്ടമുള്ള രൂപവും പൂക്കളും തിരഞ്ഞെടുക്കൂ.",
    ],
  },
  {
    art: "vadam",
    name: ["Vadamvali", "വടംവലി"],
    type: ["Tug of war", "ടീം മത്സരം"],
    mode: "both",
    duration: ["Best of 3", "മൂന്ന് റൗണ്ട്"],
    pitch: [
      "Rally your team and pull the red ribbon over your line before Maveli does.",
      "മാവേലിയെ നേരിടൂ. ചുവന്ന നാട നിങ്ങളുടെ വരയ്ക്കപ്പുറം വലിച്ചെത്തിക്കൂ.",
    ],
    how: [
      "Tap in bursts or hold to pull steadily. Rest between pulls to recover your grip. Win two rounds against Maveli or a friend with a room code.",
      "ഇടവിട്ട് തൊടുകയോ അമർത്തിപ്പിടിക്കുകയോ ചെയ്യുക. ഇടയ്ക്ക് വിശ്രമിച്ച് കരുത്ത് വീണ്ടെടുക്കുക. മാവേലിക്കോ കൂട്ടുകാരനോ എതിരെ രണ്ട് റൗണ്ട് ജയിക്കുക.",
    ],
    note: [
      "Festival teams pull a marked rope in opposite directions. Here each player directs a whole side, and Maveli is our fictional rival.",
      "ഓണത്തിന് ഇരു ടീമുകളും അടയാളമിട്ട വടം എതിർദിശകളിലേക്ക് വലിക്കും. ഇവിടെ ഓരോരുത്തരും ഒരു ടീമിനെ നയിക്കുന്നു.",
    ],
    source: onam + "vadamvali",
  },
  {
    art: "kutti",
    name: ["Kuttiyum Kolum", "കുറ്റിയും കോലും"],
    type: ["Distance challenge", "ദൂര മത്സരം"],
    mode: "solo",
    duration: ["3 tries", "3 അവസരം"],
    pitch: [
      "Flip the little stick into the air and catch it with a perfectly timed swing.",
      "കുറ്റി ഉയർത്തി കൃത്യസമയത്ത് കോലുകൊണ്ട് അടിച്ചകറ്റൂ.",
    ],
    how: [
      "Set your angle and power, pop the kutti up, then tap to strike it in the air. Your longest landing in three attempts wins.",
      "ദിശയും ശക്തിയും നിശ്ചയിക്കുക. കുറ്റി പൊക്കി വായുവിൽ വച്ച് അടിക്കുക. മൂന്നുതവണയിൽ ഏറ്റവും ദൂരം പോയ അടിയാണ് സ്കോർ.",
    ],
    note: [
      "This village game uses a long kol and a small kutti. Local versions have fielders and more stages. Our first challenge isolates the strike.",
      "ഒരു ചെറിയ കുറ്റിയും നീളമുള്ള കോലും ഉപയോഗിക്കുന്ന നാട്ടിൻപുറത്തെ കളിയാണിത്. പ്രാദേശിക രീതികളിൽ പല ഘട്ടങ്ങളുണ്ട്. ഇവിടെ അടിയുടെ ദൂരത്തിനാണ് പ്രാധാന്യം.",
    ],
    source: onam + "kuttiyum-kolum",
  },
];
const guide = [
  [
    ["Onam", "ഓണം"],
    [
      "Slip past the line guards in Kilithattu. In Thalapanthukali, switch roles between striking a palm-leaf ball and guarding the stump.",
      "കിളിത്തട്ടിൽ കാവൽക്കാരെ വെട്ടിച്ച് കളങ്ങൾ കടക്കാം. തലപ്പന്തുകളിയിൽ ഓലപ്പന്ത് അടിച്ചും കുറ്റി കാത്തും കളിക്കാം.",
    ],
    [
      ["Kilithattu", onam + "kilithattukali"],
      ["Thalapanthukali", onam + "thalapanthu-kali"],
    ],
  ],
  [
    ["Vishu", "വിഷു"],
    [
      "A gentle observation puzzle. Look closely at the konna flowers, rice and fruit in a Vishukkani, then find what changed. No clock or score.",
      "വിഷുക്കണിയിലെ കൊന്നപ്പൂവും അരിയും പഴങ്ങളും ശ്രദ്ധിക്കുക. എന്താണ് മാറിയതെന്ന് കണ്ടെത്തുക. സമയപരിധിയോ സ്കോറോ ഇല്ല.",
    ],
    [["Vishu Kani", kt + "photo-gallery/vishu-kani-welcoming-prosperity-and-new-beginnings/3100/"]],
  ],
  [
    ["Thrissur Pooram", "തൃശ്ശൂർ പൂരം"],
    [
      "Build a sequence of parasol colours and shapes with a partner. The changes take inspiration from Kudamattom.",
      "കുടമാറ്റത്തിൽ നിന്ന് പ്രചോദനം ഉൾക്കൊണ്ട് കൂട്ടുകാരനൊപ്പം വർണക്കുടകളുടെ ക്രമം ഒരുക്കാം.",
    ],
    [["Pooram", kt + "event/thirssur-pooram/7/"]],
  ],
  [
    ["Village games", "നാട്ടുകളികൾ"],
    [
      "A turn-based Pallankuzhi board gives two friends time to plan where to sow their seeds.",
      "പല്ലാങ്കുഴിയിൽ വിത്തുകൾ എവിടെ ഇടണമെന്ന് ആലോചിച്ച് മാറിമാറി കളിക്കാം.",
    ],
    [["Pallankuzhi", kt + "responsible-tourism/networking/ProductDetail/704"]],
  ],
  [
    ["Beyond Kerala", "കേരളത്തിന് പുറത്ത്"],
    [
      "Follow the wind over Gujarat’s rooftops in an Uttarayan kite challenge. Trace dot patterns in a Tamil Pongal kolam puzzle.",
      "ഉത്തരായണത്തിന് ഗുജറാത്തിൽ പട്ടം പറത്താം. തമിഴ്നാട്ടിലെ പൊങ്കൽ ആഘോഷത്തിൽ പുള്ളിക്കോലം വരയ്ക്കാം.",
    ],
    [
      ["Uttarayan", "https://ikf.gujarattourism.com/about.html"],
      [
        "Pongal",
        "https://www.indianheritage.gov.sg/en/-/media/pongalo-pongal-teacher-resource-guide.pdf#page=17",
      ],
    ],
  ],
];
let lang = 0,
  filter = 0;
try {
  lang = localStorage.getItem("kalikkalam.language") === "ml" ? 1 : 0;
} catch {}
const t = (en, ml) => (lang ? ml : en);
const source = (title, url) =>
  `<a class="source" rel="noopener noreferrer" target="_blank" href="${url}">${title} ${icon("out", 15)}</a>`;
const art = (g) => `<div class="art ${g.art}" aria-hidden="true"></div>`;
const dialog = $("dialog[aria-labelledby=title]");
function show(title, body, picture = "") {
  $("article").innerHTML =
    picture +
    `<div class="details"><span class="legend">${picture ? t("Game concept", "കളിയുടെ രൂപരേഖ") : t("Kalikkalam", "കളിക്കളം")}</span><h2 id="title">${title}</h2>${body}</div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function preview(g) {
  show(
    g.name[lang],
    `<p>${g.pitch[lang]}</p><h3>${t("How to play", "കളിക്കുന്ന വിധം")}</h3><p>${g.how[lang]}</p>
 <h3>${t("Behind the game", "കളിക്ക് പിന്നിൽ")}</h3><p>${g.note[lang]}</p>${source("Kerala Tourism", g.source)}
 <p class="caption">${t("This game is in planning. ", "ഈ കളി ആസൂത്രണത്തിലാണ്. ")}${source(t("Play Virtual Pookalam", "പൂക്കളം കളിക്കൂ"), liveURL)}</p>`,
    art(g),
  );
}
function renderCards() {
  const modes = [t("All", "എല്ലാം"), t("Solo", "ഒറ്റയ്ക്ക്"), t("With friends", "ഒരുമിച്ച്")];
  $("#filters").innerHTML = modes
    .map(
      (m, i) =>
        `<button aria-pressed="${filter === i}" data-mode="${i}">${i ? icon(i === 1 ? "solo" : "group", 16) : ""}${m}</button>`,
    )
    .join("");
  $("#cards").innerHTML = games
    .map((g, i) => {
      if ((filter === 1 && g.mode === "friends") || (filter === 2 && g.mode === "solo")) return "";
      const label = g.live ? t("Play now", "കളിക്കൂ") : t("Preview", "രൂപരേഖ");
      const mode =
        g.mode === "solo"
          ? modes[1]
          : g.mode === "friends"
            ? t("Co-op", "ഒരുമിച്ച്")
            : t("Solo & friends", "ഒറ്റയ്ക്കും ഒരുമിച്ചും");
      const tag = g.live ? "a " + destination(g) : "button";
      return `<${tag} class="card" data-index="${i}" aria-label="${label} · ${g.name[lang]}${g.live && !g.page ? t(" (opens new tab)", " (പുതിയ ടാബിൽ)") : ""}">
 <div class="art ${g.art}"><span class="tag ${g.live ? "live" : ""}">${label}</span></div>
 <div class="card-bottom"><div><h3>${g.name[lang]}</h3><div class="meta">${icon(g.mode === "solo" ? "solo" : "group", 16)}${mode}</div></div>
 <span class="round">${icon(g.live && !g.page ? "out" : "arrow")}</span></div></${g.live ? "a" : "button"}>`;
    })
    .join("");
}
function render() {
  renderShowcase();
  $("#replay").innerHTML =
    '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>' +
    t("Replay intro", "ആമുഖം വീണ്ടും കാണാം");
  $("#skip").innerHTML = t("Skip intro", "ഒഴിവാക്കുക") + icon("arrow", 16);
  document.documentElement.lang = t("en", "ml");
  document.title = t("Kalikkalam · Kerala festival games", "കളിക്കളം · കേരളത്തിലെ ഉത്സവക്കളികൾ");
  $("#subtitle").textContent = t(
    "Kerala’s festival games, all year round.",
    "കേരളത്തിന്റെ ഉത്സവക്കളികൾ, വർഷം മുഴുവൻ.",
  );
  $("#beyond").textContent = t("Festival game ideas", "ഉത്സവക്കളികളുടെ ആശയങ്ങൾ");
  for (const [i, key] of ["vishu", "pooram"].entries()) {
    const item = guide[i + 1];
    const title = i ? t("Kudamattom Colours", "കുടമാറ്റത്തിന്റെ നിറങ്ങൾ") : t("Vishu Morning", "വിഷുപ്പുലരി");
    $("#" + key + " span").innerHTML =
      "<small>" +
      item[0][lang] +
      " · " +
      t("Concept", "ആശയം") +
      "</small><b>" +
      title +
      "</b>" +
      icon("arrow");
    $("#" + key).onclick = () =>
      show(title, "<p>" + item[1][lang] + "</p>" + item[2].map((pair) => source(...pair)).join(""));
  }
  $("#footer-about").textContent = t("About", "പരിചയം");
  $("#home").textContent = t("Games", "കളികൾ");
  $("#guide").textContent = t("Festival guide", "ഉത്സവങ്ങൾ");
  $("#about").textContent = t("About", "പരിചയം");
  $("#language").innerHTML = icon("globe", 17) + t("മലയാളം", "English");
  $("#language").lang = t("ml", "en");
  $("#collection").textContent = t("All games", "എല്ലാ കളികളും");
  $(".welcome h2").textContent = t("Kalikkalam", "കളിക്കളം");
  $("#close").innerHTML = icon("close");
  $("#close").ariaLabel = t("Close", "അടയ്ക്കുക");
  $("#research").innerHTML = t("Explore festival traditions", "ഉത്സവങ്ങളെ അറിയാം") + icon("arrow", 16);
  $("#credit").textContent = t(
    "Kerala festival games · A concept by Me-FoxXY",
    "കേരളത്തിലെ ഉത്സവക്കളികൾ · Me-FoxXY",
  );
  renderCards();
}
$("#cards").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) preview(games[b.dataset.index]);
};
$("#filters").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  filter = Number(b.dataset.mode);
  renderCards();
  $("#filters").children[filter].focus({ preventScroll: true });
};

// The carousel only promotes playable games. It never reorders the library.
const liveGames = games.filter((g) => g.live);
const showcase = $("#showcase");
const slides = $("#slides");
const tracks = $("#tracks");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reducedMotion.matches;
let featureIndex = 0;
function playback() {
  showcase.classList.toggle("paused", paused);
  $("#autoplay").ariaLabel = paused
    ? t("Play slideshow", "സ്ലൈഡുകൾ തുടരുക")
    : t("Pause slideshow", "സ്ലൈഡുകൾ നിർത്തുക");
  slides.setAttribute("aria-live", paused ? "polite" : "off");
  $("#autoplay").innerHTML = icon(paused ? "play" : "pause", 17);
}
function renderShowcase() {
  showcase.ariaLabel = t("Featured games", "തിരഞ്ഞെടുത്ത കളികൾ");
  showcase.setAttribute("aria-roledescription", t("carousel", "സ്ലൈഡുകൾ"));
  slides.innerHTML = liveGames
    .map((g, i) => {
      const image = g.art === "boat" ? "hero" : "feature-" + g.art;
      return `<div class="slide ${g.art}" inert>
      <img src="assets/${image}.webp" draggable="false" alt="" fetchpriority="${i === featureIndex ? "high" : "low"}">
      <div class="copy">
        <div class="eyebrow">${g.type[lang]}</div>
        <h1>${g.name[lang]}</h1>
        <p>${g.pitch[lang]}</p>
        <div class="actions">
          <a class="launch" ${destination(g)} aria-label="${t("Play", "കളിക്കൂ")} ${g.name[lang]}${g.page ? "" : t(" (opens new tab)", " (പുതിയ ടാബിൽ)")}">${t("Play now", "കളിക്കൂ")}${icon(g.page ? "arrow" : "out")}</a>
          <span>${icon(g.mode === "solo" ? "solo" : "group", 17)}${g.duration[lang]}</span>
        </div>
      </div>
    </div>`;
    })
    .join("");
  tracks.innerHTML = liveGames
    .map((g, i) => `<button aria-label="${g.name[lang]}" data-slide="${i}"><span></span></button>`)
    .join("");
  $("#prev").innerHTML = icon("back");
  $("#next").innerHTML = icon("arrow");
  $("#prev").ariaLabel = t("Previous game", "മുൻ കളി");
  $("#next").ariaLabel = t("Next game", "അടുത്ത കളി");
  selectSlide(featureIndex, 0);
  playback();
}
function selectSlide(index, direction) {
  const from = slides.children[featureIndex];
  featureIndex = (index + liveGames.length) % liveGames.length;
  const to = slides.children[featureIndex];
  const moveFocus = from.contains(document.activeElement);
  for (const [i, item] of Array.from(slides.children).entries()) {
    item.getAnimations().forEach((a) => a.cancel());
    item.inert = item !== to;
    tracks.children[i].setAttribute("aria-current", String(item === to));
  }
  if (moveFocus) to.querySelector("a").focus({ preventScroll: true });
  if (from === to || reducedMotion.matches) return;
  const options = { duration: 640, easing: "cubic-bezier(.65,0,.2,1)" };
  const shift = (x) => ({ transform: "translateX(" + x + "%)", visibility: "visible" });
  from.animate([shift(0), shift(-100 * direction)], options);
  to.animate([shift(100 * direction), shift(0)], options);
}
function rotate(step) {
  selectSlide(featureIndex + step, step);
}
$("#prev").onclick = () => rotate(-1);
$("#next").onclick = () => rotate(1);
$("#autoplay").onclick = () => {
  paused = !paused;
  playback();
};
tracks.onclick = (e) => {
  const button = e.target.closest("button");
  if (button) {
    const index = Number(button.dataset.slide);
    selectSlide(index, Math.sign(index - featureIndex));
  }
};
tracks.addEventListener("animationend", (e) => {
  if (e.animationName === "progress" && e.target.closest("button")?.getAttribute("aria-current") === "true")
    rotate(1);
});
reducedMotion.addEventListener("change", () => {
  paused = reducedMotion.matches;
  playback();
});
document.addEventListener("visibilitychange", () => showcase.classList.toggle("away", document.hidden));
if ("IntersectionObserver" in window)
  new IntersectionObserver(([entry]) => {
    showcase.classList.toggle("outside", !entry.isIntersecting);
  }).observe(showcase);

showcase.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  rotate(e.key === "ArrowLeft" ? -1 : 1);
});
let swipe;
slides.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0 || e.target.closest("a")) return;
  swipe = { x: e.clientX, y: e.clientY };
  slides.setPointerCapture(e.pointerId);
});
slides.addEventListener("pointerup", (e) => {
  if (!swipe || !e.isPrimary) return;
  const dx = e.clientX - swipe.x,
    dy = e.clientY - swipe.y;
  swipe = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) rotate(dx < 0 ? 1 : -1);
});
slides.addEventListener("lostpointercapture", () => {
  swipe = null;
});
let lastScroll = -Infinity;
slides.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) < 8 || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.5) return;
    if (performance.now() - lastScroll > 400) rotate(e.deltaX > 0 ? 1 : -1);
    lastScroll = performance.now();
  },
  { passive: true },
);
$("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
$("#language").onclick = () => {
  lang = 1 - lang;
  render();
  try {
    localStorage.setItem("kalikkalam.language", document.documentElement.lang);
  } catch {}
};
$("#guide").onclick = $("#research").onclick = () =>
  show(
    t("Festival guide", "ഉത്സവങ്ങൾ"),
    `<p>${t("Ideas for future games, inspired by traditions from Kerala and beyond.", "കേരളത്തിലെയും മറ്റു നാടുകളിലെയും പാരമ്പര്യങ്ങളിൽ നിന്ന് പ്രചോദനം ഉൾക്കൊണ്ട കളികളുടെ ആശയങ്ങൾ.")}</p>` +
      guide
        .map(
          ([title, description, links]) =>
            `<h3>${title[lang]}</h3><p>${description[lang]}</p>${links.map((l) => source(...l)).join(" &nbsp; ")}`,
        )
        .join(""),
  );
$("#footer-about").onclick = $("#about").onclick = () =>
  show(
    t("About Kalikkalam", "കളിക്കളം"),
    `<p>${t("From village sports to Onam boat races, Kalikkalam celebrates play across Kerala. Our festival guide also explores Vishu and Thrissur Pooram.", "നാട്ടുകളികൾ മുതൽ ഓണത്തിലെ വള്ളംകളി വരെ കേരളത്തിന്റെ കളികൾക്കൊരിടം. വിഷുവും തൃശ്ശൂർ പൂരവും ഉത്സവപരിചയത്തിൽ കാണാം.")}</p><p>${t("Play Vallam Kali and Uriyadi here or explore two upcoming games. Virtual Pookalam is live on its own site and uses its own room codes.", "വള്ളംകളിയും ഉറിയടിയും ഇവിടെ കളിക്കാം. മറ്റു രണ്ട് കളികളുടെ രൂപരേഖയും കാണാം. വെർച്വൽ പൂക്കളത്തിന് സ്വന്തം വെബ്സൈറ്റും റൂം കോഡുകളുമുണ്ട്.")}</p>${source("Virtual Pookalam", liveURL)}`,
  );
render();
