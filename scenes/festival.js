import * as T from "three";
import {
  group,
  ball,
  cyl,
  turned,
  trim,
  rod,
  tube,
  plinth,
  glow,
  shade,
  blossom,
  foliage,
  sin,
  cos,
  ring,
  gold,
  leaf,
  red,
  cream,
  teal,
  ink,
  wood,
  TAU,
  cached,
  mesh,
} from "./model.js";
import { carpet } from "./petals.js";

function lamp(p) {
  const body = group(p, 1.11, 0, -0.18);
  shade(body, 0, 0.012, 0, 1.9, 1.58);
  turned(
    body,
    gold,
    [
      [0, 0],
      [1.02, 0],
      [1.06, 0.08],
      [0.99, 0.15],
      [0.87, 0.17],
      [0.78, 0.29],
      [0.48, 0.36],
      [0.25, 0.62],
      [0.2, 0.67],
      [0.19, 0.84],
      [0.11, 1.02],
      [0.095, 2.13],
      [0.15, 2.27],
      [0.32, 2.52],
      [0.71, 2.6],
      [1.08, 2.78],
      [1.19, 2.94],
      [1.21, 3],
      [0.87, 2.92],
      [0.21, 2.84],
      [0.15, 2.92],
      [0.11, 3.56],
      [0.2, 3.73],
      [0.19, 3.89],
      [0.08, 4.18],
      [0, 4.48],
    ],
    64,
  );
  for (const [y, r] of [
    [0.11, 1.03],
    [0.35, 0.55],
    [0.63, 0.25],
    [0.8, 0.22],
    [1.24, 0.159],
    [1.84, 0.154],
    [2.31, 0.23],
    [2.49, 0.37],
    [2.97, 1.2],
    [3.5, 0.23],
    [3.59, 0.18],
  ])
    trim(body, 0, y, 0, r, 0.045);
  cyl(body, 0x814514, 0, 2.935, 0, 1.03, 0.01, 1.03, 48);
  const flames = [];
  ring(7, (s, c, a) => {
    const wick = group(body, s * 1.13, 3.05, c * 1.13);
    wick.rotation.y = a;
    ball(wick, gold, 0, -0.08, 0.04, 0.158, 0.065, 0.24);
    ball(wick, ink, 0, 0, 0.1, 0.056, 0.1, 0.056);
    const flame = group(wick, 0, 0.01, 0.1);
    const mat = cached("flame", () => new T.MeshBasicMaterial({ color: 0xffed9a }));
    turned(
      flame,
      mat,
      [
        [0, 0],
        [0.065, 0.024],
        [0.096, 0.145],
        [0.071, 0.26],
        [0, 0.53],
      ],
      16,
    );
    glow(flame, 0, 0.18, 0, 1.04);
    flames.push(flame);
  });
  return (t) =>
    flames.forEach((f, i) => {
      f.scale.y = 0.95 + 0.15 * sin(t * 8 + i * 3) + 0.08 * sin(t * 17 + i);
      f.rotation.z = 0.12 * sin(t * 4 + i);
    });
}

function fruit(p) {
  const bowl = group(p, -1.2, 0.025, 0.64);
  shade(bowl, 0, 0, 0, 1.8, 1.4);
  turned(bowl, gold, [
    [0, 0],
    [0.71, 0],
    [0.74, 0.11],
    [0.62, 0.17],
    [0.98, 0.3],
    [1.19, 0.61],
    [1.2, 0.77],
    [0.98, 0.61],
    [0, 0.45],
  ]);
  trim(bowl, 0, 0.74, 0, 1.19, 0.053);
  trim(bowl, 0, 0.21, 0, 0.76, 0.033);
  ring(2, (s, c, a) => {
    const h = trim(bowl, 1.17 * c, 0.69, 0, 0.21, 0.048);
    h.rotation.set(0, Math.PI / 2, 0);
  });
  ball(bowl, cream, 0, 0.65, 0, 1.08, 0.36, 1.08, 24);
  for (let i = 0; i < 6; i++) {
    const banana = group(bowl, -0.27, 0.94, -0.17);
    banana.rotation.y = 1.5 + i * 0.33;
    tube(
      banana,
      i % 2 ? 0xfed150 : 0xec9e29,
      [
        [0, 0, 0],
        [0.39, 0.01, 0],
        [0.73, 0.17, 0],
        [0.9, 0.49, 0],
      ],
      0.119,
      10,
    );
    ball(banana, wood, 0.9, 0.49, 0, 0.065, 0.12, 0.065);
  }
  for (let i = 0; i < 4; i++)
    ball(
      bowl,
      [0x8caa40, 0xe19728, 0x7d9d34, 0xf4bf4d][i],
      0.4 * cos(i * 2),
      0.9 + 0.146 * i,
      0.35 * sin(i * 2),
      0.34,
      0.36,
      0.32,
      20,
    );
  const nut = ball(bowl, 0x82502a, 0.61, 1.03, -0.14, 0.39, 0.58, 0.39, 22);
  nut.rotation.z = -0.37;
  for (let i = 0; i < 5; i++) foliage(bowl, 0.48 + i * 0.11, 1.25, -0.46, 0.17, 0.64).rotation.z = -0.36 * i;
}

