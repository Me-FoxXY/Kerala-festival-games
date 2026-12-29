export function carpet() {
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
