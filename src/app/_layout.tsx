import { Suspense } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SQLiteProvider } from 'expo-sqlite';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { DB_NAME, migrarDb } from '@/db/schema';
import { TemaProvider, useTema } from '@/theme/TemaContext';

function Cargando() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}

function Navegacion() {
  const { c, oscuro, f } = useTema();
  SystemUI.setBackgroundColorAsync(c.fondo).catch(() => {});
  const base = oscuro ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: c.acento,
      background: c.fondo,
      card: c.superficie,
      text: c.texto,
      border: c.borde,
    },
  };
  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={oscuro ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.superficie },
          headerTintColor: c.texto,
          headerTitleStyle: { fontSize: f(18) },
          contentStyle: { backgroundColor: c.fondo },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="dia/[dia]" options={{ title: 'Día de rutina' }} />
        <Stack.Screen name="entrenar" options={{ title: 'Entrenamiento' }} />
        <Stack.Screen name="sesion/[id]" options={{ title: 'Detalle del entrenamiento' }} />
        <Stack.Screen name="ejercicio/[id]" options={{ title: 'Progreso del ejercicio' }} />
        <Stack.Screen name="ejercicios" options={{ title: 'Mis ejercicios' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <Suspense fallback={<Cargando />}>
      <SQLiteProvider databaseName={DB_NAME} onInit={migrarDb} useSuspense>
        <TemaProvider>
          <Navegacion />
        </TemaProvider>
      </SQLiteProvider>
    </Suspense>
  );
}
