import * as T from "three";
import { batch, dust, sin, cos } from "./model.js";
import { vishu, pooram, flower } from "./festival.js";
import { boat, village } from "./sports.js";
export function opening() {
  const stage = document.querySelector("#scene"),
    hero = stage.closest(".hero");
  const skip = document.querySelector("#skip"),
    replay = document.querySelector("#replay");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const still = (key) => "assets/scene-" + key + ".webp";
  for (const key of ["vishu", "pooram"]) {
    const image = new Image();
    image.loading = "lazy";
    image.alt = "";
    image.src = still(key);
    document.getElementById(key).prepend(image);
  }
  function theatre() {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (!gl) return null;
    const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
    const camera = new T.PerspectiveCamera(24, 9 / 8, 0.5, 65);
    const scene = new T.Scene();
    const sun = new T.DirectionalLight(0xffe2bf, 2.18);
    sun.position.set(-5, 8, 6);
    const rim = new T.DirectionalLight(0xffcc86, 2.43);
    rim.position.set(2, 4, -5);
    scene.add(sun, rim, new T.HemisphereLight(0xfff3dc, 0xe4b095, 1.56));
    const gpu = gl.getExtension("WEBGL_debug_renderer_info");
    const software = gpu && /swiftshader|llvmpipe/i.test(gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL));
    if (!software && innerWidth > 680) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFShadowMap;
      Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 21 });
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.normalBias = 0.025;
      sun.shadow.bias = -0.0008;
      sun.castShadow = true;
    }
    const motes = dust(scene);
    const makers = { vishu, pooram, boat, flower };
    const models = new Map();
    function build(key) {
      if (!models.has(key)) {
        const root = new T.Group();
        const move = makers[key] ? makers[key](root) : village(root, key);
        const flush = batch(root);
        models.set(key, { root, move, flush, key });
      }
      return models.get(key);
    }
    stage.append(canvas);
    let model,
      visible = true,
      frame = 0,
      stamp = 0,
      age = 0,
      pointerX = 0,
      pointerY = 0,
      yaw = 0,
      pitch = 0,
      slow = 0,
      quality = 1;
    function resize() {
      const px = Math.min(stage.clientWidth * Math.min(2, devicePixelRatio), software ? 800 : 1320);
      renderer.setSize(
        Math.max(1, Math.round(px * quality)),
        Math.max(1, Math.round((px * quality * 8) / 9)),
        false,
      );
    }
    function draw() {
      const rest = reduce.matches;
      const t = rest ? 1.1 : age;
      const enter = rest ? 0 : Math.max(0, 1 - age / 0.95) ** 3;
      yaw = rest ? 0 : yaw + 0.09 * (pointerX - yaw);
      pitch = rest ? 0 : pitch + 0.09 * (pointerY - pitch);
      const θ = (model.key === "boat" ? 0.24 : 0.17) + sin(t * 0.58) * 0.12 + yaw * 0.18 - enter * 0.31;
      const tilt = (model.key === "flower" ? 0.31 : 0.226) + pitch * 0.08 + 0.026 * cos(0.7 * t);
      const r = (22.8 + enter * 2) * (model.key === "boat" ? 1.015 : 1);
      camera.position.set(r * sin(θ) * cos(tilt), r * sin(tilt), r * cos(θ) * cos(tilt));
      camera.lookAt(0, 0, 0);
      model.root.position.y = -0.44 * enter + 0.036 * sin(t * 1.56);
      model.move(t);
      model.flush();
      motes.rotation.y = t * 0.13;
      motes.position.y = sin(0.65 * t) * 0.29;
      renderer.render(scene, camera);
    }
    function loop(now) {
      frame = 0;
      if (hero.hidden || !visible || document.hidden || gl.isContextLost() || !model) return;
      const delta = now - stamp;
      if (delta >= 1000 / 60 - 0.5) {
        if (delta > 48 && delta < 400) slow++;
        else slow = Math.max(0, slow - 1);
        if (slow >= 16 && quality > 0.7) {
          quality *= 0.8;
          slow = 0;
          resize();
        }
        age += Math.min(0.16, delta * 0.001);
        stamp = now;
        draw();
      }
      if (!reduce.matches) frame = requestAnimationFrame(loop);
    }
    function resume() {
      if (hero.hidden || !model || !visible || document.hidden || gl.isContextLost()) return;
      cancelAnimationFrame(frame);
      stamp = performance.now();
      draw();
      if (!reduce.matches) frame = requestAnimationFrame(loop);
    }
    resize();
    const observer = new ResizeObserver(() => {
      resize();
      resume();
    });
    observer.observe(stage);
    if ("IntersectionObserver" in window)
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) resume();
      }).observe(hero);
    document.addEventListener("visibilitychange", resume);
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || reduce.matches) return;
      const b = stage.getBoundingClientRect();
      pointerX = T.MathUtils.clamp(((e.clientX - b.left) * 2) / b.width - 1, -1, 1);
      pointerY = T.MathUtils.clamp(((e.clientY - b.top) * 2) / b.height - 1, -1, 1);
    });
    hero.addEventListener("pointerleave", () => {
      pointerX = pointerY = 0;
    });
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      canvas.hidden = true;
      placeholder(model.key);
    });
    canvas.addEventListener("webglcontextrestored", () => {
      canvas.hidden = false;
      stage.querySelector("img")?.remove();
      resume();
    });
    return (key, instant) => {
      if (model?.key !== key) {
        if (model) scene.remove(model.root);
        model = build(key);
        scene.add(model.root);
        age = instant ? 1.1 : 0;
        if (!instant && !reduce.matches)
          canvas.animate([{ opacity: 0.26 }, { opacity: 1 }], { duration: 440, easing: "ease-out" });
      }
      if (gl.isContextLost()) placeholder(key);
      else resume();
    };
  }
  function placeholder(key) {
    let image = stage.querySelector("img");
    if (!image) {
      image = new Image();
      image.alt = "";
      stage.append(image);
    }
    image.src = still(key);
  }
  let render;
  function display(key, instant = false) {
    hero.dataset.art = stage.dataset.art = key;
    if (render) render(key, instant);
    else placeholder(key);
  }
  const chapters = [
    ["vishu", "Vishu", "വിഷു", 2350],
    ["pooram", "Thrissur Pooram", "തൃശ്ശൂർ പൂരം", 2180],
    ["sports", "Uriyadi · Kuttiyum Kolum", "ഉറിയടി · കുറ്റിയും കോലും", 1920],
    ["vadam", "Vadamvali", "വടംവലി", 1850],
    ["boat", "Onam · Vallam Kali", "ഓണം · വള്ളംകളി", 1800],
  ];
  let timer,
    chapter = -1,
    closing;
  const page = document.querySelectorAll("header, main, footer");
  function stop(instant = false) {
    if (chapter === -1) return;
    clearTimeout(timer);
    chapter = -1;
    const finish = () => {
      hero.hidden = true;
      skip.hidden = true;
      page.forEach((el) => (el.inert = false));
      if (document.activeElement === document.body)
        document.querySelector("#showcase").focus({ preventScroll: true });
    };
    if (instant || reduce.matches) finish();
    else {
      closing = hero.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], {
        duration: 620,
        easing: "cubic-bezier(.7,0,.2,1)",
      });
      closing.onfinish = finish;
    }
  }
  function openStory() {
    clearTimeout(timer);
    closing?.cancel();
    page.forEach((el) => (el.inert = true));
    hero.hidden = false;
    if (render === undefined) {
      try {
        render = theatre();
      } catch (error) {
        console.warn("3D renderer unavailable", error);
        render = null;
      }
    }
    skip.hidden = false;
    skip.focus({ preventScroll: true });
    chapter = 0;
    function turn() {
      const [key, en, ml, duration] = chapters[chapter];
      document.querySelector("#chapter").textContent = t(en, ml);
      display(key);
      timer = setTimeout(() => {
        chapter++;
        if (chapter === chapters.length) stop();
        else turn();
      }, duration);
    }
    turn();
  }
  replay.hidden = false;
  replay.onclick = () => {
    scrollTo({ top: 0, behavior: "instant" });
    openStory();
  };
  skip.onclick = () => stop();
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") stop(true);
  });
  let touchY;
  hero.addEventListener(
    "touchstart",
    (e) => {
      touchY = e.touches[0].clientY;
    },
    { passive: true },
  );
  hero.addEventListener(
    "touchend",
    (e) => {
      if (touchY - e.changedTouches[0].clientY > 54) stop();
    },
    { passive: true },
  );
  hero.addEventListener(
    "wheel",
    (e) => {
      if (e.deltaY > 10 && !e.ctrlKey) stop();
    },
    { passive: true },
  );
  reduce.addEventListener("change", () => stop(true));
  let first = true;
  try {
    first = sessionStorage.getItem("kalikkalam.3d") !== "1";
    sessionStorage.setItem("kalikkalam.3d", "1");
  } catch {}
  if (((first && !location.hash) || location.hash === "#intro") && !reduce.matches) {
    openStory();
  }
}
