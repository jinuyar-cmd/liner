// 라이너 승인 페이지 서비스 워커: 가입 신청 · 비밀번호 요청 알림만 띄운다.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || "라이너", {
    body: d.body || "확인할 요청이 있어요",
    icon: "icon-192.png",
    tag: d.tag || "liner-" + Date.now(),     // 알림마다 다른 태그 (같으면 조용히 덮어써짐)
    data: { url: d.url || self.registration.scope },
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope)) { await c.focus(); c.postMessage("reload"); return; }
    }
    await self.clients.openWindow(url);
  })());
});
