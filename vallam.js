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
      dial.focus({ preventScroll: true });
    };
    dialog(
      "pause",
      tr("Paused", "ഇടവേള"),
      tr("Tap when the white dot enters the gold arc.", "വെളുത്ത പുള്ളി സ്വർണനിറത്തിൽ എത്തുമ്പോൾ തൊടുക."),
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
        "Tap Row or press Space when the white dot crosses the gold arc. Land three strokes in four seconds. A hit moves your boat 4 m, the middle scores 5 m and finishing early adds bonus metres.\n\nIn rooms, each crew sends one rower at a time. Seats rotate together. After 12 turns, the boat that travels farther wins.",
        "വെളുത്ത പുള്ളി സ്വർണനിറത്തിൽ എത്തുമ്പോൾ തുഴയൂ ബട്ടൺ തൊടുക അല്ലെങ്കിൽ Space അമർത്തുക. നാല് സെക്കൻഡിൽ മൂന്ന് തവണ തുഴയണം. ഓരോ തവണയും 4 മീറ്റർ, നടുവിൽ 5 മീറ്റർ. നേരത്തെ പൂർത്തിയാക്കിയാൽ ബോണസ്.\n\nരണ്ട് ടീമിലെയും അംഗങ്ങൾ മാറിമാറി തുഴയണം. 12 ഊഴത്തിന് ശേഷം കൂടുതൽ ദൂരം പോയ ടീം ജയിക്കും.",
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
  function feedback(hit) {
    if (room && members().length > 1 && race.turn < R.turns - 1) {
      text("#gain", hit.points ? "+" + metre(hit.points) : tr("Miss", "തെറ്റി"));
      return;
    }
    text("#gain", hit.points ? "+" + metre(hit.points) : tr("Miss", "തെറ്റി"));
    text(
      "#next",
      !hit.points
        ? tr("Wait for gold", "സ്വർണനിറം നോക്കൂ")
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
          ? tr("Tap on gold", "മഞ്ഞയിൽ തൊടൂ")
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
    dial.classList.toggle("done", l.hits === 3);
    dial.classList.toggle("watch", !me);
    text("#label", l.hits === 3 ? "✓" : !me ? tr("Watch", "കാണൂ") : tr("Row", "തുഴയൂ"));
    dial.setAttribute("aria-disabled", String(!me || l.hits === 3));
    target.style.transform = "rotate(" + ((R.target(race, l.hits) - R.windowSize) * 360 - 90) + "deg)";
    pips.forEach((p, j) => p.classList.toggle("on", j < l.hits));
  }
  target.setAttribute("stroke-dasharray", R.windowSize * 2 + " 1");
  function stroke(stamp) {
    if (!race || race.done || sheet.open || !active()) return;
    if (room) {
      send({ type: "stroke", turn: race.turn });
      return;
    }
    const result = R.stroke(race, 0, race.turn, stamp > 0 && stamp <= clock() ? stamp : now());
    if (result) {
      update();
      feedback(result);
    }
  }
  dial.onpointerdown = (e) => {
    if (e.isPrimary && e.button === 0) {
      e.preventDefault();
      stroke(e.timeStamp);
    }
  };
  dial.onclick = (e) => {
    if (!e.detail) stroke(e.timeStamp);
  };
  document.addEventListener("keydown", (e) => {
    if (!race || sheet.open || e.repeat) return;
    if (e.code === "Escape") {
      if (room) $("#exit").click();
      else pause();
    }
    if (e.code === "Space" && (!e.target.closest("button,a") || e.target === dial)) {
      e.preventDefault();
      stroke(e.timeStamp);
    }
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
        R.stroke(race, 1, race.turn, race.start + race.turn * R.duration + bot.shift());
        text("#blue", metre(race.lanes[1].metres));
      }
    }
    const elapsed = R.elapsed(race, t);
    text("#countdown", elapsed < 0 ? String(Math.min(3, Math.ceil(-elapsed / 1000))) : "");
    const a = (Math.max(0, elapsed) / R.lap) % 1;
    const l = race.lanes[team()],
      diff = Math.abs(R.target(race, l.hits) - a);
    dial.classList.toggle(
      "hot",
      elapsed >= 0 && elapsed < R.duration && l.hits < 3 && Math.min(diff, 1 - diff) <= R.windowSize,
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
      art = (window.gameStage || backwaters)($("canvas"), photo, matchMedia("(prefers-reduced-motion:reduce)"));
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
