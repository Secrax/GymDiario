# GymDiario

Aplicación móvil para llevar tu rutina de gimnasio, registrar pesos, series y repeticiones, y seguir tu progreso a lo largo del tiempo.

- **100% local:** todos los datos se guardan en una base de datos SQLite en tu teléfono, sin cuentas ni nube.
- **Español (Chile):** fechas `dd-mm-aaaa`, semana desde lunes, kilogramos con coma decimal.
- **Personalizable:** modo claro/oscuro/sistema, paleta de colores y selector de color libre, tamaño de letra.
- **Respaldo:** exporta e importa un archivo `.json` con todos tus datos.
- **Actualizaciones:** revisa GitHub Releases desde Ajustes y descarga el APK nuevo.

## Probar en desarrollo

```bash
npm install
npm start
```

Para probar en un celular Android conectado por USB (con Depuración USB activada):

```bash
npm run android
```

## Compilar el APK en tu PC

```bash
npm run build:apk
```

El APK queda en `releases/GymDiario-vX.Y.Z.apk`. Pásalo al teléfono por cable USB, WhatsApp o Drive y ábrelo para instalarlo.

## Publicar una nueva actualización en GitHub

1. Sube la versión (actualiza `package.json`, `app.json` y `versionCode`):
   ```bash
   npm run set-version -- 1.1.0
   ```
2. Guarda los cambios y crea el tag:
   ```bash
   git add .
   git commit -m "Versión 1.1.0"
   git tag v1.1.0
   git push origin main --tags
   ```
3. GitHub Actions compilará el APK y creará el Release automáticamente. Desde la app, en **Ajustes → Buscar actualización**, se descargará e instalará.

> **Importante sobre la firma del APK:** para que los APK de GitHub Actions puedan instalarse encima de los compilados en tu PC (sin desinstalar), agrega los 4 Secrets en tu repo de GitHub (`Settings → Secrets and variables → Actions`):
> - `GYMDIARIO_KEYSTORE_BASE64`
> - `GYMDIARIO_KEYSTORE_PASSWORD`
> - `GYMDIARIO_KEY_ALIAS`
> - `GYMDIARIO_KEY_PASSWORD`
