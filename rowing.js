// Shared by the local opponent, the browser dial and the room referee.
globalThis.Rowing = (() => {
  const duration = 4000,
    turns = 12,
    lap = 1320,
    windowSize = 0.118;
  function lane() {
    return { metres: 0, hits: 0, last: -1, bonus: 0, strokes: 0, perfect: 0 };
  }
  function start(now, seed = Math.floor(Math.random() * 1000)) {
    return { start: now + 3200, turn: 0, seed, lanes: [lane(), lane()], done: false };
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
    for (const l of r.lanes) {
      l.hits = 0;
      l.last = -1;
      l.bonus = 0;
    }
    return true;
  }
  function stroke(r, team, turn, now) {
    const l = r.lanes[team],
      t = elapsed(r, now);
    if (
      !l ||
      r.done ||
      turn !== r.turn ||
      t < 0 ||
      t >= duration ||
      l.hits >= 3 ||
      (l.last >= 0 && t - l.last < 340)
    )
      return null;
    l.last = t;
    const d = Math.abs(target(r, l.hits) - ((t / lap) % 1));
    const error = Math.min(d, 1 - d);
    if (error > windowSize) return { points: 0, perfect: false };
    const perfect = error < 0.056;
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
