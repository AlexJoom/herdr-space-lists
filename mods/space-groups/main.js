// Space Lists: Herdr's Spaces sidebar with lists, pins and "Open in file manager".
// The sidebar part is from Herdr's `sheet-side` mod (herdr-app 0.1.19), its "spaces"
// part; the list itself is in spaces.js. Additions:
//   1. Lists: right-click a space > Add to List, or drag it onto a list's header.
//   2. Pins: right-click > Pin space, or drag it onto the Pinned header. Pinned spaces show first.
//   3. Right-click > Open in file manager: the space's current folder.
//   4. A note when a newer release is on GitHub, with an Update button (update.js).
// One mod, three roles (props().role): the sidebar, "menu" (the right-click popup) and
// "prompt" (the list name dialog).

import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { checking, keys, layout, notify, openOverlay, props, run, spaces, theme, window } from "herdr";
import { ICON, SpaceList } from "./spaces.js";
import { Menu, Prompt } from "./menu.js";
import { checkForUpdate, installVersion, openLink, skipVersion, stopChecking } from "./update.js";

function findNode(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

// The sidebar's rail goes by its width, not a flag: dragging its edge narrows it too.
const DEFAULT_SIDEBAR_WIDTH = 268;
const expanded = (width) => typeof width === "number" && width >= 160;

// The shortcut of a key binding as the platform writes it (from sheet-side/menus.js).
function formatShortcut(keys, mac) {
  const labels = mac
    ? { control: "⌃", alt: "⌥", shift: "⇧", platform: "⌘", function: "Fn" }
    : { control: "Ctrl", alt: "Alt", shift: "⇧", platform: "Super", function: "Fn" };
  const modifier = new Map([
    ["ctrl", "control"], ["alt", "alt"], ["shift", "shift"], ["fn", "function"],
    ["cmd", "platform"], ["super", "platform"], ["win", "platform"],
    ["secondary", mac ? "platform" : "control"],
  ]);
  const keyLabels = new Map([...Object.entries(labels), ["escape", "Esc"], ["pageup", "Page Up"], ["pagedown", "Page Down"]]);
  const lowerAscii = text => text.replace(/[A-Z]/g, letter => letter.toLowerCase());

  return (keys ?? "").split(/\p{White_Space}+/u).filter(Boolean).map(stroke => {
    const parts = stroke.split("-");
    const held = new Set();
    let key;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const lower = lowerAscii(part);
      const mod = modifier.get(lower);
      if (mod) {
        held.add(mod);
      } else if (i === parts.length - 1) {
        if (/^[A-Z]$/.test(part)) held.add("shift");
        key = lower;
      } else if (parts[i + 1] === "" && stroke.endsWith("-")) {
        key = "-";
        break;
      } else if (parts[i + 1].length > 1 && parts[i + 1].startsWith(">")) {
        key = part;
        i++;
      } else {
        return stroke;
      }
    }
    // A modifier-only stroke presses the first held key in GPUI's priority order.
    if (key === undefined) {
      key = ["shift", "control", "alt", "platform", "function"].find(mod => held.has(mod));
      if (key === undefined) return stroke;
      held.delete(key);
    }
    const first = [...key][0] ?? "";
    const label = keyLabels.get(key) ?? first.toUpperCase() + key.slice(first.length);
    return [...Object.keys(labels).filter(mod => held.has(mod)).map(mod => labels[mod]), label].join(mac ? "" : " ");
  }).join(", ");
}

export default class SpaceLists extends View {
  init(_props, cx) {
    const role = props()?.role;
    if (role === "menu" || role === "prompt") {
      this.impl = role === "menu" ? new Menu() : new Prompt();
      this.impl.init(cx);
      return;
    }
    this.spaces = new SpaceList(cx, !checking());
    this.scroll = ScrollHandle.new();
    // New versions: at most one look a day (see update.js).
    this.update = null;
    if (!checking()) cx.spawn(async (cx) => { this.update = await checkForUpdate().catch(() => null); cx.notify(); });
  }

