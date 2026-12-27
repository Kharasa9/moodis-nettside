// Kontrollerer nettsiden før den publiseres.   Kjør:  node verktoy/sjekk.mjs [mappe]
// Stopper ved: manglende filer, feil store/små bokstaver, ødelagte skript,
// manglende engelske tekster og filer som ikke hører hjemme på nettsiden.
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const mappe = process.argv[2] || "nettside";
const feil = [];
const oppforinger = readdirSync(mappe, { withFileTypes: true });
const filer = oppforinger.filter((f) => f.isFile()).map((f) => f.name);
const finnes = new Set(filer); // skiller på store og små bokstaver, slik webhotellet gjør
const les = (f) => readFileSync(join(mappe, f), "utf8");

// 1) Bare kjente filtyper, og ingen undermapper
const TILLATT = /^(_headers|[a-z0-9][a-z0-9-]*\.(html|css|js|webp|png|jpg|svg|ico|woff2|pdf|txt|xml))$/;
for (const o of oppforinger) {
  if (!o.isFile()) feil.push(`«${o.name}» er en mappe. Alle filene skal ligge rett i ${mappe}/.`);
  else if (!TILLATT.test(o.name)) feil.push(`«${o.name}» har ikke tillatt navn eller filtype (små bokstaver, tall og bindestrek).`);
}
for (const f of ["index.html", "fungerer.html", "styles.css", "script.js"]) {
  if (!finnes.has(f)) feil.push(`Mangler ${f}.`);
}

// 2) Alle lokale henvisninger skal finnes
const henvis = (fra, ref) => {
  if (/^(https?:|mailto:|tel:|data:|\/\/)/i.test(ref)) return;
  const navn = ref.replace(/[?#].*$/, "").replace(/^\.?\//, "");
  if (/localhost|^file:|^[a-z]:\\/i.test(ref)) feil.push(`${fra}: peker på en adresse på egen PC: ${ref}`);
  else if (navn && !finnes.has(navn)) feil.push(`${fra}: finner ikke «${navn}».`);
};
const versjoner = {};
for (const f of filer.filter((n) => n.endsWith(".html"))) {
  const html = les(f);
  for (const m of html.matchAll(/\s(?:src|href)="([^"#]+)"/g)) {
    henvis(f, m[1]);
    const v = m[1].match(/^([^?]+)\?v=(\d+)$/);
    if (v) (versjoner[v[1]] ??= new Set()).add(v[2]);
  }
}
for (const [navn, sett] of Object.entries(versjoner)) {
  if (sett.size > 1) feil.push(`${navn} har ulike versjonsnumre på sidene: ${[...sett].join(", ")}.`);
}
for (const f of filer.filter((n) => n.endsWith(".css"))) {
  for (const m of les(f).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) henvis(f, m[1]);
}

// 3) Skriptene skal kunne leses
for (const f of filer.filter((n) => n.endsWith(".js"))) {
  try { execFileSync(process.execPath, ["--check", join(mappe, f)], { stdio: "pipe" }); }
  catch (e) { feil.push(`${f}: feil i skriptet: ${String(e.stderr).split("\n").slice(0, 4).join(" ")}`); }
}

// 4) Figurene i script.js skal ha bilde, og alle norske tekster skal ha engelsk versjon
if (finnes.has("script.js")) {
  const js = les("script.js");
  const figurer = js.match(/var CHARS = \{([\s\S]*?)\n  \};/);
  const nokler = figurer ? [...figurer[1].matchAll(/^    ([a-z]+): \{/gm)].map((m) => m[1]) : [];
  if (!nokler.length) feil.push("script.js: finner ikke figurlisten (CHARS).");
  for (const k of nokler) if (!finnes.has(`${k}.webp`)) feil.push(`Figuren ${k} mangler bildet ${k}.webp.`);

  const en = js.match(/var EN = (\{[\s\S]*?\n  \});/);
  if (!en) feil.push("script.js: finner ikke de engelske tekstene (EN).");
  else {
    for (const f of filer.filter((n) => n.endsWith(".html"))) {
      const html = les(f);
      const brukt = [
        ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]),
        ...[...html.matchAll(/data-i18n-attr="[^":]+:([^"]+)"/g)].map((m) => m[1]),
      ];
      for (const k of new Set(brukt)) {
        if (!new RegExp(`(^|[\\s{,])${k}:\\s*"`, "m").test(en[1])) feil.push(`${f}: teksten «${k}» mangler på engelsk.`);
      }
    }
  }
}

if (feil.length) {
  console.error(`Fant ${feil.length} feil:\n` + feil.map((x) => "  - " + x).join("\n"));
  process.exit(1);
}
console.log(`Alt i orden: ${filer.length} filer kontrollert.`);
