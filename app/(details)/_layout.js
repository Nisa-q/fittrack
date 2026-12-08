import {
  Stack,
  Redirect,
  useRouter,
} from 'expo-router';

import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { Yukleniyor } from '../../components/UI';
import { COLORS, FONTS } from '../../constants/theme';

export default function DetailsLayout() {

  const router = useRouter();

  const {
    user,
    loading,
    registering,
  } = useAuth();

  if (loading || registering) {
    return <Yukleniyor />;
  }

  // Giriş yapmayan kullanıcı bu ekranları açamaz
  if (!user) {
    return <Redirect href="/giris" />;
  }

  return (

    <Stack
      screenOptions={{

        headerShown: true,

        headerTransparent: false,

        headerStyle: {
          backgroundColor: COLORS.lavender,
        },

        headerTintColor: COLORS.text,

        headerTitleStyle: {
          fontFamily: FONTS.title,
          fontSize: 26,
        },

        contentStyle: {
          backgroundColor: COLORS.background,
        },

        // Ana sayfaya dönmek için geri butonu
        headerLeft: () => (

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ana sayfaya dön"
            onPress={() => router.navigate('/dashboard')}
            style={{ padding: 10 }}
          >

            <Ionicons
              name="arrow-back"
              size={25}
              color={COLORS.primary}
            />

          </Pressable>

        ),

      }}
    >

      <Stack.Screen
        name="istatistik"
        options={{
          title: 'İstatistikler',
        }}
      />

      <Stack.Screen
        name="sensorler"
        options={{
          title: 'Cihaz Sensörleri',
        }}
      />

      <Stack.Screen
        name="rekorlar"
        options={{
          title: 'Kişisel Rekorlar',
        }}
      />

    </Stack>

  );
}