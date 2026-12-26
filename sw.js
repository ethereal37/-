/* Ethereal Blog Lightweight Service Worker */
const SW_VERSION = "v1.0.0";
const IMG_CACHE = `ethereal-img-${SW_VERSION}`;
const STATIC_CACHE = `ethereal-static-${SW_VERSION}`;
const PAGE_CACHE = `ethereal-page-${SW_VERSION}`;
const ACTIVE_CACHES = new Set([IMG_CACHE, STATIC_CACHE, PAGE_CACHE]);

const EDGEONE_ORIGIN = "https://eo.ethereal.ac.cn";
const MAX_IMG_ENTRIES = 180;

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !ACTIVE_CACHES.has(k)).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const deleteCount = keys.length - maxEntries;
    await Promise.all(keys.slice(0, deleteCount).map((k) => cache.delete(k)));
  }
}

function isCacheableResponse(res) {
  return res && (res.status === 200 || res.type === "opaque");
}

// 图片策略：缓存优先 + EdgeOne 异常时自动回退当前源站（Vercel 容灾）
async function handleImageRequest(request, url) {
  const cache = await caches.open(IMG_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const res = await fetch(request);
    if (isCacheableResponse(res)) {
      cache.put(request, res.clone());
      trimCache(IMG_CACHE, MAX_IMG_ENTRIES);
      return res;
    }
    throw new Error("Non-OK image response");
  } catch (err) {
    // 若 EdgeOne 拉图失败，自动回退到当前源站同路径（双线容灾）
    if (url.origin === EDGEONE_ORIGIN && self.location.origin !== EDGEONE_ORIGIN) {
      const fallbackUrl = `${self.location.origin}${url.pathname}`;
      const fallbackRes = await fetch(fallbackUrl);
      if (isCacheableResponse(fallbackRes)) {
        cache.put(request, fallbackRes.clone());
        return fallbackRes;
      }
      return fallbackRes;
    }
    throw err;
  }
}

// CSS / JS 策略：Stale-While-Revalidate（秒出缓存 + 后台静默更新）
async function handleStaleWhileRevalidate(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((res) => {
      if (isCacheableResponse(res)) {
        cache.put(request, res.clone());
      }
      return res;
    })
    .catch(() => cached);

  return cached || networkPromise;
}

// 第三方带版本号 CDN 资源：Cache-First
async function handleCacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const res = await fetch(request);
  if (isCacheableResponse(res)) {
    cache.put(request, res.clone());
  }
  return res;
}

// HTML 页面导航：网络优先，断网时回退缓存
async function handlePageRequest(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const res = await fetch(request);
    if (res && res.status === 200) {
      cache.put(request, res.clone());
    }
    return res;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // 忽略测速请求与评论/动态接口
  if (url.searchParams.has("_t") || url.searchParams.has("t")) return;
  if (url.hostname === "twikoo.ethereal.ac.cn") return;

  const isSameOrigin = url.origin === self.location.origin;
  const isEdgeOneImg = url.origin === EDGEONE_ORIGIN && url.pathname.startsWith("/img/");
  const isLocalImg = isSameOrigin && url.pathname.startsWith("/img/");

  if (isEdgeOneImg || isLocalImg) {
    event.respondWith(handleImageRequest(request, url));
    return;
  }

  if (isSameOrigin && (url.pathname.startsWith("/css/") || url.pathname.startsWith("/js/"))) {
    event.respondWith(handleStaleWhileRevalidate(request));
    return;
  }

  if (url.hostname === "registry.npmmirror.com") {
    event.respondWith(handleCacheFirst(request));
    return;
  }

  if (isSameOrigin && request.mode === "navigate") {
    event.respondWith(handlePageRequest(request));
  }
});
