import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';

import { COLORS, FONTS } from '../constants/theme';

// Normal veya kalın yazı oluşturur
export function Yazi({ children, bold, style, ...props }) {
  return (
    <Text
      {...props}
      style={[
        styles.yazi,
        bold && { fontFamily: FONTS.bold },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

// Özel fontlu başlık oluşturur
export function Baslik({ children, style }) {
  return (
    <Text
      accessibilityRole="header"
      style={[styles.baslik, style]}
    >
      {children}
    </Text>
  );
}

// Tekrar kullanılabilir buton oluşturur
export function Buton({
  baslik,
  onPress,
  renk = COLORS.secondary,
  metinRengi = COLORS.white,
  disabled = false,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.buton,
        { backgroundColor: renk },
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      <Yazi bold style={{ color: metinRengi, textAlign: 'center' }}>
        {baslik}
      </Yazi>
    </Pressable>
  );
}

// Etiketli veri giriş kutusu oluşturur
export function Alan({ etiket, style, ...props }) {
  return (
    <View style={{ gap: 5 }}>
      {etiket && <Yazi bold>{etiket}</Yazi>}

      <TextInput
        accessibilityLabel={etiket}
        placeholderTextColor={COLORS.muted}
        {...props}
        style={[styles.input, style]}
      />
    </View>
  );
}

// İçerikleri bir kart içerisinde gösterir
export function Kart({ children, style }) {
  return (
    <View style={[styles.kart, style]}>
      {children}
    </View>
  );
}

// Sayfanın aşağı ve yukarı kaydırılmasını sağlar
export function Sayfa({ children, style }) {
  return (
    <ScrollView
      style={styles.sayfa}
      contentContainerStyle={[styles.icerik, style]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

// Veriler yüklenirken dönen göstergeyi gösterir
export function Yukleniyor() {
  return (
    <View style={styles.orta}>
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
      />
    </View>
  );
}

// Telefonda ve tarayıcıda mesaj gösterir
export function Bildir(baslik, mesaj = '') {
  if (Platform.OS === 'web') {
    window.alert(mesaj ? baslik + '\n\n' + mesaj : baslik);
  } else {
    Alert.alert(baslik, mesaj);
  }
}

const styles = StyleSheet.create({
  yazi: {
    fontFamily: FONTS.regular,
    color: COLORS.text,
    fontSize: 16,
    lineHeight: 24,
  },

  baslik: {
    fontFamily: FONTS.title,
    fontSize: 38,
    color: COLORS.primary,
  },

  buton: {
    minHeight: 48,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  input: {
    minHeight: 48,
    padding: 13,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    fontFamily: FONTS.regular,
    color: COLORS.text,
    fontSize: 16,
  },

  kart: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 17,
    gap: 12,
    elevation: 2,
    shadowColor: COLORS.text,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  sayfa: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  icerik: {
    width: '100%',

    // Bilgisayarda içerik çok fazla genişlemez
    maxWidth: 1000,
    alignSelf: 'center',

    padding: 18,
    paddingBottom: 35,
    gap: 14,
  },

  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});