import { build } from "esbuild";
import fs from "node:fs";
const images = Object.fromEntries(
  fs
    .readdirSync(".")
    .filter((f) => f.endsWith(".webp"))
    .map((f) => [f.split(".")[0], f]),
);
const define = {
  IMAGES: JSON.stringify(images),
  "process.env.NODE_ENV": '"production"',
};
await build({
  entryPoints: ["app.jsx"],
  bundle: true,
  minify: true,
  legalComments: "inline",
  outfile: "store.js",
  define,
});
