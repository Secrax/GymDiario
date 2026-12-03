const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..');
const appJson = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
const version = appJson.expo.version;

// Cargar .env.signing.local si existe (para firmar con tu keystore local)
const envFile = path.join(root, '.env.signing.local');
const env = { ...process.env };
if (fs.existsSync(envFile)) {
  for (const linea of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

// Detectar JAVA_HOME (Android Studio JBR) y ANDROID_HOME en Windows
if (process.platform === 'win32') {
  const jbr = 'C:\\Program Files\\Android\\Android Studio\\jbr';
  if (!env.JAVA_HOME && fs.existsSync(path.join(jbr, 'bin', 'java.exe'))) {
    env.JAVA_HOME = jbr;
  }
  const sdk = path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk');
  if (!env.ANDROID_HOME && fs.existsSync(sdk)) {
    env.ANDROID_HOME = sdk;
  }
  if (env.JAVA_HOME) env.PATH = `${path.join(env.JAVA_HOME, 'bin')};${env.PATH}`;
  if (env.ANDROID_HOME) {
    env.PATH = `${path.join(env.ANDROID_HOME, 'platform-tools')};${env.PATH}`;
  }
}

console.log(`Compilando GymDiario v${version}...`);
console.log(`JAVA_HOME=${env.JAVA_HOME || '(sistema)'}`);
console.log(`ANDROID_HOME=${env.ANDROID_HOME || '(sistema)'}`);
console.log(
  env.GYMDIARIO_KEYSTORE_PATH
    ? `Firma: keystore propio (${env.GYMDIARIO_KEYSTORE_PATH})`
    : 'Firma: debug.keystore (aviso: configura .env.signing.local para firmar igual que GitHub Actions)'
);

const run = (cmd, cwd = root) => {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { cwd, env, stdio: 'inherit' });
};

run('npx expo prebuild --platform android --no-install');

// En Windows, CMake/Ninja falla si la ruta del proyecto supera los 260 caracteres.
// Creamos un junction temporal corto en %USERPROFILE%\.gd (sin permisos de admin).
let workRoot = root;
let junction = null;
if (process.platform === 'win32' && root.length > 35) {
  const candidato = path.join(os.homedir(), '.gd');
  if (candidato.length < root.length - 10) {
    try {
      if (fs.existsSync(candidato)) {
        execSync(`cmd /c rmdir "${candidato}"`, { stdio: 'ignore' });
      }
      execSync(`cmd /c mklink /J "${candidato}" "${root}"`, { stdio: 'ignore' });
      junction = candidato;
      workRoot = candidato;
      console.log(`Usando ruta corta temporal ${junction} para evitar límite de 260 caracteres.`);
    } catch {
      // continuar con la ruta original
    }
  }
}

try {
  const androidDir = path.join(workRoot, 'android');
  const gradleCmd = process.platform === 'win32' ? 'gradlew.bat assembleRelease' : './gradlew assembleRelease';
  run(gradleCmd, androidDir);

  const apkOrigen = path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
  const releasesDir = path.join(root, 'releases');
  fs.mkdirSync(releasesDir, { recursive: true });
  const apkDest = path.join(releasesDir, `GymDiario-v${version}.apk`);
  fs.copyFileSync(apkOrigen, apkDest);

  console.log(`\nAPK generado en: ${apkDest}`);
} finally {
  if (junction) {
    try {
      execSync(`cmd /c rmdir "${junction}"`, { stdio: 'ignore' });
    } catch {
      // ignorar si ya fue eliminada
    }
  }
}
