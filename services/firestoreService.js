import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDocs,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from '../config/firebase';

// Kullanıcının aktivitelerinin bulunduğu koleksiyonu verir
function activitiesRef(uid) {
  return collection(db, 'users', uid, 'activities');
}

// Kullanıcının profil dokümanını verir
function profileRef(uid) {
  return doc(db, 'users', uid);
}

// Kullanıcının rozetlerinin bulunduğu koleksiyonu verir
function badgesRef(uid) {
  return collection(db, 'users', uid, 'achievements');
}

// Firebase'den gelen dokümanları bir diziye dönüştürür
function documents(snapshot) {
  return snapshot.docs.map(d => ({
    ...d.data(),
    id: d.id,
  }));
}

// Yeni aktivite ekler
export function aktiviteEkle(uid, activity) {
  return addDoc(activitiesRef(uid), {
    ...activity,
    createdAt: serverTimestamp(),
  });
}

// Seçilen aktiviteyi siler
export function aktiviteSil(uid, id) {
  return deleteDoc(
    doc(db, 'users', uid, 'activities', id)
  );
}

// Seçilen aktivitenin bilgilerini değiştirir
export function aktiviteGuncelle(uid, id, data) {
  return updateDoc(
    doc(db, 'users', uid, 'activities', id),
    data
  );
}

// Bütün aktiviteleri bir kez getirir
export async function aktiviteleriGetir(uid) {
  const snapshot = await getDocs(activitiesRef(uid));
  return documents(snapshot);
}

// Aktiviteler değiştikçe güncel listeyi getirir
export function aktiviteleriDinle(uid, callback, onError) {
  const q = query(
    activitiesRef(uid),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    snapshot => callback(documents(snapshot)),
    onError
  );
}

// Profil bilgileri değiştikçe güncel bilgileri getirir
export function profiliDinle(uid, callback, onError) {
  return onSnapshot(
    profileRef(uid),
    snapshot => callback(
      snapshot.exists() ? snapshot.data() : null
    ),
    onError
  );
}

// Profil bilgilerini bir kez getirir
export async function profiliGetir(uid) {
  const snapshot = await getDoc(profileRef(uid));

  return snapshot.exists()
    ? snapshot.data()
    : null;
}

// Profil bilgilerini kaydeder veya günceller
export function profilKaydet(uid, data) {
  return setDoc(
    profileRef(uid),
    data,
    { merge: true }
  );
}

// Kullanıcının rozetlerini canlı olarak takip eder
export function rozetleriDinle(uid, callback, onError) {
  return onSnapshot(
    badgesRef(uid),
    snapshot => callback(documents(snapshot)),
    onError
  );
}

// Kullanıcı rozeti daha önce kazanmadıysa kaydeder
export async function rozetKaydet(uid, badge) {
  const ref = doc(
    db,
    'users',
    uid,
    'achievements',
    badge.id
  );

  return runTransaction(db, async transaction => {
    const existing = await transaction.get(ref);

    // Rozet zaten varsa tekrar oluşturmaz
    if (existing.exists()) {
      return false;
    }

    transaction.set(ref, {
      name: badge.name,
      earnedAt: serverTimestamp(),
    });

    return true;
  });
}