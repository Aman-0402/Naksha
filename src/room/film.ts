// Dev only. The opening film: a pencil draws the floor plan, the walls rise from it, rollers paint them,
// the furniture drops in and the lamp is switched on. Frames are saved and encoded into public/intro.mp4
// (see Agent.md). The last frame is the first ready look, the room on the home page.
import {
  CanvasTexture, Color, ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Plane,
  PlaneGeometry, PointLight, SRGBColorSpace, Vector3, BoxGeometry,
} from "three";
import { LOOKS, WALLS } from "../site";
import { buildRoom } from "./build";
import { makeStudio } from "./view";

export const LENGTH = 5.4;
// A touch lighter than the site's ink blue, which the video encode darkens back to.
const INK = "#193552";
const LINE = "#a8ccf0";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before `from`, 1 after `to`. */
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const ease = (k: number) => k * k * (3 - 2 * k);
const easeOut = (k: number) => 1 - (1 - k) ** 3;
/** Falls, then squashes back a touch. */
const land = (k: number) => (k < 0.72 ? (k / 0.72) ** 2 : 1 - Math.sin(((k - 0.72) / 0.28) * Math.PI) * 0.03);

// ---- The plan. Lines are in room units (x, z); the sheet covers 8.4 by 7.4 of them. ----
type Point = [number, number];
const rect = (x1: number, z1: number, x2: number, z2: number): Point[] => [[x1, z1], [x2, z1], [x2, z2], [x1, z2], [x1, z1]];
const ring = (x: number, z: number, r: number): Point[] => Array.from({ length: 25 }, (_, i) => [x + Math.cos((i / 24) * Math.PI * 2) * r, z + Math.sin((i / 24) * Math.PI * 2) * r] as Point);
const STROKES: { points: Point[]; width: number }[] = [
  // Outer walls, then what goes in the room, then the two dimension lines.
  { width: 7, points: [[-3.18, 2.5], [-3.18, -2.68], [3, -2.68], [3, -2.5], [-3, -2.5], [-3, 2.5], [-3.18, 2.5]] },
  { width: 3, points: [[-3, 2.5], [3, 2.5], [3, -2.5]] },
  { width: 4, points: rect(-1.1, -2.42, 1.5, -1.5) },
  { width: 3, points: rect(-1.55, -1.85, 1.85, 0.45) },
  { width: 3, points: ring(0.1, -0.6, 0.55) },
  { width: 4, points: rect(-2.97, -1.15, -2.47, 1.35) },
  { width: 4, points: rect(1.75, -0.15, 2.65, 0.75) },
  { width: 3, points: ring(2.45, -2.05, 0.22) },
  { width: 3, points: ring(-2.45, -2.0, 0.3) },
  { width: 8, points: [[1.55, -2.59], [2.35, -2.59]] },
  { width: 2.5, points: [[-3, 2.86], [3, 2.86], [3, 2.74], [3, 2.98], [3, 2.86], [-3, 2.86], [-3, 2.74], [-3, 2.98]] },
  { width: 2.5, points: [[3.36, -2.5], [3.36, 2.5], [3.24, 2.5], [3.48, 2.5], [3.36, 2.5], [3.36, -2.5], [3.24, -2.5], [3.48, -2.5]] },
];
const SHEET = { w: 8.4, h: 7.4, px: 1344, py: 1184 };
const lengthOf = (p: Point[]) => p.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const LENGTHS = STROKES.map((s) => lengthOf(s.points) + 1.2); // a little extra for moving the pencil
const TOTAL = LENGTHS.reduce((a, b) => a + b, 0);

