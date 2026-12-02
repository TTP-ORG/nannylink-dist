// Service worker web push Nannylink (plan 10). Không nạp Firebase SDK: tự hiện thông báo từ dữ liệu FCM
// ({ notification: { title, body }, data: { loai, tham_chieu_loai, tham_chieu_id } }).
self.addEventListener('push', (event) => {
  let goi = {};
  try { goi = event.data ? event.data.json() : {}; } catch { goi = {}; }
  const thongBao = goi.notification || {};
  const duLieu = goi.data || {};
  const thamSo = new URLSearchParams({
    loai: duLieu.loai || '',
    tham_chieu_loai: duLieu.tham_chieu_loai || '',
    tham_chieu_id: duLieu.tham_chieu_id || '',
  });
  event.waitUntil((async () => {
    // Đang xem Nannylink thì realtime trong trang đã báo, không hiện thêm thông báo hệ thống.
    const cuaSo = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cuaSo.some((c) => c.focused && c.visibilityState === 'visible')) return;
    await self.registration.showNotification(thongBao.title || 'Nannylink', {
      body: thongBao.body || '',
      icon: '/brand/nannylink-mark.png',
      badge: '/favicon.png',
      data: { url: `/mo-thong-bao?${thamSo}` },
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/home', self.location.origin).href;
  event.waitUntil((async () => {
    const cuaSo = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const coSan = cuaSo.find((c) => 'focus' in c);
    if (coSan) {
      await coSan.focus();
      if ('navigate' in coSan) return coSan.navigate(url);
      return undefined;
    }
    return self.clients.openWindow(url);
  })());
});
