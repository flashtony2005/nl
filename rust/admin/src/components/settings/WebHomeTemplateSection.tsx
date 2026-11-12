import { useEffect, useState } from 'react'
import { getToken } from '../../api/client'

/**
 * 官网主页（/site）模板配置。
 *
 * 真源是后端 site_settings 表的 `web_home_template` 键：
 *   GET  /zb/api/v2/site_template  公开读（官网自己也读这个）
 *   POST /zb/api/v2/site_template  管理台写（owner/editor JWT）
 * 后端尚未重建时 health 里没有 `site_template` 能力标记，此处给出明确提示，
 * 不会假装保存成功。
 */
const API = '/zb/api/v2/site_template'
const HEALTH = '/zb/api/v2/health'

const THEMES = [
  { id: 'brand', name: '品牌蓝', color: '#3C6FE3' },
  { id: 'energy', name: '活力橙', color: '#FF6A2C' },
  { id: 'green', name: '清新绿', color: '#0F9D63' },
]

const LAYOUTS = [
  { id: 'classic', name: '经典网格', desc: '四列卡片，均衡稳重' },
  { id: 'magazine', name: '杂志宽幅', desc: '首条大图跨列，编辑感' },
  { id: 'compact', name: '紧凑列表', desc: '左图右文，信息密度高' },
]

const SECTIONS = [
  { key: 'hero', label: '首屏大图' },
  { key: 'menu', label: '功能菜单' },
  { key: 'venue', label: '服务入口' },
  { key: 'ad03', label: '赛事招商' },
  { key: 'course', label: '热销课程' },
  { key: 'construction', label: '场地建设' },
  { key: 'ad04', label: '体育用品' },
  { key: 'event', label: '赛事活动' },
  { key: 'ad11', label: '视频号' },
  { key: 'card', label: '停车福利' },
]

interface Template {
  theme: string
  layout: string
  sections: Record<string, number>
  site: { title: string; tagline: string }
}

const DEFAULT: Template = {
  theme: 'brand',
  layout: 'classic',
  sections: Object.fromEntries(SECTIONS.map((s) => [s.key, 1])),
  site: { title: 'zzty 体育', tagline: '全民健身 · 智慧场馆' },
}

function merge(raw: any): Template {
  return {
    theme: typeof raw?.theme === 'string' ? raw.theme : DEFAULT.theme,
    layout: typeof raw?.layout === 'string' ? raw.layout : DEFAULT.layout,
    sections: { ...DEFAULT.sections, ...(raw?.sections || {}) },
    site: { ...DEFAULT.site, ...(raw?.site || {}) },
  }
}

const box = 'rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-4 mb-4'
const label = 'block text-sm font-medium mb-2'

