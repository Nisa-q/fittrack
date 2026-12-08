import { Redirect } from 'expo-router';

import { useAuth } from '../context/AuthContext';
import { Yukleniyor } from '../components/UI';

export default function Index() {

  const { user, loading, registering } = useAuth();

  // Oturum kontrolü veya kayıt işlemi bitene kadar bekler
  if (loading || registering) {
    return <Yukleniyor />;
  }

  // Kullanıcı varsa ana sayfaya, yoksa giriş ekranına gider
  return (
    <Redirect
      href={user ? '/dashboard' : '/giris'}
    />
  );
}