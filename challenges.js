// A challenge is plain data. Games own the clock, scoring and player rotation.
// Keep the prompt order separate from the stable layout of the touch controls.
globalThis.TurnChallenges = (() => {
  const directions = ["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"];
  function create(kind, random = Math.random) {
    function sample(pool, n) {
      const bag = [...pool];
      return Array.from({ length: n }, () => bag.splice(Math.floor(random() * bag.length), 1)[0]);
    }
    const keys = kind === "letters" ? sample("ABCDEFGHJKLMNPQRSTUVWXYZ", 4).sort() : [...directions];
    return { kind, keys, prompts: sample(keys, 3) };
  }
  function accepts(challenge, key) {
    return challenge.keys.includes(key);
  }
  function matches(challenge, step, key) {
    return accepts(challenge, key) && challenge.prompts[step] === key;
  }
  return { create, accepts, matches };
})();
if (typeof module !== "undefined") module.exports = globalThis.TurnChallenges;
