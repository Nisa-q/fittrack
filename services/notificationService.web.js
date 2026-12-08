// Expo'nun telefon bildirimleri web tarayıcısında çalışmaz

export async function bildirimIzniAl() {
  return false;
}

export async function hatirlaticiIptal(uid) {
  return;
}

export async function hatirlaticiAyarla(uid, hour, minute) {
  return false;
}

export async function anlikBildirim(title, body) {
  return false;
}

export async function testBildirimi() {
  return false;
}