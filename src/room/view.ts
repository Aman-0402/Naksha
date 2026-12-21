// The live room: renderer, light and camera. It draws only while something is moving.
import {
  ACESFilmicToneMapping, DirectionalLight, HemisphereLight, Mesh, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene,
  ShadowMaterial, PlaneGeometry, SRGBColorSpace, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Design } from "../site";
import { buildRoom, disposeRoom } from "./build";

export function makeStudio(host: HTMLElement, preserve = false) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: preserve });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.debug.checkShaderErrors = !import.meta.env.PROD; // the check stalls the page
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  scene.add(new HemisphereLight("#fdf6ea", "#8a7f72", 0.9));
  const sun = new DirectionalLight("#fff0da", 1.9);
  sun.position.set(4, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.025;
  const ground = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.23;
  ground.receiveShadow = true;
  scene.add(sun, ground);

  const camera = new PerspectiveCamera(29, 1, 0.1, 80);
  return {
    renderer,
    scene,
    camera,
    size() {
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    },
    /** Looks into the two open sides; `turn` swings around the room. */
    frame(turn: number) {
      const distance = 12.9 * Math.max(1, 1.3 / camera.aspect);
      camera.position.set(Math.sin(turn) * distance * 0.87, distance * 0.48 + 1.1, Math.cos(turn) * distance * 0.87);
      camera.lookAt(0, 1.1, 0);
    },
    dispose() {
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

const REST = 0.66;

/** `drop` lets the furniture fall into place at first; after the opening film the room is already furnished. */
export function startView(host: HTMLElement, design: Design, { sway = false, drop = true, onReady = () => {} } = {}) {
  const studio = makeStudio(host);
  let room = buildRoom(design);
  let shown = design;
  studio.scene.add(room.group);
  // Turning the camera leaves the shadows as they are, so they are redrawn only when something in the room moves.
  studio.renderer.shadowMap.autoUpdate = false;
  let restless = true;

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let turn = still || !drop ? REST : REST + 0.35;
  let want = REST;
  let born = -1e9;
  let raf = 0;
  let ready = false;
  let visible = true;
  let gone = false;
  let dragFrom: number | null = null;
  let touched = false;

  const wake = () => {
    if (!raf && ready && visible && !gone) raf = requestAnimationFrame(draw);
  };

  const draw = (now: number) => {
    raf = 0;
    const swaying = sway && !still && !touched;
    if (swaying) want = REST + Math.sin(now / 4200) * 0.22;
    turn += (want - turn) * (still ? 1 : 0.08);
    // Furniture drops in piece by piece.
    let moving = false;
    room.pieces.forEach((p, i) => {
      const k = Math.min(1, Math.max(0, (now - born - i * 70) / 520));
      p.position.y = (p.userData.rest ??= p.position.y) + (1 - k) ** 3 * 2.2;
      p.visible = k > 0;
      if (k < 1) moving = true;
    });
    // One more shadow pass after the last piece lands.
    if (moving || restless) studio.renderer.shadowMap.needsUpdate = true;
    restless = moving;
    studio.frame(turn);
    studio.renderer.render(studio.scene, studio.camera);
    if (moving || swaying || Math.abs(want - turn) > 0.001) wake();
  };

  const canvas = studio.renderer.domElement;
  const down = (e: PointerEvent) => {
    dragFrom = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (dragFrom === null || e.clientX === dragFrom) return;
    want = Math.max(0.08, Math.min(1.45, want - (e.clientX - dragFrom) * 0.006));
    dragFrom = e.clientX;
    touched = true;
    wake();
  };
  const up = () => (dragFrom = null);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const resize = new ResizeObserver(() => {
    studio.size();
    wake();
  });
  resize.observe(host);
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  });
  seen.observe(host);

  studio.size();
  studio.frame(turn);
  // Shaders are built in the background, so the page does not freeze on the first visit.
  studio.renderer.compileAsync(studio.scene, studio.camera).catch(() => {}).then(() => {
    if (gone) return;
    ready = true;
    if (drop && !still) born = performance.now();
    wake();
    requestAnimationFrame(() => requestAnimationFrame(onReady));
  });

  return {
    show(next: Design) {
      if (Object.entries(next).every(([k, v]) => shown[k as keyof Design] === v)) return;
      const fresh = next.room !== shown.room;
      disposeRoom(room.group);
      room = buildRoom(next);
      shown = next;
      studio.scene.add(room.group);
      restless = true;
      // A new room drops in; a new material changes in place.
      born = fresh && !still ? performance.now() : -1e9;
      wake();
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      disposeRoom(room.group);
      studio.dispose();
    },
  };
}
