import {
  initializeApp,
  getApp,
  getApps,
} from 'firebase/app';

import { getFirestore } from 'firebase/firestore';

// Kendi Firebase projemizin bağlantı bilgileri
const firebaseConfig = {
  apiKey: "AIzaSyByGNAKNkRUq1IMBQEot-FbOXAj4mMoXxc",
  authDomain: "fittrack-9a25b.firebaseapp.com",
  projectId: "fittrack-9a25b",
  storageBucket: "fittrack-9a25b.firebasestorage.app",
  messagingSenderId: "256644132225",
  appId: "1:256644132225:web:895ff79398afdae31acc80"
};

// Firebase daha önce başlatıldıysa tekrar başlatmaz
const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

// Firestore veritabanına bağlanır
const db = getFirestore(app);

export { app, db };