export function vishu(root) {
  const base = plinth(root, 3.25, -2.38, 0x235343);
  const flame = lamp(base);
  fruit(base);
  const sprays = [];
  tube(
    root,
    0x412b1c,
    [
      [-3.85, 2.56, -0.56],
      [-1.91, 3.2, -0.77],
      [0.75, 3.01, -1.18],
      [3.94, 3.66, -0.98],
    ],
    0.057,
  );
  for (let i = 0; i < 14; i++) {
    const x = -3.69 + i * 0.569,
      y = 3.08 + 0.43 * Math.pow(x / 3.8, 3) + 0.09 * cos(i / 3);
    const spray = group(root, x, y, -0.43 - 0.61 * (i % 2));
    sprays.push(spray);
    const n = [6, 10, 7, 9, 5, 7, 5, 4, 2, 3, 4, 6, 8, 11][i];
    for (const d of [-1, 1]) {
      const l = foliage(spray, 0.26 * d, 0.05, -0.07, 0.19, 0.52, i % 2 ? 0x517f39 : 0x77913b);
      l.rotation.z = d * 1.26;
      l.rotation.x = 0.4 * sin(i);
    }
    rod(spray, 0x888333, [0, 0, 0], [0, -n * 0.224, 0], 0.015);
    for (let j = 0; j < n; j++) {
      const a = j * 2.4;
      const f = blossom(
        spray,
        0.119 * cos(a),
        -0.14 - j * 0.222,
        0.16 * sin(a),
        0.212 - j * 0.011,
        (i + j) % 3 ? 0xffbd19 : 0xffdc55,
      );
      f.rotation.set(0.36 * cos(i + j), sin(a) * 0.68, a);
    }
    ball(spray, 0xffd031, 0, -0.08 - n * 0.224, 0, 0.057, 0.088, 0.057, 8);
  }
  for (let i = 0; i < 23; i++) {
    const f = blossom(base, 2.38 * sin(i * 6.8), 0.069, 1.8 + 0.38 * sin(i * 2), 0.13 + (i % 4) * 0.02);
    f.rotation.set(-1.4, i * 0.55, 0.04);
  }
  return (t) => {
    flame(t);
    sprays.forEach((s, i) => (s.rotation.z = 0.068 * sin(t * 1.7 + i * 0.6)));
  };
}
function parasol(base, x, y, z, scale, col) {
  const umbrella = group(base, x, y, z);
  umbrella.scale.setScalar(scale);
  const height = y / scale;
  cyl(umbrella, gold, 0, (0.4 - height) / 2, 0, 0.052, height + 0.4);
  cyl(base, gold, x, 0.06, z, 0.19, 0.12, 0.26);
  cyl(base, gold, x, 0.16, z, 0.081, 0.14, 0.173);
  const shade = group(umbrella);
  // Twelve curved fabric panels stretch between the ribs of the canopy.
  const profile = [
    [2, 0],
    [1.86, 0.35],
    [1.56, 0.68],
    [1.1, 0.97],
    [0.54, 1.17],
    [0, 1.27],
  ];
  ring(12, (_, __, a, i) => {
    const rib = group(shade);
    rib.rotation.y = a;
    const g = cached(
      "silk",
      () =>
        new T.LatheGeometry(
          profile.map((p) => new T.Vector2(...p)),
          6,
          0,
          TAU / 12,
        ),
    );
    mesh(rib, g, i % 2 ? col : 0xd87a28);
    const trimGroup = group(rib);
    for (let j = 1; j < profile.length; j++) {
      const [r, h] = profile[j - 1],
        [nr, nh] = profile[j];
      rod(trimGroup, gold, [0, h, r], [0, nh, nr], 0.016);
    }
    const ornament = group(rib, 0.496, 0.4, 1.785);
    ornament.rotation.y = TAU / 24;
    ball(ornament, cream, 0, 0, 0, 0.087, 0.16, 0.049, 9).rotation.x = -0.46;
    for (let j = 0; j < 4; j++) {
      const a = (j * TAU) / 48,
        u = sin(a) * 1.98,
        v = cos(a) * 1.98;
      const len = 0.22 + 0.09 * cos(j * 1.57);
      ball(rib, col, u, -0.05, v, 0.16, 0.148, 0.125, 9).rotation.y = a;
      rod(rib, gold, [u, -0.07, v], [u, -len - 0.12, v], 0.017);
      ball(rib, cream, u, -len, v, 0.045);
      cyl(rib, gold, u, -len - 0.11, v, 0.02, 0.16, 0.071, 8);
    }
  });
  for (const [y, r] of [
    [0, 2],
    [0.13, 1.96],
    [0.23, 1.916],
    [1.26, 0.18],
  ])
    trim(shade, 0, y, 0, r, 0.033);
  turned(shade, gold, [
    [0, 1.26],
    [0.15, 1.28],
    [0.07, 1.39],
    [0.105, 1.47],
    [0, 1.88],
  ]);
  return shade;
}
function drum(p, x, z, tilt) {
  const drum = group(p, x, 0.18, z);
  drum.rotation.z = tilt;
  cyl(drum, wood, 0, 1, 0, 0.73, 1.91, 0.73, 40);
  for (const y of [0.1, 1.94]) {
    cyl(drum, ink, 0, y, 0, 0.802, 0.16);
    trim(drum, 0, y, 0, 0.8, 0.027);
  }
  cyl(drum, cream, 0, 2.034, 0, 0.75, 0.05, 0.75, 48);
  trim(drum, 0, 2.03, 0, 0.78, 0.031);
  ring(20, (s, c, a, i) => {
    rod(
      drum,
      cream,
      [s * 0.75, 0.18, c * 0.75],
      [sin(a + TAU / 20) * 0.75, 1.9, cos(a + TAU / 20) * 0.75],
      0.018,
    );
    rod(drum, gold, [s * 0.75, 0.18, c * 0.75], [s * 0.75, 1.88, c * 0.75], 0.013);
    if (i % 2 === 0) ball(drum, gold, s * 0.76, 1.5, c * 0.76, 0.052, 0.075, 0.052);
  });
  const sticks = [];
  for (const side of [-1, 1]) {
    const stick = group(drum, 0.62 * side, 2.76, 0.51);
    rod(stick, 0xc07738, [0, 0, 0], [-side * 0.49, -0.68, -0.34], 0.041);
    sticks.push(stick);
  }
  return sticks;
}
export function pooram(root) {
  const p = plinth(root, 3.64, -2.46, 0x852e24);
  const canopies = [
    parasol(p, -2.35, 3.71, -0.75, 0.82, teal),
    parasol(p, 2.35, 3.84, -0.85, 0.85, 0x9c2930),
    parasol(p, 0, 4.55, 0.03, 1.02, 0xb83024),
  ];
  const sticks = [...drum(p, -1, 1.01, 0.22), ...drum(p, 1, 1.06, -0.21)];
  shade(p, 0, 0.01, 1, 3.6, 1.44);
  return (t) => {
    sticks.forEach((s, i) => (s.rotation.x = -0.78 * Math.abs(sin(t * 6 + i * 1.44))));
    canopies.forEach((shade, i) => {
      shade.rotation.z = (1 - i) * 0.085 + sin(t * 1.7 + i) * 0.035;
      shade.rotation.y = t * 0.36 * (i === 2 ? -1 : 1);
      const k = 1 - Math.pow(1 - Math.min(1, t * 1.6), 3);
      shade.scale.set(0.23 + 0.77 * k, 1, 0.23 + 0.77 * k);
    });
  };
}
export function flower(root) {
  const tray = group(root);
  tray.rotation.x = 0.9;
  const p = plinth(tray, 3.56, 0, 0x304b31);
  const map = new T.CanvasTexture(carpet());
  map.colorSpace = T.SRGBColorSpace;
  const face = mesh(
    p,
    new T.CircleGeometry(3.47, 88),
    new T.MeshLambertMaterial({ map, transparent: true }),
    0,
    0.045,
  );
  face.rotation.x = -Math.PI / 2;
  ring(72, (s, c, a, i) => {
    const b = blossom(p, s * 3.35, 0.08, c * 3.35, 0.165, i % 2 ? 0xffab23 : 0xffd24b);
    b.rotation.set(-1.23, a, 0.2);
  });
  return (t) => {
    tray.rotation.x = 0.94 + 0.055 * sin(t * 0.72);
    p.rotation.y = t * 0.12;
  };
}
