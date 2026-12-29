(() => {
  const $ = (s) => document.querySelector(s);
  let ml = new URLSearchParams(location.search).get("lang") === "ml";
  try {
    ml = ml || localStorage.getItem("kalikkalam.language") === "ml";
  } catch {}
  const tr = (english, malayalam) => (ml ? malayalam : english);
  if (ml) {
    document.documentElement.lang = "ml";
    document.title = "ഉറിയടി · കളിക്കളം";
    document.querySelectorAll("[data-ml]").forEach((el) => (el.textContent = el.dataset.ml));
    document.querySelectorAll("[data-label]").forEach((el) => (el.ariaLabel = el.dataset.label));
  }
  const sheet = $("#sheet"),
    strike = $("#strike"),
    tip = $("#tip"),
    call = $("#callout"),
    sound = $("#sound");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer:coarse)");
  let audio,
    noise,
    enabled = true,
    best = 0;
  try {
    best = Math.max(0, Math.min(6, Number(localStorage.getItem("kalikkalam.uriyadi.best")) || 0));
    enabled = localStorage.getItem("kalikkalam.uriyadi.sound") !== "off";
  } catch {}
  sound.ariaPressed = String(enabled);
  if (!window.AudioContext) sound.hidden = true;
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      if (!audio) {
        audio = new AudioContext();
        noise = audio.createBuffer(1, audio.sampleRate * 0.45, audio.sampleRate);
        const buffer = noise.getChannelData(0);
        for (let i = 0; i < buffer.length; i++) buffer[i] = Math.random() * 2 - 1;
      }
      if (audio.state === "suspended") audio.resume().catch(() => {});
    } catch {
      enabled = false;
      sound.hidden = true;
    }
  }
  // Short filtered-noise transients for air, impact and ceramic fragments.
  function burst(delay, freq, end, volume, length, resonance = 1) {
    if (!enabled || !audio || !noise) return;
    const at = audio.currentTime + delay;
    const src = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      gain = audio.createGain();
    src.buffer = noise;
    filter.type = "bandpass";
    filter.Q.value = resonance;
    filter.frequency.setValueAtTime(freq, at);
    filter.frequency.exponentialRampToValueAtTime(end, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(filter).connect(gain).connect(audio.destination);
    src.start(at);
    src.stop(at + length);
  }
  function playSound(hit, graze) {
    burst(0, 410, 2450, 0.52, 0.18);
    if (hit || graze) burst(0.098, 350, 90, 1.65, 0.24);
    if (!hit) return;
    burst(0.1, 5200, 770, 0.47, 0.34, 0.44);
    for (let i = 0; i < 13; i++) {
      const f = 1060 + Math.random() * 4100;
      burst(0.11 + Math.random() ** 2 * 0.6, f, f * 0.91, 0.52, 0.09 + Math.random() * 0.15, 14);
    }
  }
  sound.onclick = (e) => {
    if (active() && e.detail) strike.focus({ preventScroll: true });
    enabled = !enabled;
    sound.ariaPressed = String(enabled);
    if (enabled) {
      unlock();
      burst(0, 550, 1200, 0.28, 0.13);
    } else audio?.suspend().catch(() => {});
    try {
      localStorage.setItem("kalikkalam.uriyadi.sound", enabled ? "on" : "off");
    } catch {}
  };

  // One quarter of a nonlinear pendulum orbit, integrated at a fixed step.
  // Reflect this table through the four quadrants to sample any timestamp,
  // including an input between frames. No missed passes on a slow phone.
  function swingTable(maxAngle) {
    const samples = [maxAngle],
      step = 1 / 240;
    let a = maxAngle,
      v = 0;
    while (a > 0) {
      v -= (Math.sin(a) * step) / 2;
      a += v * step;
      v -= (Math.sin(a) * step) / 2;
      samples.push(Math.max(0, a));
    }
    return (phase) => {
      const u = (phase % 1) * 4;
      const n = u < 2 ? u : 4 - u;
      const index = (n < 1 ? n : 2 - n) * (samples.length - 1);
      const i = Math.floor(index),
        k = index - i;
      return (n > 1 ? 1 : -1) * (samples[i] * (1 - k) + (samples[i + 1] ?? 0) * k);
    };
  }
  const rounds = [
    { period: 3.55, tolerance: 0.96, tip: ["Learn the swing", "ചലനം ശ്രദ്ധിക്കൂ"] },
    { period: 2.8, tolerance: 0.84, tip: ["Faster swing", "വേഗം കൂടുന്നു"] },
    { period: 2.46, tolerance: 0.77, tip: ["Watch the lift", "കലം ഉയരുന്നത് ശ്രദ്ധിക്കൂ"] },
  ];
  const training = { period: 4.25, tolerance: 1.04 };
  let court,
    dims,
    orbit,
    mode = "ready",
    attempt = 0,
    results = [],
    event = null;
  let start = 0,
    pausedAt = null,
    frame,
    dialogMode = "",
    score = 0;
  const time = () => ((pausedAt ?? performance.now()) - start) / 1000;
  const config = () => (mode === "round" ? rounds[attempt] : training);
  const active = () => mode !== "ready";
  function resize() {
    dims = court.resize();
    const span = Math.min(dims.w * 0.298, dims.r * 2.87);
    orbit = swingTable(Math.asin(span / (dims.cy + dims.h * 0.18)));
    if (pausedAt !== null) draw();
  }
  function pose(t) {
    const { r, h, cx, cy } = dims;
    const cfg = config();
    const phase = (t / cfg.period) % 1;
    const side = attempt % 2 ? -1 : 1;
    const angle = side * orbit(phase);
    const lift = attempt === 2 ? smooth((phase - 0.108) / 0.09) * (1 - smooth((phase - 0.316) / 0.105)) : 0;
    const warning = attempt === 2 && phase > 0.043 && phase < 0.108;
    // The helper briefly tightens the rope before lifting the last pot.
    const twitch = warning ? Math.sin(((phase - 0.043) / 0.065) * Math.PI) * 0.1 : 0;
    const length = cy + h * 0.18 - (lift * 1.31 + twitch) * r;
    const x = length * Math.sin(angle);
    const y = length * Math.cos(angle) - h * 0.18;
    const dx = x / r,
      dy = (y - cy) / r;
    const distance = Math.hypot(dx, dy);
    const velocity =
      (side * (orbit(phase + 0.0001) - orbit(phase)) * length * Math.cos(angle)) / (r * 0.0001 * cfg.period);
    return {
      x: cx + x,
      y,
      dx,
      dy,
      angle: -angle,
      lift,
      warning,
      velocity,
      distance,
      inside: distance <= cfg.tolerance,
      early: dx * velocity < 0,
      raised: lift > 0.58,
    };
  }
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  function classify(p) {
    if (p.inside) {
      const perfect = p.distance < 0.345;
      return {
        hit: true,
        points: perfect ? 2 : 1,
        perfect,
        label: perfect ? tr("Perfect!", "ഗംഭീരം!") : tr("Smashed!", "പൊട്ടി!"),
      };
    }
    const high = p.raised;
    return {
      hit: false,
      points: 0,
      graze: !high && p.distance < 1.16,
      label: high
        ? tr("Too high", "വളരെ ഉയരത്തിൽ")
        : p.early
          ? tr("Too early", "നേരത്തെയായി")
          : tr("Too late", "വൈകിപ്പോയി"),
    };
  }
  const show = (selector, visible) => ($(selector).hidden = !visible);
  function hud() {
    const practice = mode === "practice";
    $("#count").textContent = practice
      ? tr("Practice", "പരിശീലനം")
      : tr("Swing ", "അടി ") + (attempt + 1) + "/3";
    $("#marks").innerHTML = practice
      ? ""
      : rounds
          .map((_, i) => {
            const res = results[i];
            return (
              '<span class="' +
              (res ? (res.hit ? "hit" : "miss") : i === attempt ? "now" : "") +
              '">' +
              (res ? (res.hit ? "✓" : "×") : i + 1) +
              "</span>"
            );
          })
          .join("");
    $("#keys").textContent = coarse.matches
      ? tr("Tap anywhere to strike", "അടിക്കാൻ സ്ക്രീനിൽ തൊടൂ")
      : tr("Click anywhere or press Space", "ക്ലിക്ക് ചെയ്യുക അല്ലെങ്കിൽ Space അമർത്തുക");
    $("#record").textContent = best ? tr("Best score · ", "മികച്ച സ്കോർ · ") + best + "/6" : "";
  }
  function begin(next) {
    if (next !== "ready") unlock();
    cancelAnimationFrame(frame);
    if (sheet.open) sheet.close();
    mode = next;
    attempt = score = 0;
    results = [];
    event = null;
    pausedAt = null;
    call.textContent = "";
    $("#court").dataset.mode = mode;
    show("#welcome", !active());
    show("#play", active());
    show("#hud", active());
    show("#pause", active());
    show("#challenge", mode === "practice");
    strike.setAttribute("aria-disabled", "false");
    hud();
    start = performance.now();
    loop();
  }
  function swing(stamp) {
    if (!active() || event || sheet.open || pausedAt !== null) return;
    // Pointer and keyboard timestamps share the high-resolution clock on
    // modern browsers. Ignore an epoch-based stamp on older WebKit.
    const now = performance.now();
    const t = stamp >= start && stamp <= now ? (stamp - start) / 1000 : time();
    if (t < 0.32) return;
    const p = pose(t),
      result = classify(p);
    event = {
      at: t,
      p,
      result,
      particles: result.hit ? court.shatter() : null,
      reported: false,
    };
    unlock();
    playSound(result.hit, result.graze);
    strike.setAttribute("aria-disabled", "true");
    strike.classList.remove("aligned");
  }
  function report() {
    const result = event.result;
    event.reported = true;
    if (mode === "round") {
      results.push(result);
      score += result.points;
      hud();
    }
    call.textContent = result.label;
    if (!reduced.matches)
      call.animate?.(
        [
          { opacity: 0, transform: "scale(.78)" },
          { opacity: 1, transform: "scale(1.1)", offset: 0.43 },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 290 },
      );
  }
  function draw() {
    const t = time(),
      age = event ? t - event.at : 10;
    // Hold the launch position during the 104 ms it takes the stick to arrive, then let a missed pot keep swinging.
    const p = pose(event ? t - Math.min(age, 0.104) : t);
    if (event && age >= 0.104 && !event.reported) report();
    if (event?.result.hit) {
      // Brief hit-stop locks the artwork to the exact input position.
      Object.assign(p, event.p, { x: dims.cx + event.p.dx * dims.r, y: dims.cy + event.p.dy * dims.r });
    }
    const changeover = event ? smooth((age - 0.89) / 0.38) : 1 - smooth(t / 0.31);
    if (!reduced.matches && active()) p.y -= (dims.h * 0.59 + dims.r) * changeover;
    court.render({ p, t, active: active(), age, result: event?.result, particles: event?.particles });
    if (!active()) return;
    const aligned = !event && t >= 0.32 && p.inside;
    const disabled = Boolean(event) || t < 0.32;
    if (strike.ariaDisabled !== String(disabled)) strike.ariaDisabled = String(disabled);
    if (strike.classList.contains("aligned") !== aligned) strike.classList.toggle("aligned", aligned);
    const status = event
      ? event.result.hit
        ? event.result.perfect
          ? tr("Clean hit · +2", "കൃത്യമായ അടി · +2")
          : tr("Pot broken · +1", "കലം പൊട്ടി · +1")
        : event.p.raised
          ? tr("Wait for the low pass", "കലം താഴുന്നതുവരെ കാത്തിരിക്കൂ")
          : tr("Aim for the centre", "നടുവിൽ ലക്ഷ്യം വയ്ക്കൂ")
      : p.warning || p.raised
        ? tr("Rope lifting · wait", "കലം ഉയരുന്നു · കാത്തിരിക്കൂ")
        : mode === "practice"
          ? tr("Practice · unlimited swings", "പരിശീലനം · എത്ര തവണയും അടിക്കാം")
          : config().tip[ml ? 1 : 0];
    if (tip.textContent !== status) tip.textContent = status;
    if (event && age > 1.29 && pausedAt === null) {
      if (mode === "round" && attempt === 2) {
        finish();
        return;
      }
      attempt = mode === "practice" ? 0 : attempt + 1;
      start = performance.now();
      event = null;
      call.textContent = "";
      strike.setAttribute("aria-disabled", "false");
      hud();
    }
  }
  function loop() {
    draw();
    if (pausedAt === null) frame = requestAnimationFrame(loop);
  }
  function dialog(kind) {
    if (sheet.open) return;
    pausedAt = performance.now();
    cancelAnimationFrame(frame);
    dialogMode = kind;
    const done = kind === "results",
      help = kind === "help";
    const hits = results.filter((r) => r.hit).length;
    const perfect = results.filter((r) => r.perfect).length;
    $("#eyebrow").textContent = done ? tr("Final score", "ആകെ സ്കോർ") : tr("Uriyadi", "ഉറിയടി");
    $("#heading").textContent = done
      ? score + " / 6"
      : help
        ? tr("How to play", "കളിക്കുന്ന വിധം")
        : tr("Paused", "ഇടവേള");
    $("#message").innerHTML = done
      ? tr(
          hits + " of 3 pots smashed · " + perfect + " perfect",
          "3 ൽ " + hits + " കലം പൊട്ടി · " + perfect + " കൃത്യമായി",
        ) +
        "<strong>" +
        tr("Best score · ", "മികച്ച സ്കോർ · ") +
        best +
        "/6</strong>"
      : help
        ? tr(
            "Tap anywhere or press Space as the pot crosses the gold ring. Each swing uses one try. On the last swing, watch the rope and wait for the pot to drop. Practice gives you unlimited slow swings.",
            "കലം സ്വർണവട്ടത്തിലെത്തുമ്പോൾ സ്ക്രീനിൽ തൊടുക അല്ലെങ്കിൽ Space അമർത്തുക. ആകെ മൂന്ന് അവസരം. അവസാന അടിയിൽ കലം താഴുന്നതുവരെ കാത്തിരിക്കുക. പരിശീലനത്തിൽ പതുക്കെ എത്ര തവണയും അടിക്കാം.",
          ) +
          "<strong>" +
          tr("Break a pot for 1 point. Hit the centre for 2.", "കലം പൊട്ടിച്ചാൽ 1 പോയിന്റ്. നടുവിൽ അടിച്ചാൽ 2.") +
          "</strong>"
        : tr("Your swing is on hold.", "കളി നിർത്തിവച്ചിരിക്കുന്നു.");
    if (done) {
      const badges = document.createElement("div");
      badges.className = "badges";
      for (const result of results) {
        const badge = new Image();
        badge.src = image.src;
        badge.alt = "";
        if (!result.hit) badge.className = "missed";
        badges.append(badge);
      }
      $("#message").prepend(badges);
    }
    $("#resume").textContent = done
      ? tr("Play again", "വീണ്ടും കളിക്കൂ")
      : help
        ? tr("Got it", "ശരി")
        : tr("Resume", "തുടരാം");
    $("#restart").textContent = done ? tr("Practice", "പരിശീലനം") : tr("Restart", "ആദ്യം മുതൽ");
    show("#restart", !help);
    sheet.showModal();
  }
  function finish() {
    if (score > best) {
      best = score;
      try {
        localStorage.setItem("kalikkalam.uriyadi.best", String(best));
      } catch {}
    }
    dialog("results");
  }
  function resume() {
    if (dialogMode === "results") {
      begin("round");
      return;
    }
    start += performance.now() - pausedAt;
    pausedAt = null;
    sheet.close();
    if (active()) strike.focus({ preventScroll: true });
    loop();
  }
  $("#resume").onclick = resume;
  $("#restart").onclick = () => begin(dialogMode === "results" ? "practice" : mode);
  sheet.oncancel = (e) => {
    e.preventDefault();
    if (dialogMode === "results") begin("ready");
    else resume();
  };
  $("#help").onclick = () => {
    if (court) dialog("help");
  };
  $("#pause").onclick = () => dialog("pause");
  $("#start").onclick = $("#challenge").onclick = () => begin("round");
  $("#train").onclick = () => begin("practice");
  // Pointer-down timestamps avoid waiting for click synthesis on touch screens.
  $("#court").addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest("a,button:not(#strike)")) return;
    if (active()) {
      e.preventDefault();
      swing(e.timeStamp);
    }
  });
  strike.onclick = (e) => {
    if (!e.detail) swing(e.timeStamp);
  };
  document.addEventListener("keydown", (e) => {
    if (sheet.open || e.repeat || !active()) return;
    if (e.code === "Escape") {
      e.preventDefault();
      dialog("pause");
    }
    if (e.code === "Space" && (!e.target.closest("button,a") || e.target === strike)) {
      e.preventDefault();
      swing(e.timeStamp);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && active() && !sheet.open) dialog("pause");
  });
  const image = new Image();
  image.src = "assets/uriyadi.webp";
  Promise.all([image.decode(), $(".yard").decode()])
    .then(() => {
      court = (window.gameStage || createCourt)($("#action"), image, reduced);
      resize();
      window.addEventListener("resize", resize);
      $("#start").disabled = $("#train").disabled = false;
      begin("ready");
    })
    .catch((err) => {
      console.error(err);
      $("#failure").textContent = tr(
        "The courtyard could not load. Reload to try again.",
        "കളിസ്ഥലം ലഭ്യമല്ല. വീണ്ടും ലോഡ് ചെയ്യുക.",
      );
      show("#failure", true);
    });
})();
