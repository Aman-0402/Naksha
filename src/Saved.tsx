// Designs the visitor has kept, side by side. They stay in this browser only.
import { useState } from "react";
import { Send, Trash2 } from "lucide-react";
import { rupees, savedMessage, whatsappUrl } from "./logic.js";
import { FINISHES, FLOORS, LEVELS, PLACE, ROOMS, WALLS, type Design, type LevelId } from "./site";

export type Kept = { design: Design; level: LevelId; area: number; total: number; extras: string[]; picture: string };

const KEY = "naksha-saved";
export const MOST = 3;

const read = (): Kept[] => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    // Anything left over from an older version of the site is dropped.
    return Array.isArray(list) ? list.filter((k) => ROOMS.some((r) => r.id === k?.design?.room) && WALLS.some((w) => w.id === k.design.wall) && FLOORS.some((f) => f.id === k.design.floor) && FINISHES.some((f) => f.id === k.design.finish) && LEVELS.some((l) => l.id === k.level)).slice(0, MOST) : [];
  } catch {
    return [];
  }
};

export function useSaved() {
  const [saved, setSaved] = useState(read);
  const store = (next: Kept[]) => {
    setSaved(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* private mode or full: the list lasts until the page is closed */
    }
  };
  return [saved, store] as const;
}

const nameOf = (list: readonly { id: string; name: string }[], id: string) => list.find((x) => x.id === id)!.name;

export function Saved({ saved, open, remove }: { saved: Kept[]; open: (k: Kept) => void; remove: (i: number) => void }) {
  if (!saved.length) return null;
  const link = (d: Design) => `${location.origin}${location.pathname}?${new URLSearchParams(d)}`;
  const items = saved.map((k) => ({
    room: nameOf(ROOMS, k.design.room), area: k.area, level: nameOf(LEVELS, k.level), wall: nameOf(WALLS, k.design.wall).toLowerCase(),
    floor: nameOf(FLOORS, k.design.floor).toLowerCase(), finish: nameOf(FINISHES, k.design.finish).toLowerCase(), total: k.total, link: link(k.design),
  }));
  return (
    <section className="saved" id="saved">
      <div className="head">
        <div>
          <h2>Your saved designs</h2>
          <p>Up to {MOST}, side by side. They stay on this device.</p>
        </div>
        {saved.length > 1 && (
          <a className="btn brass" href={whatsappUrl(PLACE.phone, savedMessage({ place: PLACE.name, items }))} target="_blank" rel="noreferrer"><Send size={18} aria-hidden />Send all to us</a>
        )}
      </div>
      <ul>
        {saved.map((k, i) => (
          <li key={JSON.stringify([k.design, k.level, k.area])}>
            <img src={k.picture} alt={`Saved ${items[i].room.toLowerCase()} design`} width={480} height={360} />
            <h3>{items[i].room}</h3>
            <p>{nameOf(WALLS, k.design.wall)} wall, {items[i].floor}, {items[i].finish}</p>
            <p>{items[i].level}, {k.area} sq ft</p>
            <p className="saved-price">{rupees(k.total)}</p>
            <div>
              <button type="button" className="btn" onClick={() => open(k)}>Open</button>
              <button type="button" className="btn" aria-label={`Remove saved ${items[i].room.toLowerCase()} design`} onClick={() => remove(i)}><Trash2 size={18} aria-hidden /></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
