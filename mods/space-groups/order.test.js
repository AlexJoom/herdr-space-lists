import { test } from "node:test";
import assert from "node:assert/strict";
import { arrange, compareNames, dropOn, landsAfter } from "./order.js";

test("arrange uses the saved order and puts new spaces last", () => {
  assert.deepEqual(arrange(["a", "b", "c"], undefined), ["a", "b", "c"]);
  assert.deepEqual(arrange(["a", "b", "c", "d"], ["c", "gone", "a"]), ["c", "a", "b", "d"]);
});

test("dropOn: down lands after the row, up lands before it", () => {
  assert.deepEqual(dropOn(["a", "b", "c"], "a", "b"), ["b", "a", "c"]);
  assert.deepEqual(dropOn(["a", "b", "c"], "a", "c"), ["b", "c", "a"]);
  assert.deepEqual(dropOn(["a", "b", "c"], "c", "a"), ["c", "a", "b"]);
  assert.deepEqual(dropOn(["a", "b"], "a", "a"), ["a", "b"]);
});

test("dropOn: a space from another section lands before the row", () => {
  assert.equal(landsAfter(["a", "b"], "x", "b"), false);
  assert.deepEqual(dropOn(["a", "b"], "x", "b"), ["a", "x", "b"]);
  assert.deepEqual(dropOn(["a", "b"], "x", "gone"), ["a", "b", "x"]);
});

test("compareNames ignores case and leading emoji, and compares numbers by value", () => {
  assert.deepEqual(["app 10", "Zoo", "🚀 beta", "App 2", "app"].sort(compareNames), ["app", "App 2", "app 10", "🚀 beta", "Zoo"]);
  assert.deepEqual(["~", "a"].sort(compareNames).length, 2);
});
