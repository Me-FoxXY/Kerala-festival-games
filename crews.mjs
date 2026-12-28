import { randomBytes, randomInt, randomUUID } from "node:crypto";

export const code = () =>
  Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[randomInt(32)]).join("");
// Seats survive a dropped connection. Only the public roster goes out to peers.
export class Crews {
  members = [];
  get teams() {
    return [0, 1].map((team) => this.members.filter((p) => p.team === team));
  }
  get host() {
    return this.members.find((p) => p.online);
  }
  get balanced() {
    const [a, b] = this.teams;
    return a.length > 0 && a.length === b.length && this.members.every((p) => p.online);
  }
  add(name) {
    if (this.members.length >= 6) throw Error("full");
    if (typeof name !== "string" || !name.trim() || name.length > 20 || /[\x00-\x1f\u202a-\u202e]/.test(name))
      throw Error("name");
    const [a, b] = this.teams;
    const member = {
      name: name.trim(),
      id: randomUUID(),
      team: Number(a.length > b.length),
      token: randomBytes(24).toString("hex"),
      online: true,
    };
    this.members.push(member);
    return member;
  }
  switch(member) {
    if (this.teams[1 - member.team].length >= 3) throw Error("full");
    member.team = 1 - member.team;
  }
  remove(member) {
    this.members = this.members.filter((p) => p !== member);
  }
  reconnect(token) {
    const p = this.members.find((m) => m.token === token && !m.online);
    if (!p) throw Error("expired");
    p.online = true;
    return p;
  }
  roster() {
    return this.members.map(({ id, name, team, online }) => ({ id, name, team, online }));
  }
  active(team, turn) {
    const members = this.teams[team];
    return members[turn % members.length];
  }
}
