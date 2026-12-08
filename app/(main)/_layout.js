import { Tabs, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { Yukleniyor } from '../../components/UI';
import { COLORS, FONTS } from '../../constants/theme';

const icons = {
  dashboard: 'home-outline',
  aktivite: 'walk-outline',
  gecmis: 'time-outline',
  rozetler: 'trophy-outline',
  profil: 'person-outline',
};

export default function MainLayout() {

  const {
    user,
    loading,
    registering,
  } = useAuth();

  if (loading || registering) {
    return <Yukleniyor />;
  }

  // Giriş yapmayan kullanıcıyı giriş ekranına gönderir
  if (!user) {
    return <Redirect href="/giris" />;
  }

  return (

    <Tabs
      screenOptions={({ route }) => ({

        headerStyle: {
          backgroundColor: COLORS.lavender,
        },

        headerTintColor: COLORS.text,

        headerTitleStyle: {
          fontFamily: FONTS.title,
          fontSize: 28,
        },

        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },

        tabBarActiveTintColor: COLORS.accent,

        tabBarInactiveTintColor: COLORS.muted,

        tabBarLabelStyle: {
          fontFamily: FONTS.regular,
          fontSize: 12,
        },

        tabBarIcon: ({ color, size }) => (

          <Ionicons
            name={icons[route.name] || 'pulse-outline'}
            size={size}
            color={color}
          />

        ),

      })}
    >

      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Ana Sayfa' }}
      />

      <Tabs.Screen
        name="aktivite"
        options={{ title: 'Aktivite' }}
      />

      <Tabs.Screen
        name="gecmis"
        options={{ title: 'Geçmiş' }}
      />

      <Tabs.Screen
        name="rozetler"
        options={{ title: 'Rozetler' }}
      />

      <Tabs.Screen
        name="profil"
        options={{ title: 'Profil' }}
      />

    </Tabs>

  );
}