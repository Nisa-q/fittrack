import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react';

import { AppState, Platform } from 'react-native';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';

import {
  haversine,
  yerelTarih,
} from '../utils/calculations';

export function useWorkout() {

  const [status, setStatus] = useState('ready');
  const [seconds, setSeconds] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [route, setRoute] = useState([]);
  const [gpsReady, setGpsReady] = useState(false);
  const [hasGPS, setHasGPS] = useState(false);
  const [stepSensor, setStepSensor] = useState(false);
  const [hasStepSensor, setHasStepSensor] = useState(false);
  const [starting, setStarting] = useState(false);
  const [date, setDate] = useState(yerelTarih());

  // Çalışan GPS, adım sayar ve kronometreyi saklar
  const resources = useRef({
    gps: null,
    pedometer: null,
    timer: null,
  });

  // Aktivite sırasında biriken bilgileri saklar
  const tracking = useRef({
    active: false,
    preparing: false,
    elapsed: 0,
    startTime: 0,
    distance: 0,
    steps: 0,
    route: [],
    lastPoint: null,
    segment: 0,
    generation: 0,
  });

  // Çalışan sensörleri ve kronometreyi kapatır
  const stopResources = useCallback(() => {

    resources.current.gps?.remove();
    resources.current.pedometer?.remove();

    if (resources.current.timer) {
      clearInterval(resources.current.timer);
    }

    resources.current = {
      gps: null,
      pedometer: null,
      timer: null,
    };

  }, []);

  // Aktiviteyi duraklatır
  const pause = useCallback(() => {

    const t = tracking.current;

    t.generation += 1;

    if (t.active) {
      t.elapsed += Date.now() - t.startTime;
    }

    t.active = false;
    t.preparing = false;
    t.lastPoint = null;

    stopResources();

    setSeconds(Math.floor(t.elapsed / 1000));
    setStarting(false);
    setGpsReady(false);
    setStepSensor(false);

    setStatus(old =>
      old === 'running' ? 'paused' : old
    );

  }, [stopResources]);

  // Aktivite bilgilerini sıfırlar
  const reset = useCallback(() => {

    pause();

    tracking.current = {
      active: false,
      preparing: false,
      elapsed: 0,
      startTime: 0,
      distance: 0,
      steps: 0,
      route: [],
      lastPoint: null,
      segment: 0,
      generation: tracking.current.generation + 1,
    };

    setStatus('ready');
    setSeconds(0);
    setSteps(0);
    setDistance(0);
    setRoute([]);
    setGpsReady(false);
    setHasGPS(false);
    setStepSensor(false);
    setHasStepSensor(false);
    setDate(yerelTarih());

  }, [pause]);

  // Aktiviteyi başlatır veya devam ettirir
  async function start(type) {

    const t = tracking.current;

    if (starting || t.active || t.preparing) return;

    t.preparing = true;
    setStarting(true);

    if (status === 'ready') {
      setDate(yerelTarih());
    }

    const generation = ++t.generation;

    const cancelled = () =>
      tracking.current.generation !== generation;

    let locationAllowed = false;
    let stepAllowed = false;

    // Kullanıcıdan konum izni ister
    try {

      const permission =
        await Location.requestForegroundPermissionsAsync();

      locationAllowed =
        permission.granted &&
        (
          Platform.OS === 'web' ||
          await Location.hasServicesEnabledAsync()
        );

    } catch {
      locationAllowed = false;
    }

    if (cancelled()) return;

    // Bisiklette ve web üzerinde adım sensörü kullanılmaz
    if (
      type !== 'Bisiklet' &&
      Platform.OS !== 'web'
    ) {

      try {

        const available =
          await Pedometer.isAvailableAsync();

        if (available) {

          const permission =
            await Pedometer.requestPermissionsAsync();

          stepAllowed = permission.granted;
        }

      } catch {
        stepAllowed = false;
      }
    }

    if (cancelled()) return;

    // Devam edilen her aktivitede yeni rota parçası açar
    t.segment += 1;
    t.lastPoint = null;
    t.active = true;
    t.preparing = false;
    t.startTime = Date.now();

    setStatus('running');
    setStarting(false);

    // Geçen süreyi yarım saniyede bir günceller
    resources.current.timer = setInterval(() => {

      setSeconds(
        Math.floor(
          (t.elapsed + Date.now() - t.startTime) / 1000
        )
      );

    }, 500);

    // GPS koordinatlarını canlı olarak takip eder
    if (locationAllowed) {

      try {

        const sub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 5,
            timeInterval: 2000,
          },

          location => {

            if (!t.active || cancelled()) return;

            const c = location.coords;

            // Doğruluğu 25 metreden kötü konumları kullanmaz
            if (
              c.accuracy == null ||
              c.accuracy > 25
            ) {
              return;
            }

            const point = {
              latitude: c.latitude,
              longitude: c.longitude,
              segment: t.segment,
              timestamp: location.timestamp,
            };

            const last = t.lastPoint;

            if (last) {

              const meters = haversine(last, point);

              const dt =
                (point.timestamp - last.timestamp) / 1000;

              if (dt <= 0) return;

              // Küçük GPS oynamalarını mesafeye eklemez
              if (meters < 3) return;

              const maxSpeed =
                type === 'Bisiklet' ? 25 :
                type === 'Koşu' ? 12 : 5;

              // Gerçekçi olmayan hızdaki GPS noktalarını kullanmaz
              if (meters / dt > maxSpeed) return;

              t.distance += meters;

              // Metreyi kilometreye çevirir
              setDistance(t.distance / 1000);
            }

            t.lastPoint = point;

            t.route.push({
              latitude: point.latitude,
              longitude: point.longitude,
              segment: point.segment,
            });

            setHasGPS(true);

            // Çok fazla rota noktası birikmesini engeller
            if (t.route.length > 3000) {

              t.route = t.route.filter(
                (_, i, all) =>
                  i % 2 === 0 || i === all.length - 1
              );
            }

            setRoute([...t.route]);
          }
        );

        if (cancelled() || !t.active) {
          sub.remove();
        } else {
          resources.current.gps = sub;
          setGpsReady(true);
        }

      } catch {
        if (!cancelled()) setGpsReady(false);
      }
    }

    if (cancelled() || !t.active) return;

    // Telefonun adım sensörünü dinler
    if (stepAllowed) {

      try {

        const previousSteps = t.steps;

        const sub = Pedometer.watchStepCount(result => {

          if (!t.active || cancelled()) return;

          t.steps = previousSteps + result.steps;

          setSteps(t.steps);
        });

        resources.current.pedometer = sub;

        setStepSensor(true);
        setHasStepSensor(true);

      } catch {
        setStepSensor(false);
      }
    }
  }

  // Aktiviteyi bitirir ve kayıt durumuna geçirir
  function finish() {
    pause();
    setStatus('finished');
  }

  // Manuel aktivite girişini açar
  function manual() {
    reset();
    setStatus('manual');
  }

  // Telefon uygulaması arka plana geçerse aktivite durur
  useEffect(() => {

    const listener = AppState.addEventListener(
      'change',
      state => {
        if (state === 'background') {
          pause();
        }
      }
    );

    return () => listener.remove();

  }, [pause]);

  // Tarayıcıda başka bir sekmeye geçilirse aktivite durur
  useEffect(() => {

    if (
      Platform.OS !== 'web' ||
      typeof document === 'undefined'
    ) return;

    const onHidden = () => {
      if (document.hidden) pause();
    };

    document.addEventListener(
      'visibilitychange',
      onHidden
    );

    return () =>
      document.removeEventListener(
        'visibilitychange',
        onHidden
      );

  }, [pause]);

  // Ekran kapatıldığında çalışan kaynakları temizler
  useEffect(() => {

    return () => {
      tracking.current.active = false;
      tracking.current.generation += 1;
      stopResources();
    };

  }, [stopResources]);

  return {
    status,
    seconds,
    steps,
    distance,
    route,
    gpsReady,
    hasGPS,
    stepSensor,
    hasStepSensor,
    starting,
    date,
    start,
    pause,
    finish,
    reset,
    manual,
  };
}