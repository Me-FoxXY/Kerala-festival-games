import * as T from "three";
import { makeTexture } from "./model.js";
export function random(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
export function smooth(x) {
  const a = Math.min(1, Math.max(0, x));
  return a * a * (3 - 2 * a);
}
export function viewport(camera, w, h) {
  camera.right = w;
  camera.bottom = -h;
  camera.updateProjectionMatrix();
}
export function grain(color) {
  const rand = random(441);
  return makeTexture(256, 512, (c, w, h) => {
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      const x = rand() * w,
        y = rand() * h;
      c.strokeStyle = i % 2 ? "#280c044d" : "#ffde9b40";
      c.lineWidth = 0.4 + rand() * 1.6;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + rand() * 6 - 3, y + 44, x + 1, y + rand() * 200);
      c.stroke();
    }
  });
}
// Merge rigid details once. Transform only the animated groups each frame.
export function solid(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(),
    mat = new T.Matrix4(),
    norm = new T.Matrix3(),
    v = new T.Vector3();
  const positions = [],
    normals = [],
    colors = [],
    indices = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry,
      { position, normal } = g.attributes;
    const n = positions.length / 3;
    mat.multiplyMatrices(inv, o.matrixWorld);
    norm.getNormalMatrix(mat);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mat);
      positions.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyNormalMatrix(norm);
      normals.push(v.x, v.y, v.z);
      const { r, g: green, b } = o.material.color;
      colors.push(r, green, b);
    }
    if (g.index) for (const j of g.index.array) indices.push(n + j);
    else for (let j = 0; j < position.count; j++) indices.push(n + j);
  });
  const g = new T.BufferGeometry();
  for (const [name, data] of [
    ["position", positions],
    ["normal", normals],
    ["color", colors],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(data, 3));
  g.setIndex(indices);
  return g;
}
