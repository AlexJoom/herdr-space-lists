// Space Lists' saved state, kept in Herdr's shared state (saved in shared.json):
//   space-groups.pins     [spaceId]                 pinned spaces, in the order they were pinned
//   space-groups.folders  [{ id, name }]            folders, in the order they were made
//   space-groups.assign   { spaceId: folderId }     the folder each space is in
//   space-groups.order    { folderId: [spaceId] }   the order of the spaces in a folder, once the person sorts it
//   space-groups.folded   [folderId | "pinned"]     sections folded in the sidebar
import { shared, setShared, spaces, panes, exec, window } from "herdr";
import { arrange, compareNames, dropOn } from "./order.js";

const PINS = "space-groups.pins";
const FOLDERS = "space-groups.folders";
const ASSIGN = "space-groups.assign";
const ORDER = "space-groups.order";
const FOLDED = "space-groups.folded";

const list = (key) => (Array.isArray(shared(key)) ? shared(key) : []);
const map = (key) => {
  const v = shared(key);
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
};

export const pins = () => list(PINS).filter((id) => typeof id === "string");
export const folders = () => list(FOLDERS).filter((f) => f && typeof f.id === "string" && typeof f.name === "string");
export const assignments = () => map(ASSIGN);
const orders = () => map(ORDER);
export const folded = () => new Set(list(FOLDED));

export const isPinned = (id) => pins().includes(id);
export const folderOf = (id) => {
  const f = assignments()[id];
  return folders().some((x) => x.id === f) ? f : null;
};

export function togglePin(id) {
  const p = pins();
  setShared(PINS, p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
}

// `ids` (in Herdr's order) in the order the list shows them.
export const inListOrder = (folderId, ids) => {
  const saved = orders()[folderId];
  return arrange(ids, Array.isArray(saved) ? saved : null);
};

// The spaces of a section, in the order it shows them: "pinned", or a list's id (with
// its pinned spaces too, which show under Pinned, so that they keep their place).
export function sectionIds(section) {
  if (section === "pinned") return pins();
  const a = assignments();
  return inListOrder(section, spaces().map((s) => s.id).filter((id) => a[id] === section));
}

// Once: spaces that come into the list later go to its end.
export function sortByName(folderId) {
  const names = new Map(spaces().map((s) => [s.id, s.name]));
  const ids = [...sectionIds(folderId)].sort((a, b) => compareNames(names.get(a), names.get(b)));
  setShared(ORDER, { ...orders(), [folderId]: ids });
}

// A space dropped on the row of `targetId` joins that row's section, at that place:
// "pinned", a list's id, or null for the main list (Herdr keeps the order of that one).
export function moveToSection(spaceId, section, targetId) {
  if (section === "pinned") {
    setShared(PINS, dropOn(pins(), spaceId, targetId));
    return;
  }
  const ids = section && dropOn(sectionIds(section), spaceId, targetId);
  if (isPinned(spaceId)) togglePin(spaceId);
  assign(spaceId, section);
  // After assign: prune drops a space from the order of a list that it is not in.
  if (ids) setShared(ORDER, { ...orders(), [section]: ids });
}

export function toggleFolded(key) {
  const f = folded();
  f.has(key) ? f.delete(key) : f.add(key);
  setShared(FOLDED, [...f]);
}

export function assign(spaceId, folderId) {
  const a = { ...assignments() };
  if (folderId) a[spaceId] = folderId;
  else delete a[spaceId];
  setShared(ASSIGN, a);
}

export function newFolder(name, spaceId) {
  const clean = String(name ?? "").trim();
  if (!clean) return null;
  const id = `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  setShared(FOLDERS, [...folders(), { id, name: clean }]);
  if (spaceId) assign(spaceId, id);
  return id;
}

export function renameFolder(id, name) {
  const clean = String(name ?? "").trim();
  if (!clean) return;
  setShared(FOLDERS, folders().map((f) => (f.id === id ? { ...f, name: clean } : f)));
}

// Its spaces go back to the main list; the spaces themselves stay open.
export function deleteFolder(id) {
  setShared(FOLDERS, folders().filter((f) => f.id !== id));
  setShared(ASSIGN, Object.fromEntries(Object.entries(assignments()).filter(([, f]) => f !== id)));
  setShared(FOLDED, [...folded()].filter((k) => k !== id));
}

// Forget spaces that were closed or left their list, so pins, assignments and orders don't pile up.
export function prune() {
  const ids = new Set(spaces().map((s) => s.id));
  if (!ids.size) return; // Spaces not loaded yet: keep everything.
  const p = pins();
  const keptPins = p.filter((id) => ids.has(id));
  if (keptPins.length !== p.length) setShared(PINS, keptPins);
  const a = assignments();
  const folderIds = new Set(folders().map((f) => f.id));
  const keptA = Object.fromEntries(Object.entries(a).filter(([s, f]) => ids.has(s) && folderIds.has(f)));
  if (Object.keys(keptA).length !== Object.keys(a).length) setShared(ASSIGN, keptA);
  const o = orders();
  const keptO = {};
  let stale = false;
  for (const [f, saved] of Object.entries(o)) {
    const kept = Array.isArray(saved) ? saved.filter((id) => keptA[id] === f) : [];
    if (kept.length) keptO[f] = kept;
    if (!kept.length || kept.length !== saved.length) stale = true;
  }
  if (stale) setShared(ORDER, keptO);
}

// Where a space is now: its first terminal's live folder, else where it was made.
export function placeOf(s) {
  const tabs = new Set((s.tabs ?? []).map((c) => c.id));
  return panes().find((p) => tabs.has(p.tab) && p.cwd)?.cwd || s.folder;
}

// Linux: `gio open` returns once the file manager has started; without gio,
// xdg-open runs in its own session, as on some desktops it waits for the app to close.
const OPEN_SH = `[ -d "$1" ] || { echo 'The folder is no longer there.' >&2; exit 1; }
if command -v gio >/dev/null 2>&1; then exec gio open "$1"; fi
command -v xdg-open >/dev/null 2>&1 || { echo 'Neither gio nor xdg-open is installed.' >&2; exit 1; }
setsid -f xdg-open "$1" >/dev/null 2>&1`;

export async function openInFileManager(folder) {
  const platform = window()?.platform;
  const cmd =
    platform === "macos" ? ["open", [folder]]
    : platform === "windows" ? ["explorer", [folder]]
    : ["sh", ["-c", OPEN_SH, "open", folder]];
  const r = await exec(cmd[0], cmd[1], { timeout: 10000 }).catch((e) => ({ code: 1, stderr: String(e) }));
  // explorer.exe exits 1 even when it opened the folder.
  return platform === "windows" || r.code === 0 ? null : (r.stderr?.trim() || "it failed");
}

export const fileManagerName = () => {
  const p = window()?.platform;
  return p === "macos" ? "Finder" : p === "windows" ? "Explorer" : "file manager";
};
