import { Share, Platform } from 'react-native';

import {
  sureFormatla,
  sayiFormatla,
} from './calculations';

import { Uyari } from './alerts';

export async function aktivitePaylas(item) {

  // GPS koordinatları ve kullanıcı bilgileri paylaşılmaz
  const message = [
    'FitTrack | Aktivite özeti',
    `Tür: ${item.type}`,
    `Tarih: ${item.date}`,
    `Süre: ${sureFormatla(item.duration || 0)}`,
    `Adım: ${sayiFormatla(item.steps || 0)}`,
    `Mesafe: ${Number(item.distance || 0).toFixed(2)} km`,
    `Tahmini kalori: ${item.calories || 0} kcal`,
  ].join('\n');

  // Telefonda hazır paylaşım menüsünü açar
  if (Platform.OS !== 'web') {
    return Share.share({ message });
  }

  // Tarayıcı paylaşımı destekliyorsa paylaşım menüsünü açar
  if (
    typeof navigator !== 'undefined' &&
    navigator.share
  ) {

    try {
      await navigator.share({ text: message });
      return;

    } catch (error) {

      if (error.name === 'AbortError') return;
    }
  }

  // Paylaşım desteklenmiyorsa metni panoya kopyalar
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard
  ) {

    try {

      await navigator.clipboard.writeText(message);

      Uyari.alert('Aktivite özeti kopyalandı.');

      return;

    } catch {
      // Panoya erişilemiyorsa metni ekranda gösterir
    }
  }

  if (typeof window !== 'undefined') {

    window.prompt(
      'Özeti kopyalayabilirsiniz:',
      message
    );
  }
}