/**
 * 首页可见性回归（Playwright + 本机 Edge，打真实服务，不 mock）。
 *
 * 覆盖：
 *  - /zb/api/web/homeArticles 只返回后台勾了「首页展示」的真实文章；
 *  - H5 首页资讯区显示指定文章，且不再出现「公告 · 01 / 02」「原文待补录」占位条目；
 *  - 资讯列表页同样不渲染占位条目；
 *  - 文章仍在「公告」栏目（categoryId=15），详情页全文可读；
 *  - 开关往返：取消 isHome → 首页端点立刻不再返回 → 恢复 isHome → 再次返回。
 *
 * 前置：turso_local.py(8081) + cms-server.exe(8088/5188) 已在跑
 * 跑法：cd rust/mobile && node _verify_home_visible.mjs [baseUrl]
 */
import { chromium } from '../admin/node_modules/playwright/index.mjs'

const BASE = (process.argv[2] || 'http://127.0.0.1:8088').replace(/\/$/, '')
const ENTRY = BASE + '/h5/index.html'
const ID = '2e00feaf-0fa9-46b3-8af3-35d1c2b14ddb'
const TITLE_KEY = '左步村最新进展'
const BODY_KEY = '云溪欧公祠'

const log = []
let failed = 0
const ok = (cond, msg, detail = '') => {
  log.push((cond ? 'PASS ' : 'FAIL ') + msg + (detail ? `  | ${String(detail).slice(0, 160)}` : ''))
  if (!cond) failed++
}

const health = await fetch(BASE + '/zb/api/web/health').then((r) => r.ok).catch(() => false)
if (!health) {
  console.error(`[skip] ${BASE} 上的 cms-server 不可达`)
  process.exit(2)
}

