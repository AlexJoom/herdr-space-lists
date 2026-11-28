# The README animation

`media/demo.gif` and `media/demo.mp4` are made from `index.tsx` and `space-groups.css`, a scene built with the Stageshow kit (React). It is an illustration of the mod, not a screen recording of Herdr: the space names and files are examples.

## Make it again

1. Copy `index.tsx` and `space-groups.css` into the Stageshow kit's `examples/space-groups/` folder, then start its preview: `npx vite playground --config playground/vite.config.ts --port 5199`.
2. Record one pass from the kit folder: `node <this repo>/demo/record.mjs <out-folder>` (playwright-core, headless Chrome). It prints the stage's box in the 900×560 page; the stage is 720×420 at x 90, y 0.
3. One loop is 18.55 s, starting 1.0 s into the recording. Cut and convert with ffmpeg:

```sh
V=<out-folder>/<recording>.webm
ffmpeg -ss 1.0 -t 18.55 -i $V -vf "crop=720:420:90:0,fps=20,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" -loop 0 media/demo.gif
ffmpeg -ss 1.0 -t 18.55 -i $V -vf "crop=720:420:90:0" -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart media/demo.mp4
```

If you change the script, find the new loop length again: it is the time from 1.0 s to the next frame that matches the frame at 1.0 s.

See `REHEARSAL.md` for what was checked.
