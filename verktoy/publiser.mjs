// Laster opp nettsiden til webhotellet med kryptert FTP og kontrollerer resultatet.
// Kjøres av GitHub etter godkjenning, ikke for hånd.   node verktoy/publiser.mjs [mappe]
// Innstillinger: FTP_SERVER, FTP_BRUKER, FTP_PASSORD, NETTADRESSE.
// Sletter aldri noe på webhotellet.
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";

const mappe = resolve(process.argv[2] || "nettside");
const { FTP_SERVER, FTP_BRUKER, FTP_PASSORD, NETTADRESSE } = process.env;
for (const [k, v] of Object.entries({ FTP_SERVER, FTP_BRUKER, FTP_PASSORD, NETTADRESSE })) {
  if (!v) { console.error(`Mangler innstillingen ${k}.`); process.exit(1); }
}

// Bilder, stilark og skript først, sidene til slutt: blir opplastingen avbrutt,
// peker aldri sidene på filer som ikke er kommet fram.
const filer = readdirSync(mappe)
  .filter((f) => !f.startsWith("_") && !f.startsWith("."))
  .sort((a, b) => a.endsWith(".html") - b.endsWith(".html") || a.localeCompare(b));

const q = (s) => `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
// Passordet sendes til curl via stdin, så det ikke vises i prosesslisten eller loggen.
const oppsett = [
  "ssl-reqd", "fail-early", "silent", "show-error",
  "connect-timeout = 30", "max-time = 300", "retry = 3", "retry-delay = 5",
  `user = ${q(`${FTP_BRUKER}:${FTP_PASSORD}`)}`,
  ...filer.flatMap((f) => [`upload-file = ${q(join(mappe, f))}`, `url = ${q(`ftp://${FTP_SERVER}/${f}`)}`]),
].join("\n");

console.log(`Laster opp ${filer.length} filer til ${FTP_SERVER} ...`);
const r = spawnSync("curl", ["--config", "-"], { input: oppsett, encoding: "utf8" });
if (r.status !== 0) {
  console.error(`Opplastingen stoppet (curl ${r.status ?? r.error?.message}): ${r.stderr || ""}`);
  process.exit(1);
}

// Hent hver fil fra nettsiden og sammenlign med det som ble lastet opp
const vent = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function lik(f) {
  const fasit = readFileSync(join(mappe, f));
  for (let i = 0; i < 5; i++) {
    try {
      const svar = await fetch(`${NETTADRESSE}/${f}?kontroll=${Date.now()}`, { cache: "no-store" });
      if (svar.ok && Buffer.from(await svar.arrayBuffer()).equals(fasit)) return true;
    } catch { /* prøver igjen */ }
    await vent(4000);
  }
  return false;
}
const resultat = await Promise.all(filer.map(async (f) => [f, await lik(f)]));
const ulike = resultat.filter(([, ok]) => !ok).map(([f]) => f);
if (ulike.length) {
  console.error(`Lastet opp, men disse filene er ikke like på ${NETTADRESSE}: ${ulike.join(", ")}`);
  process.exit(1);
}
console.log(`Publisert og kontrollert: alle ${filer.length} filene er på ${NETTADRESSE}.`);
