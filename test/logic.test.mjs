import assert from "node:assert/strict";
import { test } from "node:test";
import { designMessage, estimate, openState, readDesign, rupees, timeline, visitMessage, whatsappUrl } from "../src/logic.js";

test("WhatsApp links carry the number and an encoded message", () => {
  assert.equal(whatsappUrl("9000000000", "a b&c"), "https://wa.me/919000000000?text=a%20b%26c");
  assert.equal(whatsappUrl("", "hi"), "https://wa.me/?text=hi");
});

test("rupees use Indian grouping", () => assert.equal(rupees(1250000), "Rs 12,50,000"));

test("the estimate adds fitting and extras, rounded to thousands", () => {
  const extras = [{ name: "Ceiling", fixed: 0, perSqft: 130 }, { name: "Curtains", fixed: 18000, perSqft: 0 }];
  const { lines, total } = estimate({ area: 180, rate: 1400, factor: 1, extras });
  assert.deepEqual(lines.map((l) => l.cost), [252000, 23000, 18000]);
  assert.equal(total, 293000);
});

test("finer and bigger jobs take longer", () => {
  const sum = (a, l) => timeline(a, l).reduce((t, s) => t + s.weeks, 0);
  assert.ok(sum(180, "premium") > sum(180, "essential"));
  assert.ok(sum(380, "comfort") > sum(100, "comfort"));
});

test("a design in the address keeps only known ids", () => {
  const allowed = { room: ["living", "kitchen"], wall: ["sage"] };
  assert.deepEqual(readDesign("?room=kitchen&wall=<script>", allowed, { room: "living", wall: "sage" }), { room: "kitchen", wall: "sage" });
});

test("messages leave out empty lines", () => {
  const text = designMessage({ place: "G", room: "Kitchen", area: 90, level: "Comfort", wall: "Sage", floor: "Oak", finish: "Teal", lines: [], total: 200000, weeks: 7, link: "", name: "" });
  assert.ok(!text.includes("Name") && !text.includes("See it"));
  assert.equal(visitMessage({ place: "G", name: "R", area: "Sector 4", day: "", room: "" }).split("\n").length, 3);
});

test("open hours follow Indian time and Sunday is closed", () => {
  // Monday 21 December 2026, 11:00 in India.
  assert.equal(openState(new Date("2026-12-21T05:30:00Z"), 10, 19).open, true);
  assert.equal(openState(new Date("2026-12-21T14:00:00Z"), 10, 19).open, false);
  assert.deepEqual(openState(new Date("2026-12-20T05:30:00Z"), 10, 19), { open: false, sunday: true });
});
