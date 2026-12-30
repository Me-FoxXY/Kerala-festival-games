import * as T from "three";
import { opening } from "./main.js";
import { tug } from "./tug.js";
import { court } from "./court.js";
import { regatta } from "./regatta.js";

// The hub and both games share a single cacheable, offline-capable bundle.
if (document.querySelector("#scene")) opening();
else window.gameStage = gameStage;

function gameStage(original, image, reduced) {
  const onLake = original.closest("#lake") !== null;
  const tugging = original.id === "tugCanvas";
  const fallback = onLake ? window.backwaters : tugging ? window.tugFallback : window.createCourt;
  const canvas = original.cloneNode(false);
  let renderer, sceneArt, backup, lastArgs, gl, fence;
  const draw = onLake ? "frame" : "render";
  function useCanvas(reason) {
    if (backup) return;
    if (reason) console.warn("Switching to Canvas rendering", reason);
    if (canvas.parentNode) canvas.replaceWith(original);
    original.dataset.renderer = "canvas";
    renderer?.dispose();
    sceneArt = null;
    backup = fallback(original, image, reduced);
    backup.resize();
    if (lastArgs) paintBackup(...lastArgs);
  }
  function paintBackup(first, lanes) {
    if (onLake) return backup.frame(first, lanes);
    if (first.result?.hit) first.particles.canvas ??= backup.shatter();
    backup.render({ ...first, particles: first.particles?.canvas });
  }
  try {
    gl = canvas.getContext("webgl2", { alpha: true, antialias: !onLake, powerPreference: "low-power" });
    if (!gl) {
      original.dataset.renderer = "canvas";
      return fallback(original, image, reduced);
    }
    renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: !onLake });
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(0, 1, 0, -1, 1, 24000);
    camera.position.z = 12000;
    const light = new T.DirectionalLight(0xffe2bd, 2.37);
    light.position.set(-5, 7, 4);
    const rim = new T.DirectionalLight(0xffd593, 2.9);
    rim.position.set(-3, 3, -4);
    scene.add(light, rim, new T.HemisphereLight(0xfff9eb, 0xe4b5a3, 1.38));
    sceneArt = (onLake ? regatta : tugging ? tug : court)({ scene, camera, renderer, reduced, image });
    canvas.dataset.renderer = "three";
    original.replaceWith(canvas);
    canvas.addEventListener("webglcontextlost", () => useCanvas(), { once: true });
  } catch (error) {
    console.warn("3D unavailable", error);
    renderer?.dispose();
    return fallback(original, image, reduced);
  }
  const gpu = tugging && gl.getExtension("WEBGL_debug_renderer_info");
  const software = gpu && /swiftshader|llvmpipe/i.test(gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL));
  let quality = 1,
    last = 0,
    slow = 0;
  function resize() {
    if (backup) return backup.resize();
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight);
    const budget = software
      ? 560000
      : onLake || tugging
        ? Math.min(w, h) < 680
          ? 920000
          : 1540000
        : 1830000;
    const d = Math.min(devicePixelRatio, 2, Math.sqrt(budget / (w * h))) * quality;
    renderer.setSize(Math.round(w * d), Math.round(h * d), false);
    lastDraw = -Infinity;
    if (fence) {
      gl.deleteSync(fence);
      fence = null;
    }
    return sceneArt.resize(w, h, quality);
  }
  let lastDraw = -Infinity,
    live = false;
  function paint(...args) {
    lastArgs = args;
    if (backup) return paintBackup(...args);
    const now = performance.now(),
      delta = now - last;
    last = now;
    const playing = onLake ? Boolean(args[1]) : args[0].active;
    const changed = live !== playing;
    live = playing;
    // Keep score and input running at display cadence. Drop only redundant
    // drawing work while the GPU finishes the last boat frame.
    if (fence) {
      const pending = gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED;
      if (!changed && pending && now - lastDraw < 90) return;
      gl.deleteSync(fence);
      fence = null;
    }
    if (!changed && now - lastDraw < (software ? 44 : playing ? 15 : 31)) return;
    lastDraw = now;
    if (delta > 35 && delta < 900) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow >= 10 && quality > 0.68) {
      quality *= 0.8;
      slow = 0;
      resize();
    }
    try {
      sceneArt[draw](...args);
      if ((onLake || tugging) && !reduced.matches) fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    } catch (error) {
      useCanvas(error);
    }
  }
  resize();
  return { resize, [draw]: paint, shatter: () => ({}) };
}
