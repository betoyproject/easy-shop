// Retire the old push worker when an existing installation checks for updates.
self.addEventListener("install", (event) =>
  event.waitUntil(self.skipWaiting()),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      try {
        const subscription =
          await self.registration.pushManager.getSubscription();
        await subscription?.unsubscribe();
        for (const alert of await self.registration.getNotifications())
          alert.close();
      } finally {
        await self.registration.unregister();
      }
    })(),
  ),
);
