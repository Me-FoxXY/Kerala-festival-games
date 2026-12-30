import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { WebSocketServer } from "ws";
import { Crews, code } from "./crews.mjs";
import R from "./rowing.js";
import Tug from "./tug.js";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".txt": "text/plain",
};
const server = createServer(async (req, res) => {
  try {
    const path = req.url.split("?")[0].slice(1) || "index.html";
    if (
      !/^(?:(?:index|uriyadi|vallam|vadamvali)\.html|(?:style|game|uriyadi|vallam|vadamvali)\.css|(?:intro|hub|uriyadi(?:-art)?|vallam(?:-art)?|challenges|rowing|vadamvali|tug)\.js|assets\/[\w-]+\.(?:webp|svg|woff2|txt))$/.test(
        path,
      )
    )
      throw Error();
    const file = await readFile(new URL(path, import.meta.url));
    res.writeHead(200, { "Content-Type": types[extname(path)], "X-Content-Type-Options": "nosniff" });
    res.end(file);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const sockets = new WebSocketServer({
  server,
  path: "/race",
  maxPayload: 1024,
  verifyClient: ({ origin, req }) => {
    try {
      const url = new URL(origin);
      return ["http:", "https:"].includes(url.protocol) && url.host === req.headers.host;
    } catch {
      return false;
    }
  },
});
const rooms = new Map();
const now = () => performance.now();
const send = (ws, data) => {
  if (ws.readyState === 1) ws.send(JSON.stringify({ ...data, now: now() }));
};
function publish(room, extra = {}) {
  const { crew, race, key } = room;
  const update = { type: "state", key, race, host: crew.host?.id, members: crew.roster(), ...extra };
  for (const p of crew.members) if (p.online) send(p.ws, update);
}
function remove(room, p) {
  room.crew.remove(p);
  if (!room.crew.members.length) {
    rooms.delete(room.key);
    return;
  }
  const aborted = room.race && !room.race.done;
  if (aborted) room.race = null;
  publish(room, { aborted });
}
sockets.on("connection", (ws) => {
  let room,
    p,
    budget = 24,
    reset = now();
  ws.alive = true;
  ws.sent = now();
  ws.ping();
  ws.on("pong", () => {
    ws.alive = true;
    ws.delay = Math.min(100, (now() - ws.sent) / 2);
  });
  ws.on("message", (data) => {
    const at = now();
    if (at - reset > 1000) {
      budget = 24;
      reset = at;
    }
    if (--budget < 0) {
      ws.close(1008);
      return;
    }
    try {
      const msg = JSON.parse(data.toString());
      if (msg.type === "sync") {
        send(ws, { type: "sync", at: msg.at });
        return;
      }
      if (!p) {
        const rules = msg.game === "tug" ? Tug : R;
        if (msg.type === "create") {
          if (rooms.size >= 500) throw Error("busy");
          let key;
          do {
            key = code();
          } while (rooms.has(key));
          room = { rules, crew: new Crews(), key, race: null, touched: at };
        } else if (msg.type === "join" || msg.type === "resume") {
          room = rooms.get(msg.key);
          if (!room || room.rules !== rules) throw Error("expired");
          if (room.race && msg.type === "join") throw Error("started");
        } else throw Error("expired");
        p = msg.type === "resume" ? room.crew.reconnect(msg.token) : room.crew.add(msg.name);
        rooms.set(room.key, room);
        p.ws = ws;
        send(ws, { type: "seat", id: p.id, key: room.key, token: p.token });
      } else {
        const { crew, race } = room;
        if (msg.type === "leave") {
          const former = p;
          p = null;
          remove(room, former);
          ws.close();
          return;
        }
        if (msg.type === "switch" && !race) crew.switch(p);
        else if (msg.type === "start" && crew.host === p && !race && crew.balanced)
          room.race = room.rules.start(at);
        else if (msg.type === "lobby" && crew.host === p && race?.done) room.race = null;
        else if (msg.type === "stroke" && race && !race.done) {
          if (crew.active(p.team, race.turn) !== p) return;
          if (msg.step !== race.lanes[p.team].hits) return;
          const result = room.rules.stroke(race, p.team, msg.turn, at - (ws.delay || 0), msg.key);
          if (result) {
            room.touched = at;
            publish(room, { stroke: { team: p.team, ...result } });
          }
          return;
        } else throw Error("wait");
      }
      room.touched = at;
      publish(room);
    } catch (e) {
      send(ws, { type: "error", error: e.message });
    }
  });
  ws.on("close", () => {
    if (!p) return;
    p.online = false;
    p.dropped = now();
    p.ws = null;
    publish(room);
  });
});
setInterval(() => {
  const at = now();
  for (const r of rooms.values()) {
    for (const m of r.crew.members) if (!m.online && at - m.dropped > 25000) remove(r, m);
    if (r.race && r.rules.advance(r.race, at)) publish(r);
    if (at - r.touched > 30 * 60 * 1000) {
      rooms.delete(r.key);
      for (const p of r.crew.members) p.ws?.close(4001);
    }
  }
}, 50).unref();
setInterval(() => {
  for (const ws of sockets.clients) {
    if (!ws.alive) {
      ws.terminate();
      continue;
    }
    ws.alive = false;
    ws.sent = now();
    ws.ping();
  }
}, 10000).unref();
server.listen(Number(process.env.PORT || 5200), process.env.HOST || "127.0.0.1", () => {
  console.log("Kalikkalam listening on", server.address());
});
