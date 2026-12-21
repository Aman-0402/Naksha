// Dev only, not part of the build. Renders every picture the site uses: run `npm run dev`, then in the browser console
// `(await import("/src/room/stills.ts")).shoot()` returns [file name, webp data URL] pairs for public/photos/.
import { FLOORS, LOOKS, type Design } from "../site";
import { buildRoom, disposeRoom } from "./build";
import { surface } from "./swatch";
import { makeStudio } from "./view";

export async function shoot() {
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:0;top:0;width:1200px;height:900px;z-index:9999";
  document.body.append(host);
  const studio = makeStudio(host, true);
  studio.renderer.setPixelRatio(1);
  studio.size();
  const out: [string, string][] = [];
  const draw = (name: string, design: Design, turn = 0.66, bare = false) => {
    const room = buildRoom(design, bare);
    studio.scene.add(room.group);
    studio.frame(turn);
    studio.renderer.render(studio.scene, studio.camera);
    out.push([name, studio.renderer.domElement.toDataURL("image/webp", 0.82)]);
    disposeRoom(room.group);
  };
  const count: Record<string, number> = {};
  for (const look of LOOKS) {
    const { name: _, ...design } = look;
    draw(`${look.room}-${(count[look.room] = (count[look.room] ?? 0) + 1)}`, design);
  }
  for (const room of ["living", "bedroom", "kitchen"] as const) draw(`${room}-bare`, { ...LOOKS[0], room }, 0.66, true);
  // The floor sample chips.
  for (const f of FLOORS) out.push([`tile-${f.id}`, surface(f.id, 160).toDataURL("image/webp", 0.85)]);
  studio.dispose();
  host.remove();
  return out;
}
