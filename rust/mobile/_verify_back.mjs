/**
 * H5 回归验证：返回键导航 + 「只读后端」数据来源（Playwright + 本机 Edge）。
 *
 * 2026-11-06 20:45 起 H5 不再生成 standalone.html：页面由 cms-server 在 /h5/ 伺服，
 * 数据全部来自 /zb/api/web/**，图片音频全部来自 /file/api/download/**。
 *
 * 前置：cms-server 已在 8088 运行（turso_local.py + cms-server.exe）
 * 跑法：cd rust/mobile && node _verify_back.mjs [baseUrl]
 */
import { chromium } from '../admin/node_modules/playwright/index.mjs'

const BASE = process.argv[2] || 'http://127.0.0.1:8088'
const ENTRY = BASE + '/h5/index.html'

const log = []
let failed = 0
const ok = (cond, msg) => { log.push((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failed++ }

const health = await fetch(BASE + '/zb/api/web/health').then((r) => r.ok).catch(() => false)
if (!health) {
  console.error(`[skip] ${BASE} 上的 cms-server 不可达。先启动 turso_local.py 与 cms-server.exe`)
  process.exit(2)
}

const browser = await chromium.launch({ channel: 'msedge', args: ['--no-proxy-server'] })
const waitSec = (page) => page.waitForSelector('#app .sec, #app .hero', { timeout: 20000 })

/** 顶层：首页 → 详情 → 返回 */
async function topLevel() {
  const p = await browser.newPage({ viewport: { width: 480, height: 900 } })
  await p.goto(ENTRY + '#/home')
  await waitSec(p)
  const pill = ((await p.locator('#srcPill').textContent()) || '').trim()
  ok(pill.includes('后端'), `状态灯：${pill}`)
  const href = await p.evaluate(() => document.querySelector('a[href^="#/poi/"]')?.getAttribute('href') || '')
  if (!href) { log.push('SKIP 首页无 poi 链接'); await p.close(); return }
  await p.click(`a[href="${href}"]`); await p.waitForTimeout(700)
  ok((await p.evaluate(() => location.hash)) === href, `[顶层] 进详情 ${href}`)
  ok(!(await p.evaluate(() => document.querySelector('#btnBack').hidden)), '[顶层] 返回键可见')
  await p.click('#btnBack'); await p.waitForTimeout(700)
  ok((await p.evaluate(() => location.hash)) === '#/home', '[顶层] 返回键回首页')
  await p.close()
}

/** iframe 宿主（预览面板同构）：返回键不能把宿主退走 */
async function inIframe() {
  const host = await browser.newPage({ viewport: { width: 480, height: 900 } })
  await host.setContent(`<!doctype html><meta charset="utf-8">
    <style>html,body{margin:0}iframe{width:430px;height:860px;border:0}</style>
    <iframe src="${ENTRY}#/home"></iframe>`)
  const f = host.frames().find((x) => x.url().includes('/h5/'))
  if (!f) { log.push('SKIP iframe 未加载'); await host.close(); return }
  await waitSec(f)
  const href = await f.evaluate(() => document.querySelector('a[href^="#/poi/"]')?.getAttribute('href') || '')
  if (!href) { log.push('SKIP iframe 首页无 poi 链接'); await host.close(); return }
  await f.click(`a[href="${href}"]`); await f.waitForTimeout(700)
  ok((await f.evaluate(() => location.hash)) === href, `[iframe] 进详情 ${href}`)
  await f.click('#btnBack'); await f.waitForTimeout(700)
  ok((await f.evaluate(() => location.hash)) === '#/home', '[iframe] 返回键回首页')
  ok(!host.url().includes('/poi/'), '[iframe] 宿主没有被退走')
  await host.close()
}

/** 多级链路与 tab 清栈 */
async function chain() {
  const p = await browser.newPage({ viewport: { width: 480, height: 900 } })
  await p.goto(ENTRY + '#/home')
  await waitSec(p)
  await p.click('a[href^="#/list"]'); await p.waitForTimeout(800)
  const list = await p.evaluate(() => location.hash)
  ok(list.startsWith('#/list'), '[链路] 进列表 ' + list)
  const poi = await p.evaluate(() => document.querySelector('a[href^="#/poi/"]')?.getAttribute('href') || '')
  await p.click(`a[href="${poi}"]`); await p.waitForTimeout(800)
  await p.click('#btnBack'); await p.waitForTimeout(800)
  ok((await p.evaluate(() => location.hash)) === list, '[链路] 详情 → 列表')
  await p.click('#btnBack'); await p.waitForTimeout(800)
  ok((await p.evaluate(() => location.hash)) === '#/home', '[链路] 列表 → 首页')

  await p.click('a[data-tab="map"]'); await p.waitForTimeout(1000)
  ok((await p.evaluate(() => location.hash)).startsWith('#/map'), '[链路] 切到地图')
  await p.click('a[data-tab="home"]'); await p.waitForTimeout(800)
  ok((await p.evaluate(() => location.hash)) === '#/home', '[链路] 回首页')
  ok(await p.evaluate(() => document.querySelector('#btnBack').hidden), '[链路] 首页隐藏返回键')
  await p.close()
}

/** 只读后端：脚注由数据算、图片走 /file/、没有本地快照请求 */
async function backendOnly() {
  const p = await browser.newPage({ viewport: { width: 480, height: 900 } })
  const fileReqs = []
  const localReqs = []
  p.on('request', (r) => {
    const u = r.url()
    if (u.includes('/file/api/download/')) fileReqs.push(u)
    if (u.includes('zuobu.json') || u.includes('/data/inline')) localReqs.push(u)
  })
  await p.goto(ENTRY + '#/list')
  await waitSec(p)
  await p.waitForTimeout(1800)
  const foot = ((await p.locator('.footnote').first().textContent()) || '').trim()
  ok(/共 \d+ 个景点/.test(foot), `脚注由数据计算：${foot.slice(0, 42)}`)
  ok(fileReqs.length > 0, `资源走后端 /file/api/download（${fileReqs.length} 个请求）`)
  ok(localReqs.length === 0, '无本地数据快照请求（zuobu.json / inline-*）')

  const loaded = await p.evaluate(() => [...document.querySelectorAll('img')]
    .filter((i) => i.src.includes('/file/api/download/'))
    .slice(0, 6)
    .map((i) => ({ ok: i.naturalWidth > 0, src: i.src.split('/').pop() })))
  ok(loaded.length > 0 && loaded.every((x) => x.ok), `图片真实加载：${loaded.map((x) => x.src).join(', ') || '无'}`)
  await p.close()
}

// 单点聚焦：从景点详情「在地图上查看」进来时，图上只留这一个点 + 中文名
async function focusedPin() {
  const p = await browser.newPage({ viewport: { width: 430, height: 900 } })
  await p.goto(ENTRY + '#/map?focus=9')
  await p.waitForSelector('#mapsvg', { timeout: 20000 })
  await p.waitForTimeout(2000)
  const r = await p.evaluate(() => {
    const svg = document.querySelector('#mapsvg')
    return {
      pins: svg.querySelectorAll('#layerPins .map-pin').length,
      labels: [...svg.querySelectorAll('#layerLabels text')].map((t) => t.textContent),
      viewW: Number(svg.getAttribute('viewBox').split(' ')[2]),
    }
  })
  ok(r.pins === 1, `单点聚焦：图上只有 1 个点（实际 ${r.pins}）`)
  ok(r.labels.length === 1, `单点聚焦：显示中文名「${r.labels.join('/')}」`)
  ok(r.viewW < 600, `单点聚焦：视图已放大（viewBox 宽 ${r.viewW}）`)
  await p.close()
}

await topLevel()
await inIframe()
await chain()
await backendOnly()
await focusedPin()

console.log(log.join('\n'))
console.log(failed ? `\n${failed} FAILED` : '\nALL CHECKS PASSED')
await browser.close()
process.exit(failed ? 1 : 0)
