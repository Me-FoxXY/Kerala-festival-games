import * as T from "three";
import {
  group,
  mesh,
  vec,
  ball,
  turned,
  trim,
  makeTexture,
  tube,
  ring,
  TAU,
  sin,
  cos,
  shade,
  gold,
  dust,
  glow,
} from "./model.js";
import { random, smooth, viewport, grain, solid } from "./game-tools.js";

// Throwing rings, slip paint and kiln speckling wrap around the curved clay.
function pottery() {
  const rand = random(37);
  const map = makeTexture(1024, 512, (c, w, h) => {
    const wash = c.createLinearGradient(0, 0, 0, h);
    for (const [y, tint] of [
      [0, "#ad4720"],
      [0.16, "#762516"],
      [0.29, "#c9582a"],
      [0.56, "#b4441d"],
      [0.88, "#853017"],
      [1, "#502017"],
    ])
      wash.addColorStop(y, tint);
    c.fillStyle = wash;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 360; j++) {
      c.fillStyle = j % 2 ? "#fabc7022" : "#3a150b1f";
      c.fillRect(0, rand() * h, w, rand() * 2);
    }
    c.strokeStyle = c.fillStyle = "#ffe7b1";
    for (const [y, b] of [
      [19, 4],
      [33, 2],
      [175, 4],
      [190, 9],
      [284, 8],
      [298, 4],
      [397, 3],
      [420, 3],
    ]) {
      c.lineWidth = b;
      c.beginPath();
      for (let i = 0; i <= w; i += 4) c.lineTo(i, y + 1.3 * sin((i * TAU * 3) / w) + rand() * 1.55);
      c.stroke();
    }
    c.lineJoin = "round";
    c.lineWidth = 8;
    c.beginPath();
    for (let i = 0; i <= 40; i++) c.lineTo((i * w) / 40, 237 + (i % 2 ? 29 : -29) + rand() * 3);
    c.stroke();
    for (let i = 0; i < 40; i++) {
      const x = (i * w) / 40;
      for (const [y, r] of [
        [i % 2 ? 217 : 257, 6],
        [156, 3.4],
        [322, 3],
        [408, 4],
      ]) {
        c.beginPath();
        c.arc(x, y, r * (0.85 + rand() * 0.3), 0, TAU);
        c.fill();
      }
    }
    for (let j = 0; j < 55000; j++) {
      c.fillStyle = j % 2 ? "#290d072e" : "#ffedb934";
      c.fillRect(rand() * w, rand() * h, rand() * 2, 1 + rand());
    }
  });
  map.wrapS = T.RepeatWrapping;
  return new T.MeshPhongMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.003,
    side: T.DoubleSide,
    shininess: 12,
    specular: 0x24160d,
  });
}
// The same surface coordinates generate the intact pot and the curved shards.
// Perturb sector boundaries continuously so adjoining pieces share torn edges.
const profile = [
  [0.02, -0.92],
  [0.34, -0.91],
  [0.55, -0.81],
  [0.76, -0.65],
  [0.91, -0.44],
  [0.99, -0.22],
  [1, 0.04],
  [0.945, 0.26],
  [0.821, 0.45],
  [0.64, 0.61],
  [0.55, 0.71],
  [0.55, 0.786],
  [0.679, 0.819],
  [0.69, 0.893],
  [0.64, 0.92],
  [0.52, 0.918],
  [0.493, 0.854],
  [0.491, 0.71],
  [0.03, 0.68],
];
function surface(left, right, low, high, slices, rows) {
  const verts = [],
    uv = [],
    ix = [];
  for (let j = 0; j <= rows; j++) {
    const v = low + ((high - low) * j) / rows;
    for (let i = 0; i <= slices; i++) {
      const u = left + ((right - left) * i) / slices;
      const a = TAU * (u + 0.013 * sin(18 * v + TAU * u) + 0.008 * sin(41 * v + 3 * TAU * u));
      const b = v + sin(Math.PI * v) * (0.039 * sin(u * TAU * 6 + v * 8) + 0.022 * sin(19 * TAU * u));
      const k = b * (profile.length - 1),
        l = Math.min(profile.length - 2, Math.floor(k)),
        f = k - l;
      const r = profile[l][0] * (1 - f) + profile[l + 1][0] * f;
      const y = profile[l][1] * (1 - f) + profile[l + 1][1] * f;
      verts.push(r * sin(a), y, r * cos(a));
      uv.push(a / TAU, (y + 0.92) / 1.84);
      if (i && j) {
        const n = j * (slices + 1) + i;
        ix.push(n - slices - 2, n - slices - 1, n, n - slices - 2, n, n - 1);
      }
    }
  }
  // Add an unpainted broken edge and inner wall to each shard.
  const inner = verts.length / 3;
  const faceCount = ix.length;
  for (let i = 0; i < inner; i++) {
    verts.push(verts[i * 3] * 0.95, verts[i * 3 + 1] * 0.95, verts[i * 3 + 2] * 0.95);
    uv.push(0.13 + (0.02 * i) / inner, 0.33);
  }
  for (let i = 0; i < faceCount; i += 3) ix.push(inner + ix[i], inner + ix[i + 2], inner + ix[i + 1]);
  function seam(a, b) {
    ix.push(a, b, inner + b, a, inner + b, inner + a);
  }
  for (let i = 0; i < slices; i++) {
    seam(i + 1, i);
    seam(inner - 2 - i, inner - 1 - i);
  }
  for (let j = 0; j < rows; j++) {
    const row = j * (slices + 1);
    seam(row, row + slices + 1);
    seam(row + 2 * slices + 1, row + slices);
  }
  const g = new T.BufferGeometry();
  g.setIndex(ix);
  g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
function marigolds(jar) {
  const detail = new T.Group();
  const rng = random(861);
  ring(23, (s, c, a, i) => {
    const head = group(detail, s * 0.684, 0.577 + 0.02 * sin(a * 5), c * 0.684);
    head.rotation.y = a;
    const color = [0xffa408, 0xdb4010, 0xffbf13, 0xc8340c][i % 4];
    ball(head, color, 0, 0, 0, 0.1, 0.097, 0.087, 7);
    ring(10, (x, y, b, j) => {
      const petal = ball(
        head,
        j % 2 ? color : 0xff8604,
        x * 0.067,
        y * 0.068,
        0.041 + rng() * 0.022,
        0.038,
        0.055,
        0.042,
        6,
      );
      petal.rotation.z = -b;
    });
    for (let j = 0; j < 3; j++)
      ball(head, color, 0.037 * sin(j * 2.1), 0.032 * cos(j * 2.1), 0.086, 0.04, 0.045, 0.04, 6);
    const leaf = ball(head, i % 2 ? 0x547318 : 0x2c5617, 0.078, -0.137, 0.04, 0.055, 0.142, 0.02, 7);
    leaf.rotation.set(-0.6, 0, 0.42);
  });
  mesh(jar, solid(detail), new T.MeshPhongMaterial({ vertexColors: true, shininess: 6 }));
  for (let k = 0; k < 3; k++) trim(jar, 0, 0.67 + k * 0.033, 0, 0.617 - k * 0.023, 0.028, 0xc5883e, 56);
}
function braid(parent) {
  const rope = new T.Group();
  for (let j = 0; j < 3; j++) {
    const path = Array.from({ length: 510 }, (_, i) => {
      const a = i * 0.65 + (j * TAU) / 3;
      return [0.022 * sin(a), i * 0.021, 0.022 * cos(a)];
    });
    tube(rope, [0xb67334, 0xe0a45a, 0x84451a][j], path, 0.022, path.length);
  }
  mesh(parent, solid(rope), new T.MeshPhongMaterial({ vertexColors: true }));
}
function staff(parent) {
  const bat = group(parent);
  const timber = new T.MeshPhongMaterial({ map: grain("#b66727"), shininess: 32 });
  turned(
    bat,
    timber,
    [
      [0, -9],
      [0.245, -9],
      [0.21, -4],
      [0.16, -0.15],
      [0.15, -0.06],
      [0.12, -0.014],
      [0.07, 0],
      [0, 0],
    ],
    24,
  );
  for (const [y, w] of [
    [0.35, 0.015],
    [0.427, 0.043],
    [0.5, 0.015],
    [3.36, 0.014],
    [3.45, 0.052],
    [3.54, 0.015],
  ])
    trim(bat, 0, -y, 0, 0.155 + 0.013 * y, w, 0x942511, 20);
  for (let i = 0; i < 14; i++)
    trim(bat, 0, -3.8 - 0.123 * i, 0, 0.19, 0.065, i % 3 ? 0x88251a : 0xb2401e, 16).rotation.z = 0.14;
  trim(bat, 0, -0.278, 0, 0.162, 0.012, gold, 20);
  return bat;
}
function guide(root) {
  const ink = makeTexture(512, 512, (c) => {
    c.translate(256, 256);
    c.strokeStyle = c.fillStyle = "#fff";
    c.shadowColor = "#683e10";
    c.shadowBlur = 6;
    c.lineWidth = 5;
    c.beginPath();
    c.arc(0, 0, 191, 0, TAU);
    c.stroke();
    c.setLineDash([4, 11]);
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 206, 0, TAU);
    c.stroke();
    c.fillRect(-17, -1.5, 34, 3);
    c.fillRect(-1.5, -17, 3, 34);
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo(d * 214, 0);
      c.lineTo(d * 242, 18);
      c.lineTo(d * 242, -18);
      c.fill();
    }
  });
  const mat = new T.MeshBasicMaterial({ map: ink, transparent: true, depthWrite: false });
  return mesh(root, new T.PlaneGeometry(3, 3), mat, 0, 0, -2);
}
function fragments(root, mat) {
  const parts = [],
    rand = random(319),
    burst = group(root);
  const clay = mat.clone();
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 9; i++) {
      const geo = surface(i / 9, (i + 1) / 9, j / 4, (j + 1) / 4, 9, 10);
      geo.computeBoundingBox();
      const base = geo.boundingBox.getCenter(vec());
      geo.center();
      parts.push({ obj: mesh(burst, geo, clay), base });
    }
  const petals = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), new T.MeshPhongMaterial(), 96);
  petals.frustumCulled = false;
  burst.add(petals);
  for (let i = 0; i < petals.count; i++) {
    const obj = new T.Object3D();
    obj.scale.set(0.056, 0.026 + rand() * 0.07, 0.021);
    petals.setColorAt(i, new T.Color([0xf9a30c, 0xed4412, 0xffdf34, 0xe5eb98, 0x63921d][i % 5]));
    parts.push({ obj, base: vec(rand() - 0.5, 0.53 * rand(), rand() - 0.5), petal: i });
  }
  for (const a of parts) {
    a.vx = a.base.x * 2 + rand() * 3 - 2.22;
    a.vy = 0.55 + rand() * (a.petal === undefined ? 3.8 : 6.45);
    a.vz = rand() * 5 - 2.5;
    a.spin = rand() * 14 - 7;
    a.roll = rand() * 10 - 5;
  }
  const flash = glow(burst, 0, 0, 1.5, 4.5, 0xffce73, 0.9);
  const offset = vec(),
    launch = new T.Euler(tilt, 0, 0, "ZXY");
  return (p, time, floor, spin) => {
    burst.visible = time >= 0 && time < 1.15;
    if (!burst.visible) return;
    burst.position.set(p.dx, -p.dy, 0);
    flash.material.opacity = Math.max(0, 0.92 - time * 6.7);
    const elapsed = time * 1.31,
      gravity = 16;
    launch.set(tilt, spin, -p.angle);
    const scale = 1 - smooth((time - 0.83) / 0.32);
    for (const a of parts) {
      const { obj, base, vx, vy, vz } = a;
      offset.copy(base).applyEuler(launch);
      const { x, y } = offset;
      const level = floor + p.dy + vz * 0.12 + (a.petal === undefined ? 0.155 : 0);
      const contact = (vy + Math.sqrt(vy * vy + 2 * gravity * Math.max(0, y - level))) / gravity;
      const after = Math.max(0, elapsed - contact),
        air = elapsed - after + Math.min(0.19, after) * 0.37;
      const bounce = Math.max(0, after * (0.26 * (gravity * contact - vy) - (gravity * after) / 2));
      const h = elapsed < contact ? y + elapsed * (vy - (gravity * elapsed) / 2) : level + bounce;
      obj.position.set(x + (vx + p.velocity * 0.23) * air, h, offset.z + vz * air);
      obj.rotation.set(tilt + air * a.spin, spin + a.roll * air, -p.angle + air * a.spin, "ZXY");
      if (a.petal === undefined) obj.scale.setScalar(scale);
      else {
        obj.updateMatrix();
        obj.matrix.scale(offset.setScalar(scale));
        petals.setMatrixAt(a.petal, obj.matrix);
      }
    }
    petals.instanceMatrix.needsUpdate = true;
  };
}
const tilt = 0.152;
export function court({ scene, camera, renderer, reduced }) {
  const root = group(scene),
    hanger = group(root),
    rope = group(hanger, 0, 0.73, 0),
    jar = group(hanger);
  const mat = pottery();
  const body = turned(jar, mat, profile, 80);
  const uv = body.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (body.geometry.attributes.position.getY(i) + 0.92) / 1.84);
  marigolds(jar);
  braid(rope);
  const bat = staff(root),
    ring = guide(root),
    particles = fragments(root, mat);
  // Tapping the lobby pot only disturbs its garland. No fragments or scoring.
  const loose = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), new T.MeshPhongMaterial(), 14);
  const flower = new T.Object3D();
  loose.frustumCulled = false;
  for (let i = 0; i < loose.count; i++)
    loose.setColorAt(i, new T.Color([0xffa408, 0xe65717, 0xffcd39][i % 3]));
  root.add(loose);
  const motes = dust(root);
  motes.material.size = 2.75;
  const shadow = shade(root, 0, 0, -1, 1.36, 0.206, 0.83);
  shadow.rotation.x = 0;
  const shadowSize = shadow.scale.clone();
  const floorGuide = guide(root);
  floorGuide.scale.y = 0.2;
  floorGuide.material.opacity = 0.8;
  let w, h, cx, cy, r, floor;
  function resize(width, height) {
    w = width;
    h = height;
    viewport(camera, w, h);
    cx = w * 0.5;
    cy = h * (w / h < 0.87 ? 0.445 : 0.414);
    r = Math.min(h * 0.148, w * 0.151);
    floor = (cy - h * (h < 650 ? 0.71 : 0.738)) / r;
    root.scale.setScalar(r);
    floorGuide.position.y = shadow.position.y = floor;
    motes.scale.set(w / (8 * r), h / (7 * r), 1);
    rope.scale.y = Math.max(1, h / r / 10);
    return { w, h, cx, cy, r };
  }
  function render({ p, t, active, age, result }) {
    const hit = age - 0.104,
      broken = result?.hit && hit >= 0;
    const quiet = reduced.matches;
    const wobble = !quiet && result?.graze && hit >= 0 ? 0.14 * sin(hit * 28) * Math.exp(-hit * 6) : 0;
    const shake = !quiet && broken ? 0.033 * Math.max(0, 1 - hit / 0.18) : 0;
    root.position.set(cx + r * shake * sin(hit * 120), -cy + r * shake * cos(hit * 87), 0);
    hanger.scale.setScalar(p.scale ?? 1);
    hanger.position.set(p.dx, (cy - p.y) / r, 0);
    hanger.rotation.z = -p.angle - wobble;
    rope.rotation.z = broken && !quiet ? 0.21 * sin(hit * 21) * Math.exp(-hit * 4) : 0;
    jar.visible = !broken;
    jar.rotation.x = tilt;
    jar.rotation.y = quiet ? 0 : p.dx * 0.168;
    shadow.visible = !broken && p.ground !== null;
    shadow.position.set(p.dx, active ? floor : (cy - p.ground) / r, -1);
    shadow.scale.copy(shadowSize).multiplyScalar(p.scale ?? 1);
    shadow.material.opacity = 0.82 - p.lift * 0.41;
    loose.visible = Boolean(p.petals);
    if (loose.visible) {
      p.petals.forEach(({ x, y, spin, size }, i) => {
        flower.position.set((x - cx) / r, (cy - y) / r, 2);
        flower.rotation.set(spin * 0.5, 0, spin);
        flower.scale.set(size * 0.58, size, size * 0.28);
        flower.updateMatrix();
        loose.setMatrixAt(i, flower.matrix);
      });
      loose.instanceMatrix.needsUpdate = true;
    }
    motes.visible = !quiet;
    motes.rotation.z = t * 0.041;
    ring.visible = active && !result;
    floorGuide.visible = bat.visible = active;
    ring.material.color.setHex(p.inside && t >= 0.32 ? 0xffffdd : 0xffd455);
    floorGuide.material.color.setHex(0xffcc61);
    const f = quiet ? 0 : smooth(age / 0.104) - smooth((age - 0.16) / 0.48),
      sweep = sin(Math.PI * f);
    const idle = quiet ? 0 : sin(t * 2.25) * 0.035;
    bat.position.set(
      (Math.min(w * 0.352, h * 0.54) / r) * (1 - f) + 0.31 * sweep + idle - 0.09 * f,
      -0.53 - idle + 0.61 * f + 0.26 * sweep,
      2.3 - f * 1.29,
    );
    bat.rotation.set(-0.44 - 0.21 * f, 0.08, 0.395 + 0.55 * f - 0.13 * sweep, "ZXY");
    particles(p, broken && !quiet ? hit : -1, floor, jar.rotation.y);
    renderer.render(scene, camera);
  }
  return { resize, render };
}
