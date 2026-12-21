export const whatsappUrl = (phone, text) =>
  `https://wa.me/${phone ? `91${phone}` : ""}?text=${encodeURIComponent(text)}`;

export const rupees = (n) => `Rs ${n.toLocaleString("en-IN")}`;

const thousands = (n) => Math.round(n / 1000) * 1000;

/**
 * Cost lines and total for one room.
 * @param {{area: number, rate: number, factor: number, extras: ReadonlyArray<{name: string, fixed: number, perSqft: number}>}} input
 */
export function estimate({ area, rate, factor, extras }) {
  const lines = [
    { name: "Furniture and fitting", cost: thousands(area * rate * factor) },
    ...extras.map((e) => ({ name: e.name, cost: thousands(e.fixed + e.perSqft * area) })),
  ];
  return { lines, total: lines.reduce((t, l) => t + l.cost, 0) };
}

/**
 * Sample stage lengths in weeks. A bigger or finer job takes longer to make.
 * @param {number} area
 * @param {string} level
 */
export function timeline(area, level) {
  const make = 3 + Math.floor(area / 150) + (level === "premium" ? 2 : level === "comfort" ? 1 : 0);
  return [
    { name: "Design and drawings", weeks: 2 },
    { name: "Making in the workshop", weeks: make },
    { name: "Fitting at your home", weeks: area > 220 ? 2 : 1 },
  ];
}

/**
 * Reads a design from a page address, keeping only known ids.
 * @template {Record<string, string>} T
 * @param {string} search
 * @param {Record<keyof T, readonly string[]>} allowed
 * @param {T} fallback
 * @returns {T}
 */
export function readDesign(search, allowed, fallback) {
  const q = new URLSearchParams(search);
  const out = { ...fallback };
  for (const key in allowed) {
    const value = q.get(key);
    if (value && allowed[key].includes(value)) out[key] = /** @type {T[typeof key]} */ (value);
  }
  return out;
}

export function designMessage({ place, room, area, level, wall, floor, finish, lines, total, weeks, link, name }) {
  return [
    `Hello ${place}, I designed a room on your website.`,
    name ? `Name: ${name}` : "",
    `Room: ${room}, about ${area} sq ft`,
    `Level: ${level}`,
    `Wall: ${wall}. Floor: ${floor}. Finish: ${finish}.`,
    ...lines.map((l) => `${l.name}: ${rupees(l.cost)}`),
    `Rough total: ${rupees(total)}, about ${weeks} weeks`,
    link ? `See it: ${link}` : "",
  ].filter(Boolean).join("\n");
}

export const visitMessage = ({ place, name, area, day, room }) =>
  [`Hello ${place}, please visit to measure.`, `Name: ${name}`, `Area: ${area}`, day ? `Day: ${day}` : "", room ? `Room: ${room}` : ""]
    .filter(Boolean)
    .join("\n");

/**
 * Whether the studio is open, by Indian time. Closed on Sunday.
 * @param {Date} now
 */
export function openState(now, opens, closes) {
  // Shift to Indian time, then read it with the UTC getters.
  const ist = new Date(now.getTime() + 330 * 60000);
  const hour = ist.getUTCHours();
  const sunday = ist.getUTCDay() === 0;
  return { open: !sunday && hour >= opens && hour < closes, sunday };
}
