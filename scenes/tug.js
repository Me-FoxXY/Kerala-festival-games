import * as T from "three";
import {
  group,
  ball,
  makeTexture,
  cyl,
  link,
  vec,
  mesh,
  turned,
  trim,
  tube,
  shade,
  TAU,
  sin,
  cos,
} from "./model.js";
import { solid, random } from "./game-tools.js";

const brass = 0xffbf38,
  cloth = 0xffedca,
  hair = 0x231615;
const kit = [0xc22d1a, 0x047477];
const colors = new T.MeshPhongMaterial({ vertexColors: true, shininess: 10, specular: 0x161313 });
// Bake rigid pieces. The joints and fingers keep their own transforms.
function piece(parent, build) {
  const shape = new T.Group();
  build(shape);
  return mesh(parent, solid(shape), colors);
}
function head(p, skin, color, king, index) {
  return piece(p, (g) => {
    ball(g, skin, 0.005, 0.02, 0, 0.128, 0.154, 0.118, 18);
    ball(g, skin, 0.04, -0.06, 0, 0.101, 0.091, 0.096);
    ball(g, skin, 0.124, -0.02, 0, 0.039, 0.029, 0.03);
    ball(g, hair, -0.025, 0.085, 0, 0.146, 0.127, 0.134, 16);
    const rng = random(index + 31);
    for (let i = 0; i < 25; i++) {
      const a = (i * TAU) / 25;
      ball(g, hair, 0.108 * cos(a) - 0.026, 0.137 + 0.024 * rng(), 0.104 * sin(a), 0.039, 0.045, 0.042, 7);
    }
    if (!king && index !== 1) ball(g, hair, 0.049, -0.101, 0, 0.101, 0.061, 0.103);
    for (const d of [-1, 1]) {
      ball(g, skin, -0.038, -0.012, d * 0.115, 0.026, 0.04, 0.022);
      if (king) ball(g, brass, -0.04, -0.068, d * 0.123, 0.026, 0.034, 0.022);
      ball(g, hair, 0.069, -0.024, d * 0.094, 0.021, 0.066, 0.011).rotation.z = -0.3;
      ball(g, 0xfff1cf, 0.119, 0.013, d * 0.051, 0.012, 0.012, 0.027);
      ball(g, hair, 0.128, 0.012, d * 0.047, 0.009, 0.013, 0.011);
      ball(g, hair, 0.119, 0.038, d * 0.054, 0.013, 0.009, 0.044).rotation.x = -d * 0.23;
      tube(
        g,
        hair,
        [
          [0.149, -0.05, 0],
          [0.146, -0.055, d * 0.04],
          [0.125, -0.073, d * 0.083],
          [0.113, -0.055, d * 0.102],
        ],
        king ? 0.02 : 0.014,
        9,
      );
    }
    ball(g, 0x70261a, 0.141, -0.084, 0, 0.01, 0.006, 0.036);
    ball(g, 0xad2615, 0.135, 0.047, 0, 0.007, 0.015, 0.01);
    if (king) {
      turned(
        g,
        brass,
        [
          [0.15, 0.07],
          [0.16, 0.11],
          [0.145, 0.15],
          [0.143, 0.22],
          [0.115, 0.24],
          [0.07, 0.29],
          [0.05, 0.32],
          [0.012, 0.34],
        ],
        24,
      );
      trim(g, 0, 0.11, 0, 0.154, 0.011, 0xad5812);
      trim(g, 0, 0.217, 0, 0.145, 0.011, brass);
      for (let i = 0; i < 12; i++)
        ball(
          g,
          i % 2 ? 0xa12114 : 0x157675,
          0.143 * cos((i * TAU) / 12),
          0.165,
          0.143 * sin((i * TAU) / 12),
          0.017,
          0.034,
          0.017,
        );
      ball(g, brass, 0, 0.35, 0, 0.032);
    } else {
      cyl(g, color, -0.012, 0.085, 0, 0.151, 0.056, 0.147, 28);
      ball(g, color, -0.165, 0.067, 0.03, 0.047);
      for (const d of [-1, 1])
        ball(g, color, -0.229, 0.034 + d * 0.026, 0.04, 0.103, 0.021, 0.023).rotation.z = 0.42 - d * 0.23;
    }
  });
}

const dir = vec(),
  bend = vec(),
  joint = vec();
