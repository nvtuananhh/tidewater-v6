// TIDEWATER — best-soccer-game-20261207-1600 entry program (Node 22, stdlib only).
// Hands the game in: copies game/ and screenshots/ from beside this file to
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import {
  DossierError, GAME_PATH_MAX_BYTES, type DossierCaps,
} from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots")))
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files, in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, "game", caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: the same block as in every make.fun game kit's main.ts ----
function dossierRefusals(dir: string, root: "game" | "app", caps: DossierCaps): string[] {
  const found: string[] = [];
  const cap = (k: "max_files" | "max_bytes" | "path_max_bytes"): number | undefined =>
    (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (path: string): boolean => {
    try { return lstatSync(path).isDirectory(); } catch { return false; }
  };
  const listing = (path: string, shown: string) => {
    try { return readdirSync(path, { withFileTypes: true }); }
    catch { found.push(`dossier: ${shown} cannot be read`); return []; }
  };
  const treeDir = join(dir, root);
  const maxEntries = cap("max_files") ?? Infinity;
  const maxTreeBytes = cap("max_bytes") ?? Infinity;
  const maxPathBytes = cap("path_max_bytes") ?? GAME_PATH_MAX_BYTES;
  if (!isDirectory(treeDir))
    found.push(`dossier: ${root}/ is missing or not a directory`);
  else {
    const files: { path: string; bytes: number }[] = [];
    let entries = 0;
    const stack = [""];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const e of listing(rel === "" ? treeDir : join(treeDir, rel),
        rel === "" ? `${root}/` : `${root}/${rel}/`)) {
        const path = rel === "" ? e.name : `${rel}/${e.name}`;
        if (Buffer.byteLength(path) > maxPathBytes)
          found.push(`dossier cap: ${root}/${path} is a path of ${Buffer.byteLength(path)} bytes (max ${maxPathBytes})`);
        entries++;
        const st = lstatSync(join(treeDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) files.push({ path, bytes: st.size });
        else found.push(`dossier: ${root}/${path} is a symbolic link or special file`);
      }
    }
    if (entries > maxEntries)
      found.push(`dossier cap: ${root}/ has ${entries} entries (max ${maxEntries})`);
    const total = files.reduce((a, f) => a + f.bytes, 0);
    if (total > maxTreeBytes)
      found.push(`dossier cap: ${root}/ is ${total} bytes (max ${maxTreeBytes})`);
  }
  return found;
}

function refusalReport(dir: string, root: "game" | "app", caps: DossierCaps, err: DossierError): string {
  const lines = dossierRefusals(dir, root, caps);
  return [`dossier refused: ${err.message}`, ...lines].join("\n");
}
