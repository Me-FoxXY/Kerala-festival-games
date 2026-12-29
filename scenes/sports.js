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
  makeTexture,
  ink,
  wood,
  TAU,
  cached,
  mesh,
  vec,
  link,
} from "./model.js";

function palm(p, x, z, size, dir) {
  const trunk = group(p, x, 0, z);
  trunk.scale.setScalar(size);
  trunk.rotation.z = dir * 0.13;
  tube(
    trunk,
    wood,
    [
      [0, 0, 0],
      [0.16, 1, 0],
      [0.11, 2.15, 0],
      [0, 3.2, 0],
    ],
    0.102,
    14,
  );
  const crown = group(trunk, 0, 3.2, 0);
  ring(10, (s, c, a, i) => {
    const frond = group(crown);
    frond.rotation.set(0, a, (i % 4) * 0.17 - 0.31, "YXZ");
    for (let j = 0; j < 6; j++) {
      const t = j / 6;
      const part = ball(
        frond,
        i % 2 ? 0x357759 : 0x638043,
        1.32 * t,
        0.29 * sin(t * 3.15) - 0.32 * t * t,
        0,
        0.28,
        0.06,
        0.12 + 0.15 * sin(t * 3.15),
        8,
      );
      part.rotation.z = 0.65 - 1.6 * t;
      for (const d of [-1, 1]) {
        const leaf = ball(
          frond,
          i % 2 ? 0x357759 : 0x638043,
          1.32 * t + 0.11,
          part.position.y - 0.07,
          d * 0.151,
          0.08,
          0.048,
          0.255 - 0.09 * t,
          7,
        );
        leaf.rotation.y = 0.65 * d;
        leaf.rotation.x = 0.49 * d;
      }
    }
  });
  for (let i = 0; i < 4; i++)
    ball(crown, 0x99582e, 0.19 * sin(i * 2), -0.15, 0.16 * cos(i * 2), 0.15, 0.2, 0.15);
}
function sun(root) {
  const map = cached("sunrise", () =>
    makeTexture(16, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#fff0b9");
      g.addColorStop(1, "#ee984c");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
  );
  const disc = mesh(root, new T.CircleGeometry(1.85, 64), new T.MeshBasicMaterial({ map }), 0.37, 1.01, -4.1);
  glow(root, 0.37, 1.02, -5.8, 7.1, 0xffad46, 0.48);
  disc.rotation.x = -0.19;
  for (let i = 0; i < 3; i++) {
    const bird = group(root, -1.8 + i * 0.7, 2.64 + i * 0.3, -2.92);
    for (let d of [-1, 1])
      tube(
        bird,
        cream,
        [
          [0, 0, 0],
          [d * 0.15, 0.129, 0],
          [d * 0.39, 0.18, 0],
        ],
        0.025,
        5,
      );
  }
}
function kol(root, small) {
  const pivot = group(root, small ? 1.92 : 1.74, -1.12, 0.33);
  const bat = group(pivot);
  cyl(bat, 0xbc672d, 0, 1.36, 0, 0.138, 3.66, 0.091);
  ball(bat, wood, 0, 3.18, 0, 0.14, 0.08, 0.14);
  for (let i = 0; i < 7; i++) cyl(bat, i % 2 ? red : gold, 0, -0.33 + i * 0.114, 0, 0.109, 0.063);
  for (let i = 0; i < 3; i++) trim(bat, 0, 2.9 + i * 0.08, 0, 0.133, 0.017);
  const stick = group(root);
  if (small) {
    turned(
      stick,
      0xe68e46,
      [
        [0, -0.94],
        [0.177, -0.61],
        [0.177, 0.61],
        [0, 0.94],
      ],
      16,
    );
    for (let i of [-1, 1]) trim(stick, 0, i * 0.46, 0, 0.18, 0.025, red);
  }
  return (t) => {
    const f = (t / 2) % 1;
    bat.rotation.z = small ? 0.24 - 0.66 * cos(f * TAU) : 0.3 + 0.78 * cos(f * TAU);
    if (!small) return;
    stick.position.set(3.2 - 2.29 * sin(f * Math.PI), 2.01 + 0.67 * 4 * f * (1 - f), 0.44);
    stick.rotation.set(0.35, 0.28, f * TAU + 1.24);
  };
}
function uriyadi(root, duet) {
  const pivot = group(root, duet ? -1.56 : -0.8, 3.12, 0);
  for (const x of [-3.31, 3.31]) {
    const post = group(root, x, -2.25, -0.54);
    cyl(post, wood, 0, 2.94, 0, 0.07, 5.88, 0.095);
    cyl(post, gold, 0, 0.12, 0, 0.145, 0.24, 0.205);
    for (const y of [0.36, 5.69, 5.82]) cyl(post, gold, 0, y, 0, 0.103, 0.062);
    ball(post, gold, 0, 5.96, 0, 0.116, 0.193, 0.116);
  }
  const orb = group(pivot, 0, -3.08, 0);
  orb.scale.setScalar(duet ? 0.83 : 1.06);
  tube(
    root,
    0xeec16f,
    [
      [-3.31, 3.52, -0.54],
      [pivot.position.x, 3.12, 0],
      [3.31, 3.52, -0.54],
    ],
    0.044,
  );
  ball(pivot, wood, 0, 0, 0, 0.12, 0.1, 0.13);
  for (let d of [-1, 1])
    tube(
      pivot,
      0xeeb971,
      Array.from({ length: 36 }, (_, i) => [
        0.027 * sin(i * 1.32) * d,
        -i * 0.064,
        0.027 * cos(i * 1.32) * d,
      ]),
      0.03,
      56,
    );
  const profile = [
    [0, -1.23],
    [0.53, -1.19],
    [0.87, -1.04],
    [1.15, -0.68],
    [1.28, -0.29],
    [1.295, 0.05],
    [1.23, 0.39],
    [1.04, 0.66],
    [0.78, 0.9],
    [0.716, 1.18],
    [0.85, 1.23],
    [0.85, 1.34],
    [0.64, 1.36],
    [0.61, 1.11],
    [0.53, 0.64],
    [0, 0.5],
  ];
  turned(orb, 0xc25329, profile, 64);
  trim(orb, 0, 1.32, 0, 0.823, 0.072, wood);
  for (const [y, r] of [
    [0.375, 1.24],
    [0.29, 1.257],
    [-0.27, 1.29],
    [-0.36, 1.27],
    [-0.98, 0.94],
  ])
    trim(orb, 0, y, 0, r, 0.023, cream);
  ring(17, (s, c, a) => {
    const ornament = group(orb, s * 1.3, 0.01, c * 1.3);
    ornament.rotation.y = a;
    for (const d of [-1, 1]) {
      rod(ornament, cream, [d * 0.23, 0, -0.017], [0, 0.185, 0], 0.023);
      rod(ornament, cream, [d * 0.23, 0, -0.017], [0, -0.185, 0], 0.023);
    }
    ball(ornament, gold, 0, 0, 0.01, 0.055);
  });
  trim(orb, 0, 1, 0, 0.774, 0.087, leaf);
  ring(22, (s, c, a, i) => {
    const f = blossom(orb, s * 0.892, 0.99, c * 0.892, 0.186, i % 2 ? 0xffb213 : 0xeb6922);
    f.rotation.y = a;
    foliage(f, 0, -0.173, 0.004, 0.085, 0.24).rotation.x = -0.67;
  });
  const shadow = shade(root, pivot.position.x, -2.219, 0, 1.46, 0.91);
  return (t) => {
    pivot.rotation.z = 0.295 * sin(t * 2.66);
    orb.rotation.y = 0.22 * t;
    shadow.position.x = pivot.position.x + 3.08 * sin(pivot.rotation.z);
  };
}
// Posable painted wood athletes. An elbow follows each hand on the shaft
// while knees are kept in a seated or planted stance.
function athlete(parent, team, skin, seated) {
  const body = group(parent),
    head = group(body, 0.03, 0.91, 0);
  const jersey = team ? 0x277f86 : 0xd54523;
  cyl(body, jersey, 0, 0.36, 0, 0.242, 0.625, 0.164, 14).scale.z *= 1.12;
  ball(body, skin, 0, 0.67, 0, 0.11, 0.154, 0.12);
  ball(head, skin, 0, 0, 0, 0.17, 0.221, 0.165);
  ball(head, ink, -0.034, 0.099, 0, 0.183, 0.158, 0.177);
  ball(head, skin, 0.165, -0.024, 0, 0.047, 0.055, 0.047);
  cyl(head, team ? gold : cream, 0, 0.072, 0, 0.19, 0.062, 0.19, 16);
  ball(head, ink, 0.079, -0.135, 0, 0.108, 0.08, 0.136);
  for (let d of [-1, 1]) {
    ball(head, ink, 0.129, 0.01, d * 0.113, 0.02, 0.019, 0.019);
    ball(head, skin, -0.061, -0.02, d * 0.154, 0.041, 0.057, 0.033);
  }
  cyl(parent, cream, 0, -0.036, 0, 0.189, 0.252, 0.291, 16);
  cyl(parent, gold, 0, -0.116, 0, 0.288, 0.035, 0.288, 16);
  for (const d of [-1, 1]) {
    const knee = seated ? [0.42, 0.02, d * 0.172] : [d * 0.29 + 0.15, -0.455, d * 0.12];
    const foot = seated ? [0.526, -0.401, d * 0.182] : [d * 0.465, -0.922, d * 0.17];
    rod(parent, skin, [0, -0.125, d * 0.1], knee, 0.099, 0.112);
    rod(parent, skin, knee, foot, 0.081, 0.08);
    ball(parent, skin, foot[0] + 0.057, foot[1], foot[2], 0.15, 0.074, 0.089);
  }
  const arms = [-1, 1].map((d) => {
    const shoulder = vec(),
      joint = vec(),
      hand = vec();
    const upper = cyl(parent, skin, 0, 0, 0, 0.076, 1, 0.092, 9),
      lower = cyl(parent, skin, 0, 0, 0, 0.054, 1, 0.082, 9);
    const fist = ball(parent, skin, 0, 0, 0, 0.073, 0.072, 0.066);
    return (x, y, z) => {
      shoulder.set(0, 0.534, 0.202 * d).applyQuaternion(body.quaternion);
      hand.set(x, y, z);
      fist.position.copy(hand);
      joint.copy(shoulder).lerp(hand, 0.5);
      joint.y -= Math.sqrt(Math.max(0, 0.12 - shoulder.distanceToSquared(hand) * 0.25)) * 0.75;
      joint.z += 0.086 * d;
      link(upper, shoulder, joint);
      link(lower, joint, hand);
    };
  });
  return { body, arms };
}
function tug(root) {
  const rope = group(root, 0, -1.03, 0.82);
  cyl(rope, 0xe2ad64, 0, 0, 0, 0.066, 7.95).rotation.z = Math.PI / 2;
  for (let i = 0; i < 56; i++) {
    const strand = trim(rope, -3.9 + i * 0.14, 0, 0, 0.067, 0.012, wood, 8);
    strand.rotation.set(0, 0.22, 1.25);
  }
  for (const d of [-1, 1]) cyl(rope, red, 0, -0.35, d * 0.068, 0.055, 0.79, 0.1, 10).rotation.z = 0.18 * d;
  const men = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const rower = group(root, side * (1.02 + i * 1.02), -1.145, 0.54 - i * 0.16);
      rower.rotation.y = side === 1 ? Math.PI : 0;
      rower.scale.setScalar(1.09);
      const person = athlete(rower, side === 1, [0x7a341a, 0x9e4827, 0x572511][i], false);
      shade(root, rower.position.x, -2.221, rower.position.z, 1, 0.48);
      men.push({ person, side, i });
    }
  }
  return (t) => {
    const pull = sin(t * 3.45);
    rope.position.x = 0.16 * pull;
    for (const { person, side, i } of men) {
      person.body.rotation.z = 0.44 + side * 0.196 * pull;
      person.arms[0](0.32 - 0.147 * side * pull, 0.09, (-side * (0.28 + i * 0.16)) / 1.09);
      person.arms[1](0.135 - 0.147 * side * pull, 0.09, (-side * (0.28 + i * 0.16)) / 1.09);
    }
  };
}
export function village(root, key) {
  const yard = plinth(root, 3.95, -2.25, 0xa96038);
  sun(root);
  palm(yard, 2.93, -1.62, 1.23, -1);
  palm(yard, -2.84, -1.35, 1.08, 1);
  const steps = [];
  if (key === "vadam") steps.push(tug(root));
  else {
    if (key !== "kutti") steps.push(uriyadi(root, key === "sports"));
    steps.push(kol(root, key !== "pot"));
  }
  return (t) => steps.forEach((step) => step(t));
}
function hull(p) {
  const surface = new T.BufferGeometry(),
    verts = [],
    indices = [];
  const side = (x, d) => [
    x,
    0.39 +
      0.09 * (x / 4) ** 2 +
      1.68 * Math.pow(Math.max(0, -x / 4.22), 7) +
      0.52 * Math.pow(Math.max(0, x / 4.22), 7),
    d * 0.54 * (1 - (x / 4.24) ** 4),
  ];
  for (let i = 0; i <= 48; i++) {
    const x = (i / 24 - 1) * 4.22,
      [, y, z] = side(x, 1);
    verts.push(x, y, -z, x, y - 0.43 - z * 0.36, -z * 0.57, x, y - 0.43 - z * 0.36, z * 0.57, x, y, z);
    if (!i) continue;
    for (let j = 0; j < 4; j++) {
      const a = (i - 1) * 4 + j,
        b = (i - 1) * 4 + ((j + 1) % 4);
      indices.push(a, b, a + 4, b, b + 4, a + 4);
    }
  }
  surface.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  surface.setIndex(indices);
  surface.computeVertexNormals();
  mesh(p, surface, new T.MeshPhongMaterial({ color: 0x45211b, side: T.DoubleSide }));
  for (const d of [-1, 1]) {
    const edge = Array.from({ length: 25 }, (_, i) => side(4.22 * (i / 12 - 1), d));
    tube(p, gold, edge, 0.043, 48);
    tube(
      p,
      red,
      edge.map(([x, y, z]) => [x, y - 0.128, z * 0.95]),
      0.039,
      48,
    );
    for (const [x, y, z] of edge) ball(p, gold, x, y - 0.235, z * 0.87, 0.039);
  }
  ball(p, gold, -4.22, 2.17, 0, 0.126);
  rod(p, gold, [-3.43, 0.98, 0], [-3.43, 2.79, 0], 0.032);
  const flagGeo = new T.PlaneGeometry(1, 0.57, 14, 4).translate(-0.5, 0, 0);
  const flag = mesh(
    p,
    flagGeo,
    new T.MeshLambertMaterial({ color: red, side: T.DoubleSide }),
    -3.43,
    2.44,
    0,
  );
  return (t) => {
    const pos = flagGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, -pos.getX(i) * 0.153 * sin(t * 5 + pos.getX(i) * 7));
    pos.needsUpdate = true;
    flagGeo.computeVertexNormals();
  };
}
// Local coordinates keep reflections anchored to the lake as the camera turns.
function backwater(platform) {
  const time = { value: 0 };
  const surface = new T.ShaderMaterial({
    uniforms: { time },
    vertexShader: `
 varying vec2 point;
 void main(){
   point=position.xy;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
 `,
    fragmentShader: `
 varying vec2 point;
 uniform float time;
 void main(){
   float x=point.x, y=point.y;
   float a=sin(2.2*x+4.5*y+time*1.3);
   float b=sin(x*5.3-y*3.2+time*1.6);
   float ripples=sin(y*36.+3.1*a+1.1*b+time*3.2)*.52
        +sin(y*23.+a*2.1-x*3.1-time*2.5)*.31+.17*b;
   float sun=exp(-pow(abs((x-.6)+a*.37+b*.21),2.)*.64);
   float shine=smoothstep(.42,.95,ripples);
   vec3 sea=mix(vec3(.09,.35,.36),vec3(.26,.57,.55),.54+.1*y+.18*a+.16*ripples);
   sea+=.08*shine;
   sea=mix(sea,vec3(1.,.78,.46),sun*(.13+.8*shine)*(.72+.06*y));
   gl_FragColor=vec4(sea,1.);
 }
 `,
  });
  const lake = mesh(platform, new T.CircleGeometry(4.29, 100), surface, 0, 0.025, 0);
  lake.castShadow = false;
  lake.rotation.x = -Math.PI / 2;
  return time;
}
export function boat(root) {
  sun(root);
  const platform = plinth(root, 4.35, -1.53, 0x235e5a);
  const water = backwater(platform);
  for (const [x, z, k, d] of [
    [-2.67, -2.37, 1.14, 1],
    [2.64, -2.55, 1.28, -1],
    [3.3, -1.82, 0.9, 1],
  ]) {
    ball(platform, 0x477353, x, 0, z, 0.78, 0.34, 0.65);
    palm(platform, x, z, k, d);
  }
  const wakes = group(platform, 0, 0.046, 0);
  for (let i = 0; i < 37; i++) {
    const z = 3.8 * sin(i * 24.51),
      x = cos(i * 62.8 + 0.1 * i) * Math.sqrt(15 - z * z);
    ball(wakes, i % 5 ? 0x78b5a6 : 0xffce86, x, 0, z, 0.11 + (i % 6) * 0.038, 0.009, 0.031, 7);
  }
  const ship = group(platform, 0, 0.153, 0.16);
  const flag = hull(ship),
    rowers = [];
  shade(platform, 0, 0.072, 0.15, 4.47, 0.98, 0.68);
  for (let i = 0; i < 10; i++) {
    for (const d of [-1, 1]) {
      const x = -2.56 + i * 0.588;
      const person = group(ship, x, 0.51 + 0.11 * (x / 3) ** 4, 0.227 * d);
      person.scale.setScalar(0.723);
      const { arms, body } = athlete(person, false, [0x914020, 0x763819, 0x602913][i % 3], true);
      const oar = group(person, 0.42, 0.52, 0.69 * d);
      rod(oar, 0xffc276, [0, 0.36, -0.12 * d], [0, -1.357, 0.54 * d], 0.033);
      ball(oar, gold, 0, -1.135, 0.45 * d, 0.052, 0.27, 0.131).rotation.x = -0.37 * d;
      const foam = ball(ship, 0xc0e1ce, x, -0.072, 1.06 * d, 0.2, 0.024, 0.066, 8);
      rowers.push({ arms, body, oar, i, d, foam, x });
    }
  }
  return (t) => {
    water.value = t;
    flag(t);
    ship.position.y = 0.16 + 0.04 * sin(t * 3.6);
    ship.rotation.z = 0.011 * cos(t * 3.7);
    wakes.position.x = 0.143 * cos(t * 2);
    for (const { arms, body, oar, i, d, foam, x } of rowers) {
      const phase = 4.62 * t - i * 0.036;
      const u = cos(phase),
        lift = Math.max(0, -sin(phase));
      body.rotation.z = -0.16 - 0.32 * u;
      oar.rotation.z = 0.48 * u;
      oar.position.set(0.375 + 0.161 * u, 0.465 + lift * 0.34, 0.558 * d);
      arms[d === 1 ? 0 : 1](
        oar.position.x - 0.23 * sin(oar.rotation.z),
        oar.position.y + 0.23 * cos(oar.rotation.z),
        0.45 * d,
      );
      arms[d === 1 ? 1 : 0](
        oar.position.x + 0.22 * sin(oar.rotation.z),
        oar.position.y - 0.22 * cos(oar.rotation.z),
        0.64 * d,
      );
      foam.position.x = x + 0.27 + 0.56 * u;
      foam.position.y = 0.048 - ship.position.y - foam.position.x * ship.rotation.z;
      foam.scale.z = 0.075 * (1 - lift) + 0.004;
      foam.scale.x = 0.19 * (1 - lift) + 0.004;
    }
  };
}
