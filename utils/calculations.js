// Bugünün tarihini yıl-ay-gün şeklinde verir
export function yerelTarih(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');

  return `${y}-${m}-${d}`;
}

// Saniyeyi saat:dakika:saniye biçimine çevirir
export function sureFormatla(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  return [h, m, s]
    .map(n => String(n).padStart(2, '0'))
    .join(':');
}

// Örneğin 8000 sayısını 8.000 şeklinde gösterir
export function sayiFormatla(number) {
  return Number(number).toLocaleString('tr-TR');
}

// Her adımı 70 cm kabul ederek kilometreyi hesaplar
export function adimMesafesi(steps) {
  return steps * 0.70 / 1000;
}

// Mesafeyi saate bölerek ortalama hızı hesaplar
export function hizHesapla(km, seconds) {
  if (seconds <= 0) return 0;

  return km / (seconds / 3600);
}

// Aktivite türüne ve süresine göre tahmini kalori hesaplar
export function kaloriHesapla(type, seconds) {
  const katsayilar = {
    'Yürüyüş': 4,
    'Koşu': 9,
    'Bisiklet': 6,
  };

  return Math.round(
    seconds / 60 * (katsayilar[type] || 4)
  );
}

// İki GPS konumu arasındaki mesafeyi metre olarak hesaplar
export function haversine(a, b) {

  // Dünya'nın yaklaşık yarıçapı, metre cinsinden
  const R = 6371000;

  // Dereceyi radyana çevirir
  const rad = degree => degree * Math.PI / 180;

  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);

  const lat1 = rad(a.latitude);
  const lat2 = rad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
    Math.cos(lat2) *
    Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(
    Math.sqrt(Math.min(1, Math.max(0, h)))
  );
}

// Bütün aktivitelerin adım, süre, mesafe ve kalorilerini toplar
export function toplamHesapla(activities) {
  return activities.reduce(
    (total, item) => ({
      steps: total.steps + (item.steps || 0),
      duration: total.duration + (item.duration || 0),
      distance: total.distance + (item.distance || 0),
      calories: total.calories + (item.calories || 0),
    }),
    {
      steps: 0,
      duration: 0,
      distance: 0,
      calories: 0,
    }
  );
}