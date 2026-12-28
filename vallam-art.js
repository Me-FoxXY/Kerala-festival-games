// Model space is 1200 units long. The waterline is y=210.
function backwaters(canvas, photo, reduced) {
  const c = canvas.getContext("2d", { alpha: false });
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  const palette = [
    ["#d2603b", "#98351f", "#650d09"],
    ["#5cacc5", "#346287", "#092b67"],
  ];
  const gold = "#ffd676",
    sun = "#fff4bc",
    dark = "#1e110e";
  function surface(w, h, scale = 1) {
    const el = document.createElement("canvas");
    el.width = Math.ceil(w * scale);
    el.height = Math.ceil(h * scale);
    const g = el.getContext("2d");
    g.scale(scale, scale);
    g.lineCap = "round";
    g.lineJoin = "round";
    return g;
  }
  function path(g, d, fill, stroke, width) {
    const a = new Path2D(d);
    if (fill) {
      g.fillStyle = fill;
      g.fill(a);
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.stroke(a);
    }
  }
  function line(g, x, y, x2, y2, s, w) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.strokeStyle = s;
    g.lineWidth = w;
    g.stroke();
  }
  function oval(g, x, y, rx, ry, fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, tau);
    g.fill();
  }
  function grad(g, x, y, dx, dy, ...stops) {
    const m = g.createLinearGradient(x, y, dx, dy);
    stops.forEach((s, i) => m.addColorStop(i / (stops.length - 1), s));
    return m;
  }
  function timber(team) {
    const g = surface(1200, 220, 1.45),
      [light, red] = palette[team];
    const rim = "M20 16 C114 96 135 161 330 172 Q763 181 997 169 Q1103 160 1181 120";
    path(
      g,
      rim + " Q1167 181 1040 206 Q658 217 250 208 C103 203 83 117 20 16Z",
      grad(g, 0, 100, 0, 212, "#60301b", "#160e09", "#492215", "#150e0a", "#612b18", "#100d0c"),
      dark,
      4,
    );
    path(g, "M32 32 C117 136 139 198 301 199 Q978 218 1100 182", null, "#a4572b", 1.7);
    path(g, "M48 57 C138 173 161 185 318 187 Q908 198 1021 182 Q1101 173 1167 143", null, "#ca7a26", 2.5);
    path(g, rim, null, dark, 11);
    path(g, rim, null, light, 6);
    path(g, rim, null, gold, 2);
    path(g, "M12 6 Q54 23 79 61 Q44 28 24 29Z", "#bd6721", gold, 2);
    for (let i = 0; i < 24; i++) {
      const t = i / 24,
        x = 35 + t * 185,
        y = 38 + t * (272 - 121 * t);
      oval(g, x, y, 3.7, 4.8, "#9f5419");
      oval(g, x - 1, y - 1, 2.3, 3.1, gold);
    }
    for (let x = 241; x < 1055; x += 16) {
      const y = 183.7 - 0.000058 * (x - 602) ** 2;
      oval(g, x, y, 2.8, 2.7, gold);
      oval(g, x + 1, y, 1, 1, red);
    }
    for (let x = 265; x < 1040; x += 31) {
      line(g, x, 197, x + 19, 198, "#915027", 0.9);
    }
    path(
      g,
      "M1090 174 Q1151 156 1173 133 Q1159 163 1116 177Z",
      grad(g, 1100, 140, 1100, 177, gold, "#c97c14", sun),
    );
    oval(g, 1143, 157, 7, 6, dark);
    oval(g, 1145, 156, 2, 2, sun);
    oval(g, 19, 13, 9, 9, "#ad6223");
    oval(g, 16, 10, 5, 5, gold);
    for (let i = 0; i < 14; i++)
      oval(g, 1169 + i * 0.85, 126 + i * 1.6, 4.4, 4, i % 3 ? "#ffbd1f" : "#fa6126");
    line(g, 194, 150, 194, 14, dark, 3);
    line(g, 193, 150, 193, 14, gold, 1);
    oval(g, 194, 11, 4, 5, gold);
    return g.canvas;
  }
  // Shoulder, elbow and hand move together along the shaft through catch,
  // drive, extraction and recovery. Cache poses for the whole crew.
  function oarsman(team, f) {
    const g = surface(146, 148, 1.3);
    g.translate(70, 106);
    const [light, mid, shade] = palette[team],
      phase = f * tau;
    const lean = cos(phase - 0.4),
      lift = Math.max(0, -sin(phase));
    const sx = lean * 17 + 3,
      sy = -43 + lean ** 2 * 7 - lift * 4;
    const skin = grad(g, sx - 10, sy, sx + 10, sy + 8, "#f7ad63", "#98441d", "#512317", "#301713");
    path(g, "M-11 0 Q-9 -20 14 -18 L25 -3Z", "#f6dfbb");
    line(g, sx, sy - 9, sx, sy + 4, "#63321d", 10);
    path(
      g,
      `M-10 -7 Q-12 -17 ${sx - 11} ${sy + 6} Q${sx - 12} ${sy - 6} ${sx + 4} ${sy - 5} L${sx + 11} ${sy + 9} L9 -8Z`,
      grad(g, sx - 11, sy, sx + 10, sy + 2, light, mid, shade),
    );
    line(g, sx - 10, sy + 3, -9, -12, light, 2);
    line(g, -10, -9, 9, -10, "#ffc964", 3);
    g.save();
    g.translate(sx + 2, sy - 16);
    g.rotate(lean * 0.19);
    oval(g, 0, 0, 8.5, 10.6, skin);
    path(g, "M4 -3 L11 3 L8 4 L7 9 Q1 12 -4 5Z", "#78371b");
    path(g, "M-9 4 Q-16 -13 0 -12 Q10 -12 9 -5 Q4 -7 -2 0 L-3 6Z", dark);
    path(g, "M-2 4 Q5 8 9 5 Q9 16 1 10Z", "#351912");
    oval(g, -3, 0, 2.4, 3, "#bb6530");
    line(g, -9, -3, 8, -5, light, 4);
    line(g, -9, -5, 7, -7, gold, 1);
    line(g, -9, -3, -15, 1 + lean * 2, mid, 3);
    g.restore();
    const x = 11 + cos(phase) * 46,
      y = 34 - lift * 24;
    const top = sx + 13 - 6 * lean,
      ty = sy - 4 - lift * 4;
    const hx = top + (x - top) * 0.47,
      hy = ty + (y - ty) * 0.47;
    function arm(ax, ay, ex, ey, tx, ty) {
      line(g, ax, ay, ex, ey, "#592616", 10);
      line(g, ex, ey, tx, ty, "#763316", 7);
      line(g, ax - 1, ay - 2, ex, ey - 2, "#b75a28", 6);
      line(g, ex, ey - 2, tx, ty - 2, "#db783b", 3);
      line(g, ax - 2, ay - 4, ex - 1, ey - 4, "#f9bb74", 1.3);
    }
    arm(sx + 4, sy + 4, top + 7, ty + 13, top, ty);
    line(g, top, ty - 4, x, y, "#25140b", 4.8);
    line(g, top - 1, ty - 4, x - 1, y, "#d69a54", 1.6);
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(top - x, y - ty));
    path(
      g,
      "M-2 -23 Q-8 -15 -6 0 Q-1 5 6 0 Q8 -15 2 -23Z",
      grad(g, -6, 0, 6, 0, "#faba55", "#863c0e", "#301605"),
    );
    line(g, 0, -18, 0, -1, gold, 0.9);
    g.restore();
    arm(sx - 4, sy + 3, sx + 4 - 9 * sin(phase), sy + 18, hx, hy);
    oval(g, hx, hy, 4, 4, "#b45b28");
    oval(g, top, ty, 4, 3, "#de8742");
    return g.canvas;
  }
  function steersman(g, x, y, t, team) {
    g.save();
    g.translate(x, y);
    line(g, 0, -44, -10, 0, "#4d1b0d", 9);
    line(g, 3, -44, 19, 0, "#6b3117", 8);
    path(g, "M-9 -48 L8 -48 L19 -14 L-13 -16Z", grad(g, -13, 0, 18, 0, sun, "#bea584", "#fff6d3"));
    line(g, -12, -20, 16, -18, "#cb7814", 3);
    const a = 8 * sin(t);
    line(g, a, -80, a, -88, "#70321b", 9);
    line(g, a, -76, 0, -47, "#6d3018", 19);
    line(g, a - 6, -80, -6, -50, "#bd6029", 5);
    line(g, -9, -48, 10, -49, palette[team][0], 6);
    oval(g, a, -91, 9, 12, "#70301a");
    oval(g, a - 2, -97, 10, 7, dark);
    oval(g, a + 8, -89, 2.6, 2, "#b15b25");
    oval(g, a + 4, -82, 5.6, 3.6, dark);
    oval(g, a + 5, -90, 1.5, 1, dark);
    line(g, a + 4, -76, a + 9, -56, "#924319", 7);
    line(g, a + 9, -56, 14 + a, -47, "#bd5e25", 6);
    line(g, a - 10, -94, a + 8, -95, palette[team][0], 5);
    line(g, -56 + a, 69, 34 + a, -82, dark, 5);
    line(g, -56 + a, 69, 34 + a, -82, "#e8a053", 1.5);
    line(g, a - 5, -74, a + 5, -55, "#ae5224", 8);
    line(g, a + 5, -55, 26 + a, -68, "#ca672d", 6);
    g.restore();
  }
  const hulls = [timber(0), timber(1)],
    poses = [[], []];

  const compact = () => w < h && w < 680;
  const seats = () => (compact() ? 15 : 24);
  const seatX = (i) => 253 + (i * 782) / (seats() - 1);
  function crew(team, phase, t) {
    const g = c;

    g.save();
    g.translate(0, -210);
    const wave = sin(t * 6);
    path(
      g,
      `M192 15 Q151 ${38 + wave * 8} 83 ${22 + wave * 14} Q112 ${32 + wave * 8} 127 ${44 + wave * 10} L99 ${61 + wave * 15} Q144 ${72 + wave * 7} 192 56Z`,
      grad(g, 100, 0, 192, 0, ...palette[team], palette[team][0]),
      gold,
      1.4,
    );
    oval(g, 166, 41 + wave * 4, 9, 9, gold);
    oval(g, 166, 41 + wave * 4, 5, 5, palette[team][1]);
    steersman(g, 151, 142, phase * tau, team);
    steersman(g, 218, 166, phase * tau + 0.42, team);
    function row(i, far) {
      const x = seatX(i) + (far ? (compact() ? 24 : 14) : 0);
      const y = 184 - 0.000074 * (x - 620) ** 2 - (far ? 14 : 0);
      const frame = Math.floor(((phase + i * 0.0014 + 0.008 * sin(i * 43) + (far ? 0.016 : 0)) % 1) * 48);
      const sprite = (poses[team][frame] ??= oarsman(team, frame / 48));
      const scale = compact() ? 1.45 : 1;
      g.drawImage(sprite, x - 70 * scale, y - 106 * scale - 24 * (scale - 1), 146 * scale, 148 * scale);
    }
    for (let i = seats() - 2; i >= 0; i--) row(i, true);
    g.drawImage(hulls[team], 0, 0, 1200, 220);
    for (let i = seats() - 1; i >= 0; i--) row(i, false);
    g.restore();
  }
  let w,
    h,
    shore,
    scene,
    quality = 1,
    slow = 0,
    previous = 0;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const d = Math.min(devicePixelRatio, 2, Math.sqrt(1320000 / (w * h))) * quality;
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    const bg = surface(w, h, d);
    const width = Math.max(w, h * 1.36);
    shore = Math.round(h * 0.345);
    bg.filter = "saturate(.73) contrast(.89)";
    bg.drawImage(photo, (w - width) * 0.354, 0, width, h);
    scene = bg.canvas;
  }
  function water(t) {
    if (reduced.matches) {
      c.drawImage(scene, 0, 0, w, h);
      return;
    }
    c.drawImage(scene, 0, 0, scene.width, ((shore + 1) * scene.height) / h, 0, 0, w, shore + 1);
    // Shift bands of reflected light in opposing waves. Use one cached, pre-scaled shore.
    const count = quality < 1 ? 38 : 72;
    for (let i = 0; i < count; i++) {
      const a = i / count,
        y = shore + (h - shore) * a,
        dy = (h - shore) / count;
      const dx = (1 + a * 4) * (sin(t * 2 + i * 0.47) + 0.56 * sin(i * 1.6 - t * 3));
      c.drawImage(
        scene,
        0,
        (y * scene.height) / h,
        scene.width,
        (dy * scene.height) / h,
        -6 + dx,
        y,
        w + 12,
        dy + 0.7,
      );
    }
    for (let i = 0; i < 98; i++) {
      const x = w * (0.354 - 0.072 * Math.max(1, (h * 1.36) / w) + sin(i * 89) * 0.085),
        y = shore + (h - shore) * (0.025 + 0.9 * ((i * 0.618) % 1));
      const shimmer = Math.max(0, sin(i * 4 + t * 2.6));
      c.globalAlpha = 0.69 * shimmer;
      oval(c, x, y, 1 + shimmer * w * 0.006, 0.8, sun);
    }
    c.globalAlpha = 1;
  }
  function boat(team, x, y, length, phase, t, power) {
    const s = length / 1200;
    c.save();
    c.translate(x, y + (reduced.matches ? 0 : sin(phase * tau) * 2 * s));
    c.scale(s, compact() ? s * 1.22 : s);
    oval(c, 612, 0, 520, 13, "#001b1f88");
    c.save();
    c.scale(1, -1);
    for (let i = 0; i < 12; i++) {
      const z = i * 9;
      c.globalAlpha = 0.54 - i * 0.044;
      const shift = reduced.matches ? 0 : sin(i * 2.4 + t * 6) * (2 + i * 0.69);
      c.drawImage(
        hulls[team],
        0,
        (210 - z - 9) * 1.45,
        hulls[team].width,
        13.05,
        0 + shift,
        z - 5,
        1200,
        9.35,
      );
    }
    c.restore();
    // Stream of bubbles and fine foam, pushed aft as the hull accelerates.
    const v = reduced.matches ? 0 : phase * 0.7;
    c.save();
    c.lineCap = "round";
    for (let i = 0; i < (quality < 1 ? 80 : 156); i++) {
      const a = (i * 0.618034 + v * 0.64) % 1,
        u = 1 - a;
      const x = 1110 - a * 1320,
        dy = sin(i * 87);
      c.globalAlpha = (0.36 + 0.35 * power) * Math.max(0, 1 - a) * (0.75 + 0.25 * sin(i));
      line(c, x, dy * (10 + 24 * a) + 8, x + 15 + 56 * a, dy * (10 + 24 * a) + 6, "#ecfaff", 2 + (i % 4));
    }
    c.restore();
    crew(team, phase, t);
    if (!reduced.matches) {
      c.save();
      for (let i = 0; i < seats(); i++) {
        const a = (phase + 0.0014 * i + 1) % 1,
          x = seatX(i);
        const splash = (a + 0.6) % 1,
          depth = 6 - 0.00005 * (x - 620) ** 2;
        const base = x - 30 - splash * 76;
        c.globalAlpha = (1 - splash) * 0.8;
        c.strokeStyle = "#f1fff6";
        c.lineWidth = 1.1;
        c.beginPath();
        c.ellipse(base, depth, 6 + splash * 54, 2 + splash * 8, 0, 0, tau);
        c.stroke();
        if (splash < 0.6) {
          for (let j = 0; j < 7; j++) {
            const b = splash / 0.6;
            const rx = base + sin(i * 11 + j * 83) * (6 + 22 * b);
            const ry = depth - 4 * b * (1 - b) * (12 + 27 * power) * (1 + 0.7 * cos(i + 31 * j));
            oval(c, rx, ry, 1.85 - b, 2.7 - b, "#effffc");
          }
        }
        if (a < 0.48)
          oval(
            c,
            x + (compact() ? 1.45 : 1) * (10 + 46 * cos(a * tau)),
            depth,
            12 + sin(a * 7) * 4,
            4,
            "#d2fbeb",
          );
      }
      for (let j = 0; j < 48; j++) {
        const a = (v * 1.6 + j * 0.618) % 1;
        c.globalAlpha = (1 - a) * 0.94;
        oval(
          c,
          1127 - a * 137 + sin(j * 9) * 34,
          -12 - 4 * a * (1 - a) * (11 + sin(j * 3) * 23) * power,
          1.6 + (j % 5),
          1.1 + (j % 3),
          "#f4fff4",
        );
      }
      c.restore();
    }
    c.restore();
  }
  // Course floats pass the tracking camera every ten metres.
  function floats(distance, t) {
    const r = Math.min(w * 0.011, h * 0.012),
      stride = Math.max(w * 0.38, 160);
    for (let lane = 0; lane < 2; lane++) {
      for (
        let x = (lane ? 0.32 : 0.62) * stride - ((distance / 10) % 1) * stride;
        x < w + 2 * r;
        x += stride
      ) {
        const y = h * (lane ? 0.693 : 0.392) + Math.sin(t * 3 + x / w) * r * 0.34;
        oval(c, x, y + r * 0.5, r * 2.35, r * 0.46, "#012e3977");
        oval(c, x, y + r * 0.7, r * 0.78, r * 1.4, "#ffd95f44");
        oval(c, x, y, r, r, "#c46213");
        oval(c, x - 0.1 * r, y - r * 0.2, r * 0.91, r * 0.78, gold);
        oval(c, x - 0.46 * r, y - r * 0.55, r * 0.3, r * 0.23, "#fff8d1");
        line(c, x - r * 2, y + r * 0.55, x + r * 1.4, y + r * 0.55, "#c4e7d8ad", 1.1);
      }
    }
  }
  const motion = [0, 0],
    progress = [0, 0],
    pace = [0, 0];
  function frame(ms, lanes) {
    const dt = Math.max(0, Math.min(0.08, (ms - previous) / 1000));
    previous = ms;
    if (dt > 0.026) slow++;
    else slow = Math.max(slow - 1, 0);
    if (slow > 30 && quality === 1) {
      quality = 0.78;
      resize();
    }
    const t = ms * 0.001;
    water(t);
    for (let i = 0; i < 2; i++) {
      const target = lanes?.[i].metres || 0;
      if (progress[i] > target) progress[i] = target;
      const lead = target - progress[i];
      progress[i] += lead * (1 - Math.exp(-dt * 2.85));
      pace[i] = Math.min(1, lead * 0.32);
      motion[i] += dt * (lanes?.length ? 0.63 + pace[i] * 0.84 : 0.71);
    }
    if (!lanes) {
      const len = Math.min(w * 0.94, h * 4.25);
      boat(0, (w - len) / 2 + (reduced.matches ? 0 : w * 0.014 * sin(t)), h * 0.534, len, motion[0], t, 0.58);
    } else {
      if (!reduced.matches) floats((progress[0] + progress[1]) / 2, t);
      const gap = Math.tanh((progress[0] - progress[1]) / 18);
      const len = Math.min(w * (w < h ? 0.86 : 0.74), h * 1.45);
      const low = w > h * 1.75 && h < 540;
      for (const i of [1, 0]) {
        const size = len * (i ? 0.91 : 1);
        const x = (w - len) / 2 + len - size + (i ? -1 : 1) * gap * w * 0.066 - (low ? w * 0.05 : 0);
        boat(i, x, h * (i ? 0.442 : 0.636), size, motion[i], t, 0.34 + 0.66 * pace[i]);
      }
    }
  }
  resize();
  return { resize, frame };
}
