// Layered, hand-drawn festival posters. Artwork uses the same 900 × 800 stage
// for the opening, the game spotlight and the two festival guide entries.
(() => {
  const stage = document.querySelector("#scene"),
    hero = stage.closest(".hero"),
    skip = document.querySelector("#skip"),
    replay = document.querySelector("#replay");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const paper = "#ffedc0",
    saffron = "#e8a44a",
    rust = "#b9462d",
    ink = "#2a2525",
    night = "#142e32",
    teal = "#31736c";
  const copies = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const group = (transform, body, cls = "") => `<g transform="${transform}" class="${cls}">${body}</g>`;
  const path = (d, fill, stroke = "none", w = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const pen = (d, color, w) => path(d, "none", color, w);
  const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const oval = (x, y, w, h, color) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}"/>`;
  const ref = (name) => "url(#" + name + ")";
  const use = (id, x, y, s = 1, angle = 0) =>
    `<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"/>`;
  function gradient(id, colors, vertical = false) {
    return `<linearGradient id="${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  }
  function defs() {
    return `<svg class="inks" width="0" height="0" aria-hidden="true"><defs>
      ${gradient("brass", ["#9f5323", "#ffcb63", "#fff2af", "#d68b36", "#9e4a24", "#fbc055"])}
      ${gradient("sunset", ["#fff1bc", "#efb764", "#d97945"], true)}
      ${gradient("clay", ["#8a341e", "#db7037", "#eb9d59", "#ca5b2f", "#793020"])}
      ${gradient("wood", ["#723820", "#efad53", "#a75929", "#662d1f"])}
      <radialGradient id="light"><stop stop-color="#ffe589" stop-opacity=".6"/><stop offset="1" stop-color="#ffae43" stop-opacity="0"/></radialGradient>
      <g id="frond">
        ${path("M0 0Q56 -56 146 -6 Q69 -33 0 0", "#21443f")}
        ${copies(15, (i) => group("translate(" + i * 9 + " " + -Math.sin((i / 17) * Math.PI) * 27 + ") rotate(" + (i * 3 - 12) + ")", path("M0 0 Q16 3 24 " + (14 + 19 * Math.sin((i / 16) * Math.PI)) + " Q9 11 -5 4Z", "#21443f")))}
      </g>
      <g id="coconut">
        ${path("M-22 250 Q17 93 0 0 Q27 85 -7 250Z", "#193f3d")}
        ${copies(9, (i) => group("rotate(" + (i * 39 - 20) + ") scale(" + (i > 4 ? ".81" : ".97") + " 1)", use("frond", 0, 0, 0.89)))}
        ${dot(4, 2, 13, "#193f3d")}
      </g>
      <g id="bird">${path("M-28 -9Q-8 -7 0 1Q8 -11 29 -14Q8 -7 0 9Q-8 -2 -28 -9", paper)}</g>
      <g id="star">${path("M-9 0Q0 0 0 -15 Q0 0 9 0 Q0 0 0 15 Q0 0 -9 0", paper)}</g>
      <g id="konna">${copies(5, (i) => group("rotate(" + i * 72 + ")", oval(0, -7, 5.7, 8, "#ffcc48")))}${dot(0, 0, 4, "#cf6a20")}</g>
    </defs></svg>`;
  }
  const birds = () =>
    group(
      "translate(336 167)",
      use("bird", 0, 0, 0.93, -8) + use("bird", -68, 37, 0.65, 7) + use("bird", 96, -25, 0.55, 10),
      "birds",
    );
  const flecks = () =>
    copies(25, (i) => use("star", 120 + ((i * 143) % 684), 110 + ((i * 103) % 500), 0.23 + (i % 5) * 0.1));
  const brass = ref("brass");
  function lamp() {
    const flame =
      dot(0, -20, 70, ref("light")) +
      path("M0 0 C-26 -14 0 -32 -4 -62 C28 -21 9 -1 0 0", "#ffc253") +
      path("M0 0 Q-9 -13 2 -35 Q14 -10 0 0", paper);
    return (
      oval(0, 0, 145, 19, "#11262175") +
      path(
        "M-128 -12Q-47 -28 -25 -82 Q-16 -105 -17 -214L-36 -251H36L17 -214Q16 -105 25 -82 Q47 -28 128 -12Q100 11 0 10Q-100 11 -128 -12",
        brass,
      ) +
      copies(6, (i) => oval(0, -33 - i * 39, 56 - i * 6, 9, brass)) +
      path("M-12 -250V-341 Q-43 -351 0 -415 Q43 -351 12 -341V-250Z", brass) +
      oval(0, -337, 31, 9, brass) +
      oval(0, -311, 20, 6, brass) +
      path("M-148 -284 Q-107 -212 0 -222 Q107 -212 148 -284Z", brass) +
      oval(0, -284, 148, 19, brass) +
      oval(0, -284, 134, 14, "#8b421f") +
      oval(0, -282, 115, 8, saffron) +
      copies(5, (i) =>
        group(
          "translate(" + (-132 + i * 66) + " " + (-286 + Math.sin((i / 4) * Math.PI) * 14) + ")",
          group("", flame, "flame"),
        ),
      )
    );
  }
  function cluster(n) {
    return (
      pen("M0 0 q-12 72 12 " + n * 18, "#c68c39", 2) +
      copies(n, (i) =>
        group(
          "translate(" + (i % 2 ? -1 : 1) * (18 - (13 * i) / n) + " " + (13 + 18 * i) + ")",
          use("konna", i * 1.1, 0, 1.35 - (i / n) * 0.62, 43 * i) + dot(4, 14, 5, saffron),
        ),
      )
    );
  }
  function vishu() {
    const branch =
      pen("M907 38 Q570 60 329 130 T80 158", "#3e3024", 11) +
      copies(15, (i) =>
        group(
          "translate(" + (110 + i * 50) + " " + (155 - i * 6) + ") rotate(" + (i % 2 ? -62 : 64) + ")",
          path("M0 0Q-54 54 0 116Q52 52 0 0", i % 2 ? "#548055" : "#759450") + pen("M0 0L0 95", "#b6b45e", 2),
        ),
      ) +
      copies(10, (i) =>
        group(
          "translate(" + (115 + i * 74) + " " + (152 - i * 6) + ")",
          group("", cluster([11, 8, 13, 7, 4, 5, 4, 8, 15, 11][i]), "sway"),
        ),
      );
    return (
      group("", branch, "branch") +
      flecks() +
      group("translate(529 662)", lamp(), "rise") +
      group(
        "translate(260 615)",
        oval(0, 27, 181, 18, "#13271f70") +
          group(
            "rotate(-29)",
            path("M-82 -91 Q-38 -70 75 -162Q87 -62 11 -28Q-62 -17 -82 -91", "#557f48") +
              pen("M-62 -61 L63 -143", "#9caf56", 5),
          ) +
          path("M-152 -59Q-102 -174 0 -91Q114 -155 152 -59Z", paper) +
          copies(5, (i) =>
            dot(-106 + i * 52, -62 - Math.sin(i * 0.8) * 19, 36, i % 2 ? "#91a443" : saffron),
          ) +
          path("M-172 -65Q-148 43 0 25Q148 43 172 -65Z", brass) +
          oval(0, -61, 174, 14, brass) +
          copies(10, (i) => use("konna", -114 + i * 25, 14 + 12 * Math.sin(i), 1.23)),
        "rise",
      )
    );
  }
  function canopy(x, y, scale, colors) {
    return group(
      `translate(${x} ${y}) scale(${scale})`,
      group(
        "",
        path("M-7 12H7V422H-7Z", brass) +
          path("M-8 5L-6 -37L0 -68L6 -37L8 5", brass) +
          dot(0, -20, 11, brass) +
          path("M-225 155Q-193 42 0 0Q193 42 225 155Z", colors[1]) +
          copies(8, (i) => {
            const a = -224 + i * 56;
            return path(
              `M0 0 Q${a * 0.87} 39 ${a} 155 h56 Q${(a + 56) * 0.87} 39 0 0`,
              colors[i % 2],
              saffron,
              1.8,
            );
          }) +
          pen("M-214 131H214 M-209 122H209", paper, 4) +
          copies(13, (i) =>
            group("translate(" + (-180 + 30 * i) + " 100)", path("M-6 0L0 -12L6 0L0 11Z", paper)),
          ) +
          path("M-229 141H229V161H-229Z", brass) +
          copies(14, (i) =>
            group(
              "translate(" + (-214 + i * 33) + " 161)",
              path("M-16 0Q0 38 16 0Z", colors[0], paper, 2) +
                pen("M0 17V43", saffron, 2) +
                dot(0, 38, 4, paper) +
                path("M0 40L-6 59H6Z", saffron),
            ),
          ) +
          oval(0, -1, 28, 9, brass),
        "parasol",
      ),
    );
  }
  function drum() {
    return (
      path("M-73 0H73V199H-73Z", ref("wood")) +
      copies(8, (i) => pen("M" + (-70 + 18 * i) + " 0l9 190 9 -190", "#f6d292", 3)) +
      oval(0, 193, 79, 22, brass) +
      pen("M-78 185Q0 215 78 185", ink, 7) +
      oval(0, 7, 82, 28, brass) +
      oval(0, 0, 83, 26, ink) +
      oval(0, -2, 72, 21, paper) +
      group("translate(0 -7)", pen("M-2 6 L-68 -103 M7 4L81 -76", ref("wood"), 10), "beat")
    );
  }
  function pooram() {
    return (
      flecks() +
      canopy(210, 264, 0.79, ["#296961", "#184a4c"]) +
      canopy(695, 246, 0.83, ["#b7462b", "#8b2820"]) +
      canopy(435, 154, 1.07, ["#ce6532", "#9e362b"]) +
      oval(453, 677, 360, 19, "#27142555") +
      group("translate(333 497) rotate(10) scale(.89)", drum()) +
      group("translate(541 470) rotate(-12)", drum())
    );
  }
  function bank() {
    return (
      dot(501, 312, 179, ref("sunset")) +
      pen("M345 263H670 M291 303H604 M547 341H726", "#ffdaa3", 4) +
      path("M5 492Q137 442 270 460 Q367 378 525 425Q635 345 774 409L910 490Z", "#35615b") +
      path("M-30 484 Q84 439 320 479Q679 390 929 444L931 513H-30Z", "#1d4848") +
      use("coconut", 707, 291, 0.73, -8) +
      use("coconut", 788, 356, 0.53, 12) +
      use("coconut", 148, 345, 0.48, -12) +
      path("M562 442H690V478H562Z", "#e9b572") +
      path("M525 445L600 407H666L714 445Z", rust) +
      pen("M580 452V476 M615 452V476 M650 452V476", ink, 13) +
      path("M-32 475 Q92 460 182 492T480 492Q724 444 943 500L908 519H-32Z", "#19373a")
    );
  }
  function snakeboat() {
    const water = copies(49, (i) =>
      pen(
        `M${(97 * i) % 806} ${513 + i * 3.8}h${22 + (61 * (i % 5)) / 5}`,
        i % 4 ? "#568583" : "#f2bf75",
        2 + (i % 3),
      ),
    );
    const people = copies(16, (i) =>
      group(
        "translate(" + (177 + i * 36) + " " + (534 - 24 * ((i - 7.5) / 8) ** 2) + ")",
        group(
          "",
          path("M-10 17Q-17 -2 -3 -31L13 -29L18 20Z", i % 2 ? "#d35d2d" : "#b73f28") +
            dot(8, -43, 11, "#452722") +
            pen("M-5 -47L19 -49", paper, 4) +
            pen("M-2 -21L14 -7L28 -20", "#653022", 9) +
            path("M-9 6L21 3L28 22H-16Z", paper),
          "lean",
        ),
      ),
    );
    const paddles = copies(16, (i) =>
      group(
        "translate(" + (202 + i * 36) + " " + (519 - 18 * ((i - 7.5) / 8) ** 2) + ")",
        group("", pen("M5 -10L-49 83", paper, 4) + pen("M-34 57L-49 83", saffron, 10), "paddle"),
      ),
    );
    return (
      bank() +
      birds() +
      group("", water, "ripples") +
      group(
        "",
        oval(442, 588, 353, 18, "#11232366") +
          pen("M161 519L161 339", ink, 5) +
          path("M159 339Q108 314 42 350L96 358L76 389Q109 366 159 380", rust) +
          people +
          path("M34 365C194 583 333 522 617 525Q779 524 869 467Q822 591 581 584H286Q131 581 34 365", ink) +
          pen("M41 376C194 583 333 526 617 529Q779 528 862 476", saffron, 6) +
          pen("M99 448Q215 559 371 548L635 543Q790 535 845 503", rust, 6) +
          copies(25, (i) => dot(248 + i * 19, 562, 2.8, saffron)) +
          dot(839, 509, 6, paper) +
          path("M43 379L17 342L58 370Z", saffron) +
          paddles,
        "sailing",
      ) +
      group(
        "",
        copies(12, (i) => pen("M" + (100 + i * 53) + " " + (590 + (i % 3) * 14) + "q22 7 44 0", paper, 3)),
        "foam",
      )
    );
  }
  function pot() {
    return (
      pen("M0 -380V-146", "#e9b873", 9) +
      pen("M-4 -380V-146", ink, 2) +
      path(
        "M-100 -155 Q-75 -102 -123 -64 C-224 50 -126 196 0 196 C126 196 224 50 123 -64 Q75 -102 100 -155Z",
        ref("clay"),
      ) +
      path("M-161 0 Q0 46 161 0V67Q0 111 -161 67Z", rust) +
      pen("M-158 -9Q0 32 158 -9 M-157 69Q0 113 157 69 M-148 92Q0 138 148 92", paper, 6) +
      copies(8, (i) =>
        group(
          "translate(" + (-143 + i * 41) + " " + (37 - 16 * ((i - 3.5) / 3.5) ** 2) + ")",
          path("M-19 0L0 -20L19 0L0 20Z", "none", paper, 3) + dot(0, 0, 6, paper),
        ),
      ) +
      pen("M-112 -155H112", "#742a21", 25) +
      pen("M-111 -162H111", "#efb159", 5) +
      copies(11, (i) =>
        group(
          "translate(" + (-100 + i * 20) + " " + (-104 - 0.002 * (i * 20 - 100) ** 2) + ")",
          path("M-9 -8L0 45L9 -8Z", i % 2 ? "#5f783f" : "#374f35") + use("konna", 0, 0, 1.12),
        ),
      )
    );
  }
  function bats(pair, duet) {
    const bat =
      path("M-17 -191Q0 -204 17 -191L12 200Q0 209 -12 200Z", ref("wood")) +
      copies(5, (i) => pen("M-13 " + (110 + i * 12) + "H13", i % 2 ? rust : paper, 7));
    const small =
      path("M-83 0L-52 -16H52L83 0L52 16H-52Z", ref("wood")) + pen("M-42 -15V14 M42 -15V14", paper, 5);
    return (
      group("translate(664 468) rotate(38)", group("", bat, "bat")) +
      (pair ? group(duet ? "translate(565 327)" : "translate(297 308)", group("", small, "flying")) : "")
    );
  }
  function pulling() {
    const man = (team) =>
      pen("M27 24L-1 65L-46 95M36 24L72 70L50 102", ink, 15) +
      group(
        "",
        path("M11 7L47 -48 L77 -32 L46 37Z", team ? teal : rust) +
          path("M6 12L59 22L70 51L-5 42Z", paper) +
          dot(68, -57, 19, "#5c2e20") +
          pen("M47 -65L87 -57", saffron, 7) +
          pen("M51 -32L25 -5H-32", "#6f3924", 14),
        team ? "leftside" : "rightside",
      );
    return (
      oval(450, 705, 381, 13, "#161f2099") +
      group(
        "translate(450 598)",
        group(
          "",
          copies(2, (i) =>
            group(
              "scale(" + (i ? -1 : 1) + " 1)",
              copies(3, (j) => group("translate(" + (86 + j * 99) + " 0)", man(i))),
            ),
          ) +
            group(
              "",
              pen("M-391 0Q0 9 391 0", "#daa259", 12) +
                pen("M-391 -2Q0 7 391 -2", paper, 3) +
                path("M-11 -7L-27 78L-4 64L13 79L9 -7Z", rust),
              "pull",
            ),
        ),
      )
    );
  }
  function village(art) {
    let subject = "";
    const duet = art === "sports";
    if (art === "pot" || duet) {
      const x = duet ? 272 : 362,
        y = duet ? 103 : 70,
        k = duet ? 0.78 : 0.94;
      subject += pen(`M-10 0 Q${x / 2} ${y} ${x} ${y} T930 15`, "#d9ae73", 5);
      subject +=
        dot(x, y, 10, saffron) +
        group(`translate(${x} ${y + 380 * k}) scale(${k})`, group("", pot(), "swing"));
    }
    if (art !== "vadam") subject += bats(art !== "pot", duet);
    if (art === "vadam") subject += pulling();
    return group("translate(20 20)", bank()) + birds() + subject;
  }
  const pictures = {
    vishu,
    pooram,
    boat: snakeboat,
    pot: () => village("pot"),
    kutti: () => village("kutti"),
    vadam: () => village("vadam"),
    sports: () => village("sports"),
  };
  const drawing = (key) =>
    `<svg viewBox="0 0 900 800" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${pictures[key]()}</svg>`;
  // Pookalam is its own activity. Only make its flower carpet when selected.
  function carpet() {
    const tau = Math.PI * 2;
    const ochre = "#eda322",
      yellow = "#ffcc42",
      orange = "#e76922",
      ivory = "#fff0cc",
      red = "#ae2332",
      wine = "#6a1732",
      leaf = "#405c36",
      jade = "#264940",
      rose = "#d85240";
    const colors = [ochre, yellow, orange, ivory, red, wine, leaf, jade, rose];
    function tile(width, height = width) {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      return c;
    }
    function prng(seed) {
      return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    }
    function disc(c, x, y, r, fill) {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      c.fill();
    }
    function paint(c, d, fill, line, w) {
      const p = new Path2D(d);
      if (fill) {
        c.fillStyle = fill;
        c.fill(p);
      }
      if (line) {
        c.lineWidth = w;
        c.strokeStyle = line;
        c.stroke(p);
      }
    }
    function repeat(c, n, r, fn, offset = 0) {
      for (let i = 0; i < n; i++) {
        c.save();
        c.rotate((tau * (i + offset)) / n);
        c.translate(0, -r);
        fn(i);
        c.restore();
      }
    }
    function daisy(c, x, y, r, fill, core, n = 8) {
      c.save();
      c.translate(x, y);
      repeat(c, n, r * 0.58, () => disc(c, 0, 0, r * 0.414, fill));
      disc(c, 0, 0, r * 0.39, core);
      c.restore();
    }
    // A narrow jasmine braid, lotus points and a scalloped marigold edge.
    function border(c) {
      repeat(c, 48, 456, (i) => {
        disc(c, 0, 0, 25, i % 2 ? orange : yellow);
        disc(c, 0, 0, 16, i % 2 ? ochre : orange);
        disc(c, 0, 0, 8, i % 2 ? yellow : red);
      });
      repeat(c, 48, 455, () => disc(c, 0, 0, 8, leaf), 0.5);
      disc(c, 0, 0, 450, leaf);
      disc(c, 0, 0, 439, ivory);
      disc(c, 0, 0, 429, red);
      repeat(c, 24, 0, () => {
        paint(c, "M0 -432 Q45 -408 42 -367 L0 -341 L-42 -367 Q-45 -408 0 -432", ivory);
        paint(c, "M0 -419 Q32 -397 31 -370 L0 -350 L-31 -370 Q-32 -397 0 -419", orange);
        paint(c, "M0 -404 Q28 -375 0 -357 Q-28 -375 0 -404", wine);
        disc(c, 0, -380, 6, yellow);
      });
      repeat(c, 24, 395, () => daisy(c, 0, 0, 16, yellow, red, 6), 0.5);
      disc(c, 0, 0, 367, wine);
      disc(c, 0, 0, 359, yellow);
      disc(c, 0, 0, 350, red);
      repeat(c, 36, 332, (i) => {
        daisy(c, 0, 0, 13, ivory, ochre, 7);
        disc(c, 29, 0, 4.5, yellow);
      });
      disc(c, 0, 0, 315, ivory);
      disc(c, 0, 0, 305, leaf);
    }
    function flower(c) {
      repeat(c, 12, 0, () => {
        paint(c, "M0 -246 Q106 -147 0 -39 Q-106 -147 0 -246", leaf);
        paint(c, "M0 -223 Q73 -135 0 -70 Q-73 -135 0 -223", ivory);
        paint(c, "M0 -201 Q44 -149 0 -104 Q-44 -149 0 -201", red);
      });
      disc(c, 0, 0, 126, wine);
      daisy(c, 0, 0, 113, orange, yellow, 12);
      daisy(c, 0, 0, 69, red, ivory);
    }
    function sprites() {
      const s = tile(32 * 32, colors.length * 32),
        c = s.getContext("2d"),
        rand = prng(1141);
      colors.forEach((color, j) => {
        for (let i = 0; i < 32; i++) {
          c.save();
          c.translate(i * 32 + 16, j * 32 + 16);
          c.rotate(rand() * tau);
          c.scale(0.66 + rand() * 0.34, 0.47 + rand() * 0.56);
          const d = "M-13 0 Q-9 -6 -1 -7 Q13 -10 12 -2 Q16 5 6 7 Q-3 9 -13 0";
          paint(c, d, color, "#3e140a64", 1.9);
          const fold = c.createLinearGradient(0, -8, 1, 8);
          fold.addColorStop(0, "#49141065");
          fold.addColorStop(0.27, "#ffffce38");
          fold.addColorStop(0.49, "#43111a33");
          fold.addColorStop(0.74, "#ffc56228");
          fold.addColorStop(1, "#24101a66");
          paint(c, d, fold);
          paint(c, "M-12 0 Q0 -2 10 0", null, "#fff7d522", 1.4);
          if (i % 4 === 0) paint(c, d, "#3e100d2c");
          c.restore();
        }
      });
      return s;
    }
    const petals = sprites();
    const palette = new Map(colors.map((col, i) => [parseInt(col.slice(1), 16), i]));
    const density = innerWidth < 640 ? 1.16 : 1.55;
    // Downsample the sprite sheet once. Blending in a single pixel buffer avoids
    // making tens of thousands of canvas draw calls when changing games.
    const petalSize = Math.round(10.5 * density);
    const sheet = tile(petalSize * 32, petalSize * colors.length);
    const image = sheet.getContext("2d");
    image.drawImage(petals, 0, 0, sheet.width, sheet.height);
    const spritesRGB = image.getImageData(0, 0, sheet.width, sheet.height).data;
    function lay(dst, stride, x, y, sx, sy) {
      for (let v = 0; v < petalSize; v++) {
        let s = 4 * ((sy * petalSize + v) * sheet.width + sx * petalSize);
        let d = 4 * ((y + v) * stride + x);
        for (let u = 0; u < petalSize; u++, s += 4, d += 4) {
          const a = spritesRGB[s + 3];
          if (a < 8) continue;
          const blend = a / 255;
          dst[d] += blend * (spritesRGB[s] - dst[d]);
          dst[d + 1] += blend * (spritesRGB[s + 1] - dst[d + 1]);
          dst[d + 2] += blend * (spritesRGB[s + 2] - dst[d + 2]);
          dst[d + 3] += blend * (255 - dst[d + 3]);
        }
      }
    }
    function plant(fn, radius, inside = 0) {
      const map = tile(radius * 2),
        g = map.getContext("2d", { willReadFrequently: true });
      g.translate(radius, radius);
      g.lineJoin = g.lineCap = "round";
      if (!inside) disc(g, 0, 0, radius - 7, yellow);
      fn(g);
      const img = g.getImageData(0, 0, map.width, map.height).data;
      const size = Math.ceil(map.width * density);
      const cv = tile(size),
        c = cv.getContext("2d", { willReadFrequently: true });
      c.drawImage(map, 0, 0, size, size);
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = "#32140745";
      c.fillRect(0, 0, size, size);
      c.globalCompositeOperation = "source-over";
      const random = prng(7231),
        step = 2.58;
      const frame = c.getImageData(0, 0, size, size);
      for (let y = 0; y < map.height; y += step) {
        for (let x = 0; x < map.width; x += step) {
          const a = x - radius,
            b = y - radius,
            d = a * a + b * b;
          if (d > radius * radius || d < inside * inside) continue;
          const px = x + random() * 3 - 1.5,
            py = y + random() * 3 - 1.5,
            k = ((py | 0) * map.width + (px | 0)) * 4;
          if (img[k + 3] < 100) continue;
          const j = palette.get((img[k] << 16) + (img[k + 1] << 8) + img[k + 2]);
          if (j === undefined) continue;
          const left = Math.round(px * density - petalSize / 2);
          const top = Math.round(py * density - petalSize / 2);
          if (left >= 0 && top >= 0 && left + petalSize < size && top + petalSize < size)
            lay(frame.data, size, left, top, (random() * 32) | 0, j);
        }
      }
      c.putImageData(frame, 0, 0);
      return cv;
    }
    const canvas = plant(border, 500, 296);
    const centre = plant(flower, 312);
    canvas
      .getContext("2d")
      .drawImage(
        centre,
        canvas.width * 0.188,
        canvas.height * 0.188,
        canvas.width * 0.624,
        canvas.height * 0.624,
      );
    return canvas;
  }
  stage.insertAdjacentHTML("beforebegin", defs());
  for (const key of ["vishu", "pooram"]) {
    const btn = document.getElementById(key);
    btn.insertAdjacentHTML("afterbegin", drawing(key));
  }

  const chapters = [
    ["vishu", "Vishu", "വിഷു", 1980],
    ["pooram", "Thrissur Pooram", "തൃശ്ശൂർ പൂരം", 1900],
    ["sports", "Uriyadi · Kuttiyum Kolum", "ഉറിയടി · കുറ്റിയും കോലും", 1750],
    ["vadam", "Vadamvali", "വടംവലി", 1560],
    ["boat", "Onam · Vallam Kali", "ഓണം · വള്ളംകളി", 1400],
  ];
  let timer,
    chapter = -1,
    poster,
    flowers,
    startGame;
  function display(key, instant = false) {
    if (poster?.dataset.art === key) return;
    const previous = poster;
    poster = document.createElement("div");
    poster.dataset.art = key;
    if (key === "flower") poster.append((flowers ??= carpet()));
    else poster.innerHTML = drawing(key);
    hero.dataset.art = key;
    stage.append(poster);
    if (instant || reduce.matches) {
      previous?.remove();
      return;
    }
    const options = { duration: 660, easing: "cubic-bezier(.2,.68,.2,1)" };
    if (previous)
      previous.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-4%)" }], {
        duration: 360,
      }).onfinish = () => previous.remove();
    poster.animate(
      [
        { opacity: 0, transform: "translateY(5%) scale(.96)" },
        { opacity: 1, transform: "none" },
      ],
      options,
    );
  }
  function stop(instant = false) {
    clearTimeout(timer);
    chapter = -1;
    hero.classList.remove("arriving");
    skip.hidden = true;
    display(games[featured].art, instant);
  }
  function openStory() {
    startGame = games[featured].art;
    clearTimeout(timer);
    chapter = 0;
    hero.classList.add("arriving");
    skip.hidden = false;
    function turn() {
      const [key, en, ml, duration] = chapters[chapter];
      document.querySelector("#chapter").textContent = t(en, ml);
      display(key);
      timer = setTimeout(() => {
        chapter++;
        if (chapter === chapters.length) stop();
        else turn();
      }, duration);
    }
    turn();
  }
  window.addEventListener("spotlight", () => {
    if (chapter !== -1) {
      document.querySelector("#chapter").textContent = chapters[chapter][lang + 1];
      if (games[featured].art !== startGame) stop();
    } else display(games[featured].art);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => stage.classList.toggle("resting", !entry.isIntersecting)).observe(
      hero,
    );
  }
  let touch;
  hero.addEventListener(
    "touchstart",
    (e) => {
      touch = e.touches.length === 1 && !e.target.closest("button,a") ? e.touches[0] : null;
    },
    { passive: true },
  );
  hero.addEventListener(
    "touchend",
    (e) => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.clientX;
      const dy = e.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.6) rotate(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
  hero.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      rotate(e.key === "ArrowLeft" ? -1 : 1);
    }
  });

  replay.hidden = false;
  replay.onclick = () => {
    scrollTo(0, 0);
    openStory();
  };
  skip.onclick = () => stop(true);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !skip.hidden) stop(true);
  });
  reduce.addEventListener("change", () => stop(true));
  let first = true;
  try {
    first = sessionStorage.getItem("kalikkalam.seasons") !== "1";
    sessionStorage.setItem("kalikkalam.seasons", "1");
  } catch {}
  if (((first && !location.hash) || location.hash === "#intro") && !reduce.matches) {
    openStory();
  } else stop(true);
})();
