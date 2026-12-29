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
  const team = () => room?.members.find((p) => p.id === seat.id)?.team ?? 0;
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
    show("#entry", id === "entry");
    show("#roster", id === "lobby");
    $("#buttons").replaceChildren(
      ...buttons.map(([label, fn, off], i) => {
        const b = document.createElement("button");
        b.textContent = label;
        b.onclick = fn;
        b.disabled = !!off;
        if (!i && id !== "entry") b.className = "gold";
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
    show("#help", !race);
    show("#exit", race && room);
    show("#home", !race);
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
  $("#help").onclick = () =>
    dialog(
      "help",
      tr("How to row", "തുഴയുന്ന വിധം"),
      tr(
        "Letters · Press the letter in the circle as the dot crosses gold. Use your keyboard or the four keys on screen.\n\nArrows · Swipe across the water, press an arrow key or tap the matching button as fast as you can.\n\nRhythm · Match the arrow as the dot crosses gold. Wrong moves cost time.\n\nEach rower gets three strokes in four seconds. Earn 4 m per hit, 5 m for a perfect one and a speed bonus for finishing early. Crews rotate for 12 turns.",
        "അക്ഷരങ്ങൾ · പുള്ളി മഞ്ഞയിൽ എത്തുമ്പോൾ വട്ടത്തിലെ അക്ഷരം കീബോർഡിലോ സ്ക്രീനിലോ അമർത്തൂ.\n\nഅമ്പുകൾ · അമ്പിന്റെ ദിശയിൽ ഉടൻ സ്വൈപ്പ് ചെയ്യൂ അല്ലെങ്കിൽ അതേ അമ്പ് അമർത്തൂ.\n\nതാളം · പുള്ളി മഞ്ഞയിൽ എത്തുമ്പോൾ അമ്പിന്റെ ദിശയിൽ സ്വൈപ്പ് ചെയ്യൂ അല്ലെങ്കിൽ അതേ അമ്പ് അമർത്തൂ. തെറ്റിയാൽ സമയം നഷ്ടമാകും.\n\nനാല് സെക്കൻഡിൽ മൂന്ന് തവണ തുഴയാം. ഓരോ തവണയും 4 മീറ്റർ, കൃത്യമായാൽ 5. നേരത്തേ തീർത്താൽ ബോണസ്. ആകെ 12 ഊഴം.",
      ),
      [[tr("Got it", "ശരി"), close]],
      close,
    );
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
    const details =
      names[0] +
      "  " +
      metre(a.metres) +
      "   ·   " +
      names[1] +
      "  " +
      metre(b.metres) +
      "\n" +
      names[i] +
      " · " +
      us.strokes +
      tr(us.strokes === 1 ? " stroke · " : " strokes · ", " തുഴ · ") +
      us.perfect +
      tr(" perfect", " കൃത്യം");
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
      text("#gain", room ? names[i] : tr("You · Red", "നിങ്ങൾ · ചുവപ്പ്"));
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
    const result = R.stroke(race, 0, race.turn, stamp > 0 && stamp <= clock() ? stamp : now(), key);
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
      while (bot.length && bot[0] <= R.elapsed(race, t)) {
        R.stroke(
          race,
          1,
          race.turn,
          race.start + race.turn * R.duration + bot.shift(),
          race.challenge.prompts[race.lanes[1].hits],
        );
        text("#blue", metre(race.lanes[1].metres));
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
    if (sheet.open && page !== "exit") return;
    if (race && !race.done) simulate();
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
  function entry() {
    home();
    dialog(
      "entry",
      tr("Team race", "ടീം മത്സരം"),
      tr(
        "Create a room or enter a shared code. Up to three rowers per crew.",
        "റൂം തുടങ്ങാം അല്ലെങ്കിൽ കോഡ് നൽകി ചേരാം. ടീമിൽ മൂന്ന് പേർ വരെ.",
      ),
      [[back, home]],
      home,
    );
    $("#name").value = read("player") || "";
  }
  $("#teams").onclick = entry;
  function enter(type) {
    const name = $("#name").value.trim(),
      key = $("#code").value.toUpperCase().trim();
    if (!name) {
      text("#error", errors.name);
      return;
    }
    if (type === "join" && !/^[A-Z2-9]{5}$/.test(key)) {
      text("#error", tr("Enter the five-character room code.", "അഞ്ചക്ഷര കോഡ് നൽകുക."));
      return;
    }
    save("player", name);
    connect({ type, name, key });
  }
  $("#entry").noValidate = true;
  $("#entry").onsubmit = (e) => {
    e.preventDefault();
    enter("join");
  };
  $("#create").onclick = () => enter("create");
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
    if (aborted) text("#error", tr("A rower left. Race cancelled.", "ഒരാൾ പോയതിനാൽ മത്സരം നിർത്തി."));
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
    text("#error", tr("Connecting…", "ബന്ധിപ്പിക്കുന്നു…"));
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
        text("#error", errors[data.error] || errors.offline);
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
        art.frame(clock(), race?.lanes);
      });
      $("#solo").disabled = $("#teams").disabled = false;
      art.frame(clock());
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
