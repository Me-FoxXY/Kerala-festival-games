import { test } from "node:test";
import assert from "node:assert/strict";
import { Crews, code } from "./crews.mjs";
import R from "./rowing.js";

test("balanced crews rotate in pairs, including after a reconnect", () => {
  const group = new Crews();
  const seats = Array.from({ length: 6 }, (_, i) => group.add("Rower " + i));
  assert.match(code(), /^[A-Z2-9]{5}$/);
  assert.throws(() => group.add("Seventh"), /full/);
  assert.throws(() => group.switch(seats[0]), /full/);
  assert.equal(group.balanced, true);
  for (let turn = 0; turn < R.turns; turn++) {
    for (const team of [0, 1]) assert.equal(group.active(team, turn), seats[(turn % 3) * 2 + team]);
  }
  assert.ok(group.roster().every((p) => !("token" in p)));
  assert.throws(() => group.reconnect(seats[0].token), /expired/);
  seats[0].online = false;
  assert.equal(group.balanced, false);
  assert.equal(group.host, seats[1]);
  assert.equal(group.reconnect(seats[0].token), seats[0]);
  assert.equal(group.active(0, 0), seats[0]);
  group.remove(seats[0]);
  assert.equal(group.balanced, false);
});
function play(r, team, turn, t) {
  return R.stroke(r, team, turn, t, r.challenge.prompts[r.lanes[team].hits] ?? r.challenge.prompts[0]);
}
test("strokes outside the active turn, repeated input and taps before the start cannot score", () => {
  const r = R.start(0, 42);
  assert.equal(play(r, 0, 0, r.start - 1), null);
  assert.equal(play(r, 1, 1, r.start + 500), null);
  assert.equal(play(r, 0, 0, r.start).points, 0);
  assert.equal(play(r, 0, 0, r.start + 300), null);
  assert.equal(play(r, 0, 0, r.start + R.duration), null);
  assert.equal(R.advance(r, r.start + R.duration), true);
  assert.equal(play(r, 0, 0, r.start + R.duration + 450), null);
  assert.equal(r.lanes[0].metres, 0);
});
test("the two crews can hit identical targets and finishing sooner earns a bonus", () => {
  const r = R.start(100, 42);
  const times = R.opponent(r, () => 0.5);
  for (let i = 0; i < 3; i++) {
    const t = r.start + times[i];
    assert.ok(play(r, 0, 0, t).perfect);
    assert.ok(play(r, 1, 0, t + R.lap).perfect);
  }
  assert.ok(r.lanes[0].metres > r.lanes[1].metres);
  assert.equal(play(r, 0, 0, r.start + 3600), null);
  const total = r.lanes[0].metres;
  R.advance(r, r.start + R.duration);
  assert.equal(r.lanes[0].hits, 0);
  assert.equal(r.lanes[0].metres, total);
});
test("all targets are reachable over 12 turns and scoring closes at the finish", () => {
  for (let seed = 0; seed < 1000; seed++) {
    const r = R.start(900, seed);
    for (let i = 0; i < R.turns; i++) {
      const t = r.start + i * R.duration;
      R.advance(r, t);
      for (const dt of R.opponent(r, () => 0.5)) assert.ok(play(r, 0, i, t + dt)?.perfect);
    }
    assert.equal(r.lanes[0].perfect, 36);
    R.advance(r, r.start + R.turns * R.duration);
    assert.equal(r.done, true);
    assert.equal(play(r, 1, 11, r.start + 11 * R.duration + 750), null);
  }
});
test("a different prompt order cannot be bypassed with the old Row action", () => {
  const r = R.start(100, 25);
  const [first, second] = r.challenge.prompts;
  const beat = r.start + R.target(r, 0) * R.lap;
  for (const invalid of [undefined, "Space", null, "ArrowUp", 1, {}, [first]]) {
    assert.equal(R.stroke(r, 0, 0, beat, invalid), null);
  }
  assert.equal(R.stroke(r, 0, 0, beat, second).reason, "key");
  assert.equal(R.stroke(r, 0, 0, beat + 20, first), null);
  assert.equal(r.lanes[0].hits, 0);
  assert.equal(R.stroke(r, 1, 0, beat, first).points, 5);
  assert.equal(R.stroke(r, 0, 0, beat + R.lap, first).points, 5);
  assert.equal(r.lanes[0].metres, r.lanes[1].metres);
});
test("arrow prompts reward reaction speed without a beat and rhythm requires a timed direction", () => {
  const r = R.start(0, 19),
    t = r.start + R.duration;
  R.advance(r, t);
  assert.equal(r.challenge.kind, "arrows");
  const [a, b, c] = r.challenge.prompts;
  assert.equal(R.stroke(r, 0, 1, t + 110, b).points, 0);
  assert.equal(R.stroke(r, 0, 1, t + 350, a), null);
  assert.equal(R.stroke(r, 0, 1, t + 500, a).points, 5);
  assert.equal(R.stroke(r, 0, 1, t + 501, b), null);
  assert.equal(R.stroke(r, 0, 1, t + 1300, b).points, 4);
  assert.equal(R.stroke(r, 0, 1, t + 1650, c).points, 5 + Math.floor(2350 / 350));
  R.advance(r, t + R.duration);
  assert.equal(r.challenge.kind, "rhythm");
  const beat = t + R.duration + R.lap * R.target(r, 0);
  const [direction, wrong] = r.challenge.prompts;
  assert.equal(R.stroke(r, 0, 2, beat, "Space"), null);
  assert.equal(R.stroke(r, 0, 2, beat, wrong).reason, "key");
  assert.equal(R.stroke(r, 0, 2, beat + 2, direction), null);
  assert.equal(R.stroke(r, 0, 2, beat + R.lap, direction).points, 5);
  assert.equal(R.stroke(r, 1, 2, t + R.duration + 20, direction).reason, "timing");
  assert.equal(R.stroke(r, 1, 2, beat, direction).points, 5);
});
test("all crew sizes rotate through every challenge with shared, distinct prompts", () => {
  const r = R.start(100, 788),
    copy = R.start(1000, 788),
    types = [];
  for (let turn = 0; turn < R.turns; turn++) {
    R.advance(r, r.start + turn * R.duration);
    R.advance(copy, copy.start + turn * R.duration);
    assert.deepEqual(r.challenge, copy.challenge);
    const { kind, keys, prompts } = r.challenge;
    types.push(kind);
    for (let ms = 0; ms < R.duration; ms += 50)
      assert.equal(R.stroke(r, 0, turn, r.start + turn * R.duration + ms, "Space"), null);
    assert.equal(r.lanes[0].metres, 0);
    assert.equal(new Set(keys).size, 4);
    assert.equal(new Set(prompts).size, 3);
    for (const k of prompts) assert.ok(keys.includes(k));
  }
  for (const n of [1, 2, 3]) {
    for (let seat = 0; seat < n; seat++)
      assert.equal(new Set(types.filter((_, i) => i % n === seat)).size, 3);
  }
  assert.notDeepEqual(R.start(0, 1).challenge, R.start(0, 2).challenge);
});
