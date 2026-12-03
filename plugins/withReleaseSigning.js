/**
 * Config plugin: firma el APK "release" con la llave propia de GymDiario.
 * La llave NUNCA se sube al repositorio. Se lee desde variables de entorno:
 *   GYMDIARIO_KEYSTORE_PATH, GYMDIARIO_KEYSTORE_PASSWORD,
 *   GYMDIARIO_KEY_ALIAS, GYMDIARIO_KEY_PASSWORD
 * Si no están definidas, el build release usa la llave de debug (solo para pruebas).
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const MARK = '// gymdiario-release-signing';

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes(MARK)) return cfg;

    const releaseSigning = `
        release { ${MARK}
            def ksPath = System.getenv("GYMDIARIO_KEYSTORE_PATH")
            if (ksPath != null && !ksPath.isEmpty()) {
                storeFile file(ksPath)
                storePassword System.getenv("GYMDIARIO_KEYSTORE_PASSWORD")
                keyAlias System.getenv("GYMDIARIO_KEY_ALIAS")
                keyPassword System.getenv("GYMDIARIO_KEY_PASSWORD")
            } else {
                storeFile file('debug.keystore')
                storePassword 'android'
                keyAlias 'androiddebugkey'
                keyPassword 'android'
            }
        }`;

    // Agrega la configuración "release" dentro de signingConfigs { ... }
    gradle = gradle.replace(/signingConfigs\s*\{/, (m) => `${m}${releaseSigning}`);

    // En buildTypes.release, usa signingConfigs.release en vez de debug
    gradle = gradle.replace(
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/,
      '$1signingConfig signingConfigs.release'
    );

    cfg.modResults.contents = gradle;
    return cfg;
  });
};
