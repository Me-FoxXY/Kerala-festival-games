// Kalikkalam · an Onam sports procession on the backwaters.
(() => {
  const modal = document.querySelector("#opening");
  const canvas = modal.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const signature = modal.querySelector(".signature");
  const skip = modal.querySelector("#skip");
  const replay = document.querySelector("#replay");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const seen = "kalikkalam.opening.festival";
  if (!ctx || !modal.showModal) return;

  const tau = Math.PI * 2;
  const { sin, cos } = Math;
  const ease = (t, from, to) => {
    const k = Math.min(1, Math.max(0, (t - from) / (to - from)));
    return k * k * (3 - 2 * k);
  };
  function surface(w, h, paint) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    paint(el.getContext("2d"));
    return el;
  }
  function gradient(g, stops) {
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    return g;
  }
  function dot(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }

  // Layer the curved margins, veins and central fold into a single lit petal.
  // Its root is at the bottom and its tip is at the top.
  function petal(colors, pointed) {
    return surface(120, 204, (c) => {
      c.translate(60, 195);
      const contour = new Path2D(
        pointed
          ? "M0 0 C-18 -46 -88 -82 0 -190 C72 -86 28 -40 0 0"
          : "M0 0 C-12 -30 -69 -121 -40 -175 Q-25 -198 -3 -181 Q9 -197 31 -184 C79 -158 22 -34 0 0",
      );
      c.shadowColor = "#15070495";
      c.shadowBlur = 7;
      c.shadowOffsetX = 4;
      c.shadowOffsetY = 4;
      c.fillStyle = gradient(c.createLinearGradient(0, 0, 0, -190), colors);
      c.fill(contour);
      c.shadowColor = "transparent";
      c.clip(contour);
      c.fillStyle = gradient(c.createLinearGradient(-48, 0, 48, 0), [
        "#3c050472",
        "#ffedab33",
        "#fff5c230",
        "#59100c51",
        "#36030585",
      ]);
      c.fillRect(-60, -200, 120, 205);
      for (let v = -19; v <= 19; v++) {
        c.beginPath();
        c.moveTo(v * 0.18, 0);
        c.bezierCurveTo(v * 0.7, -51, v * 3.2, -112, v * (pointed ? 0.28 : 2.1), -195);
        c.strokeStyle = v % 2 ? "#fff7c42b" : "#5a130d1a";
        c.lineWidth = v === 0 ? 2 : 0.85;
        c.stroke();
      }
      c.strokeStyle = "#fff7b070";
      c.lineWidth = 3;
      c.stroke(contour);
    });
  }
  function blossom(petalImage, inner, count) {
    return surface(240, 240, (c) => {
      c.translate(120, 120);
      for (let ring = 0; ring < 3; ring++) {
        const n = count - ring * 3;
        const radius = 118 - ring * 25;
        for (let i = 0; i < n; i++) {
          c.rotate(tau / n);
          const w = radius * (0.45 + sin(i * 31) * 0.045);
          c.drawImage(ring === 2 ? inner : petalImage, -w / 2, -radius, w, radius);
        }
        c.rotate(0.24);
      }
      dot(c, 0, 0, 26, "#bb460e");
      for (let i = 0; i < 88; i++) {
        const r = Math.sqrt(i) * 2.7;
        dot(c, r * cos(i * 2.4), r * sin(i * 2.4), 3.3, i % 3 ? "#ffb209" : "#ffed75");
      }
    });
  }
  // Draw the festival in a 1,000-unit high stage. The centre of the river is x=0.
  const ink = "#082f2b",
    goldLine = "#ffc654",
    ivory = "#fff0b3";
  const shapes = new Map();
  function path(c, d, fill, stroke, width = 1) {
    if (!shapes.has(d)) shapes.set(d, new Path2D(d));
    const p = shapes.get(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  function line(c, x, y, X, Y, color, width) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function wash(c, y, end, ...colors) {
    return gradient(c.createLinearGradient(0, y, 0, end), colors);
  }
  function palm(c, x, y, height, lean, color, rand) {
    c.save();
    c.translate(x, y);
    c.scale(height / 280, height / 280);
    c.rotate(lean);
    path(c, "M-9 10Q-28 -122 0 -220 Q-16 -115 8 10Z", color);
    c.translate(0, -216);
    for (let i = 0; i < 11; i++) {
      c.save();
      c.rotate(i * 0.55 + rand() * 0.28);
      c.scale(0.58 + rand() * 0.65, i % 2 === 0 ? 1 : -1);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(74, -44, 129, 34);
      c.strokeStyle = color;
      c.lineWidth = 2.3;
      c.stroke();
      for (let n = 0; n < 24; n++) {
        const a = n / 24,
          px = 140 * a - 11 * a * a,
          py = 122 * a * a - 88 * a;
        const l = (0.4 + 0.6 * sin(a * 3)) * (28 + rand() * 19);
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px + 14, py + l);
        c.lineTo(px + 7, py + 4 * a - 2);
        c.fillStyle = color;
        c.fill();
      }
      c.restore();
    }
    for (let i = 0; i < 5; i++) dot(c, rand() * 25 - 12, rand() * 13, 6, color);
    c.restore();
  }
  // The backwater, distant tree line, screen-print grain and water glints
  // are drawn once per viewport, leaving only the moving wake to animate.
  function backdrop(c, W, rand) {
    c.fillStyle = wash(c, 0, 570, "#db5428", "#f59337", "#ffce64", "#ffea9b", "#fff6bb");
    c.fillRect(-W / 2, 0, W, 1000);
    c.fillStyle = gradient(c.createRadialGradient(0, 363, 80, 0, 363, 620), [
      "#fff7b5bb",
      "#fff0a144",
      "#ffd36800",
    ]);
    c.fillRect(-W / 2, 0, W, 570);
    for (let i = 0; i < 42; i++) {
      c.save();
      c.translate(0, 375);
      c.rotate((i * tau) / 42);
      path(c, "M0 0L-56 -1550L42 -1550Z", "#fff4a119");
      c.restore();
    }
    for (let i = 0; i < 60; i++) {
      const x = (rand() - 0.5) * W,
        y = rand() * 458;
      c.save();
      c.translate(x, y);
      c.scale(0.3 + rand() * 1.35, 0.24 + rand() * 0.42);
      path(c, "M-160 10 Q-80 6 -75 0Q-40 -22 2 -8Q40 -36 82 -4L180 6L10 10Z", "#fff5bd45");
      c.restore();
    }
    dot(c, 0, 365, Math.min(143, W * 0.23), "#fff8bd");
    for (let i = 0; i < 3; i++) {
      const color = ["#db8b35", "#a56635", "#506742"][i];
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-W / 2, 570);
      for (let x = -W / 2; x < W / 2 + 20; x += 11) {
        const y =
          467 +
          i * 34 +
          sin(x * 0.009 + i) * 14 -
          68 * (x / W) ** 2 +
          sin(x * 0.017 - i * 5) * 10 +
          rand() * 5;
        c.lineTo(x, y);
      }
      c.lineTo(W / 2 + 20, 570);
      c.fill();
    }
    for (let i = 0; i < W / 22; i++) {
      const x = (rand() - 0.5) * W;
      palm(c, x, 565, 65 + rand() * 115 * (0.34 + Math.abs(x / W)), rand() * 0.5 - 0.25, "#496040", rand);
    }
    for (let i = 0; i < W / 4; i++) {
      dot(c, (rand() - 0.5) * W, 557, rand() * 33 + 8, rand() > 0.5 ? "#244e36" : "#355737");
    }
    // Sloping tiled roofs on both banks.
    for (const side of [-1, 1]) {
      c.save();
      c.translate(W * side * 0.335, 554);
      c.scale(Math.min(W / 1270, 1), Math.min(W / 1270, 1));
      c.fillStyle = "#ffcb75";
      c.fillRect(-83, -49, 166, 56);
      for (let x = -74; x < 81; x += 21) {
        c.fillStyle = ink;
        c.fillRect(x, -37, 10, 39);
      }
      path(c, "M-110 -37L-62 -79H65L110 -37Z", "#883624", ink, 2);
      path(c, "M-110 -37L-62 -79H65L73 -69H-62Z", "#ed6329");
      path(c, "M-40 -37L0 -80L48 -37Z", ink, goldLine, 3);
      dot(c, 1, -54, 5, goldLine);
      c.restore();
    }
    c.fillStyle = wash(c, 565, 845, "#50755a", "#247663", "#076064", "#004543");
    c.fillRect(-W / 2, 565, W, 435);
    for (let i = 0; i < W * 1.25; i++) {
      const x = W * (rand() - 0.5),
        y = 566 + rand() * 280;
      const hot = Math.abs(x) < rand() * W * 0.22;
      c.fillStyle = hot
        ? rand() > 0.5
          ? "#ffd26caa"
          : "#fff7b477"
        : rand() > 0.5
          ? "#062e2f63"
          : "#b1e0a85c";
      c.fillRect(x, y, 4 + rand() ** 3 * 82, 0.5 + rand() * 2.6);
    }
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const height = Math.min(555, W * 0.46);
      palm(c, W * 0.484, 578, height, -0.2, ink, rand);
      palm(c, W * 0.434, 582, height * 0.68, 0.21, "#0a4034", rand);
      c.restore();
    }
    // Fine pigment flecks keep the illustration close to the game posters.
    for (let i = 0; i < 26000; i++) {
      c.fillStyle = i % 2 ? "#fff5cf33" : "#46221819";
      c.fillRect((rand() - 0.5) * W, rand() * 1000, rand() * 2.6, 1.45);
    }
  }

  function pennant(c, x, y, t, s) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    line(c, 0, 10, 0, -75, ink, 3);
    dot(c, 0, -76, 4, goldLine);
    c.beginPath();
    c.moveTo(0, -74);
    c.bezierCurveTo(20, -92, 42, -68 + 7 * sin(t * 8), 86, -83 + 8 * sin(t * 6));
    c.lineTo(59, -64);
    c.lineTo(73, -53 + 7 * sin(t * 6));
    c.bezierCurveTo(39, -42, 17, -63 + 8 * cos(t * 8), 0, -46);
    c.fillStyle = "#db3217";
    c.fill();
    c.restore();
  }
  // The shoulders rock around the hips. The hands follow the shaft, with a
  // submerged power stroke and a raised recovery stroke on each beat.
  function rower(c, phase, shirt) {
    const lean = sin(phase),
      lift = Math.max(0, -cos(phase));
    const sx = -12 - lean * 17,
      sy = -45 + Math.abs(lean) * 6;
    const hand = -24 - lean * 25,
      gripY = -24 - 14 * lift;
    c.save();
    c.lineCap = "round";
    line(c, 0, -3, -24, -15, ivory, 17);
    line(c, sx, sy, 1, -9, shirt, 25);
    line(c, sx, sy - 4, sx - 4, sy - 14, "#62291c", 11);
    c.save();
    c.translate(sx - 5, sy - 20);
    path(c, "M-10 -4L-14 4L-10 5L-8 12L2 13L9 3L10 -6Z", "#883819");
    path(c, "M-11 -2Q-14 -14 0 -14Q17 -14 10 5L3 8L0 -3ZM-10 6L-6 7L0 3L-2 13L-9 13Z", "#281e1a");
    path(c, "M-13 -5L11 -8L23 -2L11 -3L-13 0Z", shirt === ivory ? "#fd4720" : "#ffd459");
    c.restore();
    line(c, hand - 9, gripY - 11, hand + 10 + lean * 44, 42 - lift * 35, "#42251a", 5);
    line(c, hand + 5 + lean * 30, 20 - lift * 28, hand + 10 + lean * 44, 42 - lift * 35, "#723319", 10);
    line(c, sx, sy, sx + 6, sy + 20, "#a9431b", 11);
    line(c, sx + 6, sy + 20, hand, gripY, "#cb6025", 8);
    line(c, sx - 3, sy - 3, sx + 2, sy + 9, "#ffe497", 2);
    c.restore();
  }
  function race(c, t, span, y, x, crew) {
    const phase = t * 6.8;
    c.save();
    c.translate(x, y + 1.6 * sin(phase));
    c.scale(span / 1200, span / 1200);
    c.translate(-600, 0);
    // A rippling reflection under the hull, broken into horizontal strokes.
    c.save();
    for (let i = 0; i < 68; i++) {
      const k = ((i * 37) % 68) / 68;
      const dx = 83 + 14 * i + 11 * sin(5 * t + i);
      const y = 21 + k * 62;
      c.globalAlpha = 0.6 * (1 - k);
      line(
        c,
        dx,
        y,
        dx + 55 - 32 * k,
        y,
        i % 4 === 0 ? "#d64417" : i % 5 === 0 ? "#ffb73d" : "#04332b",
        3 + 9 * (1 - k),
      );
    }
    c.restore();
    // A curved, raised stern, brass trim and steering oar.
    path(
      c,
      "M18 -59 Q159 -12 852 -42 Q1077 -48 1143 -269 L1166 -277 Q1134 -36 965 -9 Q703 32 135 3Q72 -7 18 -59Z",
      "#121e1b",
      "#441804",
      3,
    );
    path(c, "M25 -53Q178 -14 860 -39Q1072 -43 1146 -264", null, "#ffae29", 6);
    path(c, "M52 -37Q300 2 863 -18Q1055 -29 1137 -201", null, "#bf411b", 5);
    for (let i = 0; i < 13; i++) {
      const a = i / 13;
      dot(c, 944 + 211 * (1 - (1 - a) ** 2), -25 - 218 * a * a, 4.5, goldLine);
    }
    pennant(c, 1152, -263, t, 1);
    line(c, 994, -102, 1176, 22, "#5d260e", 8);
    // Two staggered rows of coordinated oarsmen, with paired shirt colours.
    for (let i = 0; i < 21; i++) {
      const px = 124 + 41 * i,
        py = -21 - 7 * ((i - 9) / 10) ** 2;
      const paint = i % 4 < 2 ? ivory : "#ed3a1b";
      const stroke = phase - i * 0.018;
      c.save();
      c.translate(px + 17, py - 13);
      rower(c, stroke, paint === ivory ? "#eb381b" : ivory);
      c.restore();
    }
    for (let i = 20; i >= 0; i--) {
      c.save();
      c.translate(124 + 41 * i, -7 - 11 * ((i - 9) / 10) ** 2);
      rower(c, phase - i * 0.018, i % 4 < 2 ? ivory : "#ed3a1b");
      c.restore();
    }
    for (const p of crew) {
      const f = (t * 1.7 + p.delay) % 1;
      const rise = 4 * f * (1 - f);
      const px = p.x + f * 108;
      const py = 22 - p.height * rise * (p.x < 180 ? 1.3 : 0.75);
      c.globalAlpha = (1 - f) * 0.96;
      line(c, px, py, px + 3 + 11 * f, py + (f - 0.45) * 9, ivory, p.width);
    }
    c.restore();
  }
  // One tug-of-war player facing right. Both arms end on the same rope.
  function puller(c, x, y, jersey, effort, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.lineCap = "round";
    const hip = -25 + effort * 16;
    const shoulder = hip - 49 + effort * 32;
    const top = -120 - effort * 12;
    const skin = "#803018",
      lit = "#c35b27",
      shade = "#421d18";
    // Feet stay planted while the hips and shoulders shift backwards.
    line(c, hip, -45, 46, -57, skin, 37);
    line(c, 46, -57, 96, 22, skin, 27);
    line(c, 92, 23, 118, 23, shade, 15);
    line(c, hip, -37, 0, -29, lit, 36);
    line(c, 0, -29, 33, 34, skin, 27);
    line(c, 33, 33, 55, 34, shade, 14);
    line(c, shoulder + 8, top + 4, 100 + (effort - 0.5) * 62, -87, skin, 20);
    line(c, shoulder, top, hip, -49, ink, 61);
    line(c, shoulder + 1, top - 3, hip, -49, jersey, 56);
    line(c, shoulder - 10, top - 6, hip - 17, -61, "#150d1155", 10);
    c.save();
    c.translate(hip, -62);
    path(c, "M-27 -9 Q5 2 59 -8L86 21Q58 48 3 48Q-28 41 -27 -9", ivory);
    path(c, "M-22 3Q-5 47 80 19L83 26Q-8 59 -22 3", "#da7b1c");
    path(c, "M-2 -1L42 24L17 0M11 6L-10 1L-9 25Z", "#bf722550");
    c.restore();
    // Head, hair, moustache and tied festival headband.
    c.save();
    c.translate(shoulder - 3, top - 38);
    c.rotate(0.13 * effort);
    line(c, -4, 4, 6, 31, skin, 27);
    path(c, "M-27 -18 Q-19 -44 17 -28 L24 -11 L25 -2 L35 10 L28 12 L26 25 Q21 31 7 30 L-16 16Z", lit);
    path(
      c,
      "M-18 20 Q-35 16 -32 2Q-46 -20 -26 -31Q-18 -52 1 -43Q29 -50 30 -25L22 -16L-6 -12L-6 8L-12 11L-13 -2Q-27 -5 -18 20M-7 2 Q9 19 26 22Q31 36 11 31L-6 19Z",
      "#1d201b",
    );
    path(c, "M31 15Q19 6 9 16L2 13Q6 25 19 18L30 19Z", "#191c18");
    path(c, "M9 -4Q17 -7 23 -3L20 -1L9 0Z", "#1d201b");
    dot(c, 18, 2, 2, "#231613");
    path(
      c,
      "M-34 -23Q-6 -28 26 -21L26 -13L-33 -9L-71 -22L-53 -24L-75 -41Z",
      jersey === ivory ? "#f44813" : "#ffbd31",
    );
    path(c, "M-35 -24L22 -23L-31 -19Z", "#ffe680");
    c.restore();
    // The near arm is bent under load.
    const grip = 54 + (effort - 0.5) * 62;
    line(c, shoulder, top, shoulder + 39, -73, skin, 27);
    line(c, shoulder + 39, -73, grip, -85, lit, 22);
    line(c, shoulder + 2, top - 9, shoulder + 44, -82, "#ed9b42", 5);
    line(c, shoulder + 45, -81, grip, -93, "#ffae55", 3);
    c.restore();
  }
  function contest(c, t, W, come) {
    const s = Math.min(1.16, W / 870);
    const base = 1000 - (W < 800 ? 75 : 57) + (1 - come) * 336;
    const pulse = sin(t * 5.1);
    c.save();
    c.translate(0, base);
    const extent = W / (2 * s);
    c.scale(s, s);
    c.fillStyle = wash(c, -43, 105, "#d78b29", "#712c1a", "#1e231c");
    c.fillRect(-extent, -7, extent * 2, 1100 / s);
    const marker = 27.9 * pulse;
    const positions = [];
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const effort = 0.5 + side * pulse * 0.45;
      const front = -extent * 0.54 + (W < 850 ? 10 : 0);
      for (let i = 3; i >= 0; i--) {
        const x = front - i * 164;
        if (x < -extent - 120) continue;
        const shirt = side === 1 ? "#e93917" : "#087979";
        c.beginPath();
        c.ellipse(x + 42, 35, 115, 10, 0, 0, tau);
        c.fillStyle = "#38140e70";
        c.fill();
        puller(c, x, 0, i % 2 === 0 ? shirt : ivory, effort, 1);
        positions.push([side, x, effort]);
      }
      c.restore();
    }
    // Twisted coir with a red centre mark and fingers closing over the rope.
    for (const [dy, color, weight] of [
      [0, "#442012", 20],
      [-1, "#b66020", 15],
      [-5, "#ffd477", 5],
    ])
      line(c, -extent, -85 + dy, extent, -85 + dy, color, weight);
    for (let x = -extent - 55 + marker; x < extent; x += 13) line(c, x, -93, x + 7, -78, "#804015", 3);
    for (const [side, x, effort] of positions) {
      c.save();
      c.scale(side, 1);
      for (const off of [54, 100]) {
        const gx = x + off + 62 * (effort - 0.5);
        dot(c, gx, -91, 13, "#aa4520");
        for (let n = -2; n < 2; n++) line(c, gx + n * 5, -97, gx + n * 5 + 2, -85, "#dd772f", 4);
      }
      c.restore();
    }
    c.save();
    c.translate(marker, -85);
    c.rotate(0.28 * cos(t * 5.1));
    path(c, "M-10 -15L10 -15L15 9L-13 10Z", "#fe4a14", "#942215", 3);
    path(c, "M-9 6L11 8Q1 49 27 82L5 69L-9 84Q-22 34 -9 6", "#e82b17");
    path(c, "M5 8Q-6 52 17 75L-2 60Z", "#ff8235");
    c.restore();
    // Ink shadows and small grass blades along the near bank.
    for (let i = -60; i <= 60; i++) {
      const x = (i * extent) / 60;
      const y = 100 - 53 * (i / 60) ** 2 + 9 * sin(i * 5);
      line(c, x, y, x + sin(i * 74) * 16, y - 27 * sin(i * 78) ** 2, ink, 6);
      dot(c, x, y, 21 + 16 * sin(i * 4) ** 2, "#092c24");
    }
    c.fillStyle = ink;
    c.fillRect(-extent, 112, extent * 2, 1100 / s);
    c.restore();
  }
  function pot(amber, leaf) {
    return surface(380, 430, (c) => {
      c.translate(190, 228);
      // Baked clay, hand-painted chevrons, coils of coir and a marigold garland.
      const g = gradient(c.createLinearGradient(-155, 0, 155, 28), [
        "#641814",
        "#c34217",
        "#ed6f24",
        "#b32e10",
        "#541910",
      ]);
      const body =
        "M-67 -144Q-55 -111 -114 -85C-215 -10 -118 157 0 158C124 158 209 -13 111 -86Q64 -116 65 -144Z";
      path(c, body, g, "#4e2515", 5);
      c.save();
      c.clip(shapes.get(body));
      for (const y of [-39, -29, 43, 53, 90]) {
        c.save();
        c.translate(0, y);
        path(c, "M-165 -28Q-4 25 165 -28", null, ivory, y === -39 || y === 53 ? 9 : 4);
        c.restore();
      }
      for (let j = -4; j <= 4; j++) {
        c.save();
        c.translate(j * 42, 6 - j * j * 2);
        c.rotate(-j * 0.09);
        path(c, "M-21 -13L0 16L21 -13", null, ivory, 8);
        dot(c, 0, -7, 4, ivory);
        c.restore();
      }
      path(c, "M-159 -55Q-121 145 48 131Q195 60 200 -21L190 205H-178Z", "#61191463");
      path(c, "M70 -100Q130 -75 133 -35L110 -39Z", "#ffde884a");
      c.restore();
      path(c, "M-84 -151Q0 -139 84 -151L80 -178Q14 -193 -82 -178Z", g, "#552511", 6);
      for (let i = 0; i < 4; i++)
        line(c, -76, -146 + i * 7, 76, -146 + i * 7, i % 2 ? "#844015" : "#f8af43", 8);
      for (let i = -5; i <= 5; i++) {
        c.save();
        c.translate(i * 20, -84 - i * i * 0.9);
        c.rotate(Math.PI - i * 0.21);
        c.drawImage(leaf, -18, -56, 36, 61);
        c.restore();
      }
      for (let i = -5; i <= 5; i++) c.drawImage(amber, 23 * i - 27, -120 - i * i * 0.58, 54, 54);
    });
  }
  function uriyadi(c, jar, t, W, enter, frame) {
    const mobile = W < 945;
    const s = Math.min(1, W / 1470);
    const pivot = -W * (mobile ? 0.35 : 0.364);
    const drop = (mobile ? 195 : 301) + 35 * (1 - frame);
    const angle = -(
      Math.min(0.32, W * 0.00029) * sin((t - 2.15) * 4) * Math.exp(-Math.max(0, t - 2.3) * 0.65) +
      0.017
    );
    c.save();
    c.translate(pivot, -485 * (1 - enter) - 10);
    c.rotate(angle);
    line(c, 0, 0, 0, drop, "#682916", s * 13);
    line(c, 2, 0, 2, drop, "#f0a33b", s * 5);
    for (let y = 0; y < drop - s * 135; y += 14 * s) line(c, -s * 6, y, s * 6, y + 5 * s, "#ac6129", s * 4);
    c.translate(0, drop);
    c.scale(s, s);
    c.drawImage(jar, -156, -185, 312, 351);
    c.restore();
  }
  function wood(c, l, r, pointed) {
    const grad = wash(c, -r, r, "#713519", "#ffce70", "#d17a26", "#7d3211", "#401b10");
    c.save();
    c.scale(l / 200, r / 20);
    const d = pointed ? "M-101 0L-70 -20H70L101 0L70 20H-70Z" : "M-96 -17H98Q111 0 98 17H-96Q-107 0 -96 -17Z";
    path(c, d, grad, "#592413", 2);
    for (const a of [-1, 1]) {
      c.save();
      c.scale(a, 1);
      for (const x of [41, 49, 52])
        line(c, x, -18, x, 18, x === 41 ? "#9c1914" : "#cc3715", x === 41 ? 8 : 3);
      c.restore();
    }
    line(c, -66, -11, 69, -11, "#ffe6a476", 3);
    c.restore();
  }
  function sticks(c, W, t, enter) {
    const s = Math.min(1, W / 1530),
      mobile = W < 945;
    const x = W * (mobile ? 0.36 : 0.385),
      y = mobile ? 192 : 260;
    const hit = 3.27;
    const flight = Math.min(1, Math.max(0, (t - hit) / 1.18));
    const arc = 4 * flight * (1 - flight);
    const sweep = ease(t, 2.81, hit) - 0.4 * ease(t, hit, 3.91);
    c.save();
    c.translate(x + W * 0.42 * (1 - enter), y);
    c.scale(s, s);
    // A rotating kutti leaves the tip of the long kol on contact.
    c.save();
    c.translate(134, 181);
    c.rotate(0.075 + 0.53 * sweep);
    c.translate(-172, 0);
    wood(c, 347, 20, false);
    c.restore();
    c.save();
    c.translate(
      -67 - 137 * arc - 34 * (1 - flight),
      -76 - 58 * arc - 47 * (1 - ease(t, 2.76, hit)) + 7 * sin(4 * t),
    );
    c.rotate(-0.43 + tau * flight + 0.11 * sin(4 * t));
    wood(c, 177, 25, true);
    c.restore();
    c.restore();
  }
  function scene() {
    let seed = 71;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gold = petal(["#951911", "#ef5207", "#ffa000", "#ffdd31", "#fff3a1"], false);
    const saffron = petal(["#83100b", "#cc2104", "#fc4e00", "#ff8b0f", "#ffdf4e"], false);
    const ruby = petal(["#390721", "#790529", "#b0062e", "#ed2243", "#ff996a"], true);
    const coral = petal(["#66062c", "#d80c3f", "#ff4253", "#ff9982", "#ffe2ab"], true);
    const white = petal(["#9a542b", "#f5c16b", "#ffeac0", "#fffaee", "#fff"], true);
    const leaf = petal(["#021a1b", "#05462b", "#16744a", "#58994b", "#bbbf43"], true);
    const amber = blossom(saffron, gold, 24);
    const jasmine = blossom(white, white, 12);
    const light = surface(96, 96, (c) => {
      c.fillStyle = gradient(c.createRadialGradient(48, 48, 0, 48, 48, 48), [
        "#fff6c8",
        "#ffca588f",
        "#ff9b281d",
        "#ff922000",
      ]);
      c.fillRect(0, 0, 96, 96);
    });
    const orbit = [];
    // Arrange alternating lotus tips and folded leaves, then add marigolds
    // and an inner string of jasmine. Each layer has its own unfurling time.
    function ring(sprite, n, r, length, width, offset, tilt, delay) {
      for (let i = 0; i < n; i++) {
        const angle = ((i + offset) * tau) / n;
        orbit.push({
          sprite,
          r,
          length,
          width,
          angle,
          tilt,
          start: delay + 0.16 * sin(3 * angle) + 0.09 * random(),
          spin: random() - 0.5,
        });
      }
    }

    // A fan travels as a unit. Pre-paint its tightly overlapping leaves and
    // petals together so there are only 24 moving pieces in each outer band.
    function fan(root, width, length, parts) {
      const scale = 520;
      return surface(Math.ceil(width * scale), Math.ceil(length * scale), (c) => {
        c.scale(scale, scale);
        c.translate(width / 2, root + length);
        for (const [img, r, l, w, angle, tilt] of parts) {
          c.save();
          c.rotate(angle);
          c.translate(0, -r);
          c.rotate(tilt);
          c.drawImage(img, -w / 2, -l, w, l);
          c.restore();
        }
      });
    }
    const pair = (img, r, l, w, offset, tilt) =>
      [-1, 1].map((sign) => [img, r, l, w, (sign * offset * tau) / 24, sign * tilt]);
    const foliage = fan(0.58, 0.45, 0.51, [
      ...pair(leaf, 0.695, 0.37, 0.135, 0.36, 0.17),
      ...pair(ruby, 0.61, 0.328, 0.188, 0.19, 0.19),
      [ruby, 0.6, 0.425, 0.178, 0, 0],
    ]);
    const flame = fan(0.58, 0.33, 0.35, [
      ...pair(coral, 0.61, 0.262, 0.126, 0.115, 0.17),
      [saffron, 0.595, 0.32, 0.145, 0, 0],
      [gold, 0.592, 0.245, 0.106, 0, 0],
    ]);
    const garland = fan(
      0.54,
      0.29,
      0.103,
      [-1.5, -0.5, 0.5, 1.5].map((i) => [jasmine, 0.555, 0.081, 0.081, (i * tau) / 64, 0]),
    );
    ring(foliage, 24, 0.58, 0.51, 0.45, 0, 0, 0.77);
    ring(flame, 24, 0.58, 0.35, 0.33, 0, 0, 1.09);
    ring(amber, 24, 0.777, 0.153, 0.153, 0.5, 0, 1.26);
    ring(garland, 16, 0.54, 0.103, 0.29, 0, 0, 1.4);
    // Brass inlay around the flowers. This stays on the same plane as the petals.
    function brass(ctx) {
      ctx.save();

      ctx.lineWidth = 0.0018;
      const gilding = gradient(ctx.createLinearGradient(-1, -0.5, 1, 0.5), [
        "#a66227",
        "#ffe599",
        "#b97b28",
        "#fff4ae",
        "#da8b27",
      ]);
      ctx.strokeStyle = gilding;
      for (const r of [0.513, 0.521, 0.548, 0.625, 0.957, 1.064, 1.077]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, tau);
        ctx.stroke();
      }
      for (let i = 0; i < 144; i++) {
        ctx.rotate(tau / 144);
        dot(ctx, 0, -0.535, i % 3 === 0 ? 0.005 : 0.0028, gilding);
        dot(ctx, 0, -1.095, i % 6 === 0 ? 0.008 : 0.003, gilding);
      }
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = 0.00145;
      for (let i = 0; i < 24; i++) {
        ctx.rotate(tau / 24);
        ctx.beginPath();
        ctx.moveTo(-0.227, -0.991);
        ctx.bezierCurveTo(-0.16, -1.09, -0.055, -1.086, 0, -1.213);
        ctx.bezierCurveTo(0.055, -1.086, 0.16, -1.09, 0.227, -0.991);
        ctx.stroke();
        dot(ctx, 0, -1.228, 0.005, "#ffcb68");
        ctx.rotate(tau / 48);
        dot(ctx, 0, -1.14, 0.006, "#ffcb68");
        ctx.rotate(-tau / 48);
      }

      ctx.globalAlpha = 0.29;
      for (let i = 0; i < 48; i++) {
        ctx.rotate(tau / 48);
        ctx.beginPath();
        ctx.moveTo(0, -1.18);
        ctx.lineTo(0, -1.245);
        ctx.stroke();
      }
      ctx.restore();
    }
    function petals(ctx, t, departure) {
      for (const p of orbit) {
        const k = ease(t, p.start, p.start + 0.82);
        if (k < 0.001) continue;
        const curl = 1 - k;
        const flight = departure * (0.3 + p.spin * 0.35);
        const angle = p.angle + curl * (0.68 + p.spin * 0.3) + flight;
        const r = p.r + curl * 0.47 + flight;
        const width = p.width * (1 - 0.86 * curl);
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 1.5);
        ctx.translate(sin(angle) * r, -cos(angle) * r);
        ctx.rotate(angle + p.tilt + curl * (p.spin * 2 - 0.5) + flight * p.spin * 4);
        ctx.drawImage(
          p.sprite,
          -width * 0.5,
          -p.length * (1 - curl * 0.64),
          width,
          p.length * (1 - curl * 0.64),
        );
        ctx.restore();
      }
    }
    const jar = pot(amber, leaf);
    const spray = Array.from({ length: 160 }, () => ({
      x: 32 + random() * 1024,
      height: 12 + random() * 38,
      delay: random(),
      width: 1 + 4 * random(),
    }));
    const pollen = Array.from({ length: 85 }, (_, i) => ({
      a: random() * tau,
      scale: 0.5 + random(),
      fall: random(),
      sprite: [saffron, gold, white, coral][i % 4],
    }));
    let W, R, cy, back, inlay, settled;
    let budget = 1550000;
    function size() {
      const bounds = modal.getBoundingClientRect();
      const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(budget / (bounds.width * bounds.height)));
      const width = (canvas.width = Math.max(1, Math.round(bounds.width * dpr)));
      const height = (canvas.height = Math.max(1, Math.round(bounds.height * dpr)));
      W = (1000 * width) / height;
      const mobile = W < 945;
      R = mobile ? Math.min(W * 0.445, 233) : Math.min(W * 0.226, 281);
      cy = mobile ? 382 : 313;
      modal.style.setProperty("--unit", (R * bounds.height) / 1000 + "px");
      signature.style.top = cy / 10 + "%";
      const side = Math.ceil(Math.min(height * R * 0.0026, 1250));
      inlay = surface(side, side, (c) => {
        c.translate(side / 2, side / 2);
        c.scale(side / 2.56, side / 2.56);
        brass(c);
      });
      settled = undefined;
      // Resize with a stable landscape, including when the quality cap changes.
      seed = 532;
      back = surface(width, height, (c) => {
        c.translate(width / 2, 0);
        c.scale(height / 1000, height / 1000);
        backdrop(c, W, random);
      });
    }

    function emblem(t, expand, leave) {
      if (!expand) return;
      const growth = 0.38 + 0.62 * expand;
      const rt = (t - 3.23) * 1.66;
      ctx.save();
      ctx.translate(0, cy);
      ctx.scale(R * growth, R * growth);
      ctx.rotate(0.27 * (1 - expand) + t * 0.025);
      ctx.globalAlpha = 0.94 * expand;
      ctx.drawImage(inlay, -1.28, -1.28, 2.56, 2.56);
      if (rt >= 2.48 && !leave) {
        if (!settled) {
          const side = Math.ceil(inlay.width * 0.9);
          settled = surface(side, side, (c) => {
            c.translate(side / 2, side / 2);
            c.scale(side / 2.3, side / 2.3);
            petals(c, rt, 0);
          });
        }
        ctx.drawImage(settled, -1.15, -1.15, 2.3, 2.3);
      } else petals(ctx, rt, leave);
      // A deep green enamel field and two fine brass edges frame the lettering.
      ctx.globalAlpha = expand;
      const enamel = gradient(ctx.createRadialGradient(-0.1, -0.1, 0, 0, 0, 0.645), [
        "#175f45",
        "#084532",
        "#003127",
        "#06221e",
      ]);
      dot(ctx, 0, 0, 0.6, "#743319");
      dot(ctx, 0, 0, 0.586, goldLine);
      dot(ctx, 0, 0, 0.569, enamel);
      ctx.strokeStyle = "#ffd379ab";
      ctx.lineWidth = 0.004;
      ctx.beginPath();
      ctx.arc(0, 0, 0.532, 0, tau);
      ctx.stroke();
      for (let i = 0; i < 64; i++) {
        ctx.rotate(tau / 64);
        dot(ctx, 0, -0.55, i % 4 === 0 ? 0.007 : 0.003, ivory);
      }
      ctx.restore();
    }
    function celebrate(t, expand, leave) {
      // The burst of loose petals originates at the two contact points.
      for (const p of pollen) {
        const side = sin(p.a) < 0 ? -1 : 1;
        const age = t - (side < 0 ? 2.47 : 3.27);
        if (age <= 0) continue;
        const end = age / 3.7;
        const x = side * W * 0.34 + cos(p.a) * W * 0.155 * age + 0.03 * W * sin(t * 3 + p.a);
        const y =
          (W < 945 ? 190 : side < 0 ? 300 : 205) + sin(p.a * 4) * age * 330 + age * age * (47 + 54 * p.fall);
        const length = (11 + 24 * p.fall) * p.scale;
        if (y > 1050 || y < -50 || Math.abs(x) > W * 0.52) continue;
        const near = Math.hypot(x, y - cy) / R;
        ctx.save();
        ctx.globalAlpha =
          (1 - ease(end, 0.7, 1)) * ease(age, 0, 0.12) * (1 - expand * (1 - ease(near, 0.69, 1.14)));
        ctx.translate(x, y);
        ctx.rotate(p.a + t * p.scale);
        ctx.scale(cos(t * 4 + p.a), 1);
        ctx.drawImage(p.sprite, -length * 0.28, -length * 0.5, length * 0.56, length);
        ctx.restore();
      }
      if (!expand) return;
      ctx.save();
      ctx.translate(0, cy);
      ctx.scale(R, R);
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6 + t * 0.57;
        const r = i % 2 === 0 ? 0.58 : 1.07;
        const x = r * cos(a),
          y = r * sin(a);
        ctx.globalAlpha = expand * (1 - leave) * (0.5 + 0.48 * cos(8 * t + i * 2.21));
        ctx.drawImage(light, x - 0.119, y - 0.119, 0.238, 0.238);
        ctx.drawImage(light, x - 0.158, y - 0.007, 0.316, 0.014);
        ctx.drawImage(light, x - 0.006, y - 0.085, 0.012, 0.17);
      }
      ctx.restore();
    }
    function render(t) {
      const pullBack = ease(t, 0.12, 2.28);
      const enter = ease(t, 1, 1.98);
      const expand = ease(t, 3.28, 4.21);
      const title = ease(t, 3.85, 4.62);
      const fade = ease(t, 5.9, 6.43);
      const leave = ease(t, 6.03, 6.98);
      const zoom = 1 + (1 - pullBack) * 0.39;
      const scale = canvas.height / 1000;
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, 0);
      ctx.save();
      ctx.translate(0, 590);
      ctx.scale(zoom, zoom);
      ctx.translate(0, -590);
      ctx.drawImage(back, -W / 2, 0, W, 1000);
      // A track shot along the boat becomes a wide view over the riverbank.
      const boatSpan = Math.min(W * 0.92, 1090) * (1.46 - 0.46 * pullBack);
      const track = (1 - pullBack) * 0.22 - 0.02 * (t - 3);
      const boatX = track * boatSpan;
      const water = W < 800 ? 714 : 685;
      for (let i = 0; i < 52; i++) {
        const f = i / 52;
        const x = (f - 0.5) * W + 26 * sin(i + t * 4),
          y = 593 + ((i * 67) % 196);
        line(ctx, x, y, x + 38 + 27 * sin(t * 4 + i), y, "#fff2b47d", 2);
      }
      ctx.restore();
      emblem(t, expand, leave);
      ctx.save();
      ctx.translate(0, 590);
      ctx.scale(zoom, zoom);
      ctx.translate(0, -590);
      race(ctx, t, boatSpan, water, boatX, spray);
      ctx.restore();
      contest(ctx, t, W, enter);
      if (t > 1.76) uriyadi(ctx, jar, t, W, ease(t, 1.76, 2.48), expand);
      if (t > 2.43) sticks(ctx, W, t, ease(t, 2.43, 3));
      celebrate(t, expand, leave);
      signature.style.opacity = title * (1 - fade);
      signature.style.transform = "translate(-50%, -50%) scale(" + (0.7 + 0.3 * title + 0.055 * fade) + ")";
      signature.style.setProperty("--shine", -60 + 210 * ease(t, 4.53, 5.64) + "%");
      skip.style.opacity = 1 - fade;
      // Open a scalloped golden iris onto the loaded hub.
      if (leave > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.translate(0, cy);
        ctx.rotate(leave * 0.22);
        ctx.beginPath();
        const radius = leave ** 1.3 * Math.hypot(W / 2, 1000 - cy) * 1.09;
        for (let i = 0; i <= 240; i++) {
          const a = (i * tau) / 240,
            r = radius * (1 + 0.047 * cos(a * 12));
          ctx.lineTo(r * cos(a), r * sin(a));
        }
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = 3;
        ctx.strokeStyle = goldLine;
        ctx.stroke();
        ctx.restore();
      }
    }
    size();
    return {
      render,
      size,
      reduceCost() {
        if (canvas.width * canvas.height <= 580000) return;
        budget = 550000;
        size();
      },
    };
  }
  let stop;
  function play() {
    if (modal.open) return;
    let frame, deadline;
    modal.showModal();
    stop = () => {
      cancelAnimationFrame(frame);
      clearTimeout(deadline);
      window.removeEventListener("resize", resize);
      modal.close();
      canvas.width = canvas.height = 1; // Release the large drawing buffer.
      stop = undefined;
    };
    let art,
      start,
      count = 0;
    function draw(now) {
      if (!modal.open) return;
      try {
        start ??= now;
        const t = motion.matches ? 5.24 : Math.max(0, (now - start) / 1000);
        if (t >= 7) {
          stop();
          return;
        }
        // Downscale only the canvas when the first frames are taking over 40 ms.
        if (!motion.matches && ++count === 8 && t > 0.28) art.reduceCost();
        art.render(t);
        if (!motion.matches) frame = requestAnimationFrame(draw);
      } catch (error) {
        stop();
        console.error(error);
      }
    }
    function resize() {
      if (!modal.open) return;
      art.size();
      if (motion.matches) art.render(5.24);
    }
    try {
      art = scene();
      window.addEventListener("resize", resize);
      deadline = setTimeout(() => stop?.(), motion.matches ? 3600 : 8600);
      draw(performance.now());
    } catch (error) {
      stop();
      console.error(error);
    }
  }
  modal.oncancel = (e) => {
    e.preventDefault();
    stop?.();
  };
  skip.onclick = () => stop?.();
  replay.hidden = false;
  replay.onclick = play;
  motion.addEventListener("change", () => stop?.());
  window.addEventListener("pagehide", () => stop?.());
  let first = true;
  try {
    first = sessionStorage.getItem(seen) !== "1";
    sessionStorage.setItem(seen, "1");
  } catch {}
  if (first && !location.hash && !motion.matches) play();
})();
