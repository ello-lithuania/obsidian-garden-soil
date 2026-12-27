import assert from "node:assert/strict";
import test from "node:test";
import { parsePlan, PlanError } from "../build/plan.mjs";

const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} != ${b}`);

test("README example", () => {
	const plan = parsePlan("bag: 50 l\nprice: 6.50 €\nextra: 10 %\nraised bed: 2 m x 1 m x 30 cm\nherb pot: round 40 cm x 35 cm, x4");
	near(plan.places[0].litres, 600);
	near(plan.places[1].litres, 175.93);
	near(plan.litres, 853.52);
	assert.equal(plan.bags, 18);
	near(plan.cost, 117);
	assert.equal(plan.currency, "€");
});
test("a full bag is not rounded up", () => {
	assert.equal(parsePlan("bag: 50\nbed: 1 m x 1 m x 5 cm").bags, 1);
	assert.equal(parsePlan("bag: 40 l\nbed: 1.2 m x 1 m x 10 cm").bags, 3);
	assert.equal(parsePlan("bag: 50\nbed: 1 m x 1 m x 51 mm").bags, 2);
});
test("no bag, no price", () => {
	const plan = parsePlan("# spring\nmulch: 5 m × 60 cm × 5 cm");
	near(plan.litres, 150);
	assert.equal(plan.bags, null);
	assert.equal(plan.cost, null);
});
test("quantity and decimal comma", () => near(parsePlan("bed: 1,5 m x 1 m x 20 cm, x2").litres, 600));
test("errors", () => {
	for (const text of ["", "bag: 50 l", "bed: 2 x 1 x 30", "bed: 2 m x 1 m", "pot: round 40 cm", "bag: 0\nbed: 1 m x 1 m x 1 m", "price: 5\nbed: 1 m x 1 m x 1 m", "extra: 200\nbed: 1 m x 1 m x 1 m", "bed: 1 m x 1 m x 1 m, x0", "words"]) {
		assert.throws(() => parsePlan(text), PlanError, text);
	}
});
