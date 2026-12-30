import { test } from "node:test";
import assert from "node:assert/strict";
import T from "./tug.js";
import { Crews } from "./crews.mjs";

function pull(m, team, at, key = m.challenge.prompts[m.lanes[team].hits]) {
  return T.stroke(m, team, m.turn, m.start + at, key);
}
function complete(m, team, delays = [220, 440, 680]) {
  for (const at of delays) assert.ok(pull(m, team, at).points > 0);
}
function next(m) {
  assert.ok(T.advance(m, m.start + T.duration));
}
test("speed breaks a tie between teams completing the same sequence", () => {
  const m = T.start(0);
  complete(m, 0);
  complete(m, 1, [750, 1600, 2510]);
  assert.ok(T.lead(m) < 0);
  assert.equal(m.lanes[0].hits, 3);
  assert.equal(pull(m, 0, 980, m.challenge.keys[0]), null);
});
test("the referee rejects early, stale, invalid, repeated and late pulls", () => {
  const m = T.start(500),
    key = m.challenge.prompts[0];
  assert.equal(pull(m, 0, -1), null);
  assert.equal(pull(m, 0, 0, " "), null);
  assert.equal(T.stroke(m, 0, 1, m.start + 1, key), null);
  assert.equal(pull(m, 0, 150, m.challenge.prompts[1]).reason, "key");
  assert.equal(pull(m, 0, 175), null);
  assert.equal(pull(m, 0, 520).points, 3);
  assert.equal(pull(m, 0, 620), null);
  assert.equal(pull(m, 0, T.duration), null);
  next(m);
  assert.equal(T.stroke(m, 0, 0, m.start + 10, key), null);
  assert.equal(m.lanes[0].hits, 0);
});
test("the moving target uses the same window as the referee", () => {
  const m = T.start(0);
  next(m);
  next(m);
  assert.equal(m.challenge.kind, "rhythm");
  assert.equal(pull(m, 0, 20).reason, "timing");
  for (const t of [475, 1425, 2375]) {
    assert.equal(T.position(t), 0.5);
    assert.ok(pull(m, 0, t).perfect);
  }
});
test("each roster gets a full rotation before a runaway win, then swaps challenges", () => {
  for (let size = 1; size <= 3; size++) {
    const crew = new Crews(),
      m = T.start(0);
    for (let i = 0; i < size * 2; i++) crew.add("Player " + i);
    assert.ok(crew.balanced);
    for (let round = 0; round < 2; round++) {
      const seen = new Set();
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 2; i++) seen.add(crew.active(i, m.turn).id);
        complete(m, 0, m.challenge.kind === "rhythm" ? [475, 1425, 2375] : undefined);
        next(m);
      }
      assert.equal(seen.size, 2 * size);
      assert.equal(m.roundWinner, 0);
      assert.equal(m.wins[0], round + 1);
      assert.equal(pull(m, 1, 230), null);
      assert.ok(T.advance(m, m.next));
      if (round === 0) {
        assert.equal(m.challenge.kind, "letters");
        assert.equal(T.lead(m), 0);
        assert.ok(!m.done);
      }
    }
    assert.ok(m.done);
    assert.deepEqual(m.wins, [2, 0]);
    assert.equal(T.advance(m, m.next + 5000), false);
  }
});
test("a tied round awards neither team and three tied rounds end the match", () => {
  const m = T.start(0);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < T.turns; j++) next(m);
    assert.equal(m.roundWinner, -1);
    T.advance(m, m.next);
  }
  assert.ok(m.done);
  assert.deepEqual(m.wins, [0, 0]);
});
