# Space Lists

Organize your spaces into lists in Herdr's Spaces sidebar. A list is a named group of spaces, like a folder: one list for each project, client or workspace. Pin a space to keep it at the top. Drag a space onto a list or onto Pinned, or right-click it. Fold a list to hide its spaces. **Open in file manager** opens the folder of a space in Finder, Explorer or Files. Everything else is the space list of Herdr's own sidebar (`sheet-side`, herdr-app 0.1.19), unchanged.

![Space Lists](preview.png)

This file is the brief: enough to build the mod from an empty folder. The files next to it (`mods/space-groups/`) are one build of it. The mod's folder and saved keys keep the name `space-groups` from its first version, so layouts that use it keep working. It replaces a piece of the current layout (the `spaces` block); it is not a new window.

## What you see

- On macOS, in a layout with a `sidebar-top` block (Herdr 0.1.19's `main` and its copies), Herdr's "Search or run" field first, as in Herdr's sidebar.
- The Spaces header: "Spaces", then a **New list** button (`folder-plus` icon, tooltip "New list"), then Herdr's `+`. Under it, the update note when there is one.
- Under it, in this order:
  1. **Pinned** (only when a space is pinned): a 26px header with a `pin` icon, the word Pinned, the count and a chevron. Under it, the pinned spaces in the order they were pinned.
  2. **One section per list**, in the order the lists were made: the same header with a `folder` icon and the list's name. Under it, the spaces in that list, in the list's own order (Herdr's space order until you sort the list; spaces that come later go to the end). A list with no spaces still shows its header, so you can drop onto it.
  3. A 1px rule, then **every other space**, drawn exactly as Herdr's sidebar draws them (machine groups, worktrees under their repo, git tail).
- Rows in Pinned and in lists are indented 14px and show the space's mark, not the worktree branch glyph.
- The mark follows Settings › Look › Space marks (`layoutOptions().space_marks`): a color dot, or a letter on a strong color. Without that option (Herdr 0.1.18, or a layout without it) it is the color dot.
- In the narrow rail (sidebar under 160px), section headers become 32px icon cells with a tooltip ("Client work (3)"), and spaces show their mark.

## How it behaves

- **Click a section header:** fold or open it. Folded sections are saved.
- **Right-click a space:** a popup at the pointer, 240px wide:
  - **Pin space** / **Unpin space**.
  - **Add to List ›** when the space is in no list, **Move to List ›** (with the list's name dim on the right) when it is in one. It does not close the popup: the popup shows a second page:
    - **Back**, then every list (a check on the current one; clicking the current one takes the space out), then **New list…**.
  - **Remove from "list name"**, directly under Move to List, only when the space is in a list.
  - **Open in file manager** (Finder on macOS, Explorer on Windows): only for spaces on this computer.
  - Herdr's own items: **Rename**, the worktree items when the space is in a git repo, **Color ›** (a page: **Back**, then Herdr's six colors with a swatch, a check on the current one; it sets `space.colors`), **Close**.
  - ↑/↓ move, Enter runs, → opens a page, ← goes back, Esc closes.
- **Right-click a list's header:** **Rename list…**, **Sort by name** (only with two or more spaces), **Delete list**. Sort by name sorts once, A to Z: it ignores case and a leading emoji, and compares numbers by value. Deleting a list moves its spaces back to the main list; no space closes.
- **Right-click empty space in the list:** **New list…**, **New space**.
- **New list…** opens a centered dialog, "New list", with one field (placeholder "List name"), Cancel and Save. Enter saves, Esc cancels. From a space's menu, the new list also gets that space.
- **Drag a space** (press, move, release):
  - onto **Pinned**: pins it.
  - onto a list's header: puts it in that list and unpins it.
  - onto a space row: it joins that row's section (Pinned, that list, or the main list) at that place. Dragged down in the same section it lands after the row, else before it; a line shows where. Pinned and each list keep their own order, so worktrees and spaces of different machines can go in any order there. On the same machine, Herdr's own order moves it next to that row too.
  - The header under the pointer highlights while you drag.
- **Open in file manager** opens the space's live folder (its first terminal's current folder, else the folder it was made in). On Linux it runs `gio open <folder>`; without gio, `setsid -f xdg-open <folder>`. A failure shows an error toast.

## How it works

- One mod, three roles, chosen by `props().role`: the sidebar (no role), `"menu"` (the popup) and `"prompt"` (the list name dialog). `main.js` exports one `View` that hands `init` and `render` to a plain class for its role. The popups open with `openOverlay({ mod: "space-groups", kind: "popup" | "dialog", props: { role, ... } })`.
- State lives in Herdr's shared state (saved in `shared.json`), so every copy of the mod sees it:
  - `space-groups.pins`: `[spaceId]`
  - `space-groups.folders`: `[{ id, name }]` (lists; ids like `f<time><random>`)
  - `space-groups.assign`: `{ spaceId: listId }`
  - `space-groups.order`: `{ listId: [spaceId] }` (only for lists that were sorted)
  - `space-groups.folded`: `[listId | "pinned"]`
- A pinned space shows only under Pinned, even if it is also in a list.
- On every render, pins, assignments and list orders of spaces that no longer exist (or left the list) are removed (never while `spaces()` is empty, at start).
- The sidebar's scroll-to-active logic counts the new header and row items, so the active space still scrolls into view.

## Built from

- `mods/space-groups/spaces.js`: Herdr's `sheet-side/spaces.js` (herdr-app 0.1.19), with: `grouped()` now builds Pinned and the list sections and hands the other rows to the original code (renamed `machineGroups(rows, …, draw)`); `sectionHead()` for the headers and drop targets; `row()` takes a section and an indent; a folded machine group still shows its active space; the right-click opens this mod's menu; icons from this mod's `icons/`. `layoutOptions` is read as `herdr.layoutOptions?.()` through `import * as herdr from "herdr"`, because Herdr 0.1.18 does not have it and a missing named import stops the whole mod.
- `mods/space-groups/main.js`: the `spaces` part of Herdr's `sheet-side/main.js` (the search row, the header, the scroll to the active space, drag cancel), plus a dispatcher for the three roles, a New list button, the update note and a right-click handler on the list for empty space.
- `mods/space-groups/menu.js`: the menu (from Herdr's `menu` mod: the same space items, worktree checks and keyboard; the Color page from `sheet-side/menus.js`) and the dialog (from Herdr's `prompt` mod).
- `mods/space-groups/order.js`: the order of the spaces in a list, as pure functions (with tests).
- `mods/space-groups/store.js`: the shared-state helpers and Open in file manager.
- `mods/space-groups/update.js` and `version.js`: new versions, copied from DB Explorer (`REPO` and `NAME` changed). Once a day, and never while `checking()` is true, `git ls-remote --tags --refs <repo>.git` finds the newest release tag (pre-releases are ignored); the time and result are kept in `data/space-groups/updates.json`. When it is newer than `mod.json`'s version, the sidebar shows a note (only when it is wide, not on the rail) with **Update**, **What's new**, **Not now** (skip that version) and **Stop checking** (`"off": true`). **Update** clones only that tag, checks that its `mod.json` has that version, runs `herdr-app check` on it, moves the old folder to `<folder>.old`, copies the new one, and moves the old one back if the copy fails. A linked folder gets no button: "run git pull in <target>". Herdr hot-reloads the mod after the copy, so no new tab is needed.
- `mods/space-groups/icons/`: Lucide icons copied from Herdr's `workspace-chrome` mod, so the mod does not depend on another mod's files.
- `mod.json`: `{ "place": "none", "title": "Space Lists", "version": "X.Y.Z" }`. The version must match the release tag `vX.Y.Z` (see RELEASING.md).

## Install

1. Copy `mods/space-groups/` to `~/.config/herdr-app/mods/space-groups/`. Never overwrite an unrelated mod with the same name: ask first.
2. Run `herdr-app check ~/.config/herdr-app/mods/space-groups`.
3. Herdr's shipped layouts are read-only. In the person's own layout, change the block with `"id": "spaces"` to `"content": { "mod": "space-groups" }` (in Herdr 0.1.19's layout it was `{ "mod": "sheet-side", "props": { "part": "spaces" } }`; leave the other `sheet-side` blocks). If they have no layout of their own, ask, then run `herdr-app do layout.clone '{"name":"main","as":"my-layout"}'` (this switches to it) and edit that.
4. Run `herdr-app status` (no errors) and `herdr-app shot` to see the sidebar.

The mod installs no keys.

## Watch out

- Each right-click handler on a row or header calls `cx.stop_propagation()`, or the list's own handler opens the empty-space menu too.
- A drop on a header must clear `pressed` itself: the list's own mouse-up also clears it, after.
- `setShared` in `render` only when something changed, or every mod re-renders in a loop.
- `herdr-app check` runs `hc machine ls` for real, as Herdr's own sidebar does.
- When Herdr ships a new version, compare its `sheet-side/spaces.js` with `spaces.js` here and carry its changes over.
- The update check must not run while `checking()` is true, or `herdr-app check` would go to the network.

## Done when

- A new list from the header button shows as an empty section; right-click a space → Add to List › → that list moves the space under it.
- A space in a list shows **Move to List ›** with the list's name, and **Remove from "name"** on the first level; a space in no list has no Remove item.
- Pin space moves the space under a new Pinned header at the top; Unpin moves it back.
- Dragging a space onto a row inside a list puts it in that list, at that place. Dragging inside a list changes its order, also for worktree spaces.
- Right-click a list → Sort by name sorts its spaces A to Z, and the order is still there after Herdr restarts.
- Right-click empty space in the list shows New list… and New space.
- Open in file manager opens the folder in the system file manager.
- Lists, pins and folded sections are still there after Herdr restarts.
- Deleting a list keeps its spaces open, back in the main list.
