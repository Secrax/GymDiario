/**
 * Config plugin:
 * 1. Firma el APK "release" con la llave propia de GymDiario (desde variables de entorno).
 * 2. Limita CMAKE_OBJECT_PATH_MAX=150 para evitar el límite de 260 caracteres de Windows.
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

    gradle = gradle.replace(/signingConfigs\s*\{/, (m) => `${m}${releaseSigning}`);

    gradle = gradle.replace(
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/,
      '$1signingConfig signingConfigs.release'
    );

    const cmakeShort = `
        externalNativeBuild {
            cmake {
                arguments "-DCMAKE_OBJECT_PATH_MAX=150"
            }
        }`;
    gradle = gradle.replace(/defaultConfig\s*\{/, (m) => `${m}${cmakeShort}`);

    cfg.modResults.contents = gradle;
    return cfg;
  });
};
