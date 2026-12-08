import {
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  View,
  AppState,
  Platform,
} from 'react-native';

import { useFocusEffect } from 'expo-router';

import {
  Accelerometer,
  Gyroscope,
} from 'expo-sensors';

import Svg, {
  Line,
  Polyline,
} from 'react-native-svg';

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Buton,
} from '../../components/UI';

import { Uyari as Alert } from '../../utils/alerts';
import { COLORS } from '../../constants/theme';

const LIMIT = 40;

const AXES = [
  {
    id: 'x',
    color: COLORS.accent,
    background: COLORS.rose,
    dash: undefined,
  },
  {
    id: 'y',
    color: COLORS.secondary,
    background: COLORS.blue,
    dash: '5 2',
  },
  {
    id: 'z',
    color: COLORS.mediumBlue,
    background: COLORS.peach,
    dash: '2 3',
  },
];

export default function Sensorler() {

  const [sensor, setSensor] =
    useState('accelerometer');

  const [active, setActive] = useState(false);

  const [history, setHistory] = useState([]);

  const [data, setData] = useState({
    x: 0,
    y: 0,
    z: 0,
  });

  // Başka ekrana geçildiğinde sensörü durdurur
  useFocusEffect(
    useCallback(() => {
      return () => setActive(false);
    }, [])
  );

  // Uygulama arka plana geçince sensörü durdurur
  useEffect(() => {

    const listener = AppState.addEventListener(
      'change',
      state => {
        if (state === 'background') {
          setActive(false);
        }
      }
    );

    return () => listener.remove();

  }, []);

  useEffect(() => {

    if (
      Platform.OS !== 'web' ||
      typeof document === 'undefined'
    ) return;

    const onHidden = () => {
      if (document.hidden) setActive(false);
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

  }, []);

  useEffect(() => {

    if (!active) return;

    let cancelled = false;
    let subscription = null;

    const selected =
      sensor === 'accelerometer'
        ? Accelerometer
        : Gyroscope;

    async function baslat() {

      try {

        // Cihazda seçilen sensör var mı kontrol eder
        const available =
          await selected.isAvailableAsync();

        if (cancelled) return;

        if (!available) {

          Alert.alert('Sensör desteklenmiyor.');
          setActive(false);
          return;
        }

        const permission =
          await selected.requestPermissionsAsync();

        if (cancelled) return;

        if (!permission.granted) {

          Alert.alert('Sensör izni verilmedi.');
          setActive(false);
          return;
        }

        // Her 200 milisaniyede bir ölçüm alır
        selected.setUpdateInterval(200);

        subscription = selected.addListener(
          measurement => {

            if (cancelled) return;

            setData(measurement);

            // Grafikte sadece son 40 ölçümü saklar
            setHistory(previous =>
              [...previous, measurement]
                .slice(-LIMIT)
            );
          }
        );

      } catch {

        if (!cancelled) {

          Alert.alert('Sensör başlatılamadı.');
          setActive(false);
        }
      }
    }

    baslat();

    // Sensör kapatıldığında dinleyiciyi kaldırır
    return () => {
      cancelled = true;
      subscription?.remove();
    };

  }, [active, sensor]);

  function sensorDegistir(value) {

    setActive(false);
    setSensor(value);
    setHistory([]);
    setData({ x: 0, y: 0, z: 0 });
  }

  const unit =
    sensor === 'accelerometer'
      ? 'g'
      : 'rad/s';

  // Üç eksenin birleşik büyüklüğünü hesaplar
  const magnitude = Math.hypot(
    data.x,
    data.y,
    data.z
  );

  // Grafik yüksekliğini ölçümlere göre ayarlar
  const scale = Math.max(
    2,
    ...history.flatMap(item =>
      [item.x, item.y, item.z].map(Math.abs)
    )
  );

  // Sensör değerlerini çizgi grafiğinin noktalarına çevirir
  function points(axis) {

    return history.map((item, index) => {

      const x = index * 300 / (LIMIT - 1);

      const y = 75 - (item[axis] / scale) * 70;

      return `${x},${y}`;

    }).join(' ');
  }

  return (
    <Sayfa>

      <Baslik>Hareketini keşfet</Baslik>

      {Platform.OS === 'web' && (

        <Yazi>
          Sensörlerin çalışması cihaz ve tarayıcı desteğine bağlıdır.
          Gerçek ölçümler için telefon kullanabilirsiniz.
        </Yazi>

      )}

      <Buton
        baslik="Accelerometer – İvmeölçer"
        renk={
          sensor === 'accelerometer'
            ? COLORS.secondary
            : COLORS.lavender
        }
        metinRengi={
          sensor === 'accelerometer'
            ? COLORS.white
            : COLORS.text
        }
        onPress={() =>
          sensorDegistir('accelerometer')
        }
      />

      <Buton
        baslik="Gyroscope – Jiroskop"
        renk={
          sensor === 'gyroscope'
            ? COLORS.secondary
            : COLORS.lavender
        }
        metinRengi={
          sensor === 'gyroscope'
            ? COLORS.white
            : COLORS.text
        }
        onPress={() =>
          sensorDegistir('gyroscope')
        }
      />

      <View style={{
        flexDirection: 'row',
        gap: 8,
      }}>

        {AXES.map(axis => (

          <Kart
            key={axis.id}
            style={{
              flex: 1,
              padding: 10,
              backgroundColor: axis.background,
            }}
          >

            <Yazi>
              {axis.id.toUpperCase()} ekseni
            </Yazi>

            <Yazi bold style={{
              fontSize: 22,
              lineHeight: 28,
            }}>
              {data[axis.id].toFixed(2)}
            </Yazi>

            <Yazi>{unit}</Yazi>

          </Kart>

        ))}

      </View>

      <Kart>

        <Yazi bold>Gerçek zamanlı sensör grafiği</Yazi>

        <Svg
          width="100%"
          height={180}
          viewBox="0 0 300 150"
        >

          {[5, 40, 75, 110, 145].map(y => (

            <Line
              key={y}
              x1={0}
              x2={300}
              y1={y}
              y2={y}
              stroke={COLORS.border}
            />

          ))}

          {AXES.map(axis => (

            <Polyline
              key={axis.id}
              points={points(axis.id)}
              stroke={axis.color}
              strokeWidth={2.5}
              strokeDasharray={axis.dash}
              fill="none"
            />

          ))}

        </Svg>

        <Yazi>
          X: düz · Y: kesikli · Z: noktalı
        </Yazi>

        <Yazi>
          Grafik ölçeği:
          {' -'}{scale.toFixed(2)}
          {' / +'}{scale.toFixed(2)} {unit}
        </Yazi>

        <Yazi>Ölçüm aralığı: 200 ms</Yazi>

      </Kart>

      <Kart style={{
        backgroundColor: COLORS.lavender,
      }}>

        <Yazi>Vektör büyüklüğü</Yazi>

        <Yazi bold style={{
          fontSize: 32,
          lineHeight: 41,
        }}>
          {magnitude.toFixed(2)} {unit}
        </Yazi>

      </Kart>

      <Buton
        baslik={
          active
            ? 'Sensörü Durdur'
            : 'Sensörü Başlat'
        }
        renk={
          active
            ? COLORS.accent
            : COLORS.secondary
        }
        onPress={() => {
          if (!active) setHistory([]);
          setActive(value => !value);
        }}
      />

    </Sayfa>
  );
}