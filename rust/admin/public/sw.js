/**
 * PWA Service Worker —— zzty 管理台
 * 策略：
 *  - 预缓存应用壳 + 图标（install）
 *  - /api/*、/zb/*（业务 API）、/file/*（附件）：绝不缓存，始终走网络
 *  - /assets/*：文件名带内容哈希，cache-first（命中直接返回，不发后台请求）
 *  - Vite 开发模块（/@、/src/、.vite、?t=）：网络优先且不缓存，避免破坏 HMR
 *  - 页面导航：network-first，离线时回退到已缓存的应用壳
 *  - 其它同源静态资源：stale-while-revalidate
 */
// v3：/assets/* 改 cache-first；旧 CMS 移动工作台 /m 已退役，壳不再预缓存它。
const CACHE = 'cms-pwa-v3'
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {})
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

function isDev(url) {
  return (
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.includes('/node_modules/.vite') ||
    url.searchParams.has('t')
  )
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // 实时数据接口：永远走网络，不缓存。
  // `/zb/` 是 zzty 业务 API（/zb/api/v2/**），`/file/` 是附件流式下载 ——
  // 早先只写了 `/api/`，结果业务接口掉进下面的 stale-while-revalidate：
  // 后台保存成功、列表却仍显示上一版数据，看着像写入失败。
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/zb/') ||
    url.pathname.startsWith('/file/')
  ) {
    return
  }

  // /assets/* 带内容哈希：命中缓存就直接返回，不再发后台 fetch（C6）。
  // 未命中才走网络并写入缓存。
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              const copy = res.clone()
              caches.open(CACHE).then((c) => c.put(req, copy))
            }
            return res
          })
      )
    )
    return
  }

  // 开发期模块：网络优先、不缓存
  if (isDev(url)) return

  // 页面导航：network-first，离线回退到 /m 壳
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() =>
        caches.match('/index.html').then((r) => r || caches.match('/'))
      )
    )
    return
  }

  // 静态资源：stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => cached)
      return cached || network
    })
  )
})
