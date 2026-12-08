import { useState, useCallback } from 'react';

import {
  View,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import {
  useRouter,
  useFocusEffect,
} from 'expo-router';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

import * as Haptics from 'expo-haptics';

import { useAuth } from '../../context/AuthContext';
import { useWorkout } from '../../hooks/useWorkout';
import { useProfile } from '../../hooks/useFitTrack';

import {
  aktiviteEkle,
  aktiviteleriGetir,
  rozetKaydet,
} from '../../services/firestoreService';

import {
  kazanilabilirRozetler,
} from '../../constants/badges';

import {
  anlikBildirim,
} from '../../services/notificationService';

import {
  sureFormatla,
  adimMesafesi,
  hizHesapla,
  kaloriHesapla,
  yerelTarih,
} from '../../utils/calculations';

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Alan,
  Buton,
} from '../../components/UI';

import RotaHaritasi from '../../components/RotaHaritasi';

import { Uyari as Alert } from '../../utils/alerts';
import { COLORS } from '../../constants/theme';

const TYPES = [
  { name: 'Yürüyüş', icon: '🚶' },
  { name: 'Koşu', icon: '🏃' },
  { name: 'Bisiklet', icon: '🚴' },
];

export default function Aktivite() {

  const router = useRouter();
  const { user } = useAuth();

  const {
    data: profile,
    loading: profileLoading,
  } = useProfile();

  const workout = useWorkout();

  const [type, setType] = useState('Yürüyüş');
  const [manualSteps, setManualSteps] = useState('');
  const [manualMinutes, setManualMinutes] = useState('');
  const [manualDistance, setManualDistance] = useState('');
  const [saving, setSaving] = useState(false);

  const manual = workout.status === 'manual';
  const finished = workout.status === 'finished';
  const canEnter = manual || finished;

  // Başka bir ekrana geçilirse aktiviteyi duraklatır
  useFocusEffect(
    useCallback(() => {
      return () => workout.pause();
    }, [workout.pause])
  );

  // Virgülle yazılan ondalık sayıları da kabul eder
  const readNumber = value =>
    Number(value.trim().replace(',', '.'));

  // Adım sayısının hangi kaynaktan geldiğini belirler
  const stepSource =
    type === 'Bisiklet'
      ? 'none'
      : !manual && workout.hasStepSensor
      ? 'sensor'
      : 'manual';

  const steps =
    stepSource === 'none'
      ? 0
      : stepSource === 'sensor'
      ? workout.steps
      : readNumber(manualSteps);

  // Manuel girişte dakikayı saniyeye çevirir
  const duration = manual
    ? Math.round(readNumber(manualMinutes) * 60)
    : workout.seconds;

  // GPS varsa GPS mesafesini, yoksa diğer kaynakları kullanır
  const distanceSource =
    !manual && workout.hasGPS && workout.distance > 0
      ? 'gps'
      : manualDistance.trim() !== ''
      ? 'manual'
      : type !== 'Bisiklet'
      ? 'step_estimate'
      : 'manual';

  const distance =
    distanceSource === 'gps'
      ? workout.distance
      : distanceSource === 'manual'
      ? readNumber(manualDistance)
      : adimMesafesi(steps);

  const speed = hizHesapla(distance, duration);
  const calories = kaloriHesapla(type, duration);

  const durumlar = {
    ready: 'Başlamaya hazır',
    running: 'Aktivite devam ediyor',
    paused: 'Aktivite duraklatıldı',
    finished: 'Aktivite tamamlandı',
    manual: 'Manuel aktivite kaydı',
  };

  function sifirla() {
    workout.reset();
    setManualSteps('');
    setManualMinutes('');
    setManualDistance('');
  }

  // Aktivite kaydedildikten sonra kazanılan rozetleri bulur
  async function basarilariKontrolEt(activityDate) {

    const activities = await aktiviteleriGetir(user.uid);

    const eligible = kazanilabilirRozetler(activities);

    const newBadges = [];

    for (const badge of eligible) {

      const created = await rozetKaydet(
        user.uid,
        badge
      );

      if (created) {
        newBadges.push(badge.name);
      }
    }

    const todaySteps = activities
      .filter(item => item.date === activityDate)
      .reduce(
        (sum, item) => sum + (item.steps || 0),
        0
      );

    const dailyGoal = profile?.dailyGoal || 8000;

    // Günlük hedef tamamlandıysa bildirim gönderir
    if (
      activityDate === yerelTarih() &&
      todaySteps >= dailyGoal &&
      profile?.reminderEnabled
    ) {

      const key =
        `fittrack_goal_${user.uid}_${activityDate}`;

      const notified = await AsyncStorage.getItem(key);

      if (!notified) {

        const sent = await anlikBildirim(
          'Günlük hedef tamamlandı!',
          'Bugünkü adım hedefine ulaştın.'
        );

        // Aynı gün ikinci kez hedef bildirimi göndermez
        if (sent) {
          await AsyncStorage.setItem(key, 'true');
        }
      }
    }

    if (
      newBadges.length > 0 &&
      profile?.reminderEnabled
    ) {

      await anlikBildirim(
        'Yeni rozet kazandın!',
        newBadges.join(', ')
      );
    }

    return newBadges;
  }

  // Aktivite bilgilerini Firestore'a kaydeder
  async function kaydet() {

    if (saving || profileLoading) return;

    if (!canEnter) {
      Alert.alert('Önce aktiviteyi tamamlayınız.');
      return;
    }

    if (
      !Number.isFinite(duration) ||
      duration <= 0 ||
      duration > 86400
    ) {
      Alert.alert('Geçerli bir süre giriniz.');
      return;
    }

    if (
      !Number.isInteger(steps) ||
      steps < 0 ||
      steps > 200000
    ) {
      Alert.alert('Geçerli bir adım sayısı giriniz.');
      return;
    }

    if (
      !Number.isFinite(distance) ||
      distance < 0 ||
      distance > 1000
    ) {
      Alert.alert('Geçerli bir mesafe giriniz.');
      return;
    }

    if (type === 'Bisiklet' && distance <= 0) {
      Alert.alert('Bisiklet mesafesini giriniz.');
      return;
    }

    setSaving(true);

    try {

      await aktiviteEkle(user.uid, {
        type,
        steps,
        stepSource,
        duration,
        distance: Number(distance.toFixed(3)),
        distanceSource,
        calories,
        speed: Number(speed.toFixed(2)),
        date: workout.date,
        goalAtSave: profile?.dailyGoal || 8000,
        route: manual ? [] : workout.route,
      });

      let yeniRozetler = [];

      // Rozet işlemi hata verse bile aktivite kaydı korunur
      try {

        yeniRozetler = await basarilariKontrolEt(
          workout.date
        );

      } catch (error) {

        console.log(
          'Başarı kontrolü tamamlanamadı:',
          error.message
        );
      }

      // Telefonda başarılı kayıt sonrasında titreşim verir
      try {

        if (Platform.OS !== 'web') {

          await Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success
          );
        }

      } catch {
        // Titreşim desteklenmiyorsa kayıt devam eder
      }

      sifirla();

      Alert.alert(
        'Başarılı',
        yeniRozetler.length > 0
          ? `Aktiviteniz kaydedildi.\nYeni rozetler: ${yeniRozetler.join(', ')}`
          : 'Aktiviteniz kaydedildi.'
      );

      router.navigate('/dashboard');

    } catch (error) {

      console.log(error);

      Alert.alert(
        'Kayıt hatası',
        'Firebase bağlantınızı kontrol ediniz.'
      );

    } finally {
      setSaving(false);
    }
  }

  function formatNumber(value, digits = 0) {

    return Number.isFinite(value)
      ? value.toFixed(digits)
      : '0';
  }

  return (
    <Sayfa>

      <Baslik>Hareket zamanı</Baslik>

      <Yazi>Aktivite türünü seçiniz.</Yazi>

      <View style={styles.row}>

        {TYPES.map(item => (

          <Pressable
            key={item.name}
            accessibilityRole="button"
            accessibilityState={{
              selected: type === item.name,
            }}
            disabled={
              workout.status !== 'ready' ||
              workout.starting
            }
            onPress={() => setType(item.name)}
            style={[
              styles.typeCard,
              {
                backgroundColor:
                  type === item.name
                    ? COLORS.secondary
                    : COLORS.lavender,
              },
            ]}
          >

            <Yazi style={{
              fontSize: 27,
              lineHeight: 35,
            }}>
              {item.icon}
            </Yazi>

            <Yazi bold style={{
              color:
                type === item.name
                  ? COLORS.white
                  : COLORS.text,
            }}>
              {item.name}
            </Yazi>

          </Pressable>
        ))}

      </View>

      <Kart style={{
        backgroundColor: COLORS.lavender,
        alignItems: 'center',
      }}>

        <Yazi>Aktif süre</Yazi>

        <Yazi bold style={{
          fontSize: 42,
          lineHeight: 54,
        }}>

          {sureFormatla(
            Number.isFinite(duration)
              ? Math.max(0, duration)
              : 0
          )}

        </Yazi>

        <Yazi>{durumlar[workout.status]}</Yazi>

      </Kart>

      {!manual && workout.status !== 'ready' && (

        <>

          <RotaHaritasi route={workout.route} />

          <Yazi>

            GPS: {
              workout.gpsReady
                ? 'Dinleyici aktif'
                : workout.hasGPS
                ? 'Rota kaydedildi'
                : 'Henüz konum alınmadı'
            }

          </Yazi>

          {type !== 'Bisiklet' && (

            <Yazi>

              Adım sayar: {
                workout.stepSensor
                  ? 'Aktif'
                  : workout.hasStepSensor
                  ? 'Ölçüm tamamlandı'
                  : 'Manuel giriş kullanılabilir'
              }

            </Yazi>

          )}

        </>
      )}

      <View style={styles.row}>

        <Kart style={{
          flex: 1,
          backgroundColor: COLORS.blue,
        }}>

          <Yazi>Adım</Yazi>

          <Yazi bold style={styles.value}>
            {formatNumber(steps)}
          </Yazi>

        </Kart>

        <Kart style={{
          flex: 1,
          backgroundColor: COLORS.rose,
        }}>

          <Yazi>Mesafe</Yazi>

          <Yazi bold style={styles.value}>
            {formatNumber(distance, 2)} km
          </Yazi>

        </Kart>

      </View>

      <View style={styles.row}>

        <Kart style={{
          flex: 1,
          backgroundColor: COLORS.peach,
        }}>

          <Yazi>Tahmini kalori</Yazi>

          <Yazi bold style={styles.value}>
            {formatNumber(calories)} kcal
          </Yazi>

        </Kart>

        <Kart style={{
          flex: 1,
          backgroundColor: COLORS.lavender,
        }}>

          <Yazi>Ortalama hız</Yazi>

          <Yazi bold style={{
            fontSize: 21,
            lineHeight: 27,
          }}>
            {formatNumber(speed, 2)} km/sa
          </Yazi>

        </Kart>

      </View>

      {manual && (

        <Alan
          etiket="Aktivite süresi (dakika)"
          value={manualMinutes}
          onChangeText={setManualMinutes}
          keyboardType="decimal-pad"
          placeholder="Örn: 30"
          editable={!saving}
        />

      )}

      {canEnter && stepSource === 'manual' && (

        <Alan
          etiket="Adım sayısı"
          value={manualSteps}
          onChangeText={setManualSteps}
          keyboardType="number-pad"
          placeholder="Örn: 3000"
          editable={!saving}
        />

      )}

      {canEnter && distanceSource !== 'gps' && (

        <Alan
          etiket="Mesafe (km)"
          value={manualDistance}
          onChangeText={setManualDistance}
          keyboardType="decimal-pad"
          placeholder="Örn: 2,5"
          editable={!saving}
        />

      )}

      {canEnter && (

        <Yazi>

          Mesafe kaynağı: {
            distanceSource === 'gps'
              ? 'GPS'
              : distanceSource === 'manual'
              ? 'Manuel'
              : 'Adım tahmini'
          }

        </Yazi>

      )}

      {workout.status === 'ready' && (

        <>

          <Buton
            baslik={
              workout.starting
                ? 'Hazırlanıyor...'
                : 'Aktivite Başlat'
            }
            onPress={() => workout.start(type)}
            disabled={workout.starting}
          />

          <Buton
            baslik="Manuel Aktivite Ekle"
            renk={COLORS.lavender}
            metinRengi={COLORS.text}
            onPress={workout.manual}
            disabled={workout.starting}
          />

        </>
      )}

      {workout.status === 'running' && (

        <>

          <Buton
            baslik="Duraklat"
            renk={COLORS.primary}
            onPress={workout.pause}
          />

          <Buton
            baslik="Aktiviteyi Bitir"
            renk={COLORS.accent}
            onPress={workout.finish}
          />

        </>
      )}

      {workout.status === 'paused' && (

        <>

          <Buton
            baslik="Devam Et"
            onPress={() => workout.start(type)}
            disabled={workout.starting}
          />

          <Buton
            baslik="Aktiviteyi Bitir"
            renk={COLORS.accent}
            onPress={workout.finish}
            disabled={workout.starting}
          />

        </>
      )}

      {canEnter && (

        <>

          <Buton
            baslik={
              saving
                ? 'Kaydediliyor...'
                : 'Aktiviteyi Kaydet'
            }
            onPress={kaydet}
            disabled={saving || profileLoading}
          />

          <Buton
            baslik="İptal / Sıfırla"
            renk={COLORS.lavender}
            metinRengi={COLORS.text}
            onPress={sifirla}
            disabled={saving}
          />

        </>
      )}

    </Sayfa>
  );
}

const styles = StyleSheet.create({

  row: {
    flexDirection: 'row',
    gap: 10,
  },

  typeCard: {
    flex: 1,
    padding: 10,
    minHeight: 76,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  value: {
    fontSize: 24,
    lineHeight: 31,
  },

});