import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMOS_ROOT = path.resolve(__dirname, '../../demos');

const backendDirs = [
  'Mian_Mobiles/backend',
  'Net Cafe/backend',
  'ain-nawazish-hotel/backend',
  "Friend's-POS/backend",
  'Flame-Crust-Software_realclient/backend',
  'RideHisab/backend',
];

for (const rel of backendDirs) {
  const fullPath = path.join(DEMOS_ROOT, rel);
  if (!fs.existsSync(path.join(fullPath, 'package.json'))) {
    console.log(`[build] Skipping ${rel} (no package.json)`);
    continue;
  }
  console.log(`[build] Installing dependencies for ${rel}...`);
  try {
    execSync('npm install --omit=dev --no-audit --no-fund', {
      cwd: fullPath,
      stdio: 'inherit',
    });
  } catch (err) {
    console.warn(`[build] Warning: install had issues in ${rel}: ${err.message}`);
  }
}

const rideHisabBackend = path.join(DEMOS_ROOT, 'RideHisab/backend');
if (fs.existsSync(path.join(rideHisabBackend, 'package.json'))) {
  console.log('[build] Building RideHisab TypeScript backend...');
  try {
    execSync('npm run build', { cwd: rideHisabBackend, stdio: 'inherit' });
  } catch (err) {
    console.warn(`[build] RideHisab build warning: ${err.message}`);
  }
}
