// REEFHAUL packaging entry. No game build, network or generated timestamps.
// V2: static frenzy, contract and steering systems plus four browser exhibitions.
import { cpSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Ordered V2 scenes: frenzy landing, telegraphed fight, progression, collection.
// Refuse an accidental stale cover or fifth image before copying the entry.
const images = readdirSync(join(here, 'screenshots')).filter(name => !name.startsWith('.')).sort();
const expected = ['1-cover.jpg', '2-fight.jpg', '3-shop.jpg', '4-index.jpg'];
if (JSON.stringify(images) !== JSON.stringify(expected)) {
  throw new Error('REEFHAUL needs exactly its four named browser screenshots.');
}
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
try {
  // Vendor validation and stable source ordering are the kit contract.
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error('REEFHAUL packaging refused: ' + error.message);
  process.exitCode = 1;
}

