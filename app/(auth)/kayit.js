import { useState } from 'react';
import { useRouter } from 'expo-router';

import {
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';

import {
  doc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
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

export default function Kayit() {

  const router = useRouter();
  const { setRegistering } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);

  async function kayitOl() {

    if (!name.trim() || !email.trim()) {
      Bildir('Tüm alanları doldurunuz.');
      return;
    }

    if (password.length < 6) {
      Bildir('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    if (password !== again) {
      Bildir('Şifreler eşleşmiyor.');
      return;
    }

    setBusy(true);

    // Profil kaydedilmeden ana sayfaya geçilmesini önler
    setRegistering(true);

    let created = false;

    try {

      // Firebase üzerinde yeni kullanıcı hesabı oluşturur
      const result =
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      created = true;

      // Kullanıcının adını Authentication hesabına ekler
      await updateProfile(result.user, {
        displayName: name.trim(),
      });

      // Kullanıcının profil bilgilerini Firestore'a kaydeder
      await setDoc(
        doc(db, 'users', result.user.uid),
        {
          name: name.trim(),
          email: result.user.email,
          dailyGoal: 8000,
          reminderEnabled: false,
          reminderHour: 18,
          reminderMinute: 0,
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );

    } catch (error) {

      console.log(error.code);

      Bildir(
        created
          ? 'Hesap oluşturuldu ancak profil kaydedilemedi.'
          : 'Hesap oluşturulamadı.'
      );

    } finally {

      setBusy(false);
      setRegistering(false);
    }
  }

  return (
    <Sayfa style={{
      flexGrow: 1,
      justifyContent: 'center',
      maxWidth: 480,
    }}>

      <Baslik style={{
        fontSize: 56,
        textAlign: 'center',
      }}>
        FitTrack
      </Baslik>

      <Yazi style={{
        textAlign: 'center',
        color: COLORS.muted,
      }}>
        Harekete ilk adımını at.
      </Yazi>

      <Kart>

        <Baslik>Yeni başlangıç</Baslik>

        <Alan
          etiket="Adınız"
          value={name}
          onChangeText={setName}
          placeholder="Adınız"
          editable={!busy}
        />

        <Alan
          etiket="E-posta"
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
          placeholder="En az 6 karakter"
          editable={!busy}
        />

        <Alan
          etiket="Şifre tekrar"
          value={again}
          onChangeText={setAgain}
          secureTextEntry
          placeholder="Şifrenizi tekrar giriniz"
          editable={!busy}
        />

        <Buton
          baslik={busy ? 'Kaydediliyor...' : 'Kayıt Ol'}
          onPress={kayitOl}
          disabled={busy}
          renk={COLORS.accent}
        />

        <Buton
          baslik="Giriş Ekranına Dön"
          renk={COLORS.lavender}
          metinRengi={COLORS.text}
          disabled={busy}
          onPress={() => router.replace('/giris')}
        />

      </Kart>

    </Sayfa>
  );
}