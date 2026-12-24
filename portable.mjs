import fs from "node:fs";
const inline = (file) => fs.readFileSync(file, "utf8");
let bundle = inline("store.js");
for (const f of fs.readdirSync(".").filter((n) => n.endsWith(".webp"))) {
  bundle = bundle.replaceAll(
    '"' + f + '"',
    '"data:image/webp;base64,' + fs.readFileSync(f).toString("base64") + '"',
  );
}
const portable = inline("index.html")
  .replace(
    '<link rel="stylesheet" href="style.css?v=studio19" />',
    () => "<style>" + inline("style.css") + "</style>",
  )
  .replace(
    '<script src="store.js?v=studio19"></script>',
    () =>
      "<script>" + bundle.replaceAll("</script", "<\\/script") + "</script>",
  );
fs.writeFileSync("PizzApp.html", portable);
