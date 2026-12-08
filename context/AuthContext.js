import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';

import {
  profiliGetir,
} from '../services/firestoreService';

import {
  hatirlaticiAyarla,
  hatirlaticiIptal,
} from '../services/notificationService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  // Kullanıcı giriş veya çıkış yaptığında çalışır
  useEffect(() => {

    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        setUser(currentUser);
        setLoading(false);
      }
    );

    return unsubscribe;

  }, []);

  // Oturum açıldığında bildirim tercihlerini yükler
  useEffect(() => {

    if (!user?.uid || loading || registering) {
      return;
    }

    let cancelled = false;

    const uid = user.uid;

    async function bildirimleriEsitle() {

      try {

        // Kullanıcının profil bilgilerini Firestore'dan alır
        const profile = await profiliGetir(uid);

        // Kullanıcı çıkış yaptıysa işlem gerçekleştirmez
        if (
          cancelled ||
          auth.currentUser?.uid !== uid
        ) {
          return;
        }

        if (profile?.reminderEnabled) {

          // Kullanıcının tercih ettiği saate bildirim kurar
          await hatirlaticiAyarla(
            uid,
            profile.reminderHour ?? 18,
            profile.reminderMinute ?? 0
          );

          // Bildirim kurulurken oturum kapatıldıysa bildirimi siler
          if (
            cancelled ||
            auth.currentUser?.uid !== uid
          ) {
            await hatirlaticiIptal(uid);
          }

        } else {

          // Bildirimler kapalıysa eski hatırlatıcıları kaldırır
          await hatirlaticiIptal(uid);
        }

      } catch (error) {

        console.log(
          'Bildirim senkronizasyonu:',
          error.message
        );
      }
    }

    bildirimleriEsitle();

    return () => {
      cancelled = true;
    };

  }, [user?.uid, loading, registering]);

  return (

    <AuthContext.Provider
      value={{
        user,
        loading,
        registering,
        setRegistering,
      }}
    >

      {children}

    </AuthContext.Provider>

  );
}

// Diğer ekranların kullanıcı bilgilerine ulaşmasını sağlar
export function useAuth() {
  return useContext(AuthContext);
}