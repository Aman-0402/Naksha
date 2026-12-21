// The sample tray: paint dabs, floor tiles and laminate pairs, as a designer would lay them on your table.
import { useMemo } from "react";
import { surface } from "./room/swatch";
import { FINISHES, FLOORS, ROOMS, WALLS, type Design, type RoomId } from "./site";

export function RoomTabs({ room, pick }: { room: RoomId; pick: (id: RoomId) => void }) {
  return (
    <div className="tabs" role="group" aria-label="Room">
      {ROOMS.map((r) => (
        <button key={r.id} type="button" aria-pressed={room === r.id} onClick={() => pick(r.id)}>{r.name}</button>
      ))}
    </div>
  );
}

const nameOf = (list: readonly { id: string; name: string }[], id: string) => list.find((x) => x.id === id)!.name;

export function Samples({ design, change }: { design: Design; change: (d: Design) => void }) {
  const tiles = useMemo(() => Object.fromEntries(FLOORS.map((f) => [f.id, surface(f.id, 160).toDataURL()])), []);
  return (
    <div className="tray">
      <fieldset>
        <legend>Wall <span>{nameOf(WALLS, design.wall)}</span></legend>
        <div>
          {WALLS.map((w) => (
            <button key={w.id} type="button" className="chip dab" aria-label={`${w.name} wall`} aria-pressed={design.wall === w.id} style={{ background: w.color }} onClick={() => change({ ...design, wall: w.id })} />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Floor <span>{nameOf(FLOORS, design.floor)}</span></legend>
        <div>
          {FLOORS.map((f) => (
            <button key={f.id} type="button" className="chip" aria-label={`${f.name} floor`} aria-pressed={design.floor === f.id} style={{ backgroundImage: `url(${tiles[f.id]})` }} onClick={() => change({ ...design, floor: f.id })} />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Furniture <span>{nameOf(FINISHES, design.finish)}</span></legend>
        <div>
          {FINISHES.map((f) => (
            <button key={f.id} type="button" className="chip" aria-label={`${f.name} furniture`} aria-pressed={design.finish === f.id} style={{ background: `linear-gradient(135deg, ${f.soft} 50%, ${f.wood} 50%)` }} onClick={() => change({ ...design, finish: f.id })} />
          ))}
        </div>
      </fieldset>
    </div>
  );
}
