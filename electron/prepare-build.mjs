import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const ELECTRON_DIR = path.join(ROOT_DIR, 'electron');
const STAGE_DIR = path.join(ROOT_DIR, 'build-app');

function parseVersionArg(argv) {
  for (const arg of argv) {
    if (arg.startsWith('--version=')) {
      const value = arg.slice('--version='.length).trim().replace(/^v/i, '');
      if (value) return value;
    }
  }
  return null;
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('Pasta dist/ nao encontrada. Execute "npm run build" antes de empacotar.');
  }

  const rootPkgPath = path.join(ROOT_DIR, 'package.json');
  const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, 'utf8'));
  const targetVersion = parseVersionArg(process.argv.slice(2)) || rootPkg.version || '1.0.0';

  // Clean staging directory so electron-builder packs ONLY the built game + Electron entry
  // with ZERO production npm dependencies (avoids bun.lock / npm list / peer-deps crashes).
  fs.rmSync(STAGE_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(STAGE_DIR, 'electron'), { recursive: true });

  fs.cpSync(DIST_DIR, path.join(STAGE_DIR, 'dist'), { recursive: true });
  fs.copyFileSync(
    path.join(ELECTRON_DIR, 'main.cjs'),
    path.join(STAGE_DIR, 'electron', 'main.cjs')
  );

  const iconSrc = path.join(ELECTRON_DIR, 'icon.ico');
  if (fs.existsSync(iconSrc)) {
    fs.copyFileSync(iconSrc, path.join(STAGE_DIR, 'electron', 'icon.ico'));
  }

  const appPkg = {
    name: rootPkg.name || 'rio-dos-mortos',
    version: targetVersion,
    description:
      rootPkg.description ||
      'Rio dos Mortos - Plataforma 2D pixel art brasileira com Marquin contra Prefeito Olsob Oran',
    author: 'Rio dos Mortos',
    main: 'electron/main.cjs',
  };

  fs.writeFileSync(
    path.join(STAGE_DIR, 'package.json'),
    JSON.stringify(appPkg, null, 2) + '\n',
    'utf8'
  );

  // Also print installed Electron version if available (handy for CI logs)
  let electronVersion = 'unknown';
  const electronPkgPath = path.join(ROOT_DIR, 'node_modules', 'electron', 'package.json');
  if (fs.existsSync(electronPkgPath)) {
    electronVersion = JSON.parse(fs.readFileSync(electronPkgPath, 'utf8')).version || 'unknown';
  }

  console.log(
    `[prepare-build] Staging pronto em build-app/ (app v${targetVersion}, electron ${electronVersion})`
  );
}

main();