// Solve an elbow or knee in the plane defined by a preferred bend direction.
function limb(parent, skin, leg, side) {
  const r = leg ? 0.114 : 0.074;
  const top = turned(
    parent,
    skin,
    [
      [0.58 * r, 0],
      [0.94 * r, 0.18],
      [r, 0.45],
      [0.89 * r, 0.71],
      [0.69 * r, 1],
    ],
    12,
  );
  const bottom = turned(
    parent,
    skin,
    [
      [r * 0.65, 0],
      [0.78 * r, 0.21],
      [0.72 * r, 0.45],
      [0.44 * r, 0.87],
      [0.46 * r, 1],
    ],
    12,
  );
  const cap = ball(parent, skin, 0, 0, 0, 0.69 * r);
  const L = leg ? 0.425 : 0.344;
  return (a, b) => {
    dir.subVectors(b, a);
    const len = dir.length();
    dir.normalize();
    if (leg) bend.set(1, 0.15, 0.23 * side);
    else bend.set(-0.2, -1, 0.53 * side);
    bend.addScaledVector(dir, -bend.dot(dir)).normalize();
    joint
      .lerpVectors(a, b, 0.5)
      .addScaledVector(bend, Math.sqrt(Math.max(0.00035, L * L - len * len * 0.25)));
    cap.position.copy(joint);
    link(top, a, joint);
    link(bottom, joint, b);
    // Lathed limbs run from 0 to 1 along local Y, so anchor each at its first joint.
    top.position.copy(a);
    bottom.position.copy(joint);
  };
}
function athlete(parent, team, index, king) {
  const root = group(parent);
  root.scale.x = team ? -1 : 1;
  const color = kit[team],
    skin = [0x964d2c, 0xb86536, 0x733c26, 0xad5c30][king ? 3 : (index + team) % 3];
  const torso = piece(root, (g) => {
    const shirt = turned(
      g,
      color,
      [
        [0.148, -0.08],
        [0.17, 0.02],
        [0.15, 0.12],
        [0.182, 0.24],
        [0.206, 0.36],
        [0.177, 0.436],
        [0.085, 0.48],
      ],
      20,
    );
    shirt.scale.x = king ? 1.08 : 0.8;
    cyl(g, skin, 0, 0.48, 0, 0.087, 0.19);
    for (const s of [-1, 1]) {
      ball(g, skin, 0, 0.383, s * 0.196, 0.099, 0.103, 0.082);
      ball(g, color, 0.003, 0.39, s * 0.134, 0.136, 0.093, 0.066);
      if (king)
        tube(
          g,
          brass,
          [
            [0.036, 0.492, s * 0.122],
            [0.165, 0.39, s * 0.11],
            [0.205, 0.286, 0],
          ],
          0.013,
        );
    }
    if (king) ball(g, brass, 0.206, 0.261, 0, 0.022, 0.042, 0.036);
  });
  const wrap = piece(root, (g) => {
    const skirt = turned(
      g,
      cloth,
      [
        [0.262, -0.205],
        [0.247, -0.155],
        [0.225, -0.075],
        [0.177, 0.036],
        [0.18, 0.088],
      ],
      22,
    );
    skirt.scale.x = 0.91;
    trim(g, 0, -0.18, 0, 0.25, 0.012, brass, 24).scale.x = 0.226;
    cyl(g, color, 0, 0.066, 0, 0.184, 0.055, 0.182, 24);
    for (let j = 0; j < 6; j++)
      ball(g, cloth, 0.16, -0.09, (j - 2.5) * 0.044, 0.061, 0.127, 0.028).rotation.z = 0.26;
    ball(g, brass, 0.202, -0.092, 0.065, 0.016, 0.127, 0.013).rotation.z = 0.28;
  });
  const face = head(root, skin, color, king, index);
  const limbs = [-1, 1].map((side) => {
    const leg = limb(root, skin, true, side);
    const arm = limb(root, skin, false, side);
    const foot = piece(root, (g) => {
      ball(g, skin, 0.049, -0.033, 0, 0.146, 0.047, 0.059);
      ball(g, skin, 0, 0.002, 0, 0.063, 0.066, 0.052);
      for (let i = 0; i < 5; i++)
        ball(g, skin, 0.167 - i * 0.006, -0.052, 0.042 - i * 0.021, 0.046, 0.022, 0.014, 7);
    });
    const grip = piece(root, (g) => {
      ball(g, skin, 0, 0, side * -0.022, 0.071, 0.065, 0.055);
      for (let i = 0; i < 4; i++) ball(g, skin, 0.021 * i - 0.031, 0.01, 0.034, 0.014, 0.046, 0.027, 8);
      ball(g, skin, -0.042, 0.034, 0.023, 0.026, 0.026, 0.042);
    });
    const shadow = shade(root, 0, 0.011, 0, 0.29, 0.142, 0.96);
    return { side, leg, arm, foot, grip, shadow };
  });
  shade(root, 0, 0.006, 0, 0.78, 0.3, 0.64);
  const a = vec(),
    b = vec();
  let marker;
  return (t, offset, y, power, step, won, active) => {
    const phase = t * 3.7 + index * 0.62;
    const effort = power + 0.125 * sin(phase);
    const lean = 0.32 + effort * 0.26 - (won ? 0.22 : 0);
    const height = 0.768 - 0.064 * effort + 0.014 * cos(phase) + (won ? 0.06 : 0);
    root.position.x = offset + (team ? 1 : -1) * (1.32 + index * 1.12);
    torso.position.set(0, height, 0);
    torso.rotation.z = lean;
    wrap.position.copy(torso.position);
    wrap.rotation.z = 0.16;
    face.position.set(-0.5 * sin(lean) + 0.01, height + 0.5 * cos(lean) + 0.14, 0);
    if (active && !marker) {
      marker = group(root);
      for (const [radius, color, z] of [
        [0.164, 0x3c1d11, 0],
        [0.108, 0xffd447, 0.012],
      ]) {
        const triangle = mesh(
          marker,
          new T.CircleGeometry(radius, 3, -Math.PI / 2),
          new T.MeshBasicMaterial({ color }),
          0,
          0,
          z,
        );
        triangle.scale.y = 0.84;
      }
    }
    if (marker) {
      marker.visible = active;
      marker.position.set(face.position.x, face.position.y + 0.418 + 0.023 * sin(t * 5), 0);
    }
    face.rotation.set(0, -0.43, 0.03 - 0.08 * effort);
    for (const { side, leg, arm, foot, grip, shadow } of limbs) {
      const stride = Math.max(0, side * sin(step)) * Math.min(1, Math.abs(power) * 1.6);
      foot.position.set(side * 0.315 + 0.105 + side * 0.055 * stride, 0.079 + 0.07 * stride, side * 0.161);
      foot.rotation.z = -0.18 * stride;
      shadow.position.x = foot.position.x + 0.03;
      shadow.position.z = foot.position.z;
      a.set(0, height - 0.016, 0.119 * side);
      leg(a, foot.position);
      a.set(-0.384 * sin(lean), height + 0.384 * cos(lean), side * 0.195);
      grip.position.set(0.372 - side * 0.088, y, 0.202);
      b.copy(grip.position);
      b.x -= 0.03;
      arm(a, b);
    }
  };
}

