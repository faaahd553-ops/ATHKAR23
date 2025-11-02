// 📦 اسم الكاش (غيّر الرقم عند كل تعديل على الملفات)
const CACHE_NAME = 'athkar-v3';

// 📁 الملفات التي سيتم حفظها في الكاش
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/masbaha1.png', // أيقونة المسبحة
  '/icon.png',    // لو استخدمت أيقونة ثانية مستقبلاً
];

// 🟢 تثبيت الكاش لأول مرة أو بعد تحديث الإصدار
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('✅ تم إنشاء الكاش:', CACHE_NAME);
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting(); // لتفعيل التحديث مباشرة
});

// 🔄 تفعيل الإصدار الجديد وحذف القديم
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => {
            console.log('🗑️ حذف الكاش القديم:', name);
            return caches.delete(name);
          })
      )
    )
  );
  self.clients.claim(); // لتفعيل النسخة الجديدة فوراً
});

// 🌐 جلب الملفات من الكاش أولاً ثم من الشبكة إذا لزم
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return (
        response ||
        fetch(event.request).then(networkResponse => {
          // تخزين أي ملفات جديدة في الكاش تلقائياً
          return caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        })
      );
    })
  );
});