  button(t, id, glyph, label, action) {
    return h_flex().id(id).size(26).flex_none().items_center().justify_center().rounded(7)
      .text_color(t.dim).hover(s => s.bg(t.hover).text_color(t.foreground)).cursor_pointer().tooltip(label)
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action).child(svg(ICON(glyph)).size(15).flex_none());
  }

  // On macOS the window buttons take the top row, so the search field sits here (as in Herdr's sidebar).
  search(t, mac, width) {
    const hint = formatShortcut(keys().find(k => k.section === "global" && k.action === "app.palette")?.keys, mac);
    return h_flex().id("sg-search").h(28).flex_1().min_w(0).items_center().px(9).gap(8).rounded(7)
      .bg(t.hover).text_color(t.dim).hover(s => s.bg(t.selected).text_color(t.foreground)).cursor_pointer()
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(() => run("app.palette"))
      .child(image("frame/welcome/herdr.png").size(16).rounded(4).flex_none())
      .child(div().flex_1().min_w(0).truncate().text_size(12.5).child("Search or run"))
      .when(Boolean(hint) && width >= 210, el => el.child(div().flex_none().text_size(11).child(hint)));
  }

  // A newer release is on GitHub: what it is, and a way to install it, read about it, or hush.
  updateBanner(t) {
    const u = this.update;
    const link = (id, label, tooltip, onClick, solid = false) => div().id(id).flex_none().px(8).h(22).flex().items_center().rounded(5).text_size(11)
      .when(solid, (e) => e.bg(t.accent).text_color(t.accent_foreground).font_semibold())
      .when(!solid, (e) => e.text_color(t.muted).hover((s) => s.bg(t.hover)))
      .cursor_pointer().tooltip(tooltip).on_click((_e, cx) => onClick(cx)).child(label);
    const hide = (cx, fn) => { this.update = null; cx.notify(); cx.spawn(async () => { await fn(); }); };
    const body = u.busy ? `Installing version ${u.latest}…`
      : u.kind === "link" ? `Version ${u.latest} is available (you have ${u.current}). This mod is a link to a folder: run "git pull" in ${u.target}.`
        : `Version ${u.latest} is available. You have ${u.current}.`;
    return v_flex().flex_none().gap(6).mx(8).mb(6).px(10).py(8).rounded(8).bg(t.raised).text_size(11)
      .child(div().font_semibold().text_color(t.foreground).child("A new version of Space Lists"))
      .child(div().text_color(t.muted).child(body))
      .when(Boolean(u.error), (e) => e.child(div().text_color(t.ansi1).child(u.error)))
      .when(!u.busy, (e) => e.child(h_flex().gap(4).flex_wrap()
        .when(u.kind !== "link", (e) => e
          .child(link("sg-up-install", "Update", `Download release ${u.latest} from GitHub and install it in place of ${u.current}`, (cx) => this.installUpdate(cx), true)))
        .child(link("sg-up-notes", "What's new", u.notes, () => { openLink(u.notes); }))
        .child(link("sg-up-skip", "Not now", `Say nothing until a version newer than ${u.latest}`, (cx) => hide(cx, () => skipVersion(u.latest))))
        .child(link("sg-up-off", "Stop checking", "No more checks for new versions. Delete data/space-groups/updates.json to check again.", (cx) => hide(cx, stopChecking)))));
  }

  // Herdr reloads a mod when its files change, so the sidebar shows the new version by itself.
  installUpdate(cx) {
    const u = this.update;
    if (!u || u.busy) return;
    u.busy = true;
    u.error = null;
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        await installVersion(u.latest);
        this.update = null;
        notify({ title: `Space Lists ${u.latest} installed`, body: "The sidebar now runs the new version. Your lists and pins are kept.", level: "success", timeout: 8000 });
      } catch (e) {
        u.error = `The update failed, nothing changed: ${String(e?.message ?? e)}`;
      }
      u.busy = false;
      cx.notify();
    });
  }

  revealSpace() {
    if (this.spaces.activeAt >= 0) this.scroll.scroll_to_item(this.spaces.activeAt);
  }

  cancelDrag(cx) {
    if (this.spaces.pressed === null) return;
    this.spaces.pressed = this.spaces.over = this.spaces.overHead = null;
    cx.notify();
  }

  render(cx) {
    if (this.impl) return this.impl.render(cx);
    const t = theme();
    const root = layout();
    const width = findNode(root, "sidebar")?.size?.px ?? DEFAULT_SIDEBAR_WIDTH;
    const narrow = !expanded(width);
    const mac = window()?.platform === "macos";
    // Only Herdr's 0.1.19 layout and its copies have a top row with the search field
    // (sidebar-top); on macOS that row holds the window buttons, so search shows here.
    const searchRow = mac && !narrow && !window()?.fullscreen && Boolean(findNode(root, "sidebar-top"));
    const allSpaces = spaces();
    const rows = this.spaces.rows(t, narrow, allSpaces);
    // Bring the active space into view when it, or its place in the list, changes; a row already in view stays put.
    const active = allSpaces.find(s => s.active)?.id;
    if (active !== this.revealed || this.spaces.activeAt !== this.revealedAt || this.narrow !== narrow) {
      this.revealed = active;
      this.revealedAt = this.spaces.activeAt;
      this.narrow = narrow;
      this.revealSpace();
    }
    const heading = h_flex().h(30).flex_none().mt(1).items_center().justify_between()
      .text_size(11.5).font_medium().text_color(t.dim)
      .when(narrow, el => el.justify_center().px(0))
      .when(!narrow, el => el.mx(8).px(8).child(div().flex_1().child("Spaces"))
        .child(this.button(t, "sg-list-new", "folder-plus", "New list",
          () => openOverlay({ mod: "space-groups", kind: "dialog", width: 380, props: { role: "prompt", action: "new-folder" } }))))
      .child(this.button(t, "sg-space-new", "plus", "New space", () => run("space.new")));
    return v_flex().size_full().min_h(0).bg(t.chrome).text_size(13)
      .on_window_mouse_move((e, cx) => { if (e.pressed_button !== "left") this.cancelDrag(cx); })
      .when(searchRow, el => el.child(h_flex().flex_none().px(8).child(this.search(t, mac, width))))
      .child(heading)
      // The rail has no room for it: it shows when the sidebar is wide again.
      .when(!narrow && Boolean(this.update), el => el.child(this.updateBanner(t)))
      .child(v_flex().id("sg-spaces").flex_1().min_h(0).px(narrow ? 0 : 8).pb(8)
        .overflow_y_scrollbar().mode("hover").track_scroll(this.scroll)
        // A block above (another mod's) growing, or the window resizing, shrinks this list and can push the active space out.
        .on_size_change((_size, cx) => {
          if (this.spaces.activeAt < 0) return;
          this.revealSpace();
          cx.notify();
        })
        .on_mouse_up("left", (_e, cx) => this.cancelDrag(cx))
        // Right-click on empty space in the list: New list, New space
        .on_mouse_down("right", () => openOverlay({ mod: "space-groups", kind: "popup", width: 200, height: 120, props: { role: "menu", kind: "empty" } }))
        .children(rows));
  }
}
