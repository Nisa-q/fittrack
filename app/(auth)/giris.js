import { useState } from 'react';
import { useRouter } from 'expo-router';

import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';

import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';

import {
  Sayfa,
  Baslik,
  Yazi,
  Alan,
  Kart,
  Buton,
  Bildir,
} from '../../components/UI';

export default function Giris() {

  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function girisYap() {

    // E-posta veya şifre boşsa giriş yapmaz
    if (!email.trim() || !password) {
      Bildir('E-posta ve şifrenizi giriniz.');
      return;
    }

    setBusy(true);

    try {

      // Firebase üzerinde e-posta ve şifreyi kontrol eder
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

    } catch (error) {

      console.log(error.code);

      Bildir(
        'Giriş başarısız',
        'Bilgilerinizi ve internet bağlantınızı kontrol ediniz.'
      );

    } finally {
      setBusy(false);
    }
  }

  async function sifreSifirla() {

    // Şifre sıfırlamak için e-posta girilmelidir
    if (!email.trim()) {
      Bildir('Önce e-posta adresinizi giriniz.');
      return;
    }

    setBusy(true);

    try {

      // E-posta adresine şifre sıfırlama bağlantısı gönderir
      await sendPasswordResetEmail(
        auth,
        email.trim()
      );

      Bildir(
        'Şifre sıfırlama',
        'Adres uygunsa şifre sıfırlama bağlantısı gönderilecektir.'
      );

    } catch (error) {

      console.log(error.code);
      Bildir('İşlem tamamlanamadı.');

    } finally {
      setBusy(false);
    }
  }

  return (
    <Sayfa style={{
      flexGrow: 1,
      justifyContent: 'center',
      maxWidth: 480,
    }}>

      <Baslik style={{
        fontSize: 65,
        textAlign: 'center',
      }}>
        FitTrack
      </Baslik>

      <Yazi style={{
        textAlign: 'center',
        color: COLORS.muted,
      }}>
        Her adım, yeni bir başlangıç.
      </Yazi>

      <Kart>

        <Baslik>Hoş geldin</Baslik>

        <Alan
          etiket="E-posta adresi"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="ornek@mail.com"
          editable={!busy}
        />

        <Alan
          etiket="Şifre"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Şifreniz"
          editable={!busy}
        />

        <Buton
          baslik={busy ? 'İşlem yapılıyor...' : 'Giriş Yap'}
          disabled={busy}
          onPress={girisYap}
        />

        <Buton
          baslik="Şifremi Unuttum"
          renk={COLORS.lavender}
          metinRengi={COLORS.text}
          disabled={busy}
          onPress={sifreSifirla}
        />

        <Buton
          baslik="Yeni Hesap Oluştur"
          renk={COLORS.accent}
          disabled={busy}
          onPress={() => router.push('/kayit')}
        />

      </Kart>

    </Sayfa>
  );
}