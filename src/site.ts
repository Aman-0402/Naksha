// Everything a real business would change lives here. All names, prices and promises are samples.
export const PLACE = {
  name: "Naksha",
  tagline: "Home interiors in Bokaro Steel City",
  // The developer's own number while this is a demo. A real business puts its number here.
  phone: "9852104967",
  address: "City Centre, Sector 4, Bokaro Steel City, Jharkhand 827004",
  hoursText: "Monday to Saturday, 10 am to 7 pm",
  // Opening and closing hour, 24-hour clock, Indian time. Closed on Sunday.
  opens: 10,
  closes: 19,
};
export const DEVELOPER = { name: "Aman Raj", phone: "9852104967" };

export type RoomId = "living" | "bedroom" | "kitchen";
export type WallId = "chalk" | "sage" | "indigo" | "brick" | "haldi" | "rose";
export type FloorId = "oak" | "walnut" | "marble" | "terrazzo";
export type FinishId = "teal" | "rust" | "charcoal" | "linen";
export type LevelId = "essential" | "comfort" | "premium";

export type Design = { room: RoomId; wall: WallId; floor: FloorId; finish: FinishId };

// `factor` multiplies the per square foot rate: a kitchen costs more to fit than a bedroom.
export const ROOMS: { id: RoomId; name: string; area: number; min: number; max: number; factor: number; about: string }[] = [
  { id: "living", name: "Living room", area: 180, min: 100, max: 400, factor: 1, about: "Seating, TV wall, lighting and a place for family photos." },
  { id: "bedroom", name: "Bedroom", area: 140, min: 80, max: 300, factor: 0.95, about: "Bed with storage, wardrobe, side lights and soft colours." },
  { id: "kitchen", name: "Kitchen", area: 90, min: 40, max: 200, factor: 1.6, about: "Modular cabinets, a stone counter, chimney and an easy work triangle." },
];

export const WALLS: { id: WallId; name: string; color: string }[] = [
  { id: "chalk", name: "Chalk white", color: "#e8e6df" },
  { id: "sage", name: "Sage", color: "#9db59b" },
  { id: "indigo", name: "Indigo", color: "#38578a" },
  { id: "brick", name: "Brick", color: "#b4654b" },
  { id: "haldi", name: "Haldi", color: "#d9a53a" },
  { id: "rose", name: "Dusty rose", color: "#d3a29d" },
];

export const FLOORS: { id: FloorId; name: string }[] = [
  { id: "oak", name: "Oak planks" },
  { id: "walnut", name: "Walnut planks" },
  { id: "marble", name: "White marble" },
  { id: "terrazzo", name: "Terrazzo" },
];

// `soft` is the fabric and painted parts, `wood` the laminate.
export const FINISHES: { id: FinishId; name: string; soft: string; wood: string }[] = [
  { id: "teal", name: "Teal and oak", soft: "#2f6f74", wood: "#bd8d5e" },
  { id: "rust", name: "Rust and walnut", soft: "#b4552f", wood: "#71492f" },
  { id: "charcoal", name: "Charcoal and ash", soft: "#3d424b", wood: "#d6c3a2" },
  { id: "linen", name: "Linen and teak", soft: "#dccfb8", wood: "#935f3a" },
];

export const LEVELS: { id: LevelId; name: string; rate: number; gets: string[] }[] = [
  { id: "essential", name: "Essential", rate: 900, gets: ["Laminate furniture", "Standard hardware", "Basic light points", "One year workmanship cover"] },
  { id: "comfort", name: "Comfort", rate: 1400, gets: ["Better laminate or acrylic", "Soft-close hardware", "Layered lighting", "Three year workmanship cover"] },
  { id: "premium", name: "Premium", rate: 2200, gets: ["Veneer and painted finishes", "Imported-grade fittings", "Designed lighting and ceiling", "Five year workmanship cover"] },
];

export const EXTRAS: { id: string; name: string; fixed: number; perSqft: number }[] = [
  { id: "ceiling", name: "False ceiling with lights", fixed: 0, perSqft: 130 },
  { id: "paint", name: "Fresh wall paint", fixed: 0, perSqft: 45 },
  { id: "curtains", name: "Curtains and blinds", fixed: 18000, perSqft: 0 },
  { id: "panel", name: "Feature wall panelling", fixed: 26000, perSqft: 0 },
  { id: "electric", name: "New electrical points", fixed: 14000, perSqft: 0 },
];

/** The ready looks: each is drawn as a still picture for phones and the gallery. */
export const LOOKS: (Design & { name: string })[] = [
  { room: "living", wall: "sage", floor: "oak", finish: "rust", name: "Quiet sage" },
  { room: "living", wall: "indigo", floor: "terrazzo", finish: "linen", name: "Blue evening" },
  { room: "living", wall: "chalk", floor: "walnut", finish: "teal", name: "White and teal" },
  { room: "living", wall: "brick", floor: "marble", finish: "charcoal", name: "Warm brick" },
  { room: "bedroom", wall: "rose", floor: "oak", finish: "linen", name: "Soft rose" },
  { room: "bedroom", wall: "indigo", floor: "walnut", finish: "rust", name: "Night indigo" },
  { room: "bedroom", wall: "sage", floor: "marble", finish: "charcoal", name: "Calm green" },
  { room: "bedroom", wall: "haldi", floor: "terrazzo", finish: "teal", name: "Morning haldi" },
  { room: "kitchen", wall: "chalk", floor: "terrazzo", finish: "teal", name: "Teal kitchen" },
  { room: "kitchen", wall: "haldi", floor: "marble", finish: "charcoal", name: "Sunny charcoal" },
  { room: "kitchen", wall: "sage", floor: "walnut", finish: "linen", name: "Family linen" },
  { room: "kitchen", wall: "indigo", floor: "oak", finish: "rust", name: "Spice and indigo" },
];
