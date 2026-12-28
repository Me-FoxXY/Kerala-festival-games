// A projected flower bed. All positions are fractions of the wreath radius.
// Use cached shaded sprites for the many small petals, with one shared clock.
(() => {
  const modal = document.querySelector("#opening");
  const canvas = modal.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const signature = modal.querySelector(".signature");
  const skip = modal.querySelector("#skip");
  const replay = document.querySelector("#replay");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const seen = "kalikkalam.opening";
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
    const rays = Array.from({ length: 460 }, () => ({
      angle: random() * tau,
      speed: random(),
      size: 0.6 + random() * 1.7,
      phase: random(),
    }));
    const air = Array.from({ length: 36 }, (_, i) => ({
      x: random(),
      y: random(),
      speed: random(),
      phase: tau * random(),
      sprite: [gold, saffron, coral, white][i % 4],
    }));
    let w, h, R, dpr, back, inlay, settled;
    let pixelBudget = 1600000;
    function size() {
      settled = undefined;
      const b = modal.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(pixelBudget / (b.width * b.height)));
      w = canvas.width = Math.max(1, Math.round(b.width * dpr));
      h = canvas.height = Math.max(1, Math.round(b.height * dpr));
      R = Math.min(w * 0.62, h * 0.52);
      modal.style.setProperty("--unit", R / dpr + "px");
      const side = Math.min(Math.ceil(2.56 * R), 1600);
      inlay = surface(side, side, (c) => {
        c.translate(side / 2, side / 2);
        c.scale(side / 2.56, side / 2.56);
        brass(c);
      });
      // Cache the vignette and fine-grained texture, including the dark centre.
      back = surface(Math.ceil(w * 0.5), Math.ceil(h * 0.5), (c) => {
        const x = w / 4,
          y = h / 4;
        c.fillStyle = gradient(c.createRadialGradient(x, y, 0, x, y, Math.hypot(x, y)), [
          "#08362f",
          "#042923",
          "#0b4936",
          "#062f27",
          "#011a19",
          "#001212",
        ]);
        c.fillRect(0, 0, c.canvas.width, c.canvas.height);
        c.fillStyle = "#fce7a8";
        for (let i = 0; i < 550; i++) {
          c.globalAlpha = random() * 0.075;
          c.beginPath();
          c.arc((w * random()) / 2, (h * random()) / 2, 1 + random() ** 5 * 7, 0, tau);
          c.fill();
        }
        c.globalAlpha = 0.055;
        for (let i = 0; i < 14000; i++) c.fillRect((w * random()) / 2, (h * random()) / 2, 1, 1);
      });
    }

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
    // The opening flower starts in close-up and comes to rest over the wordmark.
    function flower(t, zoomOut) {
      const bloom = ease(t, -0.12, 0.99);
      const radius = (0.39 + 0.15 * bloom) * (1 - zoomOut) + 0.098 * zoomOut;
      ctx.save();
      ctx.translate(0, -0.24 * zoomOut);
      ctx.scale(radius, radius);
      ctx.rotate(0.9 * bloom + t * 0.07);
      for (let j = 0; j < 3; j++) {
        const n = 16 - j * 4;
        const open = ease(t, j * 0.14 - 0.22, 0.73 + j * 0.14);
        for (let i = 0; i < n; i++) {
          ctx.rotate(tau / n);
          const l = (1 - j * 0.18) * (0.14 + 0.86 * open);
          const w = (0.48 - j * 0.033) * (0.24 + 0.76 * open);
          ctx.drawImage([saffron, gold, white][j], -w * 0.5, -l, w, l * 0.99);
        }
        ctx.rotate(0.18);
      }
      ctx.drawImage(amber, -0.305, -0.305, 0.61, 0.61);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha *= 0.84 - 0.66 * bloom;
      ctx.drawImage(light, -0.95, -0.95, 1.9, 1.9);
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
    function render(t) {
      const zoomOut = ease(t, 0.54, 1.83);
      const departure = ease(t, 3.62, 4.8);
      const reveal = ease(t, 3.95, 4.86);
      const title = ease(t, 1.28, 2.08);
      const fade = ease(t, 3.54, 3.97);
      const radius = R * (1 + 0.47 * (1 - zoomOut) + 0.018 * sin(t * 1.7) + 0.57 * departure);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(back, 0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(radius, radius * (0.72 + 0.28 * zoomOut));
      ctx.rotate(0.36 * (1 - zoomOut) + 0.034 * t + 0.18 * departure);
      if (t > 0.42) {
        ctx.globalAlpha = ease(t, 0.42, 1.72);
        ctx.drawImage(inlay, -1.28, -1.28, 2.56, 2.56);
        ctx.globalAlpha = 1;
      }

      if (t >= 2.48 && !departure) {
        // All petals have landed. Only the wreath's overall pose changes.
        if (!settled) {
          const side = Math.ceil(R * 2.3);
          settled = surface(side, side, (c) => {
            c.translate(side / 2, side / 2);
            c.scale(side / 2.3, side / 2.3);
            petals(c, t, 0);
          });
        }
        ctx.drawImage(settled, -1.15, -1.15, 2.3, 2.3);
      } else if (reveal < 0.95) petals(ctx, t, departure);
      ctx.restore();
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(R, R);
      ctx.globalCompositeOperation = "lighter";
      for (const p of rays) {
        if (p.speed < 0.25) continue;
        const a = p.angle + t * 0.036;
        const distance = (p.phase + 0.049 * t * p.speed) % 1;
        const r = 0.28 + distance * 2.16;
        const flicker = 0.52 + 0.48 * sin(4 * t + 125 * p.phase);
        const intensity = flicker * ease(r, 0.32, 0.65);
        const x = sin(a) * r,
          y = cos(a) * r;
        ctx.globalAlpha = 0.75 * intensity;
        ctx.fillStyle = "#ffcf6e";
        ctx.fillRect(x, y, p.size * 0.004, p.size * 0.004);
        if (p.speed > 0.65) {
          ctx.globalAlpha = intensity * 0.55;
          ctx.drawImage(light, x - 0.023, y - 0.023, 0.046, 0.046);
        }
      }
      // Small specular flashes sweep the two gold edges.
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5 + 0.64 * t,
          r = i % 2 ? 1.065 : 0.521;
        const x = sin(a) * r,
          y = cos(a) * r;
        ctx.globalAlpha = (0.46 + 0.4 * sin(a * 7)) * ease(t, 1.15, 2.32);
        ctx.drawImage(light, x - 0.073, y - 0.073, 0.146, 0.146);
        ctx.drawImage(light, x - 0.12, y - 0.003, 0.24, 0.006);
        ctx.drawImage(light, x - 0.003, y - 0.055, 0.006, 0.11);
      }
      ctx.globalAlpha = 1 - fade;
      ctx.globalCompositeOperation = "source-over";
      flower(t, zoomOut);
      ctx.restore();
      signature.style.opacity = title * (1 - fade);
      signature.style.transform =
        "translate(-50%, -50%) translateY(" +
        (R * (0.045 + 0.065 * (1 - title))) / dpr +
        "px) scale(" +
        (0.87 + 0.13 * title + 0.06 * fade) +
        ")";
      skip.style.opacity = 1 - fade;
      // Cut a lobed iris through the bed, revealing the actual live homepage.
      if (reveal > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.translate(w * 0.5, h * 0.5);
        ctx.rotate(0.28 * reveal);
        ctx.beginPath();
        const opening = reveal ** 1.5 * Math.hypot(w, h) * 0.56;
        for (let i = 0; i <= 240; i++) {
          const a = (i * tau) / 240;
          const r = opening * (1 + 0.048 * cos(a * 12));
          ctx.lineTo(r * cos(a), r * sin(a));
        }
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = R * 0.005;
        ctx.strokeStyle = "#ffe19c";

        ctx.stroke();
        ctx.restore();
      }
      // Loose petals roll independently in front of the wreath.
      for (const p of air) {
        const k = (p.y + t * (0.06 + 0.09 * p.speed)) % 1;
        const x = p.x * w + sin(k * 8 + p.phase) * R * 0.15;
        const y = k * (h + 0.28 * R) - 0.14 * R;
        const d = Math.hypot(x - w * 0.5, y - h * 0.5) / R;
        const length = (0.026 + 0.119 * p.speed ** 4) * R;
        ctx.save();
        ctx.globalAlpha = (1 - ease(t, 4.47, 4.98)) * ease(d, 0.49, 0.96) * (0.42 + p.speed * 0.56);
        ctx.translate(x, y);
        ctx.rotate(p.phase + t * (0.26 + p.speed) + sin(9 * k));
        ctx.scale(0.8 * cos(p.phase + 0.95 * t), 1);
        ctx.drawImage(p.sprite, -length * 0.29, -length * 0.5, length * 0.58, length);
        ctx.restore();
      }
    }
    size();
    return {
      render,
      size,
      reduceCost() {
        if (w * h <= 480000) return;
        pixelBudget = 460000;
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
        const t = motion.matches ? 2.8 : Math.max(0, (now - start) / 1000);
        if (t >= 5) {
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
      if (motion.matches) art.render(2.8);
    }
    try {
      art = scene();
      window.addEventListener("resize", resize);
      deadline = setTimeout(() => stop?.(), motion.matches ? 3600 : 6200);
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