/** Draws the plan up to `k` of the way and returns where the pencil is. */
function drawPlan(g: CanvasRenderingContext2D, k: number): Point {
  const { w, h, px, py } = SHEET;
  const X = (x: number) => ((x + w / 2) / w) * px;
  const Y = (z: number) => ((z + h / 2) / h) * py;
  g.clearRect(0, 0, px, py);

  // Faint squared paper, fading out towards the edges.
  g.strokeStyle = "rgb(168 204 240 / 0.13)";
  g.lineWidth = 1.5;
  for (let x = -4; x <= 4; x += 0.5) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), py); g.stroke(); }
  for (let z = -3.5; z <= 3.5; z += 0.5) { g.beginPath(); g.moveTo(0, Y(z)); g.lineTo(px, Y(z)); g.stroke(); }

  g.strokeStyle = LINE;
  g.lineCap = g.lineJoin = "round";
  let left = k * TOTAL;
  let pen: Point = STROKES[0].points[0];
  STROKES.forEach((stroke, n) => {
    if (left <= 0) return;
    let room = Math.min(left, lengthOf(stroke.points));
    left -= LENGTHS[n];
    g.lineWidth = stroke.width * 1.8;
    g.beginPath();
    g.moveTo(X(stroke.points[0][0]), Y(stroke.points[0][1]));
    for (let i = 1; i < stroke.points.length && room > 0; i++) {
      const a = stroke.points[i - 1];
      const b = stroke.points[i];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const f = d ? Math.min(1, room / d) : 1;
      pen = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
      g.lineTo(X(pen[0]), Y(pen[1]));
      room -= d;
    }
    g.stroke();
  });

  g.fillStyle = LINE;
  g.font = "700 52px 'Bricolage Grotesque Variable', sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.globalAlpha = span(k, 0.86, 0.95);
  g.fillText("15 ft", X(0), Y(3.15));
  g.save();
  g.translate(X(3.68), Y(0));
  g.rotate(-Math.PI / 2);
  g.fillText("12 ft", 0, 0);
  g.restore();
  g.globalAlpha = 1;

  g.globalCompositeOperation = "destination-in";
  const fade = g.createRadialGradient(px / 2, py / 2, py * 0.3, px / 2, py / 2, py * 0.62);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "transparent");
  g.fillStyle = fade;
  g.fillRect(0, 0, px, py);
  g.globalCompositeOperation = "source-over";
  return pen;
}

function pencil() {
  const g = new Group();
  const part = (mesh: Mesh, y: number) => {
    mesh.position.y = y;
    mesh.castShadow = true;
    g.add(mesh);
  };
  const m = (color: string, extra = {}) => new MeshStandardMaterial({ color, roughness: 0.5, emissive: color, emissiveIntensity: 0.25, ...extra });
  const tip = new Mesh(new ConeGeometry(0.11, 0.3, 6), m("#d9b48a"));
  tip.rotation.x = Math.PI;
  part(tip, 0.15);
  const lead = new Mesh(new ConeGeometry(0.035, 0.1, 6), m("#1f242c"));
  lead.rotation.x = Math.PI;
  part(lead, 0.05);
  part(new Mesh(new CylinderGeometry(0.11, 0.11, 1.5, 6), m("#e3a21a")), 1.05);
  part(new Mesh(new CylinderGeometry(0.115, 0.115, 0.16, 18), m("#c9ced3", { metalness: 0.8, roughness: 0.3 })), 1.88);
  part(new Mesh(new CylinderGeometry(0.11, 0.11, 0.18, 18), m("#d3766d")), 2.05);
  g.rotation.set(0.35, 0, -0.55);
  g.scale.setScalar(1.35);
  return g;
}

/** A paint roller lying along the wall's width, with its handle hanging down. */
function roller(color: string) {
  const g = new Group();
  const m = (c: string, extra = {}) => new MeshStandardMaterial({ color: c, roughness: 0.6, ...extra });
  const part = (mesh: Mesh, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };
  const sleeveColor = new Color(color).multiplyScalar(0.55);
  part(new Mesh(new CylinderGeometry(0.19, 0.19, 1.2, 28), m(`#${sleeveColor.getHexString()}`, { roughness: 0.95 })), 0, 0, 0).rotation.z = Math.PI / 2;
  for (const x of [-0.63, 0.63]) part(new Mesh(new CylinderGeometry(0.2, 0.2, 0.07, 28), m("#f4efe6")), x, 0, 0).rotation.z = Math.PI / 2;
  const metal = m("#e4e8ec", { metalness: 0.6, roughness: 0.3 });
  part(new Mesh(new BoxGeometry(0.06, 0.5, 0.06), metal), 0.66, -0.25, 0.06);
  part(new Mesh(new BoxGeometry(0.72, 0.06, 0.06), metal), 0.33, -0.5, 0.06);
  part(new Mesh(new CylinderGeometry(0.09, 0.09, 0.7, 16), m("#e3a21a")), 0, -0.86, 0.1);
  return g;
}

const STRIPES = 4;
/** Where the roller is (0..1 across, 0..1 up) after `k` of the job: up one stripe, down the next. */
function rolling(k: number): Point {
  const at = clamp(k) * STRIPES;
  const n = Math.min(STRIPES - 1, Math.floor(at));
  const f = ease(at - n);
  const across = (n + 0.5 + span(at - n, 0.85, 1) * (n < STRIPES - 1 ? 1 : 0)) / STRIPES;
  return [across, n % 2 ? 1 - f : f];
}

