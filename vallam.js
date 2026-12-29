(() => {
  const $ = (s) => document.querySelector(s),
    R = Rowing;
  function read(k, store = "localStorage") {
    try {
      return window[store].getItem("kalikkalam." + k);
    } catch {}
  }
  function save(k, v, store = "localStorage") {
    try {
      window[store].setItem("kalikkalam." + k, v);
    } catch {}
  }
  const ml = new URLSearchParams(location.search).get("lang") === "ml" || read("language") === "ml";
  const tr = (a, b) => (ml ? b : a);
  if (ml) {
    document.documentElement.lang = "ml";
    document.title = "വള്ളംകളി · കളിക്കളം";
    document.querySelectorAll("[data-ml]").forEach((e) => (e.textContent = e.dataset.ml));
    document.querySelectorAll("[data-label]").forEach((e) => e.setAttribute("aria-label", e.dataset.label));
  }
  // Decorative motion is independent of race timing and pauses in rooms.
  const garden = $(".garden");
  const blades = Array.from({ length: 16 }, (_, i) => {
    const f = i / 16;
    return `<g transform="translate(${9 + 145 * f + 115 * f * f} ${236 - 376 * f + 151 * f * f}) rotate(${-67 + f * 54}) scale(${1.15 - f * 0.72})"><path d="M0 0Q54 -63 133 -72Q53 -44 0 0M0 0Q76 19 112 100Q71 45 0 0"/></g>`;
  }).join("");
  const palm = `<svg viewBox="0 0 300 240"><path d="M6 241 Q82 46 276 10 Q79 57 10 243Z"/>${blades}</svg>`;
  garden.innerHTML = palm + palm;
  for (let i = 0; i < 13; i++) {
    const piece = document.createElement("i");
    piece.style.cssText = `--x:${(3 + i * 38) % 98}%;--duration:${18 + ((i * 7) % 13)}s;--delay:-${(i * 11) % 23}s;--size:${10 + (i % 4) * 3}px`;
    garden.append(piece);
  }
  const motion = $("#motion");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  function leaves(off) {
    garden.classList.toggle("still", off);
    motion.setAttribute(
      "aria-label",
      off ? tr("Resume falling leaves", "ഇലകൾ ചലിപ്പിക്കുക") : tr("Pause falling leaves", "ഇലകൾ നിർത്തുക"),
    );
    motion.querySelector("path").setAttribute("d", off ? "M7 4l12 8-12 8Z" : "M7 5h3v14H7zM14 5h3v14h-3z");
  }
  leaves(preference.matches || read("leaves") === "off");
  preference.addEventListener("change", () => leaves(preference.matches));
  motion.onclick = () => {
    const off = !garden.classList.contains("still");
    leaves(off);
    save("leaves", off ? "off" : "on");
  };
  // A small racing pennant, polished wooden hull and oars for each crew.
  document.querySelectorAll(".pair label").forEach((el) =>
    el.insertAdjacentHTML(
      "afterbegin",
      `<svg class="boat" aria-hidden="true" viewBox="0 0 125 58">
  <path d="M25 38V4" stroke="#895526" stroke-width="2"/><path fill="currentColor" d="M26 5Q35 2 41 6T57 7L50 13L56 20Q43 23 38 19T26 19Z"/>
  <circle cx="25" cy="3" r="2.4" fill="#d8a33d"/>
  <path fill="#513022" d="M6 15Q20 42 118 30Q104 46 42 43Q16 41 6 15"/>
  <path d="M8 20Q34 45 112 33" fill="none" stroke="#ffbe51" stroke-width="2"/>
  <path d="M42 42Q52 24 101 32L110 30Q61 40 42 42" fill="currentColor"/>
  <path d="M46 27L34 45M60 28L48 46M74 28L62 46M88 27L76 45M102 26L90 44" stroke="#aa6426" stroke-width="2.7" stroke-linecap="round"/>
  <path d="M19 47Q24 45 41 47T85 46L118 46M46 52H84" fill="none" stroke="#608e83" opacity=".7" stroke-width="2" stroke-linecap="round"/></svg>`,
    ),
  );
  let soloTeam = Number(read("soloCrew") === "1");
  const crews = document.querySelectorAll('[name="crew"]');
  crews[soloTeam].checked = true;
  crews.forEach(
    (radio, i) =>
      (radio.onchange = () => {
        soloTeam = i;
        save("soloCrew", String(i));
      }),
  );
  const names = [tr("Red", "ചുവപ്പ്"), tr("Blue", "നീല")];
  const sheet = $("#sheet"),
    dial = $("#row"),
    target = $("#target"),
    marker = $("#hand"),
    bar = $("#time");
  const pips = Array.from(document.querySelectorAll("#pips i"));
  const text = (id, s) => {
    const el = $(id);
    if (el.textContent !== s) el.textContent = s;
  };
  const show = (id, v) => ($(id).hidden = !v);
  const clock = () => performance.now();
  let art,
    race = null,
    paused = null,
    bot = [],
    room = null,
    seat = null,
    socket,
    offset = 0,
    delay = Infinity,
    page = "",
    cancel,
    latest = -1,
    retry,
    attempts = 0;
  const team = () => room?.members.find((p) => p.id === seat.id)?.team ?? soloTeam;
  const members = () => room?.members.filter((p) => p.team === team()) || [];
  const active = () => !room || members()[race.turn % members().length]?.id === seat.id;
  const mine = () => room?.host === seat?.id;
  const now = () => paused ?? clock() + offset;
  const metre = (n) => n + tr(" m", " മീ");
  function close() {
    sheet.close();
    page = "";
  }
  function dialog(id, title, body, buttons, back) {
    page = id;
    cancel = back;
    text("#title", title);
    text("#body", body);
    text("#error", "");
    sheet.dataset.page = id;
    text("#notice", "");
    show("#summary", id === "finish");
    text("#overline", id === "lobby" ? tr("Room code", "റൂം കോഡ്") : tr("Vallam Kali", "വള്ളംകളി"));
    show("#roster", id === "lobby");
    $("#buttons").replaceChildren(
      ...buttons.map(([label, fn, off], i) => {
        const b = document.createElement("button");
        b.textContent = label;
        b.onclick = fn;
        b.disabled = !!off;
        if (!i) b.className = "gold";
        return b;
      }),
    );
    if (!sheet.open) sheet.showModal();
  }
  sheet.oncancel = (e) => {
    e.preventDefault();
    cancel?.();
  };
  function screen() {
    show("#menu", !race);
    show("#game", !!race);
    show("#pause", race && !room);
    show("header", !!race);
    show("#exit", race && room);
    $("#lake").classList.toggle("racing", !!race);
  }
  function home() {
    clearTimeout(retry);
    if (socket) {
      send({ type: "leave" });
      socket.close();
      socket = null;
    }
    save("seat", "", "sessionStorage");
    room = seat = race = paused = null;
    offset = 0;
    latest = -1;
    attempts = 0;
    close();
    screen();
  }
  const back = tr("Back", "തിരികെ"),
    leave = tr("Leave room", "റൂം വിടാം"),
    again = tr("Race again", "വീണ്ടും കളിക്കാം");
  function start() {
    close();
    latest = -1;
    paused = null;
    race = R.start(clock());
    bot = R.opponent(race);
    screen();
    update();
  }
  function pause() {
    if (!race || room || sheet.open) return;
    paused = now();
    const resume = () => {
      race.start += clock() - paused;
      paused = null;
      close();
      keys[0].focus({ preventScroll: true });
    };
    dialog(
      "pause",
      tr("Paused", "ഇടവേള"),
      instruction(),
      [
        [tr("Resume", "തുടരാം"), resume],
        [again, start],
        [back, home],
      ],
      resume,
    );
  }
  $("#help").onclick = () => {
    dialog("help", tr("How to row", "തുഴയുന്ന വിധം"), "", [[tr("Got it", "ശരി"), close]], close);
    const steps = [
      [
        "K",
        tr("Letters", "അക്ഷരങ്ങൾ"),
        tr(
          "Press the letter shown when the dot reaches gold. Use your keyboard or tap the matching key.",
          "പുള്ളി മഞ്ഞയിൽ എത്തുമ്പോൾ കാണുന്ന അക്ഷരം കീബോർഡിലോ സ്ക്രീനിലോ അമർത്തൂ.",
        ),
      ],
      [
        "↑",
        tr("Quick arrows", "അമ്പുകൾ"),
        tr(
          "Match the arrow right away. Swipe across the water, tap a button or use the arrow keys.",
          "അമ്പിന്റെ ദിശയിൽ ഉടൻ സ്വൈപ്പ് ചെയ്യൂ അല്ലെങ്കിൽ അതേ അമ്പ് അമർത്തൂ.",
        ),
      ],
      [
        "◷",
        tr("Rhythm", "താളം"),
        tr(
          "Match the direction as the dot crosses gold. A miss costs time.",
          "പുള്ളി മഞ്ഞയിൽ എത്തുമ്പോൾ അമ്പിന്റെ ദിശയിൽ സ്വൈപ്പ് ചെയ്യൂ അല്ലെങ്കിൽ അതേ അമ്പ് അമർത്തൂ.",
        ),
      ],
    ];
    for (const [glyph, name, description] of steps) {
      const item = document.createElement("div");
      item.innerHTML = `<i>${glyph}</i><strong>${name}</strong><span>${description}</span>`;
      $("#body").append(item);
    }
    const rules = document.createElement("p");
    rules.textContent = tr(
      "Take three strokes in four seconds. Each hit earns 4 m, a perfect one 5 m. Finish early for a bonus. Crews rotate for 12 turns.",
      "നാല് സെക്കൻഡിൽ മൂന്ന് തവണ തുഴയാം. ഓരോ തവണയും 4 മീറ്റർ, കൃത്യമായാൽ 5. നേരത്തേ തീർത്താൽ ബോണസ്. ആകെ 12 ഊഴം.",
    );
    $("#body").append(rules);
  };
  $("#solo").onclick = start;
  $("#pause").onclick = pause;
  $("#exit").onclick = () =>
    dialog(
      "exit",
      tr("Leave race?", "മത്സരം വിടണോ?"),
      tr("Leaving ends the race for both crews.", "രണ്ടു ടീമുകളുടെയും മത്സരം അവസാനിക്കും."),
      [
        [tr("Keep racing", "തുടരാം"), close],
        [leave, home],
      ],
      close,
    );
  function finish() {
    const [a, b] = race.lanes,
      i = team(),
      us = race.lanes[i];
    const won = us.metres > race.lanes[1 - i].metres;
    const title =
      a.metres === b.metres
        ? tr("A draw!", "സമനില!")
        : won
          ? tr("Victory!", "വിജയം!")
          : names[1 - i] + tr(" wins", " ജയിച്ചു");
    const details = us.strokes + tr(" strokes", " തുഴ") + "   ·   " + us.perfect + tr(" perfect", " കൃത്യം");
    $("#summary").replaceChildren(
      ...race.lanes.map((lane, crew) => {
        const box = document.createElement("div");
        box.classList.toggle("winner", lane.metres > race.lanes[1 - crew].metres);
        box.innerHTML = `<span>${names[crew]}${crew === i ? tr(" · You", " · നിങ്ങൾ") : ""}</span><b>${metre(lane.metres)}</b>`;
        return box;
      }),
    );
    const buttons = !room
      ? [
          [again, start],
          [back, home],
        ]
      : mine()
        ? [
            [tr("Back to room", "റൂമിലേക്ക്"), () => send({ type: "lobby" })],
            [leave, home],
          ]
        : [[leave, home]];
    dialog("finish", title, details, buttons, room ? null : home);
  }
  const keys = Array.from(document.querySelectorAll("#choices button"));
  const arrows = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓" };
  const directions = {
    ArrowLeft: tr("Left", "ഇടത്"),
    ArrowUp: tr("Up", "മുകളിൽ"),
    ArrowDown: tr("Down", "താഴെ"),
    ArrowRight: tr("Right", "വലത്"),
  };
  const touch = matchMedia("(any-pointer: coarse)");
  function instruction() {
    switch (race.challenge.kind) {
      case "letters":
        const letter = race.challenge.prompts[race.lanes[team()].hits];
        return letter
          ? tr("Press " + letter + " on gold", "മഞ്ഞയിൽ " + letter + " അമർത്തൂ")
          : tr("Turn complete", "ഊഴം കഴിഞ്ഞു");
      case "arrows":
        return touch.matches
          ? tr("Swipe or tap now", "ഉടൻ സ്വൈപ്പ് ചെയ്യൂ")
          : tr("Match arrows fast", "വേഗം അമ്പ് അമർത്തൂ");
      default:
        return touch.matches
          ? tr("Swipe or tap on gold", "മഞ്ഞയിൽ സ്വൈപ്പ് ചെയ്യൂ")
          : tr("Match arrow on gold", "മഞ്ഞയിൽ അമ്പ് അമർത്തൂ");
    }
  }
  function updatePrompt(l, me) {
    const { kind, prompts, keys: options } = race.challenge;
    const done = l.hits === 3;
    const key = prompts[l.hits];
    const label = done ? "✓" : !me ? tr("Watch", "കാണൂ") : arrows[key] || key;
    $("#controls").dataset.kind = kind;
    $("#game").classList.toggle("swipe", kind !== "letters" && me && !done);
    keys.forEach((button, index) => {
      const choice = options[index];
      button.dataset.key = choice;
      button.disabled = !me || done;
      button.setAttribute("aria-label", directions[choice] || choice);
      button.setAttribute("aria-keyshortcuts", choice);
      const glyph = arrows[choice] || choice;
      if (button.textContent !== glyph) button.textContent = glyph;
    });
    dial.classList.toggle("done", done);
    dial.classList.toggle("watch", !me);
    const cue = directions[key] ? instruction() + " · " + directions[key] : instruction();
    dial.setAttribute("aria-label", me && !done ? cue : label);
    text("#label", label);
    target.style.transform = "rotate(" + ((R.target(race, l.hits) - R.windowSize) * 360 - 90) + "deg)";
    pips.forEach((p, j) => p.classList.toggle("on", j < l.hits));
  }
  function feedback(hit) {
    const wrong = hit.reason === "key";
    const miss = wrong ? tr("Wrong key", "കീ തെറ്റി") : tr("Miss", "തെറ്റി");
    text("#gain", hit.points ? "+" + metre(hit.points) : miss);
    if (room && members().length > 1 && race.turn < R.turns - 1) return;
    text(
      "#next",
      !hit.points
        ? wrong
          ? tr("Try again", "വീണ്ടും ശ്രമിക്കൂ")
          : tr("Wait for gold", "മഞ്ഞ വരട്ടെ")
        : race.lanes[team()].bonus
          ? tr("Speed bonus +", "ബോണസ് +") + race.lanes[team()].bonus
          : hit.perfect
            ? tr("Perfect!", "ഗംഭീരം!")
            : tr("Good stroke", "നന്നായി"),
    );
  }
  function update() {
    const i = team(),
      l = race.lanes[i],
      me = active(),
      list = members(),
      newTurn = latest !== race.turn;
    latest = race.turn;
    text("#turn", tr("Turn ", "ഊഴം ") + (race.turn + 1) + " / " + R.turns);
    document.querySelectorAll(".score").forEach((el, index) => el.classList.toggle("your-team", index === i));
    text("#red", metre(race.lanes[0].metres));
    text("#blue", metre(race.lanes[1].metres));
    text("#who", me ? tr("Your turn", "നിങ്ങളുടെ ഊഴം") : list[race.turn % list.length].name);
    text(
      "#hint",
      l.hits === 3
        ? tr("Turn complete", "ഊഴം കഴിഞ്ഞു")
        : me
          ? instruction()
          : list[race.turn % list.length].online
            ? tr("Rowing now", "തുഴയുന്നു")
            : tr("Offline", "ഓഫ്‌ലൈൻ"),
    );
    if (newTurn) {
      text("#gain", room ? names[i] : tr("You · ", "നിങ്ങൾ · ") + names[i]);
      text(
        "#next",
        list.length > 1 && race.turn < R.turns - 1
          ? tr("Next · ", "അടുത്തത് · ") + list[(race.turn + 1) % list.length].name
          : tr("3 strokes", "3 തവണ"),
      );
    }
    updatePrompt(l, me);
  }
  target.setAttribute("stroke-dasharray", R.windowSize * 2 + " 1");
  function stroke(stamp, key) {
    if (!race || race.done || sheet.open || !active() || !TurnChallenges.accepts(race.challenge, key)) return;
    const lane = race.lanes[team()];
    if (lane.hits >= 3 || R.elapsed(race, now()) < lane.ready) return;
    const btn = keys.find((b) => b.dataset.key === key);
    if (btn) {
      btn.classList.add("pressed");
      setTimeout(() => btn.classList.remove("pressed"), 140);
    }
    if (room) {
      send({ type: "stroke", turn: race.turn, step: lane.hits, key });
      return;
    }
    const result = R.stroke(race, soloTeam, race.turn, stamp > 0 && stamp <= clock() ? stamp : now(), key);
    if (result) {
      update();
      feedback(result);
    }
  }
  for (const button of keys) {
    const play = (e) => stroke(e.timeStamp, button.dataset.key);
    button.onpointerdown = (e) => {
      if (e.isPrimary && e.button === 0) {
        e.preventDefault();
        play(e);
      }
    };
    button.onclick = (e) => {
      if (!e.detail) play(e);
    };
  }
  // Commit as soon as a swipe crosses the threshold, not on release.
  // A gesture belongs to one prompt even across a network update or turn change.
  const game = $("#game");
  let swipe;
  game.addEventListener("pointerdown", (e) => {
    swipe = null;
    if (
      !game.classList.contains("swipe") ||
      !e.isPrimary ||
      e.button !== 0 ||
      e.target.closest("button") ||
      !race ||
      race.done
    )
      return;
    swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, turn: race.turn, step: race.lanes[team()].hits };
    game.setPointerCapture(e.pointerId);
  });
  function direction(e) {
    if (!swipe || swipe.id !== e.pointerId) return;
    const dx = e.clientX - swipe.x,
      dy = e.clientY - swipe.y;
    const x = Math.abs(dx),
      y = Math.abs(dy);
    if (Math.max(x, y) < 24 || Math.max(x, y) < 1.25 * Math.min(x, y)) return;
    const { turn, step } = swipe;
    swipe = null;
    if (!race || race.turn !== turn || race.lanes[team()].hits !== step) return;
    stroke(e.timeStamp, x > y ? (dx < 0 ? "ArrowLeft" : "ArrowRight") : dy < 0 ? "ArrowUp" : "ArrowDown");
  }
  game.addEventListener("pointermove", direction);
  game.addEventListener("pointerup", direction);
  game.addEventListener("lostpointercapture", () => {
    swipe = null;
  });
  game.addEventListener("pointercancel", () => {
    swipe = null;
  });
  document.addEventListener("keydown", (e) => {
    if (!race || sheet.open || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.repeat) {
      if (e.target.closest("#choices")) e.preventDefault();
      return;
    }
    if (e.key === "Escape") {
      if (room) $("#exit").click();
      else pause();
      return;
    }
    // Prevent Space from activating whichever choice retained keyboard focus.
    if (e.key === " " || e.code === "Space") {
      if (!e.target.closest("header, a")) e.preventDefault();
      return;
    }
    const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (!TurnChallenges.accepts(race.challenge, key)) return;
    e.preventDefault();
    stroke(e.timeStamp, key);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else sync();
  });
  function simulate() {
    const t = now();
    if (!room) {
      if (R.advance(race, t)) {
        if (race.done) {
          finish();
          return;
        }
        bot = R.opponent(race);
        update();
      }
      const opponent = 1 - soloTeam;
      while (bot.length && bot[0] <= R.elapsed(race, t)) {
        R.stroke(
          race,
          opponent,
          race.turn,
          race.start + race.turn * R.duration + bot.shift(),
          race.challenge.prompts[race.lanes[opponent].hits],
        );
        text(opponent ? "#blue" : "#red", metre(race.lanes[opponent].metres));
      }
    }
    const elapsed = R.elapsed(race, t);
    text("#countdown", elapsed < 0 ? String(Math.min(3, Math.ceil(-elapsed / 1000))) : "");
    const a = (Math.max(0, elapsed) / R.lap) % 1;
    const l = race.lanes[team()],
      diff = Math.abs(R.target(race, l.hits) - a);
    dial.classList.toggle("missed", elapsed >= 0 && elapsed < l.ready && l.missed);
    dial.classList.toggle(
      "hot",
      elapsed >= l.ready &&
        elapsed < R.duration &&
        l.hits < 3 &&
        (race.challenge.kind === "arrows" || Math.min(diff, 1 - diff) <= R.windowSize),
    );
    bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, 1 - elapsed / R.duration)) + ")";
    marker.style.transform = "rotate(" + a * 360 + "deg)";
  }
  function loop(ms) {
    requestAnimationFrame(loop);
    if (!race || (sheet.open && page !== "exit")) return;
    if (!race.done) simulate();
    art.frame(ms, race?.lanes);
  }
  const errors = {
    expired: tr("Room not found or your seat expired.", "റൂം കണ്ടെത്താനായില്ല."),
    full: tr("No free seats.", "ഒഴിവില്ല."),
    started: tr("Race underway. Wait for the lobby.", "മത്സരം തുടങ്ങി. കാത്തിരിക്കൂ."),
    wait: tr("Wait for equal crews and the host.", "ടീമുകളിൽ തുല്യ എണ്ണം വേണം."),
    name: tr("Enter your name.", "പേര് നൽകുക."),
    offline: tr("Room server unavailable. Solo still works.", "റൂം ലഭ്യമല്ല. ഒറ്റയ്ക്ക് കളിക്കാം."),
  };
  const modes = [$("#single"), $("#teams"), $("#join-mode")];
  let mode = 0;
  $("#name").value = read("player") || "";

  function selectMode(index) {
    mode = index;
    modes.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    show("#single-panel", !mode);
    show("#entry", !!mode);
    show("#room-field", mode === 2);
    show("#create", mode === 1);
    show("#join", mode === 2);
    $("#code").disabled = mode !== 2;
    text(
      "#room-tip",
      mode === 2
        ? tr("Use the five characters shared by your host.", "ലഭിച്ച അഞ്ചക്ഷര കോഡ് നൽകൂ.")
        : tr("Share your room code with up to five friends.", "അഞ്ച് സുഹൃത്തുക്കൾ വരെ കോഡ് നൽകി ചേരാം."),
    );
    $("#name").placeholder = mode === 2 ? tr("Name", "പേര്") : tr("Enter your name", "പേര് നൽകുക");
    text("#error", "");
    text("#format", mode ? tr("2–6 players", "2–6 പേർ") : tr("Against the computer", "കമ്പ്യൂട്ടറിനെതിരെ"));
  }
  modes.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (socket) home();
        selectMode(i);
      }),
  );
  function entry() {
    home();
    selectMode(mode || 2);
  }
  function enter(type) {
    const name = $("#name").value.trim(),
      key = $("#code").value.toUpperCase().trim();
    if (!name) {
      $("#name").focus();
      text("#error", errors.name);
      return;
    }
    if (type === "join" && !/^[A-Z2-9]{5}$/.test(key)) {
      $("#code").focus();
      text("#error", tr("Enter the five-character room code.", "അഞ്ചക്ഷര കോഡ് നൽകുക."));
      return;
    }
    save("player", name);
    connect({ type, name, key });
  }
  $("#entry").noValidate = true;
  $("#entry").onsubmit = (e) => {
    e.preventDefault();
    enter(mode === 2 ? "join" : "create");
  };
  $("#entry").oninput = () => text("#error", "");
  $("#switch").onclick = () => send({ type: "switch" });
  $("#copy").onclick = async () => {
    const key = room.key;
    try {
      await navigator.clipboard.writeText(key);
      text("#copy", tr("Copied!", "പകർത്തി!"));
    } catch {
      text("#copy", key);
    }
  };
  function lobby(aborted) {
    const crews = [0, 1].map((i) => room.members.filter((m) => m.team === i));
    const ready = crews[0].length === crews[1].length && room.members.every((m) => m.online);
    const prompt = !ready
      ? tr("Fill both crews equally to start.", "ഇരു ടീമിലും തുല്യ എണ്ണം വേണം.")
      : mine()
        ? tr("Ready to race.", "മത്സരത്തിന് തയ്യാർ.")
        : tr("Waiting for the host to start.", "മത്സരം തുടങ്ങാൻ കാത്തിരിക്കുന്നു.");
    const controls = mine()
      ? [
          [tr("Start race", "മത്സരം തുടങ്ങാം"), () => send({ type: "start" }), !ready],
          [leave, home],
        ]
      : [[leave, home]];
    dialog("lobby", room.key, prompt, controls, null);
    if (aborted) text("#notice", tr("A rower left. Race cancelled.", "ഒരാൾ പോയതിനാൽ മത്സരം നിർത്തി."));
    text("#copy", tr("Copy room code", "കോഡ് പകർത്താം"));
    $("#switch").disabled = crews[1 - team()].length >= 3;
    $("#crews").replaceChildren(
      ...crews.map((crew, i) => {
        const box = document.createElement("section"),
          head = document.createElement("strong");
        head.textContent = " " + names[i] + " · " + crew.length + "/3";
        head.prepend(document.createElement("i"));
        box.append(head);
        crew.forEach((m, j) => {
          const row = document.createElement("span");
          row.textContent =
            j +
            1 +
            ". " +
            (!m.online ? "… " : m.id === room.host ? "★ " : "") +
            m.name +
            (m.id === seat.id ? tr(" (you)", " (നിങ്ങൾ)") : "");
          if (m.id === seat.id) row.className = "mine";
          box.append(row);
        });
        for (let n = crew.length; n < 3; n++) {
          const free = document.createElement("span");
          free.className = "empty";
          free.textContent = tr("Open seat", "ഒഴിവുണ്ട്");
          box.append(free);
        }
        return box;
      }),
    );
  }
  function send(msg) {
    if (socket?.readyState === 1) socket.send(JSON.stringify(msg));
  }
  function sync() {
    send({ type: "sync", at: clock() });
  }
  setInterval(() => {
    delay = Infinity;
    sync();
  }, 8000);
  function connect(msg) {
    if (!/^https?:$/.test(location.protocol)) {
      text("#error", errors.offline);
      return;
    }
    if (socket) socket.close();
    const ws = (socket = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/race",
    ));
    text(sheet.open ? "#notice" : "#error", tr("Connecting…", "ബന്ധിപ്പിക്കുന്നു…"));
    ws.onopen = () => {
      if (socket !== ws) return;
      delay = Infinity;
      sync();
      send(msg);
      setTimeout(sync, 230);
    };
    ws.onmessage = (e) => {
      if (socket !== ws) return;
      const data = JSON.parse(e.data);
      if (data.type === "sync") {
        const ms = clock() - data.at;
        if (ms < delay) {
          delay = ms;
          offset = data.now + ms / 2 - clock();
        }
        return;
      }
      if (data.type === "error") {
        if (!seat || (msg.type === "resume" && page === "reconnect")) {
          entry();
        }
        text(sheet.open ? "#notice" : "#error", errors[data.error] || errors.offline);
        return;
      }
      if (data.type === "seat") {
        seat = data;
        attempts = 0;
        save("seat", JSON.stringify({ token: data.token, key: data.key }), "sessionStorage");
        return;
      }
      room = data;
      race = data.race;
      screen();
      if (!race) {
        latest = -1;
        lobby(data.aborted);
        return;
      }
      if (race.done) {
        finish();
        return;
      }
      if (page !== "exit" && sheet.open) close();
      update();
      if (data.stroke?.team === team()) feedback(data.stroke);
    };
    ws.onclose = () => {
      if (socket !== ws) return;
      socket = null;
      if (seat && attempts++ < 8) {
        dialog("reconnect", tr("Reconnecting…", "വീണ്ടും ചേരുന്നു…"), "", [[leave, home]], home);
        retry = setTimeout(() => connect({ type: "resume", key: seat.key, token: seat.token }), 1200);
      } else {
        entry();
        text("#error", errors.offline);
      }
    };
  }
  $("#teams").disabled = $("#join-mode").disabled = true;
  const photo = $("#shore");
  photo
    .decode()
    .then(() => {
      art = (window.gameStage || backwaters)(
        $("canvas"),
        photo,
        matchMedia("(prefers-reduced-motion:reduce)"),
      );
      window.addEventListener("resize", () => {
        art.resize();
        if (race) art.frame(clock(), race.lanes);
      });
      $("#solo").disabled = $("#teams").disabled = $("#join-mode").disabled = false;
      selectMode(0);
      requestAnimationFrame(loop);
      const saved = read("seat", "sessionStorage");
      if (saved) {
        const data = JSON.parse(saved);
        entry();
        connect({ ...data, type: "resume" });
      }
    })
    .catch((e) => {
      console.error(e);
      text("#menu p", tr("Reload to try again.", "വീണ്ടും ശ്രമിക്കുക."));
    });
})();
