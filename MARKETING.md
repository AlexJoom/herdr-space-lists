# Marketing kit

Ready-to-post text for sharing Space Groups. Attach `media/demo.mp4` (or `media/demo.gif`) to each post. Replace nothing: the links are final.

- **Repo:** https://github.com/AlexJoom/herdr-space-groups
- **Gallery page** (shows up after GitHub's topic is indexed): https://herdr.dev/mods/AlexJoom/herdr-space-groups

## One-liners

- Your Herdr sidebar, organised: lists, pins and "Open in file manager" for spaces.
- One space per project is great until you have 30 of them. Space Groups gives them lists and pins.
- Stop scrolling for the right space.

## Short posts (X, Bluesky, Mastodon, LinkedIn)

X allows 280 characters on a free account (a link counts as 23, an emoji as 2). Both posts fit. Use the copy button on each box.

**Option 1: with the problem (about 255 characters)**

```text
I made Space Groups, a mod for the Herdr Spaces sidebar.

One space per project is great, until the sidebar is one long list. Space Groups adds:
📁 lists of spaces
📌 pinned spaces
🗂️ Open in file manager

Ask your agent to "add this mod: github.com/AlexJoom/herdr-space-groups"
```

**Option 2: short (about 150 characters)**

```text
Too many spaces in Herdr? I made Space Groups:
📁 lists of spaces
📌 pinned spaces
🗂️ right-click → Open in file manager

github.com/AlexJoom/herdr-space-groups
```

Tips:

- Attach `media/demo.mp4`: on X, a video gets more attention than a link.
- With Option 2, reply to your own post with the install prompt from the README.
- To tag Herdr, first find its real account from the links on herdr.dev. Do not guess the handle.

## Longer post (Reddit, Hacker News "Show HN", Discord)

**Title:** Space Groups: lists and pins for Herdr's Spaces sidebar

> Herdr lets you keep one space per project, worktree or client, and its agents keep running in them. That is great, but the sidebar is one flat list, and mine grew to more than 20 spaces. I scrolled and scanned to find the right one, and to see a project's files I went to a terminal and typed `xdg-open .`.
>
> Space Groups is a Herdr mod that replaces the Spaces sidebar with the same sidebar plus three things:
>
> - **Lists:** right-click a space → Add to List › and choose a list, or drag it onto one. Lists fold.
> - **Pins:** right-click → Pin space, and it stays at the top.
> - **Open in file manager:** right-click → Open in file manager opens the space's current folder.
>
> Everything else from Herdr's own sidebar still works (git branch, worktrees, machines, drag to reorder). Lists and pins are saved in Herdr's shared state, so they stay after a restart.
>
> It is open source (Apache-2.0) and has a RECIPE.md, so you can install it the Herdr way: ask your agent to "read ~/.config/herdr-app/AGENTS.md, then add this mod: github.com/AlexJoom/herdr-space-groups".
>
> Tested on Linux with herdr-app 0.1.18. macOS and Windows reports are welcome.

## GitHub repository settings

- **Description:** Lists, pins and "Open in file manager" for the Spaces sidebar of Herdr.
- **Topics:** `herdr-mod` (required: the herdr.dev gallery lists repos with this topic), `herdr`, `herdr-app`
- **Social preview image:** upload `preview.png` in Settings → General → Social preview, so links to the repo show the sidebar.
