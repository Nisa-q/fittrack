import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

import { app, db } from './firebaseApp';

let auth;

try {
  // Telefon uygulaması kapatılsa bile oturumu hatırlar
  auth = initializeAuth(app, {
    persistence:
      getReactNativePersistence(AsyncStorage),
  });

} catch (error) {

  // Authentication daha önce başlatıldıysa mevcut olanı kullanır
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

export { auth, db };