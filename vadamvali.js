// A light canvas renderer keeps the referee and controls usable without WebGL.
window.tugFallback = (canvas) => {
  const c = canvas.getContext("2d");
  let w, h;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const d = Math.min(2, devicePixelRatio);
    canvas.width = w * d;
    canvas.height = h * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    return { w, h };
  }
  function render({ count, shift, forces, solo, turn, win }) {
    c.clearRect(0, 0, w, h);
    c.save();
    const scale = Math.min(w / (2.73 + 2.15 * count), h / (h < 490 ? 5.25 : 4.19));
    c.translate(w / 2, h * (h < 490 ? 0.57 : 0.605));
    c.scale(scale, -scale);
    function path(color, size, ...coords) {
      c.lineWidth = size;
      c.lineCap = "round";
      c.strokeStyle = color;
      c.beginPath();
      for (const [x, y] of coords) c.lineTo(x, y);
      c.stroke();
    }
    c.translate(-shift * (count === 1 ? 0.32 : 0.6), 0);
    for (const x of [-0.83, 0, 0.83]) path("#fff9d8", 0.03, [x, -0.13], [x, 0.12]);
    c.translate(shift * 0.83, 0);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < count; j++) {
        c.save();
        c.scale(i ? -1 : 1, 1);
        c.translate(-1.32 - j * 1.12, 0);
        const color = i ? "#026863" : "#c03818",
          skin = "#964d2c",
          head = -0.16 - 0.13 * forces[i];
        if (count > 1 && win === null && j === turn % count) {
          c.beginPath();
          c.moveTo(head - 0.13, 1.82);
          c.lineTo(head + 0.13, 1.82);
          c.lineTo(head, 1.65);
          c.closePath();
          c.fillStyle = "#ffd452";
          c.fill();
          c.strokeStyle = "#402009";
          c.lineWidth = 0.038;
          c.stroke();
        }
        for (const d of [-1, 1])
          path(skin, 0.125, [0, 0.74], [0.15 + d * 0.16, 0.43], [d * 0.33, 0.07], [d * 0.33 + 0.13, 0.07]);
        path("#ffedca", 0.4, [0, 0.61], [0, 0.72]);
        path(color, 0.31, [0, 0.84], [head, 1.13]);
        path(skin, 0.245, [head, 1.31], [head, 1.37]);
        path("#231615", 0.13, [head - 0.07, 1.45], [head + 0.07, 1.45]);
        path(solo && i ? "#ffc938" : color, 0.062, [head - 0.13, 1.42], [head + 0.12, 1.42]);
        path("#181412", 0.026, [head + 0.072, 1.35], [head + 0.084, 1.35]);
        path(skin, 0.134, [head, 1.15], [0.08, 0.88], [0.32, 0.94]);
        c.restore();
      }
    path("#673e20", 0.088, [-5, 0.94], [5, 0.94]);
    path("#efba63", 0.06, [-5, 0.95], [5, 0.95]);
    path("#ed2b13", 0.107, [0, 0.95], [0.04, 0.59]);
    c.restore();
  }
  return { render, resize };
};
(() => {
  const $ = (s) => document.querySelector(s),
    T = Tug,
    clock = () => performance.now();
  function read(key, session = false) {
    try {
      return (session ? sessionStorage : localStorage).getItem("kalikkalam." + key);
    } catch {}
  }
  function save(key, value, session = false) {
    try {
      (session ? sessionStorage : localStorage).setItem("kalikkalam." + key, value);
    } catch {}
  }
  const ml = new URLSearchParams(location.search).get("lang") === "ml" || read("language") === "ml";
  const tr = (a, b) => (ml ? b : a);
  if (ml) {
    document.documentElement.lang = "ml";
    document.title = "വടംവലി · കളിക്കളം";
    document.querySelectorAll("[data-ml]").forEach((el) => (el.textContent = el.dataset.ml));
  }
  const text = (selector, value) => {
    const node = $(selector);
    if (node.textContent !== value) node.textContent = value;
  };
  const show = (s, on) => ($(s).hidden = !on);
  const teams = [tr("Red", "ചുവപ്പ്"), tr("Teal", "പച്ച")];
  const back = tr("Back", "തിരികെ"),
    leave = tr("Leave room", "റൂം വിടാം"),
    again = tr("Play again", "വീണ്ടും കളിക്കാം");
  const errors = {
    expired: tr("Room not found or seat expired.", "റൂം കണ്ടെത്താനായില്ല."),
    name: tr("Enter your name.", "പേര് നൽകുക."),
    started: tr("Match in progress. Wait for the next match.", "മത്സരം തുടങ്ങി."),
    full: tr("No open seats.", "ഒഴിവില്ല."),
    wait: tr("Wait for equal teams and the host.", "ടീമുകളിൽ തുല്യ എണ്ണം വേണം."),
    offline: tr("Rooms need the game server. Solo play is available.", "റൂം ലഭ്യമല്ല. ഒറ്റയ്ക്ക് കളിക്കാം."),
  };
  const sheet = $("dialog"),
    buttons = $("#buttons"),
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let match,
    room,
    seat,
    socket,
    art,
    frame,
    paused = null,
    bot,
    mode = "create",
    retry,
    onBack,
    page = "",
    attempts = 0,
    offset = 0,
    delay = Infinity;
  let lastTurn = -1,
    feedbackUntil = 0;
  const impacts = [-10000, -10000];
  const now = () => paused ?? clock() + offset;
  const team = () => room?.members.find((p) => p.id === seat?.id)?.team ?? 0;
  const members = (i) => room?.members.filter((p) => p.team === i) || [];
  const player = (i) => {
    const list = members(i);
    return list[match.turn % list.length];
  };
  const mine = () => !room || seat.id === room.host;
  const playing = () => !room || player(team())?.id === seat.id;
  const label = (i) =>
    room ? teams[i] + (i === team() ? " ★" : "") : i ? tr("Maveli", "മാവേലി") : tr("You", "നിങ്ങൾ");
  function close() {
    sheet.close();
    page = "";
    onBack = null;
  }
  function dialog(id, title, body, actions, escape) {
    page = id;
    onBack = escape;
    text("#caption", id === "lobby" ? tr("Room code", "റൂം കോഡ്") : tr("Vadamvali", "വടംവലി"));
    text("#heading", title);
    text("#message", body);
    text("#notice", "");
    show("#entry", id === "entry");
    show("#roster", id === "lobby");
    buttons.replaceChildren(
      ...actions.map(([label, fn, off], i) => {
        const b = document.createElement("button");
        b.textContent = label;
        b.disabled = !!off;
        if (i === 0 && id === "entry") {
          b.type = "submit";
          b.setAttribute("form", "entry");
        } else b.onclick = fn;
        return b;
      }),
    );
    if (!sheet.open) sheet.showModal();
  }
  sheet.oncancel = (e) => {
    e.preventDefault();
    onBack?.();
  };
  $("#help").onclick = () =>
    dialog(
      "help",
      tr("How to pull", "കളിക്കുന്ന വിധം"),
      tr(
        "Match three prompts from left to right. Tap the keys, use your keyboard or swipe for arrows. When a timing bar appears, match each arrow as the marker crosses gold.\n\nFast, accurate pulls earn more power. Lead by 18 after at least three turns or lead after six turns to win a round. Win two rounds to take the match.\n\nIn a room, one pair pulls at a time. Teammates take turns in roster order.",
        "ഇടത്തുനിന്ന് വലത്തേക്ക് മൂന്ന് സൂചനകളും ക്രമത്തിൽ അമർത്തൂ. അമ്പിന് നേരെ സ്വൈപ്പ് ചെയ്യാം. ബാർ കാണുമ്പോൾ മഞ്ഞയിൽ എത്തുമ്പോൾ മാത്രം അമർത്തൂ.\n\nവേഗവും കൃത്യതയും കരുത്ത് കൂട്ടും. മൂന്ന് ഊഴത്തിന് ശേഷം 18 പോയിന്റ് മുന്നിലെത്തുകയോ ആറാം ഊഴം കഴിയുമ്പോൾ മുന്നിൽ നിൽക്കുകയോ ചെയ്താൽ റൗണ്ട് ജയിക്കാം. രണ്ട് റൗണ്ട് ജയിച്ചാൽ വിജയം.\n\nഇരു ടീമിൽ നിന്നും ഓരോരുത്തർ വീതം ഊഴമനുസരിച്ച് കളിക്കും.",
      ),
      [[tr("Got it", "ശരി"), close]],
      close,
    );
  function reset() {
    clearTimeout(retry);
    cancelAnimationFrame(frame);
    if (socket) {
      send({ type: "leave" });
      socket.close();
      socket = null;
    }
    save("tugSeat", "", true);
    match = room = seat = paused = null;
    attempts = offset = 0;
    lastTurn = -1;
    close();
    show("#arena", false);
    show("#menu", true);
  }
  function start() {
    paused = null;
    match = T.start(clock());
    bot = T.opponent(match);
    begin();
  }
  $("#solo").onclick = start;
  function pause() {
    if (!match || sheet.open) return;
    if (room) {
      dialog(
        "exit",
        tr("Leave match?", "മത്സരം വിടണോ?"),
        tr(
          "The match continues while you decide. Leaving ends it for both teams.",
          "മത്സരം തുടരുകയാണ്. പുറത്തുകടന്നാൽ മത്സരം അവസാനിക്കും.",
        ),
        [
          [tr("Keep playing", "തുടരാം"), close],
          [leave, reset],
        ],
        close,
      );
      return;
    }
    paused = clock();
    const resume = () => {
      match.start += clock() - paused;
      if (match.next) match.next += clock() - paused;
      paused = null;
      close();
      run();
    };
    dialog(
      "pause",
      tr("Paused", "ഇടവേള"),
      "",
      [
        [tr("Resume", "തുടരാം"), resume],
        [again, start],
        [back, reset],
      ],
      resume,
    );
  }
  $("#pause").onclick = pause;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !room) pause();
    if (!document.hidden) sync();
  });
  function finish() {
    cancelAnimationFrame(frame);
    const us = team(),
      a = match.wins[us],
      b = match.wins[1 - us];
    const title =
      a === b
        ? tr("A draw!", "സമനില!")
        : a > b
          ? tr("Victory!", "വിജയം!")
          : label(1 - us) + tr(" wins", " ജയിച്ചു");
    const l = match.lanes[us];
    const score =
      label(0) +
      "  " +
      match.wins[0] +
      " – " +
      match.wins[1] +
      "  " +
      label(1) +
      "\n" +
      l.total +
      tr(" pulls · ", " തവണ · ") +
      l.perfect +
      tr(" perfect", " കൃത്യം");
    dialog(
      "finish",
      title,
      score,
      !room
        ? [
            [again, start],
            [back, reset],
          ]
        : mine()
          ? [
              [tr("Back to room", "റൂമിലേക്ക്"), () => send({ type: "lobby" })],
              [leave, reset],
            ]
          : [[leave, reset]],
      room ? null : reset,
    );
  }
  // A room uses the same socket transport as Vallam Kali and a separate seat.
  function entry(kind) {
    mode = kind;
    const joining = mode === "join";
    const title = joining ? tr("Join room", "റൂമിൽ ചേരാം") : tr("Create room", "റൂം തുടങ്ങാം");
    show("#room-label", joining);
    $("#code").disabled = !joining;
    dialog(
      "entry",
      title,
      joining
        ? tr("Enter the five-character code from your host.", "അഞ്ചക്ഷര കോഡ് നൽകുക.")
        : tr("Share your room code with up to five friends.", "അഞ്ച് സുഹൃത്തുക്കൾ വരെ കോഡ് നൽകി ചേരാം."),
      [[title], [back, reset]],
      reset,
    );
  }
  $("#name").value = read("player") || "";
  $("#create").onclick = () => entry("create");
  $("#join").onclick = () => entry("join");
  $("#entry").oninput = () => text("#notice", "");
  $("#entry").onsubmit = (e) => {
    e.preventDefault();
    if (socket) return;
    const name = $("#name").value.trim(),
      key = $("#code").value.trim().toUpperCase();
    if (!name) {
      text("#notice", errors.name);
      $("#name").focus();
      return;
    }
    if (mode === "join" && !/^[A-HJ-NP-Z2-9]{5}$/.test(key)) {
      text("#notice", tr("Check the five-character code.", "കോഡ് പരിശോധിക്കുക."));
      $("#code").focus();
      return;
    }
    save("player", name);
    connect({ type: mode, name, key });
  };
  $("#copy").onclick = async () => {
    const key = room.key;
    try {
      await navigator.clipboard.writeText(key);
      text("#copy", tr("Copied!", "പകർത്തി!"));
    } catch {
      text("#copy", key);
    }
  };
  $("#switch").onclick = () => send({ type: "switch" });
  function lobby(aborted) {
    cancelAnimationFrame(frame);
    show("#arena", false);
    show("#menu", true);
    const ready = members(0).length === members(1).length && room.members.every((p) => p.online);
    const message = room.members.some((p) => !p.online)
      ? tr("Waiting for a player to reconnect.", "ഒരാൾ വീണ്ടും ചേരാൻ കാത്തിരിക്കുന്നു.")
      : !ready
        ? tr("Balance the teams to start.", "ടീമുകളിൽ തുല്യ എണ്ണം വേണം.")
        : mine()
          ? tr("Both teams are ready.", "ടീമുകൾ തയ്യാറാണ്.")
          : tr("Waiting for the host.", "ഹോസ്റ്റിനായി കാത്തിരിക്കുന്നു.");
    const actions = [[leave, reset]];
    if (mine()) actions.unshift([tr("Start match", "മത്സരം തുടങ്ങാം"), () => send({ type: "start" }), !ready]);
    dialog("lobby", room.key, message, actions);
    if (aborted) text("#notice", tr("A player left. Match cancelled.", "ഒരാൾ പോയതിനാൽ മത്സരം നിർത്തി."));
    text("#copy", tr("Copy code", "കോഡ് പകർത്തുക"));
    $("#switch").disabled = members(1 - team()).length >= 3;
    $("#teams").replaceChildren(
      ...teams.map((name, i) => {
        const box = document.createElement("section"),
          head = document.createElement("b"),
          list = members(i);
        head.textContent = name + " · " + list.length + "/3";
        box.append(head);
        for (let j = 0; j < 3; j++) {
          const row = document.createElement("span"),
            m = list[j];
          row.className = !m ? "free" : m.id === seat.id ? "self" : "";
          row.textContent = m
            ? j +
              1 +
              ". " +
              (!m.online ? "… " : m.id === room.host ? "★ " : "") +
              m.name +
              (m.id === seat.id ? tr(" (you)", " (നിങ്ങൾ)") : "")
            : tr("Open seat", "ഒഴിവുണ്ട്");
          box.append(row);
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
      text("#notice", errors.offline);
      return;
    }
    const ws = (socket = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/race",
    ));
    text("#notice", tr("Connecting…", "ബന്ധിപ്പിക്കുന്നു…"));
    ws.onopen = () => {
      if (socket === ws) {
        delay = Infinity;
        sync();
        send({ ...msg, game: "tug" });
        setTimeout(sync, 240);
      }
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
        if (!seat || page === "retry") {
          reset();
          entry(mode);
        }
        text("#notice", errors[data.error] || errors.offline);
        return;
      }
      if (data.type === "seat") {
        seat = data;
        attempts = 0;
        save("tugSeat", JSON.stringify({ key: seat.key, token: seat.token }), true);
        return;
      }
      if (data.type !== "state") return;
      const started = !match || page === "retry";
      room = data;
      match = data.race;
      if (!match) {
        lobby(data.aborted);
        return;
      }
      if (match.done) {
        finish();
        return;
      }
      if (started) begin();
      if (data.stroke) feedback(data.stroke.team, data.stroke);
      update();
    };
    ws.onclose = () => {
      if (socket !== ws) return;
      socket = null;
      if (seat && attempts++ < 8) {
        dialog("retry", tr("Reconnecting…", "വീണ്ടും ചേരുന്നു…"), "", [[leave, reset]], reset);
        retry = setTimeout(() => connect({ type: "resume", key: seat.key, token: seat.token }), 1150);
      } else {
        reset();
        entry(mode);
        text("#notice", errors.offline);
      }
    };
  }
  const buttonsForKeys = Array.from(document.querySelectorAll("#keys button"));
  const arrows = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };
  function glyph(k) {
    if (!arrows[k]) return k;
    const arrow = document.createElement("span");
    arrow.className = "direction " + k;
    arrow.textContent = arrows[k];
    return arrow;
  }
  const pauseIcon = "M8 5v14M16 5v14",
    exitIcon = "M10 5H4v14h6M9 12h12m-5-5 5 5-5 5";
  function begin() {
    close();
    show("#arena", true);
    show("#menu", false);
    $("#pause path").setAttribute("d", room ? exitIcon : pauseIcon);
    $("#pause").ariaLabel = room ? leave : tr("Pause", "ഇടവേള");
    if (!art) art = window.gameStage($("#tugCanvas"), null, reduced);
    art.resize();
    lastTurn = -1;
    impacts.fill(-1e5);
    update();
    run();
  }
  window.addEventListener("resize", () => {
    if (art && match && !$("#arena").hidden) {
      art.resize();
      paint();
    }
  });
  function feedback(i, result) {
    if (result.points) impacts[i] = now();
    if (i !== team()) return;
    feedbackUntil = now() + 660;
    $("#controls").classList.toggle("miss", !result.points);
    text(
      "#gain",
      result.points
        ? (result.perfect ? tr("Perfect ", "കൃത്യം ") : "") + "+" + result.points
        : result.reason === "key"
          ? tr("Wrong key", "തെറ്റി")
          : tr("Missed", "സമയം തെറ്റി"),
    );
  }
  function update() {
    const i = team(),
      l = match.lanes[i],
      me = playing(),
      c = match.challenge;
    const over = match.roundWinner !== null;
    if (lastTurn !== match.turn) {
      feedbackUntil = 0;
      lastTurn = match.turn;
      text("#turn", tr("Turn ", "ഊഴം ") + ((match.turn % T.turns) + 1) + " / " + T.turns);
      text("#round", tr("Round ", "റൗണ്ട് ") + (match.round + 1));
      text("#red", label(0));
      text("#teal", label(1));
      text("#who", me ? tr("Your turn", "കളിക്കൂ") : player(i).name);
    }
    for (const [idx, el] of Array.from(document.querySelectorAll(".team")).entries()) {
      text("#power" + idx, String(match.lanes[idx].force));
      el.querySelectorAll("i").forEach((dot, j) => dot.classList.toggle("won", j < match.wins[idx]));
    }
    $("#balance em").style.left = 50 + 49 * Math.max(-1, Math.min(1, T.lead(match) / T.limit)) + "%";
    const hint = over
      ? tr("Round complete", "റൗണ്ട് കഴിഞ്ഞു")
      : !me
        ? tr("Watching ", "കാണുന്നു · ") + player(0).name + " vs " + player(1).name
        : l.hits === 3
          ? tr("All three pulls complete", "മൂന്ന് തവണ വലിച്ചു")
          : c.kind === "rhythm"
            ? tr("Match each arrow on gold", "മഞ്ഞയിൽ അമ്പ് അമർത്തൂ")
            : c.kind === "letters"
              ? tr("Match the letters in order", "അക്ഷരങ്ങൾ ക്രമത്തിൽ അമർത്തൂ")
              : tr("Swipe or tap the arrows in order", "ക്രമത്തിൽ സ്വൈപ്പ് ചെയ്യൂ");
    text("#hint", hint);
    show("#rhythm", c.kind === "rhythm" && me && !over);
    $("#sequence").replaceChildren(
      ...c.prompts.map((k, j) => {
        const b = document.createElement("b");
        b.className = j < l.hits ? "hit" : j === l.hits ? "current" : "";
        b.append(j < l.hits ? "✓" : glyph(k));
        return b;
      }),
    );
    buttonsForKeys.forEach((button, j) => {
      const k = c.keys[j];
      button.dataset.key = k;
      button.replaceChildren(glyph(k));
      button.ariaLabel = k;
      button.disabled = over || !me || l.hits === 3;
    });
  }
  function pull(key) {
    if (
      !match ||
      sheet.open ||
      match.done ||
      match.roundWinner !== null ||
      !playing() ||
      !TurnChallenges.accepts(match.challenge, key)
    )
      return;
    const t = now(),
      l = match.lanes[team()],
      at = T.elapsed(match, t);
    if (at < l.ready || at >= T.duration || l.hits >= 3) return;
    const keyButton = buttonsForKeys.find((b) => b.dataset.key === key);
    keyButton.classList.add("pressed");
    setTimeout(() => keyButton.classList.remove("pressed"), 115);
    if (room) {
      send({ type: "stroke", turn: match.turn, step: l.hits, key });
      return;
    }
    const result = T.stroke(match, 0, match.turn, t, key);
    if (result) {
      feedback(0, result);
      update();
    }
  }
  for (const b of buttonsForKeys) {
    b.onpointerdown = (e) => {
      if (e.isPrimary && e.button === 0) {
        e.preventDefault();
        pull(b.dataset.key);
      }
    };
    b.onclick = (e) => {
      if (!e.detail) pull(b.dataset.key);
    };
  }
  document.addEventListener("keydown", (e) => {
    if (!match || e.repeat || sheet.open || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "Escape") {
      pause();
      return;
    }
    if (e.key === " " || e.key === "Enter") {
      if (e.target.closest("#keys")) e.preventDefault();
      return;
    }
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (TurnChallenges.accepts(match.challenge, k)) {
      e.preventDefault();
      pull(k);
    }
  });
  const arena = $("#arena");
  let swipe;
  arena.onpointerdown = (e) => {
    if (!match || !e.isPrimary || e.button !== 0 || e.target.closest("button")) return;
    swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, turn: match.turn, step: match.lanes[team()].hits };
    arena.setPointerCapture(e.pointerId);
  };
  arena.onpointermove = arena.onpointerup = (e) => {
    if (!match || swipe?.id !== e.pointerId) return;
    const dx = e.clientX - swipe.x,
      dy = e.clientY - swipe.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    const { turn, step } = swipe;
    swipe = null;
    if (match.turn === turn && step === match.lanes[team()].hits)
      pull(
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "ArrowRight"
            : "ArrowLeft"
          : dy > 0
            ? "ArrowDown"
            : "ArrowUp",
      );
  };
  arena.onlostpointercapture = () => (swipe = null);
  const hand = $("#rhythm i"),
    timer = $(".timer i");
  function paint() {
    const t = now(),
      win = match.roundWinner;
    const shift = Math.max(-1, Math.min(1, T.lead(match) / T.limit));
    art.render({
      active: true,
      solo: !room,
      turn: match.turn,
      time: t / 1000,
      count: room ? members(0).length : 1,
      shift,
      win,
      forces: impacts.map((at) => (reduced.matches ? 0 : Math.exp(-Math.max(0, t - at) / 340))),
    });
  }
  function run() {
    cancelAnimationFrame(frame);
    if (!match || match.done || paused !== null || page === "retry") return;
    const t = now();
    if (!room) {
      while (match.roundWinner === null && bot.length && bot[0].t <= T.elapsed(match, t)) {
        const move = bot.shift();
        const result = T.stroke(match, 1, match.turn, match.start + move.t, move.key);
        if (result) {
          feedback(1, result);
          update();
        }
      }
      if (T.advance(match, t)) {
        if (match.done) {
          finish();
          return;
        }
        bot = T.opponent(match);
        update();
      }
    }
    const age = T.elapsed(match, t),
      win = match.roundWinner;
    const call =
      win !== null
        ? win === -1
          ? tr("Draw", "സമനില")
          : label(win) + tr(" +1 round", " +1 റൗണ്ട്")
        : age < 0
          ? String(Math.ceil(-age / 1000))
          : "";
    text("#call", call);
    if (feedbackUntil <= t) {
      feedbackUntil = Infinity;
      $("#controls").classList.remove("miss");
      const list = members(team());
      text(
        "#gain",
        list.length > 1 && match.turn % T.turns < T.turns - 1
          ? tr("Next · ", "അടുത്തത് · ") + list[(match.turn + 1) % list.length].name
          : tr("Pulls ", "തവണ ") + match.lanes[team()].hits + "/3",
      );
    }
    timer.style.transform = "scaleX(" + Math.max(0, Math.min(1, 1 - age / T.duration)) + ")";
    if (match.challenge.kind === "rhythm") hand.style.left = T.position(age) * 100 + "%";
    paint();
    frame = requestAnimationFrame(run);
  }
  try {
    const saved = JSON.parse(read("tugSeat", true) || "null");
    if (saved?.token && saved.key) {
      mode = "join";
      dialog("retry", tr("Reconnecting…", "വീണ്ടും ചേരുന്നു…"), "", [[leave, reset]], reset);
      connect({ type: "resume", key: saved.key, token: saved.token });
    }
  } catch {
    save("tugSeat", "", true);
  }
})();
