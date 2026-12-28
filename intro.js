// The colour drawing is a planting plan. Petals sample it at their centres,
// so even the edges of a letter are made of individual flowers.
(() => {
  const host = document.querySelector("#scene"),
    hero = host.closest(".hero");
  const replay = document.querySelector("#replay"),
    skip = document.querySelector("#skip");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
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
  function boat(c) {
    // The upturned stern and the paddlers form a continuous silhouette.
    disc(c, 40, -102, 81, orange);
    disc(c, 40, -102, 61, ivory);
    for (let i = 0; i < 11; i++) {
      c.save();
      c.translate(40, -102);
      c.rotate((i - 5) * 0.265);
      paint(c, "M-4 -91 L0 -115 L4 -91Z", orange);
      c.restore();
    }
    for (const [x, y] of [
      [-110, -153],
      [-77, -117],
      [168, -122],
    ]) {
      c.save();
      c.translate(x, y);
      paint(c, "M-24 -8 Q-10 -11 0 0 Q10 -11 24 -8 Q10 -6 0 10 Q-10 -6 -24 -8", wine);
      c.restore();
    }
    paint(c, "M-264 -112 Q-200 38 -113 47 Q144 77 263 16 Q224 94 79 93 L-105 93 Q-228 88 -264 -112", wine);
    paint(c, "M-232 -39 Q-155 109 233 44 Q-37 126 -172 32Z", orange);
    paint(c, "M-266 -108 L-245 -97 L-242 -73 L-265 -90Z", red);
    paint(c, "M-173 30 L-166 -118", null, wine, 8);
    paint(c, "M-166 -115 Q-200 -127 -240 -91 L-206 -92 L-215 -67 Q-197 -84 -166 -77Z", red);
    for (let i = 0; i < 9; i++) {
      c.save();
      c.translate(-130 + 39 * i, 46 - 0.00075 * (i * 39 - 127) ** 2);
      disc(c, 7, -43, 12, wine);
      paint(c, "M-16 13 L-9 -21 Q0 -37 13 -23 L27 -1 L20 8 L8 -5 L7 13Z", wine);
      paint(c, "M27 -14 L-16 71", null, ivory, 9);
      paint(c, "M-11 56 L-23 82", null, red, 12);
      c.restore();
    }
    for (let j = 0; j < 3; j++) {
      c.save();
      c.translate(0, 144 + j * 32);
      const k = 212 - j * 34;
      c.scale(k / 215, 1);
      paint(
        c,
        "M-215 0 Q-179 -25 -143 -5 T-71 -5 T1 -5 T73 -5 T145 -5 T217 -5 L217 11 Q181 31 145 11 T73 11 T1 11 T-71 11 T-143 11 T-215 11 Z",
        j === 1 ? leaf : jade,
      );
      c.restore();
    }
  }
  function pot(c) {
    paint(c, "M-6 -320 H6 V-120 H-6Z", wine);
    paint(
      c,
      "M-90 -123 Q-78 -89 -123 -48 C-197 34 -130 171 0 171 C130 171 197 34 123 -48 Q78 -89 90 -123Z",
      red,
    );
    paint(c, "M-132 -31 Q0 1 132 -31 L147 14 Q0 49 -147 14Z", ivory);
    paint(c, "M-140 -10 Q0 23 140 -10", null, orange, 10);
    paint(c, "M-133 69 Q0 112 133 69", null, ivory, 10);
    paint(c, "M-99 -127 H99", null, wine, 24);
    for (let i = -3; i <= 3; i++) {
      c.save();
      c.translate(i * 34, -84 - i * i * 1.1);
      paint(c, "M-12 0 L0 47 L12 0", leaf);
      daisy(c, 0, 0, 23, orange, yellow);
      c.restore();
    }
    daisy(c, 0, 49, 38, ivory, orange);
    paint(c, "M123 181 L224 -83", null, wine, 25);
    paint(c, "M131 161 L140 137", null, ivory, 26);
  }
  function tug(c) {
    paint(c, "M-302 0 Q0 50 302 0", null, wine, 13);
    paint(c, "M0 22 L-25 95 L-2 85 L15 101 L15 22Z", red);
    for (const dir of [-1, 1]) {
      c.save();
      c.scale(dir, 1);
      for (let i = 0; i < 2; i++) {
        c.save();
        c.translate(55 + i * 94, 16 - i * 6);
        disc(c, 68, -83, 22, wine);
        paint(c, "M22 27 L50 -48 Q57 -65 73 -44 L47 34Z", dir === 1 ? jade : red);
        paint(c, "M55 -40 L31 0 H-6 M36 33 L48 67 L6 117 M36 33 L89 65 L94 114", null, wine, 17);
        paint(c, "M14 19 L56 26 L78 54 L23 55Z", ivory);
        c.restore();
      }
      c.restore();
    }
  }
  function stick(c) {
    c.save();
    c.rotate(0.61);
    paint(c, "M-27 -223 Q0 -240 27 -223 L20 214 Q0 233 -20 214Z", wine);
    for (let y = 120; y < 185; y += 21) paint(c, "M-20 " + y + " h40", null, ivory, 8);
    c.restore();
    c.save();
    c.translate(-100, -80);
    c.rotate(0.43);
    paint(c, "M-100 0 L-65 -20 H65 L100 0 L65 20 H-65Z", red);
    for (const x of [-54, 54]) paint(c, "M" + x + " -20 v40", null, ivory, 9);
    c.restore();
    paint(c, "M-208 -11 Q-196 25 -141 33 M-158 -172 Q-115 -179 -88 -160", null, orange, 11);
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
  const motifs = [boat, pot, tug, stick, flower];
  function opening(c) {
    c.font = "900 108px Malayalam, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = wine;
    c.fillText("കളിക്കളം", 0, 5, 520);
    for (let i = 0; i < 5; i++) {
      c.save();
      const [x, y] = [
        [0, -173],
        [167, -128],
        [103, 159],
        [-103, 159],
        [-167, -129],
      ][i];
      c.translate(x, y);
      c.scale(0.26, 0.26);
      motifs[i](c);
      c.restore();
    }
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
  const borderArt = plant(border, 500, 296);
  borderArt.className = "wreath";
  const core = document.createElement("div");
  core.className = "core";
  const loose = tile(1100),
    brush = loose.getContext("2d");
  loose.className = "loose";
  const rand = prng(116);
  for (let i = 0; i < 200; i++) {
    const a = rand() * tau,
      r = 476 + rand() ** 2 * 69;
    const x = 550 + r * Math.cos(a),
      y = 550 + r * Math.sin(a);
    brush.drawImage(petals, 32 * ((rand() * 32) | 0), 32 * ((rand() * 5) | 0), 32, 32, x - 7, y - 7, 15, 15);
  }
  host.append(loose, borderArt, core);
  const fly = tile(1000);
  fly.className = "drift";
  host.append(fly);
  const brush2 = fly.getContext("2d");
  const pieces = Array.from({ length: 360 }, () => ({
    a: rand() * tau,
    r: Math.sqrt(rand()) * 475,
    lead: rand() * 0.45,
    sx: ((rand() * 32) | 0) * 32,
    sy: ((rand() * 5) | 0) * 32,
    spin: rand() - 0.5,
  }));
  function fall(t) {
    brush2.clearRect(0, 0, 1000, 1000);
    for (const p of pieces) {
      const u = (t - p.lead - p.r * 0.00084) * 2.45;
      if (u < 0 || u > 1) continue;
      const z = (1 - u) ** 2,
        ang = p.a + z * p.spin * 0.64;
      const x = 500 + p.r * Math.cos(ang) - 160 * z,
        y = 500 + p.r * Math.sin(ang) - 240 * z;
      const w = 12 + 13 * z;
      brush2.globalAlpha = Math.min(1, u * 4, (1 - u) * 5);
      brush2.drawImage(
        petals,
        p.sx,
        p.sy,
        32,
        32,
        x,
        y,
        w,
        w * (0.25 + 0.75 * Math.abs(Math.cos(u * 7 + p.a))),
      );
    }
  }
  let index,
    front,
    frame,
    timer,
    serial = 0;
  const paintings = new Map();
  function centre(i) {
    if (!paintings.has(i)) paintings.set(i, plant(i === -1 ? opening : motifs[i], 312));
    const art = paintings.get(i);
    for (const a of art.getAnimations()) {
      a.onfinish = null;
      a.cancel();
    }
    core.replaceChildren(art);
    return art;
  }
  function change(i, animate = true) {
    if (front && index === i) return;
    const prev = front;
    index = i;
    front = centre(i);
    if (!animate || reduce.matches || !prev) return;
    for (const a of prev.getAnimations()) a.cancel();
    core.prepend(prev);
    const motion = { duration: 850, easing: "cubic-bezier(.54,0,.15,1)" };
    front.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(52% at 50% 50%)" }], motion);
    prev.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], motion).onfinish = () =>
      prev.remove();
    borderArt.animate([{ transform: "rotate(-15deg)" }, { transform: "rotate(0deg)" }], motion);
  }
  function stop() {
    serial++;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    hero.classList.remove("arriving");
    skip.hidden = true;
    for (const layer of [borderArt, loose, core]) for (const a of layer.getAnimations()) a.cancel();
    brush2.clearRect(0, 0, 1000, 1000);
    if (front) change(featured, false);
  }
  function play() {
    stop();
    const playId = serial;
    if (reduce.matches) {
      change(-1, false);
      timer = setTimeout(() => change(featured, false), 2200);
      return;
    }
    hero.classList.add("arriving");
    skip.hidden = false;
    change(-1, false);
    const ease = "cubic-bezier(.16,.75,.22,1)";
    borderArt.animate(
      [
        { transform: "rotate(-27deg) scale(.77)", opacity: 0, clipPath: "circle(26%)" },
        { transform: "rotate(0deg) scale(1)", opacity: 1, clipPath: "circle(53%)" },
      ],
      { duration: 1750, easing: ease, fill: "backwards", delay: 320 },
    );
    loose.animate(
      [
        { transform: "rotate(-20deg) scale(.8)", opacity: 0 },
        { transform: "rotate(0deg)", opacity: 1 },
      ],
      { duration: 2000, easing: ease, fill: "backwards", delay: 360 },
    );
    core.animate([{ clipPath: "circle(0%)" }, { clipPath: "circle(53%)" }], {
      duration: 1170,
      easing: ease,
      fill: "backwards",
    });
    const start = performance.now();
    function tick(now) {
      if (serial !== playId) return;
      const elapsed = now - start;
      if (elapsed < 2150) fall(elapsed / 1630);
      if (elapsed >= 2560) {
        brush2.clearRect(0, 0, 1000, 1000);
        change(featured);
        hero.classList.remove("arriving");
        skip.hidden = true;
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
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
    play();
  };
  skip.onclick = stop;
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !skip.hidden) stop();
  });
  window.addEventListener("spotlight", () => {
    if (!skip.hidden) stop();
    else {
      serial++;
      clearTimeout(timer);
      change(featured);
    }
  });
  reduce.addEventListener("change", stop);
  let first = true;
  try {
    first = sessionStorage.getItem("kalikkalam.bloom") !== "1";
    sessionStorage.setItem("kalikkalam.bloom", "1");
  } catch {}
  if (((first && !location.hash) || location.hash === "#intro") && !reduce.matches) {
    if (location.hash === "#intro") scrollTo(0, 0);
    hero.classList.add("arriving");
    document.fonts
      .load("900 108px Malayalam", "കളിക്കളം")
      .catch(() => {})
      .then(() => {
        if (!serial && !window.scrollY) play();
        else {
          hero.classList.remove("arriving");
          if (!front) change(featured, false);
        }
      });
  } else change(featured, false);
})();
