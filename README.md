# FitTrack

Mobil Programlama dersi 12. hafta uygulaması.

FitTrack, kullanıcıların yürüyüş, koşu ve bisiklet aktivitelerini kaydetmelerini, günlük adım hedeflerini takip etmelerini ve geçmiş aktivitelerini incelemelerini sağlayan bir mobil uygulamadır.

## Özellikler

- Kullanıcı kaydı, giriş, çıkış ve şifre sıfırlama
- GPS, adım sayar, kronometre ve manuel aktivite kaydı
- Harita üzerinde rota gösterimi
- Aktivite geçmişi, filtreleme, düzenleme ve silme
- Günlük, haftalık ve aylık istatistikler
- İvmeölçer ve jiroskop grafikleri
- Günlük adım hedefi, rozetler ve profil ayarları
- Yerel bildirimler ve günlük hatırlatıcılar

## Ek geliştirmeler

- **Aktivite paylaşımı:** Kaydedilen aktivitenin özetini paylaşma.
- **Kişisel rekorlar:** En uzun aktivite, en uzun mesafe, en yüksek günlük adım sayısı ve aktivite serisini görüntüleme.

## Kullanılan teknolojiler

React Native, Expo, Expo Router, JavaScript, Firebase Authentication, Cloud Firestore, Expo Location, Expo Sensors, Expo Notifications, React Native Maps ve React Native SVG.

## Kurulum ve çalıştırma

```bash
npm install
npx expo start
```

Telefonda Expo Go ile QR kodunu okutun. Web sürümünü açmak için terminalde `w` tuşuna basın.

Firebase projesinde Email/Password girişi ve Cloud Firestore etkin olmalıdır. Kullanıcı verileri UID bazlı güvenlik kurallarıyla ayrılır.

GPS, adım sayar ve cihaz sensörleri donanım ve izinlere bağlıdır. Web sürümünde rota şematik olarak gösterilir; telefonun yerel bildirimleri ve adım sayar sensörü kullanılmaz. Kalori ve adım uzunluğu değerleri tahminidir.

## Ekran Görüntüleri

![FitTrack Uygulama Ekran Görüntüleri](./Hayrünnisa_Sümer_2310238026_Hafta12_Ekran_GORUNTULERI.png)
