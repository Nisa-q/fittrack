import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import {
  useActivities,
} from '../../hooks/useFitTrack';

import {
  Sayfa,
  Baslik,
  Kart,
  Yazi,
  Buton,
  Yukleniyor,
} from '../../components/UI';

import { COLORS } from '../../constants/theme';

import {
  yerelTarih,
  sureFormatla,
  sayiFormatla,
} from '../../utils/calculations';

// Bütün aktiviteleri inceleyerek kişisel rekorları hesaplar
function rekorHesapla(activities) {

  const days = {};

  let longest = 0;
  let farthest = 0;

  for (const item of activities) {

    // En uzun süreli aktiviteyi bulur
    longest = Math.max(
      longest,
      item.duration || 0
    );

    // En uzun mesafeli aktiviteyi bulur
    farthest = Math.max(
      farthest,
      item.distance || 0
    );

    // Aynı gün yapılan aktivitelerin adımlarını toplar
    if (item.date) {

      days[item.date] =
        (days[item.date] || 0) +
        (item.steps || 0);
    }
  }

  let streak = 0;
  let best = 0;
  let previous = null;

  // Aktivite yapılan günleri tarih sırasına koyar
  for (const date of Object.keys(days).sort()) {

    if (previous) {

      const [y, m, d] =
        previous.split('-').map(Number);

      const next = new Date(y, m - 1, d + 1);

      // Arka arkaya aktivite yapılan günleri sayar
      streak =
        yerelTarih(next) === date
          ? streak + 1
          : 1;

    } else {

      streak = 1;
    }

    best = Math.max(best, streak);

    previous = date;
  }

  return {
    longest,
    farthest,
    daily: Math.max(0, ...Object.values(days)),
    best,
  };
}

export default function Rekorlar() {

  const router = useRouter();

  const {
    data,
    loading,
    error,
  } = useActivities();

  if (loading) return <Yukleniyor />;

  const r = rekorHesapla(data);

  // Ekranda gösterilecek dört rekoru hazırlar
  const records = [
    {
      label: 'En uzun aktivite',
      value: sureFormatla(r.longest),
      color: COLORS.lavender,
      icon: 'time-outline',
    },
    {
      label: 'En uzun mesafe',
      value: `${r.farthest.toFixed(2)} km`,
      color: COLORS.rose,
      icon: 'navigate-outline',
    },
    {
      label: 'En yüksek günlük adım',
      value: sayiFormatla(r.daily),
      color: COLORS.blue,
      icon: 'footsteps-outline',
    },
    {
      label: 'En uzun aktivite serisi',
      value: `${r.best} gün`,
      color: COLORS.peach,
      icon: 'flame-outline',
    },
  ];

  return (

    <Sayfa>

      <Baslik>Kişisel rekorlarım</Baslik>

      <Yazi>
        Kaydettiğin tüm aktivitelerden hesaplanır.
      </Yazi>

      {error ? (

        <Yazi style={{ color: COLORS.danger }}>
          Veriler yüklenemedi.
        </Yazi>

      ) : (

        <>

          {data.length === 0 && (

            <Yazi>
              Henüz aktivite kaydı yok.
            </Yazi>

          )}

          {records.map(item => (

            <Kart
              key={item.label}
              style={{
                backgroundColor: item.color,
              }}
            >

              <Ionicons
                name={item.icon}
                size={30}
                color={COLORS.accent}
              />

              <Yazi>{item.label}</Yazi>

              <Yazi bold style={{
                fontSize: 28,
                lineHeight: 36,
              }}>
                {item.value}
              </Yazi>

            </Kart>

          ))}

        </>

      )}

      <Buton
        baslik="Ana Sayfaya Dön"
        onPress={() => router.navigate('/dashboard')}
      />

    </Sayfa>

  );
}