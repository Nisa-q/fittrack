import { Alert, Platform } from 'react-native';

export const Uyari = {

  alert(title, message = '', buttons) {

    // Telefonda React Native'in hazır uyarısını kullanır
    if (Platform.OS !== 'web') {
      return Alert.alert(title, message, buttons);
    }

    if (typeof window === 'undefined') return;

    const content = [title, message]
      .filter(Boolean)
      .join('\n\n');

    // Birden fazla buton varsa onay kutusu açar
    if (buttons?.length > 1) {

      const confirmed = window.confirm(content);

      const button = confirmed
        ? buttons.find(b => b.style !== 'cancel')
        : buttons.find(b => b.style === 'cancel');

      button?.onPress?.();

    } else {

      window.alert(content);

      buttons?.[0]?.onPress?.();
    }
  },
};