/** A sheet of paint over one wall that appears where the roller has been. */
function coat(width: number, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 320;
  const g = canvas.getContext("2d")!;
  const map = new CanvasTexture(canvas);
  const mesh = new Mesh(new PlaneGeometry(width, 3), new MeshStandardMaterial({ color, roughness: 0.95, alphaMap: map, alphaTest: 0.5 }));
  mesh.receiveShadow = true;
  return {
    mesh,
    set(k: number) {
      g.fillStyle = "#000";
      g.fillRect(0, 0, 640, 320);
      g.strokeStyle = "#fff";
      g.lineWidth = (640 / STRIPES) * 1.2;
      g.lineCap = "butt";
      g.lineJoin = "round";
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const [u, v] = rolling((k * i) / 120);
        const x = u * 640;
        const y = 320 - (v * 340 - 10);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      if (k > 0) g.stroke();
      map.needsUpdate = true;
    },
  };
}

export async function mountFilm(size = 720, scale = 2) {
  await document.fonts.load("700 52px 'Bricolage Grotesque Variable'").catch(() => {});
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:0;top:0;width:${size}px;height:${size}px`;
  document.body.append(host);
  const studio = makeStudio(host, true);
  const { renderer, scene, camera } = studio;
  renderer.setPixelRatio(scale);
  renderer.localClippingEnabled = true;
  studio.size();

  const { name: _, ...design } = LOOKS[0];
  const color = WALLS.find((w) => w.id === design.wall)!.color;
  const room = buildRoom(design);
  scene.add(room.group);

  // The shell, in the order build.ts adds it.
  const [base, floor, back, left, backCut, leftCut, backSkirt, leftSkirt] = room.group.children[0].children as Mesh[];
  const painted = back.material as MeshStandardMaterial;
  const plaster = new MeshStandardMaterial({ color: "#cdc6b8", roughness: 0.95 });
  const reveal = new Plane(new Vector3(-1, 0, 0), -3.2);
  (floor.material as MeshStandardMaterial).clippingPlanes = [reveal];

  const backCoat = coat(6, color);
  backCoat.mesh.position.set(0, 1.5, -2.495);
  const leftCoat = coat(5, color);
  leftCoat.mesh.position.set(-2.995, 1.5, 0);
  leftCoat.mesh.rotation.y = Math.PI / 2;
  const backRoller = roller(color);
  const leftRoller = roller(color);
  leftRoller.rotation.y = Math.PI / 2;

  // The living room's pieces, in the order build.ts adds them.
  const [sofa, rug, table, tv, chair, lamp, art, windowPiece, plant] = room.pieces;
  const order: [Object3D, number][] = [[rug, 0.9], [sofa, 2.2], [table, 2], [tv, 1.8], [windowPiece, 0.7], [art, 0.7], [chair, 2], [lamp, 1.6], [plant, 1.6]];
  const rest = new Map(order.map(([o]) => [o, o.position.y]));

  const lights: PointLight[] = [];
  const shades: MeshStandardMaterial[] = [];
  lamp.traverse((o) => {
    if (o instanceof PointLight) lights.push(o);
    else if (o instanceof Mesh && (o.material as MeshStandardMaterial).emissiveIntensity > 0.3) shades.push(o.material as MeshStandardMaterial);
  });
  const power = lights.map((l) => l.intensity);
  const glow = shades.map((m) => m.emissiveIntensity);

  const sheet = document.createElement("canvas");
  sheet.width = SHEET.px;
  sheet.height = SHEET.py;
  const ink = sheet.getContext("2d")!;
  const planMap = new CanvasTexture(sheet);
  planMap.colorSpace = SRGBColorSpace;
  planMap.anisotropy = 8;
  const planMat = new MeshBasicMaterial({ map: planMap, transparent: true, depthWrite: false, toneMapped: false });
  const plan = new Mesh(new PlaneGeometry(SHEET.w, SHEET.h), planMat);
  plan.rotation.x = -Math.PI / 2;
  plan.position.y = 0.02;
  const pen = pencil();
  scene.add(plan, pen, backCoat.mesh, leftCoat.mesh, backRoller, leftRoller);

  /** Sets the scene at `t`. The pencil and rollers follow `hand`, once per frame, so they stay sharp. */
  function pose(t: number, hand: number) {
    // Plan.
    const [x, z] = drawPlan(ink, span(hand, 0.05, 1.3));
    drawPlan(ink, span(t, 0.05, 1.3));
    planMap.needsUpdate = true;
    planMat.opacity = 1 - span(t, 1.75, 2.15);
    const away = easeOut(span(hand, 1.3, 1.6));
    pen.visible = away < 1;
    pen.position.set(x + away * 2.5, 0.02 + away * 3.5, z - away);

    // Build: the slab comes up, the floor is laid from left to right, then the walls rise.
    const slab = easeOut(span(t, 1.3, 1.6));
    base.visible = slab > 0;
    base.position.y = -0.11 - (1 - slab) * 0.5;
    floor.visible = t > 1.5;
    reveal.constant = lerp(-3.05, 3.05, ease(span(t, 1.5, 2.05)));
    const rise = easeOut(span(t, 1.55, 2.3));
    for (const wall of [back, left]) {
      wall.visible = rise > 0;
      wall.scale.y = Math.max(rise, 0.001);
      wall.position.y = 1.5 * rise;
    }
    for (const cut of [backCut, leftCut]) {
      cut.visible = rise > 0;
      cut.position.y = 3 * rise + 0.02;
    }

    // Paint.
    const paint = span(t, 2.3, 3.4);
    const done = paint >= 1;
    back.material = left.material = done ? painted : plaster;
    backSkirt.visible = leftSkirt.visible = done;
    backCoat.set(paint);
    leftCoat.set(paint);
    backCoat.mesh.visible = leftCoat.mesh.visible = paint > 0 && !done;
    backRoller.visible = leftRoller.visible = hand > 2.2 && hand < 3.52;
    const lift = easeOut(span(hand, 3.4, 3.52)) * 3;
    const [u, v] = rolling(span(hand, 2.3, 3.4));
    const y = clamp(v * 3, 0.35, 2.85) + lift;
    backRoller.position.set(-3 + u * 6, y, -2.28);
    // The left wall's sheet runs from the front (u = 0) to the back corner.
    leftRoller.position.set(-2.78, y, 2.5 - u * 5);

    // Furnish.
    order.forEach(([o, height], i) => {
      const from = 3.45 + i * 0.1;
      const k = span(t, from, from + 0.45);
      o.visible = k > 0;
      o.position.y = rest.get(o)! + (1 - land(k)) * height;
    });

    // The lamp is switched on, with one blink.
    const on = t < 4.6 ? 0 : t < 4.67 ? 1 : t < 4.75 ? 0.2 : 1;
    lights.forEach((l, i) => (l.intensity = power[i] * on * lerp(1.7, 1, span(t, 4.75, 5.3))));
    shades.forEach((m, i) => (m.emissiveIntensity = glow[i] * on));

    // Camera: straight down on the plan, then round to where the home page looks from.
    const tip = ease(span(t, 1.25, 2.35));
    const elevation = lerp(1.5705, Math.atan(0.48 / 0.87), tip);
    const turn = lerp(0, 0.66, tip) + Math.sin(span(t, 2.35, LENGTH - 0.3) * Math.PI) * 0.11;
    const distance = lerp(16.8, 19.2, tip) - ease(span(t, 4.3, LENGTH)) * 0.6;
    const aim = lerp(0, 1.1, tip);
    camera.position.set(Math.sin(turn) * Math.cos(elevation) * distance, aim + Math.sin(elevation) * distance, Math.cos(turn) * Math.cos(elevation) * distance);
    camera.lookAt(0, aim, 0);
  }

  const px = size * scale;
  const canvas = () => {
    const c = document.createElement("canvas");
    c.width = c.height = px;
    return c;
  };
  const one = canvas();
  const sum = canvas();
  const out = document.createElement("canvas");
  out.width = out.height = size;
  const g = one.getContext("2d")!;
  const a = sum.getContext("2d")!;
  const o = out.getContext("2d")!;
  o.imageSmoothingQuality = "high";

  /** One frame: several moments inside the shutter time, averaged, for motion blur. */
  function frame(t: number, samples = 4) {
    for (let i = 0; i < samples; i++) {
      pose(t + (i / samples) * (0.5 / 30), t);
      renderer.render(scene, camera);
      g.fillStyle = INK;
      g.fillRect(0, 0, px, px);
      g.drawImage(renderer.domElement, 0, 0, px, px);
      a.globalAlpha = 1 / (i + 1);
      a.drawImage(one, 0, 0);
    }
    o.drawImage(sum, 0, 0, size, size);
    return out.toDataURL("image/jpeg", 0.93);
  }

  return { frame };
}
