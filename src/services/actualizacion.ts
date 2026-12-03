import { Platform, Linking } from 'react-native';
import Constants from 'expo-constants';
import * as Application from 'expo-application';
import { File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';

const REPO = (Constants.expoConfig?.extra?.githubRepo as string) || 'Secrax/GymDiario';

export function versionActual(): string {
  return Application.nativeApplicationVersion || Constants.expoConfig?.version || '1.0.0';
}

export interface InfoActualizacion {
  hayNueva: boolean;
  versionActual: string;
  versionRemota: string;
  notas: string;
  urlApk: string | null;
  urlRelease: string;
}

function compararVersiones(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((x) => parseInt(x, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((x) => parseInt(x, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export async function buscarActualizacion(): Promise<InfoActualizacion> {
  const actual = versionActual();
  const resp = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (resp.status === 404) {
    return {
      hayNueva: false,
      versionActual: actual,
      versionRemota: actual,
      notas: 'Aún no hay versiones publicadas en GitHub Releases.',
      urlApk: null,
      urlRelease: `https://github.com/${REPO}/releases`,
    };
  }

  if (!resp.ok) {
    throw new Error(`Error al consultar GitHub (${resp.status}).`);
  }

  const json = await resp.json();
  const tag: string = json.tag_name || actual;
  const remota = tag.replace(/^v/i, '');
  const assets: Array<{ name: string; browser_download_url: string }> = json.assets || [];
  const apk = assets.find((a) => a.name.toLowerCase().endsWith('.apk'));

  return {
    hayNueva: compararVersiones(remota, actual) > 0,
    versionActual: actual,
    versionRemota: remota,
    notas: (json.body as string) || '',
    urlApk: apk?.browser_download_url ?? null,
    urlRelease: (json.html_url as string) || `https://github.com/${REPO}/releases`,
  };
}

const FLAG_GRANT_READ_URI_PERMISSION = 1;
const FLAG_ACTIVITY_NEW_TASK = 268435456;

export async function descargarEInstalarApk(urlApk: string, version: string): Promise<void> {
  if (Platform.OS !== 'android') {
    await Linking.openURL(urlApk);
    return;
  }

  const destino = new File(Paths.cache, `GymDiario-${version}.apk`);
  const archivo = await File.downloadFileAsync(urlApk, destino, { idempotent: true });

  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: archivo.contentUri,
    type: 'application/vnd.android.package-archive',
    flags: FLAG_GRANT_READ_URI_PERMISSION | FLAG_ACTIVITY_NEW_TASK,
  });
}
