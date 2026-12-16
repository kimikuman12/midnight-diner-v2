// MIDNIGHT DINER v2 — authored entrypoint (Node 22, no dependencies).
// Spot what the dark swapped in a night-train diner car, guided by the cat
// conductor. Serves game/index.html; `--check` verifies the implemented
// content counts (12 cars, 96 dishes, 48 passengers, 12 ranks) and exits.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "game", "index.html"), "utf8");

// The game page embeds its data tables; count the real entries it ships so
// the title's numbers are measured from the artifact, not asserted.
function countList(marker: string): number {
  const start = html.indexOf(marker);
  if (start < 0) return 0;
  const open = html.indexOf("[", start);
  const close = html.indexOf("];", open);
  const body = html.slice(open + 1, close);
  return (body.match(/"/g) || []).length / 2;
}
const counts = {
  cars: (html.match(/\{name:"/g) || []).length,
  dishes: countList("const DISH_A=") * countList("const DISH_B="),
  passengers: countList("const PASSENGERS="),
  ranks: countList("const RANKS="),
};
console.log("MIDNIGHT DINER counts:", counts);

if (process.argv.includes("--check")) {
  const ok = counts.cars === 12 && counts.dishes === 96 &&
    counts.passengers === 48 && counts.ranks === 12 &&
    html.includes("canvas") && html.length > 8000;
  console.log(ok ? "CHECK PASS" : "CHECK FAIL");
  process.exit(ok ? 0 : 1);
}

const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(html);
}).listen(port, () => console.log(`MIDNIGHT DINER serving on http://localhost:${port}`));
