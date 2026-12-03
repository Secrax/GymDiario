import type { ColorValue } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useTema } from '@/theme/TemaContext';
import type { IconName } from '@/components/ui';

const icono =
  (nombre: IconName) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={nombre} color={typeof color === 'string' ? color : undefined} size={size} />
  );

export default function TabsLayout() {
  const { c, f } = useTema();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: c.superficie },
        headerTintColor: c.texto,
        headerTitleStyle: { fontSize: f(18) },
        tabBarStyle: { backgroundColor: c.superficie, borderTopColor: c.borde },
        tabBarActiveTintColor: c.acento,
        tabBarInactiveTintColor: c.textoSec,
        tabBarLabelStyle: { fontSize: f(11) },
        sceneStyle: { backgroundColor: c.fondo },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoy', tabBarIcon: icono('today') }} />
      <Tabs.Screen name="rutina" options={{ title: 'Rutina', tabBarIcon: icono('calendar') }} />
      <Tabs.Screen name="progreso" options={{ title: 'Progreso', tabBarIcon: icono('trending-up') }} />
      <Tabs.Screen name="historial" options={{ title: 'Historial', tabBarIcon: icono('time') }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: icono('settings') }} />
    </Tabs>
  );
}
