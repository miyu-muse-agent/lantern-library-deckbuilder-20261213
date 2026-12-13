// Entry point for The Moth Librarian, a roguelike deckbuilder.
//
// The playable game is the static site in game/ (index.html, style.css and
// three ES modules under game/src/; no libraries, no network, no assets).
// This program, run with Node 22 and only its standard library, copies
// game/ and screenshots/ into the output directory and writes dossier.json
// there with the vendored make.fun helper, under the same caps the scorer
// applies, so a local run refuses exactly what the scorer would refuse.
//
//   node serve.ts                                  play it locally
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   build the entry

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
} else {
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
}

// Caps mirror the bounty gate: dossier text budget, at most four
// screenshots of at most 256 KiB each, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`The Moth Librarian: game/, screenshots/ and dossier.json written to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`The Moth Librarian: no dossier.json written — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