export function WebHomeTemplateSection() {
  const [tpl, setTpl] = useState<Template>(DEFAULT)
  const [deployed, setDeployed] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let alive = true
    fetch(HEALTH)
      .then((r) => r.json())
      .then((j) => {
        if (!alive) return false
        const ok = !!(j?.data?.site_template)
        setDeployed(ok)
        if (!ok) return null
        return fetch(API).then((r) => r.json())
      })
      .then((j) => {
        if (!alive || !j?.data || !Object.keys(j.data).length) return
        setTpl(merge(j.data))
      })
      .catch(() => { if (alive) setDeployed(false) })
    return () => { alive = false }
  }, [])

  const setField = (k: 'theme' | 'layout', v: string) => setTpl((p) => ({ ...p, [k]: v }))
  const setSection = (k: string, on: boolean) =>
    setTpl((p) => ({ ...p, sections: { ...p.sections, [k]: on ? 1 : 0 } }))
  const setSite = (k: 'title' | 'tagline', v: string) =>
    setTpl((p) => ({ ...p, site: { ...p.site, [k]: v } }))

  const save = async () => {
    const token = getToken()
    if (!token) { setMsg('未检测到登录凭据，请重新登录管理台'); return }
    setBusy(true); setMsg('')
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(tpl),
      })
      const j = await r.json().catch(() => ({}))
      setMsg(r.ok && (j as any)?.ok !== false
        ? '已保存到后台，官网刷新即全站生效 ✓'
        : `保存失败：HTTP ${r.status} ${(j as any)?.error || ''}`)
    } catch (e) {
      setMsg(`保存失败：${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="py-4 max-w-3xl">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-base font-semibold">官网主页模板</h3>
          <p className="text-xs text-zinc-500 mt-1">
            配置 /site 官网主页的主题、版式与功能模块；与移动 H5、小程序共用同一套 /zb/api/v2 真实数据。
          </p>
        </div>
        <a href="/site" target="_blank" rel="noreferrer"
          className="text-xs px-3 py-1.5 rounded border border-zinc-300 dark:border-zinc-600 hover:text-primary">
          打开官网 ↗
        </a>
      </div>

      {deployed === false && (
        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs p-3">
          后端尚未部署 /zb/api/v2/site_template（需本机执行 cargo build 并重启 cms-server）。
          当前官网读取 webdist/template.json 作为站点配置；重建后端后此页即可在线保存。
        </div>
      )}

      <div className={box}>
        <label className={label}>主题配色</label>
        <div className="flex gap-2 flex-wrap">
          {THEMES.map((t) => (
            <button key={t.id} onClick={() => setField('theme', t.id)}
              className={`flex items-center gap-2 text-sm px-3 py-2 rounded-full border transition-colors ${
                tpl.theme === t.id ? 'border-primary text-primary' : 'border-zinc-200 dark:border-zinc-700'
              }`}>
              <span className="w-4 h-4 rounded-full" style={{ background: t.color }} />
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div className={box}>
        <label className={label}>页面版式</label>
        <div className="grid grid-cols-3 gap-2">
          {LAYOUTS.map((l) => (
            <button key={l.id} onClick={() => setField('layout', l.id)}
              className={`text-left p-3 rounded-lg border transition-colors ${
                tpl.layout === l.id ? 'border-primary bg-primary/5' : 'border-zinc-200 dark:border-zinc-700'
              }`}>
              <div className="text-sm font-medium">{l.name}</div>
              <div className="text-[11px] text-zinc-500 mt-1">{l.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className={box}>
        <label className={label}>功能模块（可换功能）</label>
        <div className="grid grid-cols-3 gap-2">
          {SECTIONS.map((s) => (
            <label key={s.key} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
              <input type="checkbox" checked={!!tpl.sections[s.key]}
                onChange={(e) => setSection(s.key, e.target.checked)} />
              {s.label}
            </label>
          ))}
        </div>
      </div>

      <div className={box}>
        <label className={label}>站点信息</label>
        <div className="grid grid-cols-2 gap-3">
          <input value={tpl.site.title} onChange={(e) => setSite('title', e.target.value)}
            placeholder="站点名称"
            className="text-sm px-3 py-2 rounded border border-zinc-200 dark:border-zinc-700 bg-transparent" />
          <input value={tpl.site.tagline} onChange={(e) => setSite('tagline', e.target.value)}
            placeholder="站点标语"
            className="text-sm px-3 py-2 rounded border border-zinc-200 dark:border-zinc-700 bg-transparent" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={save} disabled={busy || deployed === false}
          className="text-sm px-4 py-2 rounded bg-primary text-white disabled:opacity-50">
          {busy ? '保存中…' : '保存到后台'}
        </button>
        <button onClick={() => { setTpl(DEFAULT); setMsg('已重置为默认，记得保存') }}
          className="text-sm px-4 py-2 rounded border border-zinc-300 dark:border-zinc-600">
          恢复默认
        </button>
        {msg && <span className="text-xs text-zinc-600 dark:text-zinc-400">{msg}</span>}
      </div>
    </div>
  )
}
