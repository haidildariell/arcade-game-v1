// Ember Moth — hand-in program for "Make the best arcade game"
// (best-arcade-game-20261201-2000).
//
// Copies the game's static files (game/) and its screenshots
// (screenshots/) from this repository into the output directory and
// writes dossier.json there with buildDossier from the kit's
// vendor/makefun-game.ts.
//
// Grader shape: the program runs under Node 22 with the repository
// mounted read-only, the working directory anywhere, and the output
// directory already existing and empty. It therefore has to:
//   - resolve every path from this file's own location, never from
//     the working directory;
//   - clear only the entries INSIDE the output directory, never the
//     directory itself: removing, recreating or changing the mode of
//     the output directory itself fails in the grader, and the
//     directory starts empty so there is nothing of its own to clear;
//   - leave files readable by everyone (0644) and directories
//     readable and enterable by everyone (0755);
//   - write the same bytes on every run.
//
// Standard library only. No sockets, no subprocess, no dynamic code.

import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const FILE_MODE = 0o644;
const DIR_MODE = 0o755;

function repositoryRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

// One layout pass: resolve every path from this file's location,
// validate the sources, and settle the output directory. The output
// directory itself is only ever created when missing and cleared of
// its entries; it is never removed, recreated, or re-moded.
function resolveLayout(): {
  gameDir: string;
  shotsDir: string;
  outDir: string;
} {
  const root = repositoryRoot();
  const gameDir = join(root, 'game');
  const shotsDir = join(root, 'screenshots');
  requireDirectory(gameDir, 'game/');
  requireFile(join(gameDir, 'index.html'), 'game/index.html');
  requireDirectory(shotsDir, 'screenshots/');
  const given = process.env.MAKEFUN_OUTPUT_DIR;
  const outDir =
    given === undefined || given === ''
      ? '/output'
      : isAbsolute(given)
        ? given
        : join(root, given);
  return { gameDir, shotsDir, outDir };
}

function fail(message: string): never {
  throw new Error(`main.ts: ${message}`);
}

function requireDirectory(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    fail(`${label} is missing or is not a directory: ${path}`);
  }
}

function requireFile(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isFile()) {
    fail(`${label} is missing or is not a regular file: ${path}`);
  }
}

// Remove every entry inside `dir`, leaving `dir` itself untouched:
// the grader owns the output directory, so it is never removed,
// recreated, or re-moded here.
function clearInside(dir: string): void {
  for (const name of readdirSync(dir).sort()) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(source: string, target: string): void {
  mkdirSync(target, { recursive: true });
  chmodSync(target, DIR_MODE);
  for (const name of readdirSync(source).sort()) {
    const from = join(source, name);
    const to = join(target, name);
    const info = lstatSync(from);
    if (info.isDirectory()) {
      copyTree(from, to);
    } else if (info.isFile()) {
      copyFileSync(from, to);
      chmodSync(to, FILE_MODE);
    } else {
      fail(`unsupported entry (not a plain file or directory): ${from}`);
    }
  }
}

function main(): void {
  const { gameDir, shotsDir, outDir } = resolveLayout();
  mkdirSync(outDir, { recursive: true });
  clearInside(outDir);
  copyTree(gameDir, join(outDir, 'game'));
  copyTree(shotsDir, join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, {
    text_max_bytes: DOSSIER_CAPS.text_max_bytes,
    screenshots: { ...DOSSIER_CAPS.screenshots },
    game_max_files: DOSSIER_CAPS.game_max_files,
    game_max_bytes: DOSSIER_CAPS.game_max_bytes,
    game_path_max_bytes: DOSSIER_CAPS.game_path_max_bytes,
  });
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, FILE_MODE);
  console.log(`wrote ${dossierPath} (${dossier.length} bytes)`);
}

main();
