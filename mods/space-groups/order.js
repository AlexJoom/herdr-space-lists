// The order of the spaces in a list. Pure functions on space ids (tests: order.test.js).

// `ids` (in Herdr's order) in the saved order. Ids that are not saved come last, in Herdr's order.
export function arrange(ids, saved) {
  if (!saved?.length) return ids;
  const place = new Map(saved.map((id, i) => [id, i]));
  const at = (id) => place.get(id) ?? saved.length;
  return [...ids].sort((a, b) => at(a) - at(b));
}

// A space dragged down in its own section lands after the row it is dropped on; one
// dragged up, or from another section, lands before it.
export function landsAfter(ids, id, target) {
  const from = ids.indexOf(id);
  return from !== -1 && from < ids.indexOf(target);
}

// `ids` with `id` dropped on the row of `target` (at the end when `target` is not there).
export function dropOn(ids, id, target) {
  if (id === target) return ids;
  const after = landsAfter(ids, id, target);
  const out = ids.filter((x) => x !== id);
  const at = out.indexOf(target);
  out.splice(at === -1 ? out.length : at + (after ? 1 : 0), 0, id);
  return out;
}

// The name as a person reads it: without a leading emoji or sign, and in lower case.
const plain = (name) => name.replace(/^[^\p{L}\p{N}]+/u, "").toLowerCase() || name;

// Names A to Z, with numbers by value: "app 2" comes before "app 10".
export function compareNames(a, b) {
  const split = (name) => plain(name).match(/\d+|\D+/g) ?? [];
  const x = split(a), y = split(b);
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const numbers = /^\d/.test(x[i]) && /^\d/.test(y[i]);
    const d = (numbers && Number(x[i]) - Number(y[i])) || x[i].localeCompare(y[i]);
    if (d) return d;
  }
  return x.length - y.length;
}
