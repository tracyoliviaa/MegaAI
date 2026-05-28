import { access, readFile } from "node:fs/promises";

const requiredFiles = ["index.html", "src/app.js", "src/styles.css", "server.mjs"];

await Promise.all(requiredFiles.map((file) => access(file)));

const html = await readFile("index.html", "utf8");
const css = await readFile("src/styles.css", "utf8");
const js = await readFile("src/app.js", "utf8");

for (const token of ["src/styles.css", "src/app.js", "data-mode-list"]) {
  if (!html.includes(token)) {
    throw new Error(`index.html is missing ${token}`);
  }
}

for (const token of [".hero", ".workspace", ".cinema-panel", "@media"]) {
  if (!css.includes(token)) {
    throw new Error(`styles.css is missing ${token}`);
  }
}

for (const token of ["commandModes", "renderApp", "runCommand"]) {
  if (!js.includes(token)) {
    throw new Error(`app.js is missing ${token}`);
  }
}

console.log("Static app validation passed.");