const getJson = async (path) => {
  const r = await fetch(BASE + path)
  return { status: r.status, body: await r.json() }
}
const login = async () => {
  const r = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'owner', password: 'demo1234' }),
  })
  const j = await r.json()
  return j?.data?.token || j?.token
}
const patch = async (token, payload) => {
  const r = await fetch(BASE + `/api/agent/v1/articles/${ID}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
    body: JSON.stringify(payload),
  })
  return { status: r.status, body: await r.json() }
}

// ── 1. 端点契约 ──────────────────────────────────────────────
const home = await getJson('/zb/api/web/homeArticles')
ok(home.status === 200 && Array.isArray(home.body), 'homeArticles 返回数组', `status=${home.status}`)
const ids = (home.body || []).map((x) => String(x.id))
ok(home.body.every((x) => !x.placeholder), 'homeArticles 无占位条目', `count=${home.body.length}`)
ok(ids.includes(ID), 'homeArticles 含目标文章', ids.join(',').slice(0, 120))
ok(!ids.includes('22') && !ids.includes('56'), 'homeArticles 不含历史占位 22 / 56')
ok(home.body.some((x) => String(x.id) === ID && (x.content || '').includes(BODY_KEY)),
   '目标文章带真实正文')

// 栏目映射（上一轮「放公告里」的真实落库验收）
const cat = await getJson('/zb/api/web/articleCategoryMapping/15')
ok(cat.status === 200 && (cat.body || []).some((x) => String(x.id) === ID),
   '公告栏目 15 含目标文章', `count=${(cat.body || []).length}`)

// ── 2. 浏览器：首页 / 详情 / 资讯列表 ────────────────────────
const browser = await chromium.launch({ channel: 'msedge', args: ['--no-proxy-server'] })
const ctx = await browser.newContext({ viewport: { width: 480, height: 900 } })
const page = await ctx.newPage()
const waitSec = () => page.waitForSelector('#app .sec, #app .hero', { timeout: 20000 })

await page.goto(ENTRY + '#/home')
await waitSec()
await page.waitForSelector('#app .news-sec', { timeout: 20000 })
const rows = page.locator('#app .news-sec .news-row')
const rowCount = await rows.count()
ok(rowCount > 0, '首页资讯区有条目', `count=${rowCount}`)
const firstHref = rowCount ? await rows.first().getAttribute('href') : ''
ok(firstHref === `#/article/${ID}`, '首页第一条即目标文章', firstHref)
const newsText = await page.locator('#app .news-sec').innerText()
ok(newsText.includes(TITLE_KEY), '首页出现目标文章标题')
ok(!/公告\s*·\s*(0[12]|#?22|#?56)/.test(newsText), '首页不出现「公告 · 01/02/#22/#56」占位', newsText.slice(0, 100))
ok(!newsText.includes('原文待补录') && !newsText.includes('待生产库文章'), '首页不出现占位提示文案')
ok(rowCount <= 3, '首页资讯最多 3 条', `count=${rowCount}`)
const homeThumbs = page.locator('#app .news-sec img.news-thumb')
if (rowCount) {
  await page.waitForFunction(() => {
    const i = document.querySelector('#app .news-sec img.news-thumb')
    return i && i.complete && i.naturalWidth > 0
  }, null, { timeout: 15000 }).catch(() => {})
}
const hCount = await homeThumbs.count()
ok(hCount === rowCount, '首页资讯每条都渲染了封面缩略图', `img=${hCount} rows=${rowCount}`)
const hState = hCount ? await homeThumbs.first().evaluate((e) => ({ src: e.getAttribute('src'), w: e.naturalWidth })) : null
ok(!!hState && hState.w > 0 && String(hState.src).startsWith('/uploads/'),
   '首页封面走 /uploads/ 直链且真实加载', JSON.stringify(hState))

// 详情页全文
await page.goto(ENTRY + `#/article/${ID}`)
// 等真实正文出现（详情页要先取 /zb/api/web/article/{id}，固定 sleep 会偶发抢跑）
await page.waitForFunction(
  () => (document.querySelector('#app')?.innerText || '').includes('云溪欧公祠'),
  null, { timeout: 20000 }
)
const detail = await page.locator('#app').innerText()
ok(detail.includes(TITLE_KEY) && detail.includes(BODY_KEY), '详情页可读到真实正文')
ok(!detail.includes('<img src='), '详情页不再把封面 HTML 显示成乱码文本')
const artCover = page.locator('#app .mecard img.art-cover')
await page.waitForFunction(() => {
  const i = document.querySelector('#app .mecard img.art-cover')
  return i && i.complete && i.naturalWidth > 0
}, null, { timeout: 15000 }).catch(() => {})
ok((await artCover.count()) === 1, '详情页渲染 1 张封面图')
const dState = (await artCover.count()) ? await artCover.first().evaluate((e) => ({ src: e.getAttribute('src'), w: e.naturalWidth, h: e.naturalHeight })) : null
ok(!!dState && dState.w > 0, '详情页封面真实加载', JSON.stringify(dState))

// 资讯列表页同样不显占位
await page.goto(ENTRY + '#/news?cat=15')
await waitSec()
await page.waitForTimeout(400)
const listText = await page.locator('#app').innerText()
ok(listText.includes(TITLE_KEY), '公告栏目列表含目标文章')
ok(!/公告\s*·\s*(0[12]|#?22|#?56)/.test(listText), '资讯列表不出现占位条目', listText.slice(0, 100))
ok(!listText.includes('待补录正文'), '资讯列表不出现「待补录正文」标记')
const listThumbs = page.locator('#app .ncard img.ncard-thumb')
await page.waitForFunction(() => {
  const i = document.querySelector('#app .ncard img.ncard-thumb')
  return i && i.complete && i.naturalWidth > 0
}, null, { timeout: 15000 }).catch(() => {})
const lCount = await listThumbs.count()
ok(lCount > 0, '资讯列表卡片渲染封面缩略图', `img=${lCount}`)
const lState = lCount ? await listThumbs.first().evaluate((e) => ({ src: e.getAttribute('src'), w: e.naturalWidth })) : null
ok(!!lState && lState.w > 0 && String(lState.src).startsWith('/uploads/'),
   '列表封面走 /uploads/ 直链且真实加载', JSON.stringify(lState))

// ── 3. 开关往返：isHome 真的是首页开关 ───────────────────────
const token = await login()
ok(!!token, '取得 owner JWT 以便验证开关')
if (token) {
  try {
    const off = await patch(token, { isHome: false })
    ok(off.status === 200, '取消 isHome 成功', `status=${off.status}`)
    const afterOff = await getJson('/zb/api/web/homeArticles?t=' + Date.now())
    ok(!(afterOff.body || []).some((x) => String(x.id) === ID), '取消后首页端点不再返回该文章',
       `count=${(afterOff.body || []).length}`)
  } finally {
    const on = await patch(token, { isHome: true, homeSlot: 'news' })
    ok(on.status === 200, '恢复 isHome 成功', `status=${on.status}`)
  }
  const afterOn = await getJson('/zb/api/web/homeArticles?t=' + Date.now())
  ok((afterOn.body || []).some((x) => String(x.id) === ID), '恢复后首页端点再次返回该文章')
}

await browser.close()
console.log(log.join('\n'))
console.log(`\n${failed === 0 ? 'ALL PASS' : 'FAILED'}  ${log.length - failed}/${log.length}`)
process.exit(failed ? 1 : 0)