// Three interlaced coir strands travel with the hands, knot and cotton pennant.
function hawser(parent) {
  const cord = group(parent);
  // Bake the repeating diagonal fibre ridges into one cylinder instead of
  // drawing thousands of tiny helix segments on each frame.
  const braid = makeTexture(128, 128, (ctx, w, h) => {
    const rng = random(27);
    for (let j = -3; j < 4; j++) {
      const y = (j * h) / 3;
      const shade = ctx.createLinearGradient(0, y, 0, y + h / 3);
      shade.addColorStop(0, "#773e15");
      shade.addColorStop(0.25, "#dda051");
      shade.addColorStop(0.62, "#ffda8f");
      shade.addColorStop(1, "#985121");
      ctx.save();
      ctx.transform(1, 0.66, 0, 1, 0, 0);
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, w, h / 3 + 1);
      for (let n = 0; n < 65; n++) {
        ctx.fillStyle = n % 2 ? "#ffe4b05c" : "#59260552";
        ctx.fillRect(rng() * w, y + (rng() * h) / 3, 4 + rng() * 21, 0.9);
      }
      ctx.restore();
    }
  });
  braid.wrapT = T.RepeatWrapping;
  braid.repeat.y = 58;
  const line = cyl(
    cord,
    new T.MeshPhongMaterial({ map: braid, shininess: 9 }),
    0,
    0,
    0,
    0.034,
    11,
    0.034,
    14,
  );
  line.rotation.z = Math.PI / 2;
  for (let i = -2; i <= 2; i++)
    trim(cord, i * 0.022, 0, 0, 0.041, 0.014, 0xcc1513, 16).rotation.set(0, Math.PI / 2, 0);
  const flag = group(cord, 0, -0.033, 0.041);
  mesh(
    flag,
    new T.PlaneGeometry(0.1, 0.363),
    new T.MeshBasicMaterial({ color: 0xf52310, side: T.DoubleSide }),
    0,
    -0.18,
    0,
  );
  const tail = group(flag);
  ball(tail, 0xac1114, 0.044, -0.127, 0.016, 0.044, 0.158, 0.016).rotation.z = 0.32;
  return (t, x, y, v) => {
    cord.position.set(x, y, 0.202);
    flag.rotation.z = 0.112 * sin(5.4 * t) + 0.045 * sin(t * 12) - v * 0.5;
    tail.rotation.z = 0.13 * sin(7 * t);
  };
}
export function tug({ scene, camera, renderer, reduced }) {
  const root = group(scene);
  const rope = hawser(root),
    players = new Map();
  for (const x of [-0.83, 0, 0.83]) {
    const line = mesh(
      root,
      new T.PlaneGeometry(0.044, 2.1),
      new T.MeshBasicMaterial({ color: x === 0 ? 0xfff4da : 0xf5d49a, transparent: true, opacity: 0.84 }),
    );
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.008, 0);
  }
  const rng = random(97);
  const grit = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 3),
    new T.MeshBasicMaterial({ color: 0xf4b161, transparent: true, opacity: 0.66 }),
    60,
  );
  root.add(grit);
  grit.frustumCulled = false;
  const grain = new T.Object3D();
  const dust = Array.from({ length: 60 }, () => [rng(), rng(), rng()]);
  let width,
    height,
    size = 0,
    last = 0,
    offset = 0;
  function resize(w, h) {
    width = w;
    height = h;
    size = 0;
    return { w, h };
  }
  function render({ time, shift, forces, count, solo, win, turn }) {
    if (size !== count) {
      size = count;
      const span = Math.max(2.73 + size * 2.15, ((height < 490 ? 5.25 : 4.19) * width) / height);
      const view = (span * height) / width;
      camera.left = -span / 2;
      camera.right = span / 2;
      camera.top = view * (height < 490 ? 0.569 : 0.605);
      camera.bottom = camera.top - view;
      camera.position.set(0, 3.55, 19);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }
    const dt = Math.max(0, Math.min(0.09, time - last));
    last = time;
    const quiet = reduced.matches,
      t = quiet ? 0 : time;
    const before = offset;
    offset = quiet ? shift * 0.83 : offset + (shift * 0.83 - offset) * (1 - Math.exp(-dt * 10));
    camera.position.x = offset * (count === 1 ? 0.32 : 0.65);
    const speed = quiet ? 0 : T.MathUtils.clamp((offset - before) / Math.max(dt, 0.001), -1, 1);
    const y = 0.931 + 0.014 * sin(t * 3.6) + 0.023 * (forces[0] + forces[1]);
    rope(t, offset, y, speed);
    for (const p of players.values()) p.group.visible = false;
    for (let side = 0; side < 2; side++)
      for (let i = 0; i < count; i++) {
        const king = solo && side === 1;
        const key = king ? "king" : side * 3 + i;
        if (!players.has(key)) {
          const holder = group(root);
          players.set(key, { group: holder, move: athlete(holder, side, i, king) });
        }
        const player = players.get(key);
        player.group.visible = true;
        const active = count > 1 && win === null && i === turn % count;
        const pull = quiet ? 0 : (count === 1 || active ? 1 : 0.65) * forces[side] - 0.46 * forces[1 - side];
        player.move(t, offset, y, pull, t * 11 + i, win === side, active);
      }
    grit.visible = !quiet;
    if (!quiet) {
      dust.forEach(([f, b, c], i) => {
        const side = i % 2,
          air = (t * 1.85 + f) % 1;
        const k = Math.floor(i / 2) % count;
        const intensity = Math.max(Math.abs(speed), forces[side]);
        grain.position.set(
          offset + (side ? 1 : -1) * (1.12 + 1.12 * k + air * (c - 0.3) + b * 0.28),
          0.04 + air * (1 - air) * 0.98 * b,
          c - 0.5,
        );
        grain.scale.setScalar(0.026 * sin(air * Math.PI) * intensity * (0.2 + b));
        grain.updateMatrix();
        grit.setMatrixAt(i, grain.matrix);
      });
      grit.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }
  return { resize, render };
}
