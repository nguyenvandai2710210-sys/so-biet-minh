/* Trình chạy nền tối giản: cho phép thêm vào màn hình chính và bấm vào thông báo để mở trang. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || "";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) { if ("focus" in c) { if (link) c.navigate ? c.navigate(c.url.split("#")[0] + "#" + link) : null; return c.focus(); } }
    return self.clients.openWindow("./" + (link ? "#" + link : ""));
  }));
});
