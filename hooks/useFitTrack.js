import { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';

import {
  aktiviteleriDinle,
  profiliDinle,
  rozetleriDinle,
} from '../services/firestoreService';

// Firestore'daki verileri canlı olarak takip eder
function useLiveData(subscribe, initialValue) {
  const { user } = useAuth();
  const uid = user?.uid;

  // Firebase'den gelen veriyi tutar
  const [data, setData] = useState(initialValue);

  // Verilerin yüklenip yüklenmediğini tutar
  const [loading, setLoading] = useState(true);

  // Bir hata oluşursa hata mesajını tutar
  const [error, setError] = useState(null);

  useEffect(() => {
    setData(initialValue);
    setLoading(true);
    setError(null);

    // Kullanıcı giriş yapmadıysa veri istemez
    if (!uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribe(
      uid,

      // Yeni veri geldiğinde ekrandaki veriyi değiştirir
      value => {
        setData(value);
        setLoading(false);
      },

      // Hata oluşursa hata mesajını kaydeder
      err => {
        setError(err.message);
        setLoading(false);
      }
    );

    // Dinlemeye ihtiyaç kalmadığında dinleyiciyi kapatır
    return unsubscribe;

  }, [uid, subscribe, initialValue]);

  return { data, loading, error };
}

const EMPTY = [];

// Kullanıcının aktivitelerini getirir
export function useActivities() {
  return useLiveData(aktiviteleriDinle, EMPTY);
}

// Kullanıcının profil bilgilerini getirir
export function useProfile() {
  return useLiveData(profiliDinle, null);
}

// Kullanıcının kazandığı rozetleri getirir
export function useBadges() {
  return useLiveData(rozetleriDinle, EMPTY);
}