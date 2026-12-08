import Svg, {
  Polyline,
  Circle,
} from 'react-native-svg';

import { Kart, Yazi } from './UI';
import { COLORS } from '../constants/theme';

export default function RotaHaritasi({ route = [] }) {

  if (!route.length) {
    return (
      <Kart>
        <Yazi>Henüz geçerli GPS konumu alınmadı.</Yazi>
      </Kart>
    );
  }

  const lat = route.map(p => p.latitude);
  const lon = route.map(p => p.longitude);

  const minLat = Math.min(...lat);
  const maxLat = Math.max(...lat);

  const minLon = Math.min(...lon);
  const maxLon = Math.max(...lon);

  const cos = Math.max(
    0.01,
    Math.cos((minLat + maxLat) / 2 * Math.PI / 180)
  );

  const spanX = (maxLon - minLon) * cos;
  const spanY = maxLat - minLat;

  // Rota çiziminin ekrana sığmasını sağlar
  const scale = Math.min(
    280 / Math.max(spanX, 0.000001),
    180 / Math.max(spanY, 0.000001)
  );

  // GPS koordinatlarını SVG çizim noktalarına dönüştürür
  const x = p =>
    160 + (p.longitude - (minLon + maxLon) / 2) * cos * scale;

  const y = p =>
    110 - (p.latitude - (minLat + maxLat) / 2) * scale;

  const groups = {};

  route.forEach(p => {
    const key = p.segment || 1;

    if (!groups[key]) groups[key] = [];

    groups[key].push(p);
  });

  const first = route[0];
  const last = route[route.length - 1];

  return (
    <Kart style={{ backgroundColor: COLORS.lavender }}>

      <Yazi bold>GPS rota çizimi</Yazi>

      <Svg
        width="100%"
        height={220}
        viewBox="0 0 320 220"
        accessibilityLabel="GPS rota çizimi"
      >

        {Object.entries(groups).map(([id, points]) => (

          <Polyline
            key={id}
            points={
              points.map(p => `${x(p)},${y(p)}`).join(' ')
            }
            stroke={COLORS.accent}
            strokeWidth={3}
            fill="none"
          />

        ))}

        <Circle
          cx={x(first)}
          cy={y(first)}
          r={6}
          fill={COLORS.success}
        />

        <Circle
          cx={x(last)}
          cy={y(last)}
          r={4}
          fill={COLORS.primary}
        />

      </Svg>

      <Yazi>
        Başlangıç: yeşil · Son konum: koyu bordo
      </Yazi>

      <Yazi>
        Web üzerinde şematik rota gösterilir.
        Sokak haritası değildir.
      </Yazi>

      <Yazi>{route.length} konum noktası.</Yazi>

    </Kart>
  );
}