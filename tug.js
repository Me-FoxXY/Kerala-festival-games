// One referee for local play and WebSocket rooms. Times are in milliseconds.
globalThis.Tug = (() => {
  const C = typeof module === "undefined" ? globalThis.TurnChallenges : require("./challenges.js");
  const duration = 3900,
    limit = 18,
    turns = 6;
  const kinds = ["arrows", "letters", "rhythm", "arrows", "rhythm", "letters"];
  function challenge(m) {
    return C.create(kinds[((m.turn % turns) + m.round) % turns]);
  }
  function lane() {
    return { hits: 0, force: 0, ready: 0, perfect: 0, total: 0 };
  }
  function start(now) {
    const m = {
      start: now + 3000,
      round: 0,
      turn: 0,
      wins: [0, 0],
      lanes: [lane(), lane()],
      roundWinner: null,
      done: false,
    };
    m.challenge = challenge(m);
    return m;
  }
  const elapsed = (m, now) => now - m.start;
  const lead = (m) => m.lanes[1].force - m.lanes[0].force;
  const position = (t) => 1 - Math.abs(1 - ((Math.max(0, t) / 950) % 2));
  function advance(m, now) {
    if (m.done) return false;
    if (m.roundWinner !== null) {
      if (now < m.next) return false;
      if (m.wins.includes(2) || m.round === 2) {
        m.done = true;
        return true;
      }
      m.round++;
      m.roundWinner = null;
      m.turn = m.round * turns;
      for (const l of m.lanes) l.force = 0;
      m.start = now + 1500;
    } else {
      if (elapsed(m, now) < duration) return false;
      const delta = lead(m);
      // Give all three pairs at least one go before an early victory.
      if ((m.turn % turns >= 2 && Math.abs(delta) >= limit) || m.turn % turns === turns - 1) {
        m.roundWinner = delta === 0 ? -1 : Number(delta > 0);
        if (delta) m.wins[m.roundWinner]++;
        m.next = now + 2100;
        return true;
      }
      m.turn++;
      m.start = now;
    }
    for (const l of m.lanes) l.hits = l.ready = 0;
    m.challenge = challenge(m);
    return true;
  }
  function stroke(m, team, turn, now, key) {
    const l = m.lanes[team],
      t = elapsed(m, now);
    if (
      !l ||
      m.done ||
      turn !== m.turn ||
      m.roundWinner !== null ||
      t < l.ready ||
      t >= duration ||
      l.hits >= 3 ||
      !C.accepts(m.challenge, key)
    )
      return null;
    const timed = m.challenge.kind === "rhythm";
    const error = Math.abs(position(t) - 0.5);
    const wrong = !C.matches(m.challenge, l.hits, key);
    if (wrong || (timed && error > 0.18)) {
      l.ready = t + 370;
      return { points: 0, reason: wrong ? "key" : "timing" };
    }
    const perfect = timed ? error < 0.08 : t - l.ready < 470;
    l.ready = t + 145;
    l.hits++;
    l.total++;
    if (perfect) l.perfect++;
    const bonus = l.hits === 3 ? Math.floor((duration - t) / 450) : 0;
    const points = 2 + Number(perfect) + bonus;
    l.force += points;
    return { points, perfect, bonus };
  }
  // Maveli makes one deliberate attempt per pass, including occasional misses.
  function opponent(m, random = Math.random) {
    let t = 0;
    return m.challenge.prompts.map((key, i) => {
      t = m.challenge.kind === "rhythm" ? 475 + 950 * i + (random() - 0.5) * 370 : t + 430 + random() * 490;
      return { t, key };
    });
  }
  return { start, duration, turns, limit, elapsed, position, lead, advance, stroke, opponent };
})();
if (typeof module !== "undefined") module.exports = globalThis.Tug;
