// Canvas art for Uriyadi. World positions use CSS pixels. Moving debris is
// simulated in units of the pot radius so the flight survives a resize.
(() => {
  const tau = Math.PI * 2,
    { sin, cos } = Math;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b));
  const smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  function surface(w, h, draw) {
    const sprite = document.createElement("canvas");
    sprite.width = Math.ceil(w);
    sprite.height = Math.ceil(h);
    draw(sprite.getContext("2d"));
    return sprite;
  }
  function stops(gradient, colors) {
    colors.forEach((v, i) => gradient.addColorStop(i / (colors.length - 1), v));
    return gradient;
  }
  function stroke(c, x, y, u, v, color, thickness) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.lineWidth = thickness;
    c.strokeStyle = color;
    c.stroke();
  }
  function circle(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function randomSource(seed) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  }
  // A coir braid and tapered hardwood staff with a wrapped handle.
  function ropeTexture() {
    return surface(42, 1680, (c) => {
      const rand = randomSource(51);
      c.fillStyle = "#47210c";
      c.fillRect(10, 0, 21, 1680);
      for (let y = -10; y < 1700; y += 13) {
        c.save();
        c.translate(20, y);
        c.rotate(-0.58);
        c.fillStyle = stops(c.createLinearGradient(-13, -5, 13, 5), [
          "#6d320b",
          "#ffdb88",
          "#b27332",
          "#774215",
          "#381708",
        ]);
        c.beginPath();
        c.roundRect(-14, -7, 28, 14, 6);
        c.fill();
        for (let j = 0; j < 8; j++) {
          const dy = rand() * 13 - 6;
          stroke(
            c,
            -14 - rand() * 4,
            dy,
            11 + rand() * 6,
            dy - 2,
            rand() > 0.5 ? "#ffe4ad99" : "#44160085",
            0.8,
          );
        }
        c.restore();
      }
    });
  }
  function staffTexture() {
    return surface(140, 1690, (c) => {
      const rand = randomSource(101);
      c.translate(70, 0);
      c.beginPath();
      c.moveTo(-37, 48);
      c.bezierCurveTo(-37, 8, 32, 8, 37, 44);
      c.lineTo(66, 1660);
      c.lineTo(-66, 1660);
      c.closePath();
      c.clip();
      c.fillStyle = stops(c.createLinearGradient(-55, 0, 55, 0), [
        "#2a0e04",
        "#783914",
        "#edac57",
        "#cb7229",
        "#934314",
        "#4f1e07",
        "#180c09",
      ]);
      c.fillRect(-70, 0, 140, 1690);
      for (let i = 0; i < 1100; i++) {
        const x = rand() * 130 - 65,
          y = rand() * 1690;
        stroke(
          c,
          x,
          y,
          x + rand() * 5 - 2,
          y + rand() * 440,
          rand() > 0.4 ? "#44120033" : "#ffdaa532",
          rand() * 1.8,
        );
      }
      c.fillStyle = stops(c.createLinearGradient(0, 12, 0, 73), ["#ffdf99", "#e99a4600"]);
      c.fillRect(-50, 10, 100, 85);
      for (const [y, h] of [
        [111, 9],
        [130, 23],
        [163, 7],
        [974, 14],
        [995, 36],
        [1041, 13],
      ]) {
        c.fillStyle = stops(c.createLinearGradient(-41, 0, 48, 0), [
          "#460d06",
          "#f3531a",
          "#bb1906",
          "#520c02",
          "#230704",
        ]);
        c.fillRect(-65, y, 130, h);
        stroke(c, -70, y, 70, y, "#ffcd72", 2);
      }
      for (let i = 0; i < 23; i++) {
        c.save();
        c.translate(0, 1090 + i * 27);
        c.rotate(-0.13);
        c.fillStyle = stops(c.createLinearGradient(-70, 0, 70, 15), [
          "#2e0f07",
          "#ae210a",
          "#e15119",
          "#8b1605",
          "#1b0b08",
        ]);
        c.fillRect(-80, 0, 160, 27);
        stroke(c, -80, 1, 80, 1, "#f8a53a", 3);
        stroke(c, -80, 26, 80, 26, "#361403", 4);
        c.restore();
      }
    });
  }
  // Voronoi cells cut through the painted pot at irregular angles. Keep
  // the UVs and a clay-coloured bevel on each fragment before launch.
  function fracture(image) {
    const rand = randomSource(275);
    const points = Array.from({ length: 36 }, (_, i) => [
      ((i % 6) + rand() * 0.94) / 6,
      (Math.floor(i / 6) + rand() * 0.94) / 6,
    ]);
    const pieces = [];
    for (const [x, y] of points) {
      let poly = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ];
      for (const [u, v] of points) {
        if (x === u && y === v) continue;
        const next = [],
          side = ([a, b]) => (a - (x + u) / 2) * (u - x) + (b - (y + v) / 2) * (v - y);
        for (let j = 0; j < poly.length; j++) {
          const a = poly[j],
            b = poly[(j + 1) % poly.length],
            sa = side(a),
            sb = side(b);
          if (sa <= 0) next.push(a);
          if (sa < 0 !== sb < 0) {
            const f = sa / (sa - sb);
            next.push([a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]);
          }
        }
        poly = next;
      }
      const xs = poly.map((p) => p[0]),
        ys = poly.map((p) => p[1]);
      const l = Math.min(...xs),
        r = Math.max(...xs),
        top = Math.min(...ys),
        bottom = Math.max(...ys);
      const tile = surface((r - l) * 480, (bottom - top) * 480, (c) => {
        c.translate(-l * 480, -top * 480);
        c.beginPath();
        for (const [a, b] of poly) c.lineTo(a * 480, b * 480);
        c.closePath();
        c.clip();
        c.drawImage(image, 0, 0, 480, 480);
        c.globalCompositeOperation = "source-atop";
        c.lineWidth = 6;
        c.strokeStyle = "#f4ac5c";
        c.stroke();
      });
      pieces.push({ tile, x: l + r - 1, y: top + bottom - 1, w: (r - l) * 2, h: (bottom - top) * 2 });
    }
    return pieces;
  }

  function createCourt(canvas, image, motion) {
    const ctx = canvas.getContext("2d");
    const rand = randomSource(172);
    const rope = ropeTexture(),
      staff = staffTexture();
    const pieces = fracture(image);
    const dust = Array.from({ length: 44 }, () => ({ x: rand(), y: rand(), f: rand(), speed: rand() }));
    const shadow = surface(220, 220, (c) => {
      c.fillStyle = stops(c.createRadialGradient(110, 110, 0, 110, 110, 110), [
        "#1b0802b5",
        "#26100372",
        "#31130500",
      ]);
      c.fillRect(0, 0, 220, 220);
    });
    let w, h, cx, cy, r, ground, dpr;
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1800000 / (w * h)));
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      cx = w / 2;
      cy = h * (w / h < 0.87 ? 0.445 : 0.414);
      r = Math.min(h * 0.148, w * 0.151);
      ground = h * (h < 650 ? 0.71 : 0.738);
      return { r, cx, cy, w, h };
    }
    function target(inside, t) {
      ctx.save();
      ctx.translate(cx, cy);
      const glow = inside ? 1 : 0.5;
      ctx.strokeStyle = inside ? "#ffffd7" : "#ffe382";
      ctx.lineWidth = Math.max(2, r * 0.024);
      ctx.shadowBlur = inside ? 11 : 3;
      ctx.shadowColor = inside ? "#ffc22a" : "#322404";
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.12, 0, tau);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.setLineDash([2, r * 0.084]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.21, 0, tau);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = ctx.strokeStyle;
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        ctx.translate(r * (1.26 + (!motion.matches && inside ? 0.05 * sin(13 * t) : 0.06)), 0);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(r * 0.15, -r * 0.1);
        ctx.lineTo(r * 0.15, r * 0.1);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = glow;
      ctx.fillRect(-7, -1, 14, 2);
      ctx.fillRect(-1, -7, 2, 14);
      ctx.restore();
    }
    function backdrop(time, pose, playing, broken) {
      if (!motion.matches)
        for (const p of dust) {
          const x = w * ((p.x + time * 0.008 * p.speed) % 1),
            y = h * ((p.y + time * 0.02 * (p.speed + 0.3)) % 1);
          ctx.globalAlpha = (0.5 + 0.46 * sin(time * 2 + p.x * 111)) * 0.69;
          circle(ctx, x, y, 0.6 + 2.2 * p.f, "#fff4aa");
        }
      ctx.globalAlpha = 1;
      if (!broken) {
        ctx.globalAlpha = (0.83 - pose.lift * 0.35) * smooth(pose.y / cy);
        const size = r * (pose.scale ?? 1);
        if (pose.ground !== null)
          ctx.drawImage(
            shadow,
            pose.x - 1.3 * size,
            (pose.ground ?? ground) - 0.21 * size,
            2.6 * size,
            0.42 * size,
          );
        ctx.globalAlpha = 1;
      }
      if (!playing) return;
      ctx.save();
      ctx.translate(cx, ground);
      ctx.scale(1, 0.16);
      ctx.lineWidth = r * 0.064;
      ctx.strokeStyle = "#ffe47ba3";
      ctx.setLineDash([r * 0.08, r * 0.043]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.26, 0, tau);
      ctx.stroke();
      ctx.restore();
    }
    function drawPot(p, broken, age, wobble) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle + wobble);
      if (p.scale) ctx.scale(p.scale, p.scale);
      const rw = Math.max(8, r * 0.185);
      const top = -h;
      const root = broken ? -r * (0.58 + 0.18 * smooth(age * 5)) : -r * 0.55;
      const tail = broken ? 0.24 * sin(age * 21) * Math.exp(-age * 4) : 0;
      ctx.save();
      ctx.translate(0, root);
      ctx.rotate(tail);
      for (let y = 0; y > top; y -= 40 * rw) ctx.drawImage(rope, -rw * 0.5, y - 40 * rw, rw, 40 * rw + 0.45);
      if (broken)
        for (let j = -4; j <= 4; j++)
          stroke(ctx, 0, -2, j * rw * 0.09, rw * (0.8 + 0.18 * cos(j)), "#c68946", 1.3);
      ctx.restore();
      if (!broken) ctx.drawImage(image, -r, -r, r * 2, r * 2);
      ctx.restore();
    }
    function swing(age, t) {
      // Move the tip on an inward arc. The handle continues past the bottom
      // of the viewport like a first person swing.
      const progress = smooth(age / 0.104) - smooth((age - 0.16) / 0.48);
      const sweep = sin(Math.PI * progress);
      const idle = motion.matches ? 0 : sin(t * 2.2) * 0.035;
      const side = Math.min(w * 0.357, h * 0.57);
      const x = cx + side * (1 - progress) + r * (0.32 * sweep + idle - 0.12 * progress);
      const y = cy + r * (0.53 + idle + 0.29 * progress) - r * 0.9 * progress - r * 0.22 * sweep;
      const angle = -0.43 - 0.49 * progress + 0.12 * sweep;
      const thickness = clamp(h * 0.08, 29, 110);
      const length = Math.max(h * 0.92, thickness * 12);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      if (!motion.matches && age > 0.015 && age < 0.125) {
        ctx.globalAlpha = 0.13;
        for (let j = 1; j <= 3; j++)
          ctx.drawImage(staff, -thickness * 0.5 + j * thickness * 0.26, 0, thickness, length);
        ctx.globalAlpha = 1;
      }
      ctx.drawImage(staff, -thickness * 0.5, 0, thickness, length);
      ctx.restore();
    }
    function shatter() {
      const fly = (x, y) => ({
        vx: (x - 0.26) * (0.9 + rand() * 2) + rand() - 0.5,
        vy: y * 1.3 - rand() * 3.6 - 1,
        spin: rand() * 14 - 7,
        turn: rand() * 17 - 8,
        depth: rand() - 0.5,
      });
      const clay = pieces.map((p) => ({ ...p, ...fly(p.x, p.y) }));
      const splash = Array.from({ length: motion.matches ? 0 : 85 }, (_, i) => ({
        ...fly(rand() * 2 - 1, rand() - 0.8),
        vy: -2 - rand() * 4.3,
        x: rand() - 0.5,
        y: -0.2,
        size: 0.02 + 0.075 * rand(),
        color: ["#ffb600", "#fa4f11", "#fffad8", "#bd1830", "#ffda34", "#75a022"][i % 6],
      }));
      return { clay, splash };
    }
    function debris(effect, age, p) {
      // Solve the ground impact, then a smaller bounce, in pot coordinates.
      const time = age * 1.37,
        gravity = 16;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(r, r);
      function move(a, petal) {
        const x = a.x * cos(p.angle) - a.y * sin(p.angle);
        const y = a.x * sin(p.angle) + a.y * cos(p.angle);
        const floor = (ground - p.y) / r + a.depth * 0.48;
        const vx = a.vx + p.velocity * 0.22;
        const vy = a.vy;
        const contact = (-vy + Math.sqrt(vy * vy + 2 * gravity * (floor - y))) / gravity;
        const after = Math.max(0, time - contact);
        const dx = x + vx * (time - after + Math.min(0.2, after) * 0.39);
        const dy =
          time <= contact
            ? y + time * (vy + 0.5 * gravity * time)
            : floor + Math.min(0, after * (0.5 * gravity * after - (vy + gravity * contact) * 0.23));
        const fall = clamp(time / contact);
        if (!petal) {
          ctx.globalAlpha = clamp(fall - 0.25) * 0.68;
          ctx.drawImage(shadow, dx - a.w * 0.68, floor - 0.02, a.w * 1.36, 0.125);
        }
        ctx.save();
        ctx.globalAlpha = 1 - smooth((age - 0.78) / 0.37);
        ctx.translate(dx, dy);
        const spinTime = Math.min(time, contact + 0.14);
        ctx.rotate(p.angle + a.spin * spinTime);
        const turn = cos(spinTime * a.turn);
        ctx.scale(turn < 0 ? Math.min(-0.1, turn) : Math.max(0.1, turn), 1);
        if (petal) {
          ctx.fillStyle = a.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, a.size * 0.62, a.size, 0, 0, tau);
          ctx.fill();
        } else {
          ctx.drawImage(a.tile, -a.w / 2, -a.h / 2, a.w, a.h);
        }
        ctx.restore();
      }
      for (const a of effect.clay) move(a, false);
      for (const a of effect.splash) move(a, true);
      ctx.restore();
    }
    function render(model) {
      const { p, t, active, age, result, particles } = model;
      const impact = age - 0.104;
      const broken = result?.hit && impact >= 0;
      const near = result && !result.hit && result.graze && impact >= 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (broken && !motion.matches && impact < 0.18)
        ctx.translate(sin(120 * impact) * r * 0.034 * (1 - impact / 0.18), cos(85 * impact) * r * 0.021);
      backdrop(t, p, active, broken);
      if (active && !result) target(p.inside && t >= 0.32, t);
      const wobble = near && !motion.matches ? sin(impact * 28) * 0.14 * Math.exp(-impact * 6) : 0;
      drawPot(p, broken, impact, wobble);
      p.petals?.forEach(({ x, y, spin, size }, i) => {
        ctx.fillStyle = ["#ffa408", "#e65717", "#ffcd39"][i % 3];
        ctx.beginPath();
        ctx.ellipse(x, y, size * r * 0.58, size * r, spin, 0, tau);
        ctx.fill();
      });
      if (active) swing(motion.matches ? 100 : age, t);
      if (broken && impact < 1.15) {
        if (!motion.matches) debris(particles, impact, { ...p, y: cy + p.dy * r });
        if (impact < 0.135 && !motion.matches) {
          ctx.globalAlpha = 0.42 * (1 - impact / 0.135);
          circle(ctx, p.x, p.y, r * 1.07, "#ffed9e");
          ctx.globalAlpha = 1;
        }
      }
    }
    return { resize, render, shatter };
  }
  window.createCourt = createCourt;
})();
