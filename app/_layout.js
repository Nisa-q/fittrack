import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Text, Platform } from 'react-native';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';

import {
  MarckScript_400Regular,
} from '@expo-google-fonts/marck-script';

import {
  Andika_400Regular,
  Andika_700Bold,
} from '@expo-google-fonts/andika';

import { AuthProvider } from '../context/AuthContext';
import { Yukleniyor } from '../components/UI';

// Telefonda mevcut font dosyalarını kullanır
let fonts = {
  MarckScript_400Regular,
  Andika_400Regular,
  Andika_700Bold,
};

// Web üzerinde fontları yayınlanan adresten alır
if (
  Platform.OS === 'web' &&
  typeof window !== 'undefined'
) {

  const base = window.location.pathname.startsWith('/fittrack')
    ? '/fittrack'
    : '';

  const fontUrl =
    window.location.origin + base + '/fonts';

  fonts = {
    MarckScript_400Regular:
      `${fontUrl}/MarckScript_400Regular.ttf`,

    Andika_400Regular:
      `${fontUrl}/Andika_400Regular.ttf`,

    Andika_700Bold:
      `${fontUrl}/Andika_700Bold.ttf`,
  };
}

export default function RootLayout() {

  const [loaded, error] = useFonts(fonts);

  // Font hatasının nedenini konsola yazar
  useEffect(() => {

    if (error) {
      console.warn('Font yükleme hatası:', error);
    }

  }, [error]);

  if (error && Platform.OS !== 'web') {
    return <Text>Fontlar yüklenemedi.</Text>;
  }

  // Fontlar yüklenirken bekleme ekranını gösterir
  if (!loaded && !error) {
    return <Yukleniyor />;
  }

  // Web üzerinde font hatası olsa bile uygulamayı açar
  return (

    <AuthProvider>

      <StatusBar style="dark" />

      <Stack screenOptions={{ headerShown: false }}>

        <Stack.Screen name="index" />

        <Stack.Screen name="(auth)" />

        <Stack.Screen name="(main)" />

        <Stack.Screen name="(details)" />

      </Stack>

    </AuthProvider>

  );
}