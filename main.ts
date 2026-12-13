// Package the authored static game. The kit's dossier implementation stays untouched.
import * as filesystem from 'node:fs';
import { join as childPath } from 'node:path';
import { fileURLToPath as localPath } from 'node:url';
import { buildDossier as kitDossier, DossierError as KitError, type DossierCaps } from './vendor/makefun-game.ts';

const repositoryDirectory = localPath(new URL('.', import.meta.url));
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const dossierLimits: DossierCaps = {
  game_max_bytes: 50_331_648,
  game_max_files: 993,
  game_path_max_bytes: 1_000,
  text_max_bytes: 163_840,
  screenshots: { max_bytes: 262_144, max: 4 }
};
const screenshotOrder = ['1-cover.jpg', '2-fight.jpg', '3-shop.jpg', '4-index.jpg'];
const submittedImages = filesystem.readdirSync(childPath(repositoryDirectory, 'screenshots'))
  .filter(filename => !filename.startsWith('.')).sort();
if (submittedImages.join('|') !== screenshotOrder.join('|')) {
  throw new Error('Expected the cover, fight, shop and index photographs, in that order.');
}
// Copy only these two trees; local review notes and test hooks in scripts stay out.
function copyPayloadTree(treeName: string) {
  const sourceDirectory = childPath(repositoryDirectory, treeName);
  const destinationDirectory = childPath(outputDirectory, treeName);
  filesystem.cpSync(sourceDirectory, destinationDirectory, { recursive: true });
}
filesystem.mkdirSync(outputDirectory, { recursive: true });
['game', 'screenshots'].forEach(copyPayloadTree);
try {
  const dossierBytes = kitDossier(outputDirectory, dossierLimits);
  filesystem.writeFileSync(childPath(outputDirectory, 'dossier.json'), dossierBytes);
} catch (failure) {
  if (!(failure instanceof KitError)) throw failure;
  console.error(`Dossier validation failed: ${failure.message}`);
  process.exitCode = 1;
}
