import { backwater } from "./lake.js";
import * as T from "three";
import { group, batch, mesh, ball, cyl, rod, tube, vec, sin, cos, link, cached, TAU } from "./model.js";
import { grain, solid, viewport } from "./game-tools.js";

const gold = 0xffbe4d,
  cream = 0xffe8b4,
  ebony = 0x241714;
const paints = [0xc53419, 0x086caa],
  light = [0xff8146, 0x7ed7f0];
const enamel = new T.MeshPhongMaterial({ vertexColors: true, shininess: 22 });

function section(u) {
  const x = 23 + 1152 * u;
  const y = 26 + 10 * (u * 2 - 1) ** 2 + 161 * (1 - u) ** 12 + 44 * u ** 13;
  const z = 1 + 38 * (1 - (2 * u - 1) ** 4);
  const depth = 8 + 23 * (1 - (2 * u - 1) ** 8);
  return { x, y, z, depth };
}
function timber() {
  const pos = [],
    uv = [],
    indices = [];
  for (let i = 0; i <= 88; i++) {
    const { x, y, z, depth } = section(i / 88);
    let j = 0;
    for (const [top, side] of [
      [0, -1],
      [0.41, -0.94],
      [0.9, -0.64],
      [1, 0],
      [0.9, 0.64],
      [0.41, 0.94],
      [0, 1],
      [0, -1],
    ]) {
      pos.push(x, y - top * depth, side * z);
      uv.push(top, i / 88);
      const b = pos.length / 3 - 1;
      if (i && j) indices.push(b - 9, b - 8, b, b - 9, b, b - 1);
      j++;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function flag(parent, team) {
  const mast = group(parent, 146, 179, 0);
  const cloth = new T.PlaneGeometry(114, 45, 18, 6).translate(-57, 0, 0);
  const paint = paints[team];
  const banner = mesh(mast, cloth, new T.MeshPhongMaterial({ color: paint, side: T.DoubleSide }));
  const positions = cloth.attributes.position,
    base = positions.array.slice();
  return (time) => {
    for (let i = 0; i < positions.count; i++) {
      const a = -base[3 * i] / 114,
        b = base[3 * i + 1];
      positions.setXYZ(
        i,
        -a * 114 + Math.max(0, 18 - Math.abs(b)) * a ** 9,
        b + 8 * a * sin(9 * a - time * 6) - 6 * a,
        13 * a * sin(8 * a - time * 7),
      );
    }
    positions.needsUpdate = true;
    cloth.computeVertexNormals();
  };
}
function boat(root, team) {
  const wood = cached(
    "race-wood",
    () =>
      new T.MeshPhongMaterial({
        map: grain("#542510"),
        specular: 0x61341c,
        shininess: 22,
        side: T.DoubleSide,
      }),
  );
  mesh(root, cached("race-hull", timber), wood);
  const decor = new T.Group();
  for (const d of [-1, 1]) {
    for (const [t, col, r] of [
      [0, gold, 2.66],
      [0.21, paints[team], 3.28],
      [0.39, cream, 1.01],
      [0.82, gold, 1.42],
    ]) {
      tube(
        decor,
        col,
        Array.from({ length: 68 }, (_, i) => {
          const { x, y, z, depth } = section(i / 67);
          return [x, y - depth * t, z * d * (1 - 0.39 * t * t) + d];
        }),
        r,
        74,
      );
    }
    for (let i = 0; i < 56; i++) {
      const { x, y, z, depth } = section((i + 0.55) / 56);
      ball(decor, gold, x, y - depth * 0.596, d * (z * 0.815 + 1), 2.37, 2.57, 1.84, 6);
    }
  }
  rod(decor, 0x9f6229, [146, 48, 0], [146, 207, 0], 2.34);
  ball(decor, gold, 146, 209, 0, 4, 6, 4);
  ball(decor, gold, 24, 197, 0, 6, 7, 5);
  for (let i = 0; i < 6; i++) {
    const { x, y, z } = section(0.013 + i * 0.011);
    ball(decor, gold, x, y - 1, z, 4.2, 4.5, 4, 8);
  }
  // The helmsman braces on the raised stern, steering with a longer paddle.
  const tiller = group(decor, 180, 49, 0);
  for (const d of [-1, 1]) {
    rod(tiller, 0x7c391e, [0, 43, 0], [d * 14, -8, d * 7], 5);
    rod(tiller, 0x9d542f, [-3, 71, d * 11], [17, 46, d * 6], 5);
    rod(tiller, 0x914826, [17, 46, d * 6], [19 + d * 11, 54 + d * 16, 14], 4);
  }
  cyl(tiller, cream, 0, 31, 0, 13, 31, 20, 10);
  cyl(tiller, gold, 0, 19, 0, 19, 3, 19, 10);
  cyl(tiller, 0x79321b, -2, 61, 0, 14, 37, 11, 10);
  cyl(tiller, paints[team], 0, 46, 0, 14, 6, 15, 10);
  ball(tiller, 0x8e4425, -4, 88, 0, 10, 13, 10);
  ball(tiller, ebony, -5, 95, 0, 11, 8, 11);
  ball(tiller, ebony, 0, 81, 0, 8.8, 4.6, 8.6);
  ball(tiller, 0x9f5625, 6, 87, 0, 3, 3, 3);
  for (const d of [-1, 1]) ball(tiller, ebony, 3, 88, d * 6.7, 1.42, 1.46, 1.34);
  cyl(tiller, paints[team], -5, 92, 0, 11, 5);
  rod(tiller, 0xb37331, [-58, -55, 29], [36, 82, 12], 2.5);
  mesh(root, solid(decor), enamel);
  return flag(root, team);
}
function torso(team, skin, far) {
  const o = new T.Group();
  const col = paints[team];
  cyl(o, col, 0, 19, 0, 11.4, 32, 8.2, 10).scale.z *= 1.31;
  cyl(o, light[team], 0, 7, 0, 8.8, 2, 8.7, 10).scale.z *= 1.31;
  ball(o, col, 0, 33, 0, 10.9, 5, 14, 8);
  cyl(o, skin, 1, 38, 0, 5.3, 12, 5.5, 7);
  const head = group(o, 1, 49, 0);
  ball(head, skin, 0, 0, 0, 8.2, 10.4, 7.8, 9);
  ball(head, ebony, -1.75, 4.41, 0, 8.6, 7.4, 8.51, 8);
  if (far) {
    cyl(head, light[team], -1, 4, 0, 9.35, 3.75, 9.45, 8);
    for (const d of [-1, 1]) rod(o, skin, [1, 32, d * 11], [13, 10, d * 14], 4, 3, 5);
    rod(o, 0xa56524, [19, 35, 6], [-2, -16, -36], 1.7, 1.7, 5);
    return solid(o);
  }
  ball(head, ebony, 3, -6.08, 0, 6.29, 4.32, 6.58, 7);
  ball(head, skin, 7, 0, 0, 3.32, 2.3, 2.5, 6);
  for (const d of [-1, 1]) {
    ball(head, skin, -2, -1, d * 7.12, 2.6, 2.65, 2.13, 6);
    ball(head, ebony, 6, 1, d * 4.63, 1.27, 1.13, 1.16, 6);
  }
  cyl(head, light[team], -1, 4, 0, 9.35, 3.75, 9.45, 10);
  cyl(head, gold, -1, 5.8, 0, 9.5, 1, 9.51, 10);
  rod(head, col, [-8, 4, 0], [-18, -2, 0], 2.35, 1.35, 5);
  return solid(o);
}
function paddle() {
  const p = new T.Group();
  rod(p, 0xe8b465, [0, 1, 0], [0, -66, 0], 1.81, 1.43, 7);
  ball(p, 0x8b401c, 0, -72, 0, 3.25, 14, 6.2, 8);
  ball(p, gold, 2, -71, 0, 1.47, 10, 1, 6);
  ball(p, gold, 0, 0, 0, 2.87, 1.9, 4, 7);
  return solid(p);
}
const up = vec(0, 1, 0);
function arm(root, d, skin) {
  const top = cyl(root, skin, 0, 0, 0, 4.74, 1, 3.56, 7);
  const lower = cyl(root, skin, 0, 0, 0, 3.8, 1, 2.74, 7);
  const fist = ball(root, skin, 0, 0, 0, 3.62, 3.82, 3.83, 6);
  const joint = vec(),
    shoulder = vec();
  return (body, end) => {
    shoulder.set(0, 32, 11.45 * d).applyQuaternion(body.quaternion);
    joint.copy(shoulder).lerp(end, 0.5);
    joint.y -= Math.sqrt(Math.max(0, 19 ** 2 - shoulder.distanceToSquared(end) * 0.25)) * 0.85;
    joint.z += d * 4;
    link(top, shoulder, joint);
    link(lower, joint, end);
    fist.position.copy(end);
  };
}
function rower(root, team, d, i, blade) {
  const skin = [0x863d1e, 0x9a5026, 0x602c1c][i % 3];
  const pos = group(root);
  const body = mesh(
    pos,
    cached("racer" + team + skin + d, () => torso(team, skin, d < 0)),
    enamel,
  );
  // Far row arms and blades are largely hidden behind the gunwale.
  if (d < 0) {
    return {
      pos,
      animate(phase) {
        body.rotation.z = -0.105 - 0.388 * cos(phase - 0.23);
      },
    };
  }
  const oar = mesh(pos, cached("chundan-paddle", paddle), blade);
  const high = arm(pos, -d, skin),
    low = arm(pos, d, skin);
  cyl(pos, cream, 0, 0.32, 0, 9.32, 10, 14.24, 8).scale.z *= 1.21;
  ball(pos, cream, 12, 1, 0, 17, 7, 11, 7);
  const dir = vec(),
    hand = vec();
  return {
    pos,
    animate(phase) {
      const lean = cos(phase - 0.23),
        lift = Math.max(0, -sin(phase));
      body.rotation.z = -0.105 - 0.388 * lean;
      // The shaft has constant length. Both wrists are constrained to it.
      const angle = 0.59 * cos(phase),
        spread = 0.388 + 0.275 * lift;
      dir.set(-sin(angle), cos(angle), -spread * d).normalize();
      oar.quaternion.setFromUnitVectors(up, dir);
      oar.position.set(22 + lean * 11, 37 + lift * 21, 13 * d);
      high(body, oar.position);
      low(body, hand.copy(oar.position).addScaledVector(dir, -29));
    },
  };
}
// Small spray, broken wakes and the paired wakes at each blade are instanced.
function spray(parent, count) {
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 3),
    new T.MeshBasicMaterial({ color: 0xfffae4, transparent: true, opacity: 0.85, depthWrite: false }),
    count * 7 + 118,
  );
  drops.frustumCulled = false;
  parent.add(drops);
  const m = new T.Matrix4();
  let j;
  function spot(x, y, z, r, h) {
    m.makeScale(r, h, h);
    m.setPosition(x, y, z);
    drops.setMatrixAt(j++, m);
  }
  return (phase, power, scale, reduced) => {
    drops.visible = !reduced;
    if (reduced) return;
    j = 0;
    for (let i = 0; i < count; i++) {
      const a = (phase + i * 0.0014 + 0.6) % 1;
      const x = seat(i, count) + scale * (-27 - 55 * a);
      spot(x, 2, 68, (1 - a) * 26, 2 * (1 - a));
      const stroke = (phase + i * 0.0014) % 1;
      if (stroke < 0.5) {
        const angle = 0.59 * cos(stroke * TAU);
        const at =
          seat(i, count) + scale * (22 + 11 * cos(stroke * TAU - 0.23) + Math.tan(angle) * (37 + 28 / scale));
        spot(at, 1, 64, 13 + 6 * sin(stroke * TAU), 2.7);
      }
      if (a < 0.54) {
        for (let k = 0; k < 5; k++) {
          const s = a / 0.54;
          spot(
            x + sin(i * 67 + k * 33) * (6 + 21 * s),
            2 + 4 * s * (1 - s) * (9 + 23 * power) * (1 + 0.65 * cos(i * 34 + k * 53)),
            68 + k * 3,
            1.69 - s,
            2.37 - s,
          );
        }
      }
    }
    for (let i = 0; i < 88; i++) {
      const u = (i * 0.618 + phase * 0.52) % 1;
      spot(1125 - u * 1230, 1 + sin(i), 31 + u * 33 + sin(i * 5) * 13, 5 + 14 * u, (1 - u) * 2.6);
    }
    for (let i = 0; i < 30; i++) {
      const a = (i * 0.619 + phase * 1.63) % 1;
      spot(
        1111 - 84 * a + sin(i * 9) * 27,
        3 + a * (1 - a) * power * (72 + sin(i * 13) * 57),
        29 + (i % 4),
        1 + 2 * (1 - a),
        1.2 + 1.4 * (1 - a),
      );
    }
    drops.count = j;
    drops.instanceMatrix.needsUpdate = true;
  };
}
function seat(i, n) {
  return 251 + (i * 783) / (n - 1);
}
function vessel(scene, team, compact) {
  const root = group(scene),
    craft = group(root);
  // Clip blades against the lake, including the back row seen through the gaps.
  const blade = enamel.clone();
  const plane = new T.Plane();
  blade.clippingPlanes = [plane];
  const flag = boat(craft, team),
    count = compact ? 15 : 21;
  const foam = spray(root, count),
    crew = [];
  const size = compact ? 1.36 : 1.035;
  for (let i = 0; i < count; i++) {
    for (const d of [-1, 1]) {
      const man = rower(craft, team, d, i, blade);
      const x = seat(i, count) + (d < 0 ? (compact ? 23 : 18) : 0);
      const { y, z } = section((x - 23) / 1152);
      man.pos.scale.setScalar(size);
      man.pos.position.set(x, y + 2, d * (z - 17));
      crew.push({ man, offset: i * 0.0014 + 0.008 * sin(i * 12) + (d < 0 ? 0.027 : 0) });
    }
  }
  root.rotation.x = 0.214;
  plane.normal.set(0, cos(root.rotation.x), sin(root.rotation.x));
  const flush = batch(craft);
  return {
    root,
    draw(x, y, length, phase, time, power, quiet) {
      root.position.set(x, -y, team ? -1000 : 0);
      plane.setFromNormalAndCoplanarPoint(plane.normal, root.position);
      root.scale.setScalar(length / 1200);
      craft.position.y = quiet ? 0 : sin(phase * TAU) * 1.8;
      craft.rotation.x = quiet ? 0 : 0.027 * sin(phase * TAU);
      flag(quiet ? 0 : time);
      for (const { man, offset } of crew) man.animate((phase + offset) * TAU);
      foam(phase, power, size, quiet);
      flush();
    },
  };
}
function buoys(scene) {
  const root = group(scene),
    markers = [];
  const shape = new T.Group();
  ball(shape, 0xe69722, 0, 0, 0, 1, 1, 1, 10);
  cyl(shape, cream, 0, 0.127, 0, 1, 0.24, 1, 10);
  const geo = solid(shape);
  for (let i = 0; i < 8; i++) markers.push(mesh(root, geo, enamel));
  return (w, h, distance, time) => {
    root.visible = distance !== null;
    if (!root.visible) return;
    const stride = Math.max(w * 0.38, 160),
      r = Math.min(w * 0.011, h * 0.012);
    for (let i = 0; i < 8; i++) {
      const lane = i % 2;
      const x = (Math.floor(i / 2) + (lane ? 0.32 : 0.62) - ((distance / 10) % 1)) * stride;
      const marker = markers[i];
      marker.position.set(x, -h * (lane ? 0.699 : 0.51) + sin(time * 3 + x / w) * r * 0.34, -1500);
      marker.scale.setScalar(r);
    }
  };
}

export function regatta({ scene, camera, renderer, reduced, image }) {
  renderer.localClippingEnabled = true;
  const compact = Math.min(innerWidth, innerHeight) < 680;
  const red = vessel(scene, 0, compact),
    blue = vessel(scene, 1, compact);
  const floats = buoys(scene),
    water = backwater(renderer, image);
  const progress = [0, 0],
    phase = [0.07, 0.11],
    speed = [0, 0];
  let w,
    h,
    last = 0;
  let resting = false;
  function resize(width, height, quality) {
    resting = false;
    w = width;
    h = height;
    viewport(camera, w, h);
    water.resize(w, h, quality);
  }
  function frame(ms, lanes) {
    const dt = Math.max(0, Math.min(0.12, (ms - last) * 0.001));
    last = ms;
    const quiet = reduced.matches,
      t = quiet ? 0 : ms * 0.001;
    const still = quiet && (!lanes || (progress[0] === lanes[0].metres && progress[1] === lanes[1].metres));
    if (still && resting && blue.root.visible === !!lanes) return;
    resting = still;
    for (let i = 0; i < 2; i++) {
      const target = lanes?.[i].metres || 0;
      if (progress[i] > target || quiet) progress[i] = target;
      const gap = target - progress[i];
      progress[i] += gap * (1 - Math.exp(-2.85 * dt));
      speed[i] = Math.min(1, gap * 0.32);
      if (!quiet) phase[i] += dt * (lanes?.length ? 0.62 + 0.86 * speed[i] : 0.69);
    }
    blue.root.visible = !!lanes;
    const distance = (progress[0] + progress[1]) * 0.5;
    floats(w, h, lanes ? (quiet ? 0 : distance) : null, t);
    const length = lanes ? Math.min(w * (w < h ? 0.86 : 0.74), h * 1.42) : Math.min(w * 0.95, h * 3.9);
    const lead = lanes ? Math.tanh((progress[0] - progress[1]) / 18) * w * 0.066 : 0;
    const left = (w - length) * 0.5 - (lanes && w > h * 1.75 && h < 540 ? w * 0.05 : 0);
    const y = lanes ? 0.631 : 0.535;
    red.draw(left + lead, h * y, length, phase[0], t, lanes ? 0.32 + 0.68 * speed[0] : 0.55, quiet);
    if (lanes)
      blue.draw(
        left - lead + length * 0.09,
        h * 0.442,
        length * 0.91,
        phase[1],
        t,
        0.32 + 0.68 * speed[1],
        quiet,
      );
    water.draw(scene, camera, t, y, lanes ? 0.442 : 0, quiet);
  }
  return { resize, frame };
}
