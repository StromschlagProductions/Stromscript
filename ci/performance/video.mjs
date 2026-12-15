import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";
const folder = resolve(process.argv[2]);
const frames = JSON.parse(readFileSync(join(folder, "frames.json")));
const labels = [...new Set(frames.map((f) => f.label).filter(Boolean))];
for (const label of labels) {
  if (!/^[a-z0-9-]+$/.test(label))
    throw Error("Invalid synthetic recording label");
  const group = frames.filter((f) => f.label === label);
  const file = join(folder, `${label}.concat`);
  const entries = group
    .map((f, i) => {
      if (!/^frame-\d+\.jpg$/.test(f.name)) throw Error("Invalid frame name");
      return `file '${join(folder, f.name).replaceAll("'", "'\\''")}'\nduration ${group[i + 1] ? Math.max(0.001, group[i + 1].at - f.at) : 0.3}\n`;
    })
    .join("");
  writeFileSync(file, entries + `file '${join(folder, group.at(-1).name)}'\n`);
  execFileSync("ffmpeg", [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    file,
    "-vf",
    "pad=ceil(iw/2)*2:ceil(ih/2)*2",
    "-threads",
    "1",
    "-fps_mode",
    "vfr",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "25",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    join(folder, `${label}.mp4`),
  ]);
}
