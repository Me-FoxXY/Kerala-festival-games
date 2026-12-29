// Shared by the local opponent, the browser dial and the room referee.
globalThis.Rowing = (() => {
  const C = typeof module === "undefined" ? globalThis.TurnChallenges : require("./challenges.js");
  // Four rounds of each type. Even when seats rotate every two or three
  // turns, everyone gets to play all three kinds.
  const rotation = [
    "letters",
    "arrows",
    "rhythm",
    "letters",
    "rhythm",
    "letters",
    "arrows",
    "rhythm",
    "arrows",
    "rhythm",
    "letters",
    "arrows",
  ];
  function challenge(seed, turn) {
    let state = Math.imul(seed + 1, 0x85ebca6b) ^ Math.imul(turn + 1, 0x9e3779b1);
    return C.create(rotation[turn], () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    });
  }
  const duration = 4000,
    turns = rotation.length,
    lap = 1320,
    windowSize = 0.118;
  function lane() {
    return { metres: 0, hits: 0, ready: 0, missed: false, shown: 0, bonus: 0, strokes: 0, perfect: 0 };
  }
  function start(now, seed = Math.floor(Math.random() * 1000)) {
    return {
      start: now + 3200,
      turn: 0,
      seed,
      challenge: challenge(seed, 0),
      lanes: [lane(), lane()],
      done: false,
    };
  }
  const elapsed = (r, now) => now - r.start - r.turn * duration;
  // Both crews get exactly the same three angular targets, even after a miss.
  function target(r, hit) {
    let a = 0;
    for (let i = 0; i <= hit; i++) {
      const v = Math.sin(731 * r.seed + r.turn * 67 + i * 919) * 17429;
      a += 0.43 + 0.21 * (v - Math.floor(v));
    }
    return a % 1;
  }
  function advance(r, now) {
    if (r.done || elapsed(r, now) < duration) return false;
    const n = Math.floor((now - r.start) / duration);
    if (n >= turns) {
      r.done = true;
      return true;
    }
    r.turn = n;
    r.challenge = challenge(r.seed, n);
    for (const l of r.lanes) {
      l.hits = 0;
      l.ready = l.shown = 0;
      l.missed = false;
      l.bonus = 0;
    }
    return true;
  }
  function stroke(r, team, turn, now, key) {
    const l = r.lanes[team],
      t = elapsed(r, now);
    if (
      !l ||
      r.done ||
      turn !== r.turn ||
      t < 0 ||
      t >= duration ||
      l.hits >= 3 ||
      t < l.ready ||
      !C.accepts(r.challenge, key)
    )
      return null;
    // A failed attempt locks the entire remaining gold window, even
    // if all four buttons are pressed together.
    l.ready = t + 340;
    l.missed = true;
    if (!C.matches(r.challenge, l.hits, key)) return { points: 0, perfect: false, reason: "key" };
    let perfect;
    if (r.challenge.kind === "arrows") {
      perfect = t - l.shown <= 600;
      l.ready = t + 150;
    } else {
      const d = Math.abs(target(r, l.hits) - ((t / lap) % 1));
      const error = Math.min(d, 1 - d);
      if (error > windowSize) return { points: 0, perfect: false, reason: "timing" };
      perfect = error < 0.056;
    }
    l.missed = false;
    l.shown = t;
    l.strokes++;
    l.hits++;
    if (perfect) l.perfect++;
    if (l.hits === 3) l.bonus = Math.floor((duration - t) / 350);
    const points = (perfect ? 5 : 4) + l.bonus;
    l.metres += points;
    return { points, perfect };
  }
  // Plan the computer crew's single attempt per pass independently of the player.
  function opponent(r, random = Math.random) {
    if (r.challenge.kind === "arrows") {
      let at = 0;
      return Array.from({ length: 3 }, () => (at += 390 + random() * 400));
    }
    const times = [];
    let t = 0;
    for (let i = 0; i < 3; i++) {
      const next = target(r, i) * lap;
      t = next + Math.ceil((t + 340 - next) / lap) * lap + (random() - 0.5) * 375;
      times.push(t);
      if (Math.abs(t - next - Math.round((t - next) / lap) * lap) > windowSize * lap) break;
    }
    return times;
  }
  return { duration, turns, lap, windowSize, start, elapsed, target, advance, stroke, opponent };
})();
if (typeof module !== "undefined") module.exports = globalThis.Rowing;
