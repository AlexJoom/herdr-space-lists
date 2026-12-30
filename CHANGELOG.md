# Changelog

All versions of Space Lists. Each version has a tag `vX.Y.Z` and a GitHub release with the same notes.
The version in `mods/space-groups/mod.json` is the version of the files.

## 1.3.0 (2026-12-30)

- **Sort the spaces in a list.** Each list now has its own order. Drag a space up or down in the list,
  or right-click the list's name and click **Sort by name** (A to Z).
- In a list, worktree spaces and spaces on different machines can now go in any order. Before, a
  worktree space went back to its place under its repo.
- **Pinned:** when you drag a space down one row, it now moves. Before, it stayed in its place.

## 1.2.0 (2026-12-03)

- **Made for Herdr 0.1.19 and its new sidebar.** Space Lists now starts from the new Spaces list:
  the new rows, the "Search or run" field on macOS, and the narrow rail with space marks.
- **Space marks:** Settings › Look › Space marks shows a color dot or a letter for each space, in your
  lists too.
- **Color** in a space's right-click menu, as in Herdr's own menu.
- To use the new look, use a copy of Herdr's new layout: see *Install* in the README. Your current
  layout still works, with the new rows.
- Still works with Herdr 0.1.18. There, the mark is a color dot.

## 1.1.0 (2026-11-28)

- **New name: Space Lists** (it was Space Groups). The repo is now
  [AlexJoom/herdr-space-lists](https://github.com/AlexJoom/herdr-space-lists). The mod folder, its id in
  your layout and its saved keys are still `space-groups`, so your lists and pins stay.
- **New versions.** Once a day, Space Lists reads the release tags from GitHub. When a newer release is
  available, the sidebar says so, with **Update**, **What's new**, **Not now** and **Stop checking**.
  **Update** downloads the release, checks it, and installs it in place of the old version. This is the
  mod's only network request.
- This changelog lists all versions.

## 1.0.1 (2026-11-28)

- **A folded list still shows the space you are in.** Before, when you switched to a space in a folded
  list, Pinned or machine group (for example, from the Agents panel), its row was hidden.

## 1.0.0 (2026-11-28)

- First release: **lists** of spaces (they fold), **pins**, and **Open in file manager**, on top of
  Herdr's own Spaces sidebar.
