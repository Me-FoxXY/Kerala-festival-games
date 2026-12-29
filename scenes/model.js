import * as T from "three";
export const TAU = Math.PI * 2,
  { sin, cos } = Math;
export const gold = 0xe5a849,
  cream = 0xffedbd,
  leaf = 0x326447,
  teal = 0x16615b,
  red = 0xb93d27,
  ink = 0x28191a,
  wood = 0x75361d;
export const vec = (...a) => new T.Vector3(...a);
export const group = (p, x = 0, y = 0, z = 0) => put(p, new T.Group(), x, y, z);
function put(p, o, x, y, z) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
export function ring(n, fn) {
  for (let i = 0; i < n; i++) {
    let a = (i * TAU) / n;
    fn(sin(a), cos(a), a, i);
  }
}
export function makeTexture(w, h, draw) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d"), w, h);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const soft = makeTexture(128, 128, (c) => {
  const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "white");
  grad.addColorStop(0.42, "#ffffff91");
  grad.addColorStop(1, "#fff0");
  c.fillStyle = grad;
  c.fillRect(0, 0, 128, 128);
});
const mats = new Map(),
  meshes = new Map();
export function cached(id, fn) {
  if (!meshes.has(id)) meshes.set(id, fn());
  return meshes.get(id);
}
export function material(color) {
  if (color.isMaterial) return color;
  if (!mats.has(color)) {
    const metal = color === gold;
    mats.set(
      color,
      new T.MeshPhongMaterial({ color, shininess: metal ? 55 : 18, specular: metal ? 0xffd497 : 0x212020 }),
    );
  }
  return mats.get(color);
}
export function mesh(p, g, color, x = 0, y = 0, z = 0) {
  const o = put(p, new T.Mesh(g, material(color)), x, y, z);
  o.castShadow = o.receiveShadow = !o.material.transparent && !o.material.isMeshBasicMaterial;
  return o;
}
export function ball(p, col, x, y, z, w, h = w, d = w, segments = 12) {
  const g = cached("sphere" + segments, () => new T.SphereGeometry(1, segments, Math.ceil(segments * 0.7)));
  const o = mesh(p, g, col, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function cyl(p, col, x, y, z, r, h, b = r, n = 32) {
  const g = cached("c" + n + "-" + r / b, () => new T.CylinderGeometry(r / b, 1, 1, n));
  const o = mesh(p, g, col, x, y, z);
  o.scale.set(b, h, b);
  return o;
}
const up = vec(0, 1, 0),
  delta = vec();
export function link(o, a, b) {
  o.position.copy(a).lerp(b, 0.5);
  delta.subVectors(b, a);
  o.scale.y = delta.length();
  o.quaternion.setFromUnitVectors(up, delta.normalize());
  return o;
}
export function rod(p, col, a, b, r, end = r, n = 10) {
  return link(cyl(p, col, 0, 0, 0, r, 1, end, n), vec(...a), vec(...b));
}
export function tube(p, col, points, r, segments = 24) {
  return mesh(
    p,
    new T.TubeGeometry(new T.CatmullRomCurve3(points.map((a) => vec(...a))), segments, r, 7),
    col,
  );
}
export function turned(p, col, profile, n = 48) {
  const g = cached(
    "lathe" + n + JSON.stringify(profile),
    () =>
      new T.LatheGeometry(
        profile.map((k) => new T.Vector2(...k)),
        n,
      ),
  );
  return mesh(p, g, col);
}
export function trim(p, x, y, z, r, w, col = gold, n = 48) {
  const g = cached("trim" + n + "-" + w / r, () => new T.TorusGeometry(1, w / r, 6, n));
  const o = mesh(p, g, col, x, y, z);
  o.scale.setScalar(r);
  o.rotation.x = Math.PI / 2;
  return o;
}
export function shade(p, x, y, z, w, d, opacity = 0.6) {
  const m = cached(
    "shade" + opacity,
    () =>
      new T.MeshBasicMaterial({ map: soft, color: 0x160b08, transparent: true, depthWrite: false, opacity }),
  );
  const o = mesh(
    p,
    cached("flat", () => new T.PlaneGeometry(2, 2)),
    m,
    x,
    y,
    z,
  );
  o.rotation.x = -Math.PI / 2;
  o.scale.set(w, d, 1);
  o.castShadow = o.receiveShadow = false;
  return o;
}
export function glow(p, x, y, z, r, col = 0xffb443, opacity = 0.72) {
  const m = cached(
    "glow" + col + opacity,
    () =>
      new T.SpriteMaterial({
        map: soft,
        color: col,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity,
      }),
  );
  const o = put(p, new T.Sprite(m), x, y, z);
  o.scale.setScalar(r);
  return o;
}
export function plinth(p, r = 3.5, y = -2.35, col = teal) {
  const base = group(p, 0, y, 0);
  cyl(base, 0x452622, 0, -0.24, 0, r * 0.99, 0.25, r * 0.935, 80);
  cyl(base, col, 0, -0.075, 0, r, 0.15, r, 80);
  trim(base, 0, -0.15, 0, r, 0.036, gold, 80);
  trim(base, 0, -0.32, 0, r * 0.947, 0.028, gold, 80);
  trim(base, 0, 0.002, 0, r * 0.93, 0.016, gold, 80);
  shade(base, 0, -0.415, 0, r * 1.35, r * 1.35, 0.32);
  return base;
}
// Identical parts share one GPU draw. Retain the original transform hierarchy
// for animation, including joints that drive the instanced paddles and limbs.
export function batch(root) {
  const buckets = new Map(),
    updates = [];
  root.traverse((o) => {
    if (!o.isMesh || o.material.transparent) return;
    const key = o.geometry.uuid + o.material.uuid;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(o);
  });
  const inverse = new T.Matrix4(),
    local = new T.Matrix4();
  for (const items of buckets.values()) {
    if (items.length < 3) continue;
    const first = items[0],
      inst = new T.InstancedMesh(first.geometry, first.material, items.length);
    inst.frustumCulled = false;
    inst.castShadow = first.castShadow;
    inst.receiveShadow = first.receiveShadow;
    for (const item of items) item.visible = false;
    root.add(inst);
    updates.push(() => {
      for (let i = 0; i < items.length; i++)
        inst.setMatrixAt(i, local.multiplyMatrices(inverse, items[i].matrixWorld));
      inst.instanceMatrix.needsUpdate = true;
    });
  }
  return () => {
    root.updateMatrixWorld(true);
    inverse.copy(root.matrixWorld).invert();
    for (const update of updates) update();
  };
}
export function blossom(p, x, y, z, r, col = 0xffbe1e) {
  const flower = group(p, x, y, z);
  ring(5, (s, c, a) => {
    const petal = ball(flower, col, s * r * 0.54, c * r * 0.54, 0, r * 0.37, r * 0.55, r * 0.19, 7);
    petal.rotation.z = -a;
  });
  ball(flower, 0xce6321, 0, 0, r * 0.16, r * 0.29, r * 0.29, r * 0.15, 7);
  return flower;
}
export function foliage(p, x, y, z, w, h, col = leaf) {
  const o = ball(p, col, x, y, z, w, h, w * 0.18, 9);
  return o;
}
export function dust(p) {
  const data = [];
  for (let i = 0; i < 60; i++) data.push(4.3 * sin(i * 342.1), 3.55 * cos(i * 129.78), 3.1 * sin(i * 16));
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  const o = new T.Points(
    g,
    new T.PointsMaterial({
      color: 0xffcc79,
      map: soft,
      transparent: true,
      depthWrite: false,
      size: 0.074,
      opacity: 0.72,
    }),
  );
  p.add(o);
  return o;
}
