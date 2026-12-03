const fs = require('fs');
const path = require('path');

const nueva = (process.argv[2] || '').replace(/^v/i, '');
if (!/^\d+\.\d+\.\d+$/.test(nueva)) {
  console.error('Uso: npm run set-version -- 1.1.0');
  process.exit(1);
}

const [maj, min, pat] = nueva.split('.').map(Number);
const versionCode = maj * 10000 + min * 100 + pat;

const root = path.resolve(__dirname, '..');
const pkgPath = path.join(root, 'package.json');
const appPath = path.join(root, 'app.json');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.version = nueva;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

const app = JSON.parse(fs.readFileSync(appPath, 'utf8'));
app.expo.version = nueva;
app.expo.android.versionCode = versionCode;
fs.writeFileSync(appPath, JSON.stringify(app, null, 2) + '\n');

console.log(`Versión actualizada a v${nueva} (versionCode ${versionCode})`);
