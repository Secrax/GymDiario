import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CANAL_DESCANSO = 'gymdiario_descanso';
const ID_NOTIF_DESCANSO = 'gymdiario_descanso_activo';

let inicializado = false;

/** Configura el canal de alta prioridad en Android y el manejador en primer plano. */
export async function configurarNotificaciones(): Promise<void> {
  if (inicializado) return;
  inicializado = true;

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: false,
        shouldShowList: false,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL_DESCANSO, {
        name: 'Temporizador de descanso',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 350, 150, 350, 150, 400],
        enableVibrate: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: false,
      });
    }
  } catch {
    // Silencioso en caso de entorno sin soporte nativo
  }
}

/** Solicita permiso de notificaciones locales si aún no fue concedido. */
export async function asegurarPermisoNotificaciones(): Promise<boolean> {
  try {
    await configurarNotificaciones();
    const actual = await Notifications.getPermissionsAsync();
    if (actual.granted) return true;
    if (actual.canAskAgain) {
      const resp = await Notifications.requestPermissionsAsync();
      return resp.granted;
    }
    return false;
  } catch {
    return false;
  }
}

/** Programa el aviso nativo del sistema para el instante exacto `finMs` (funciona con pantalla apagada o en otra app). */
export async function programarAvisoDescanso(finMs: number, etiqueta?: string): Promise<void> {
  try {
    await cancelarAvisoDescanso();
    const ahora = Date.now();
    if (finMs <= ahora + 1200) return;

    const ok = await asegurarPermisoNotificaciones();
    if (!ok) return;

    await Notifications.scheduleNotificationAsync({
      identifier: ID_NOTIF_DESCANSO,
      content: {
        title: '¡Descanso terminado!',
        body: etiqueta
          ? `Listo para la siguiente serie de ${etiqueta}.`
          : 'Listo para continuar tu rutina.',
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(finMs),
        channelId: Platform.OS === 'android' ? CANAL_DESCANSO : undefined,
      },
    });
  } catch {
    // Si el usuario bloqueó notificaciones, el temporizador sigue corriendo por reloj real
  }
}

/** Cancela cualquier notificación de descanso pendiente. */
export async function cancelarAvisoDescanso(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(ID_NOTIF_DESCANSO);
  } catch {
    // Ignorar si no existía
  }
}
