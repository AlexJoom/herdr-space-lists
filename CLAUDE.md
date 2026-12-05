# Space Lists: notes for agents

A Herdr mod: the Spaces sidebar with lists, pins and "Open in file manager". RECIPE.md is the brief of the mod; README.md is for users.

## Releases

Every change that users get goes out as a release. Read RELEASING.md before you change a version, tag or release; it has the steps and the checks. In short: a new `"version"` in `mods/space-groups/mod.json`, an entry at the top of CHANGELOG.md, a tag `vX.Y.Z` and `gh release create` with that entry.

The mod checks GitHub for new release tags once a day and has an **Update** button (`update.js`, `version.js`). So the tag must equal `"v" + version` in `mod.json`, or Update refuses the download.

## Herdr runs only the GitHub release

The installed copy in `~/.config/herdr-app/mods/space-groups/` is always a release from GitHub, as users get it. To try a change on this computer: release it, then install it with the sidebar's **Update** button (delete `~/.config/herdr-app/data/space-groups/updates.json` to make the check run now) or from `git clone --depth 1 --branch vX.Y.Z`. Then compare the installed folder with a fresh clone of the tag (`diff -r`). Herdr writes `gpui-kit.d.ts` and `jsconfig.json` into the folder itself; they do not count.

## Names

The display name is **Space Lists** and the repo is `AlexJoom/herdr-space-lists`. The mod was first called Space Groups, so the folder, the layout id (`"mod": "space-groups"`) and the saved keys (`space-groups.*`) keep the name `space-groups`. Keep them: if they change, existing installs lose their lists and pins.

## How people find the mod

- The [Herdr gallery](https://herdr.dev/gallery/?type=mods) lists the mod because the repository has the topic `herdr-mod`. It updates within one hour after a push.
- The gallery card shows the name (the `# Space Lists` heading of RECIPE.md) and `preview.png`. Its blurb is the first paragraph of RECIPE.md, and the gallery cuts it at 500 characters.
- The search only filters: a mod shows when the query is in its name, blurb or owner. The order comes from the stars (Popular) or from the last push (New), not from the match.
- So keep the words that people search for in the first paragraph of RECIPE.md: space, sidebar, list, group, folder, pin, organize, project, workspace and file manager. Do not put other text before the first heading.
- To see the live data, read `https://assets.herdr.dev/mods/index.json`.

## Other

- A new Herdr version can change its own sidebar. `spaces.js` and `main.js` come from Herdr's `sheet-side` mod; `upstream/` keeps the shipped copy they start from. After a Herdr update, follow upstream/README.md, and test in a copy of Herdr's newest `main` layout and in an older layout.
- The README must name every network request the mod makes and say how to turn it off.
- MARKETING.md is local only (in .gitignore): draft posts, not for the public repo.
- The README animation is made from `demo/`; demo/README.md tells how to make it again.
- Write user-facing text (README, CHANGELOG, UI strings) in ASD-STE100 Simplified Technical English.
