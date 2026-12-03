import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@heroui/react'

import { uploadFile } from '../../api/cms'
import { getArticle, listArticles, saveArticle, type Article } from '../../api/zzty'
import { CmsPageHeader } from '../../components/cms/CmsPageHeader'

/**
 * 可视化模拟器：iframe 套 /H5/?edit=1，点选页面元素 → 右侧属性面板 → 回写 cms.db。
 *
 * 协议：H5 edit.js 通过 postMessage 发 { source:'zzty-h5-edit', type:'select',
 * kind, id, field, label, route }；本页收到后 getArticle 拉全量，改单字段再
 * saveArticle 整对象回写（避免丢 ext / category / 关联），成功后通知 iframe reload。
 *
 * 字段类型：cover/gallery/video/poster 视作媒体（走后台上传），其余视作文本/富文本。
 */
export const Route = createFileRoute('/zzty/simulator')({ component: SimulatorPage })

const H5_BASE = '/H5/'
const MSG = 'zzty-h5-edit'

type Selection = {
  kind: string
  id: string
  field: string
  label: string
  route: string
}

const MEDIA_FIELDS = new Set([
  'cover',
  'gallery',
  'video',
  'poster',
  'featured_image',
  'videoPoster',
])

const ROUTES = [
  { hash: '#/home', label: '首页' },
  { hash: '#/venue', label: '场地预约' },
  { hash: '#/course', label: '课程培训' },
  { hash: '#/event', label: '赛事活动' },
  { hash: '#/card', label: '停车券' },
  { hash: '#/me', label: '我的' },
] as const

const DEVICES = [
  { key: 'phone', label: '手机', width: 390, height: 780 },
  { key: 'tablet', label: '平板', width: 768, height: 900 },
  { key: 'desktop', label: '桌面', width: 1180, height: 900 },
] as const

type DeviceKey = (typeof DEVICES)[number]['key']

function isMediaField(field: string) {
  if (MEDIA_FIELDS.has(field)) return true
  return /image|img|pic|photo|thumb|封面|图片/i.test(field)
}

function SimulatorPage() {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [device, setDevice] = useState<DeviceKey>('phone')
  const [route, setRoute] = useState<string>('#/home')
  const [selection, setSelection] = useState<Selection | null>(null)
  const [article, setArticle] = useState<Article | null>(null)
  const [draft, setDraft] = useState('')
  const [linkDraft, setLinkDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [ready, setReady] = useState(false)

  const activeDevice = DEVICES.find((d) => d.key === device) ?? DEVICES[0]

  const iframeSrc = `${H5_BASE}?edit=1`

  const postToFrame = useCallback((data: Record<string, unknown>) => {
    frameRef.current?.contentWindow?.postMessage({ source: 'zzty-simulator', ...data }, '*')
  }, [])

  const navigateRoute = useCallback((hash: string) => {
    setRoute(hash)
    setSelection(null)
    postToFrame({ type: 'route', route: hash })
  }, [postToFrame])

  // 收到 H5 的编辑事件
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = e.data
      if (!d || d.source !== MSG) return
      if (d.type === 'ready') {
        setReady(true)
        // iframe 首次加载后同步当前路由
        postToFrame({ type: 'route', route })
        return
      }
      if (d.type !== 'select') return
      const sel: Selection = {
        kind: String(d.kind || ''),
        id: String(d.id || ''),
        field: String(d.field || ''),
        label: String(d.label || ''),
        route: String(d.route || '#/home'),
      }
      if (!sel.kind || !sel.id || !sel.field) return
      setSelection(sel)
      setMsg('')
      setArticle(null)
      setDraft('')
      setLinkDraft('')
      setLoading(true)
      getArticle(sel.kind, sel.id)
        .then((a) => {
          setArticle(a)
          const raw = (a as unknown as Record<string, unknown>)[sel.field]
          setDraft(raw == null ? '' : typeof raw === 'string' ? raw : JSON.stringify(raw))
          setLinkDraft(a.link == null ? '' : String(a.link))
        })
        .catch((err: unknown) => {
          setMsg(`读取详情失败：${err instanceof Error ? err.message : String(err)}`)
        })
        .finally(() => setLoading(false))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [postToFrame, route])

  const save = useCallback(async () => {
    if (!selection || !article) return
    setSaving(true)
    setMsg('')
    try {
      // 整对象回写，只改当前字段；剔除只读/派生键，交由后端重新归位。
      const payload = { ...(article as unknown as Record<string, unknown>) }
      delete payload._articleId
      delete payload.id
      delete payload.ext
      delete payload.categories
      delete payload.relations
      payload[selection.field] = draft
      // 跳转 URL（home_slot 等展示位）：始终保留并回写，避免整对象覆盖时丢失
      if (linkDraft !== '' || 'link' in payload) payload.link = linkDraft
      await saveArticle(selection.kind, selection.id, payload)
      setMsg('已保存，正在刷新预览…')
      postToFrame({ type: 'reload' })
    } catch (err) {
      setMsg(`保存失败：${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setSaving(false)
    }
  }, [selection, article, draft, linkDraft, postToFrame])

  const onUpload = useCallback(async (files: FileList | null) => {
    if (!files || !files.length || !selection) return
    setSaving(true)
    setMsg('')
    try {
      const urls: string[] = []
      for (const f of Array.from(files)) {
        const up = await uploadFile(f)
        urls.push(up.url)
      }
      // 图片字段单值替换；gallery 走多选，存成 JSON 字符串供后端解析
      if (selection.field === 'gallery') setDraft(JSON.stringify(urls))
      else setDraft(urls[0] || '')
      setMsg('已上传，点「保存」写入数据库')
    } catch (err) {
      setMsg(`上传失败：${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setSaving(false)
    }
  }, [selection])

  // 轮播批量上传：每张图生成一条 home_slot(slotType=01) 记录，可统一配跳转 URL
  const onBatchUpload = useCallback(async (files: FileList | null) => {
    if (!files || !files.length) return
    setSaving(true)
    setMsg('')
    try {
      const existing = await listArticles('home_slot', { slotType: '01', limit: 200 })
      const used = new Set(
        existing.map((a) => String(a.legacyId || a._articleId || '')).filter(Boolean),
      )
      const stamp = Date.now()
      let added = 0
      for (let i = 0; i < files.length; i++) {
        const up = await uploadFile(files[i])
        // 新 id 取时间戳+序号，确保不与现有 legacyId 冲突
        let nid = `${stamp}${i}`
        while (used.has(nid)) nid = `${stamp}${i}_${Math.floor(Math.random() * 1000)}`
        used.add(nid)
        await saveArticle('home_slot', nid, {
          title: `轮播图 ${added + 1}`,
          slotType: '01',
          cover: up.url,
          gallery: [up.url],
          link: linkDraft || '',
          status: 'published',
          channel: 'home',
          sortOrder: 100 + added,
        })
        added++
      }
      setMsg(`已新增 ${added} 张轮播图（跳转：${linkDraft || '未设置'}），正在刷新预览…`)
      postToFrame({ type: 'reload' })
    } catch (err) {
      setMsg(`批量上传失败：${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setSaving(false)
    }
  }, [linkDraft, postToFrame])

  const media = selection ? isMediaField(selection.field) : false
  const isBanner =
    selection?.kind === 'home_slot' && article?.slotType === '01'

  return (
    <div className="p-1 md:p-2">
      <CmsPageHeader
        title="可视化模拟器"
        desc="在手机外壳里点选图片或文字，右侧直接改，保存即写入 cms.db"
      />

      <div className="flex items-center gap-2 mb-3 flex-wrap text-[12px]">
        <span className="text-gray-500">设备</span>
        {DEVICES.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => setDevice(d.key)}
            className={`px-2.5 py-1 border ${
              device === d.key ? 'border-os-text-primary bg-os-surface' : 'border-os-border'
            }`}
          >
            {d.label}
          </button>
        ))}
        <span className="ml-3 text-gray-500">页面</span>
        {ROUTES.map((r) => (
          <button
            key={r.hash}
            type="button"
            onClick={() => navigateRoute(r.hash)}
            className={`px-2.5 py-1 border ${
              route === r.hash ? 'border-os-text-primary bg-os-surface' : 'border-os-border'
            }`}
          >
            {r.label}
          </button>
        ))}
        <Button size="sm" variant="ghost" onPress={() => navigateRoute('#/home')}>
          重置
        </Button>
        <span className={`ml-auto ${ready ? 'text-green-700' : 'text-gray-400'}`}>
          {ready ? '预览已连接' : '预览加载中…'}
        </span>
      </div>

      <div className="flex gap-4 items-start flex-wrap">
        {/* 手机外壳 */}
        <div
          className="relative border border-os-border bg-white overflow-hidden"
          style={{
            width: activeDevice.width,
            height: activeDevice.height,
            maxWidth: '100%',
            borderRadius: device === 'phone' ? 28 : 8,
            boxShadow: '0 8px 32px rgba(0,0,0,.12)',
            flex: '0 0 auto',
          }}
        >
          {device === 'phone' && (
            <div
              style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 24,
                background: '#fff', zIndex: 40, borderBottom: '1px solid #eee',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, color: '#999',
              }}
            >
              真珠体育 · 小程序预览
            </div>
          )}
          <iframe
            ref={frameRef}
            title="H5 小程序模拟器"
            src={iframeSrc}
            style={{
              width: '100%',
              height: '100%',
              border: 0,
              paddingTop: device === 'phone' ? 24 : 0,
              display: 'block',
            }}
          />
        </div>

        {/* 属性面板 */}
        <div className="flex-1 min-w-[280px] border border-os-border p-4 bg-white">
          <div className="text-[13px] font-medium mb-3">属性面板</div>
          {!selection && (
            <div className="text-[12.5px] text-gray-500 leading-relaxed">
              点左侧预览里的<span className="text-orange-600">橙色虚线框</span>元素，
              这里会显示对应字段，改完保存即可写回数据库。
              <div className="mt-3 text-[11.5px] text-gray-400">
                支持：首页轮播 / 八宫格 / 推荐卡 / 广告图 / 课程 / 视频，
                以及课程、场地、赛事、公司详情页的标题、封面、简介、正文。
              </div>
            </div>
          )}

          {selection && (
            <div className="space-y-3">
              <div className="text-[11.5px] text-gray-400">
                {selection.kind} / {selection.id} · {selection.label}
              </div>
              <div>
                <div className="text-[12px] mb-1">字段：{selection.field}</div>
                {loading && <div className="text-[12px] text-gray-500">读取中…</div>}
                {!loading && media && (
                  <div className="space-y-2">
                    {draft && !selection.field.includes('video') && (
                      <img
                        src={draft.startsWith('/uploads/') ? draft : draft}
                        alt="当前图片"
                        style={{ maxWidth: '100%', maxHeight: 160, border: '1px solid #eee' }}
                      />
                    )}
                    <input
                      type="file"
                      accept={selection.field.includes('video') ? 'video/*' : 'image/*'}
                      multiple={selection.field === 'gallery'}
                      onChange={(e) => void onUpload(e.target.files)}
                      className="text-[12px]"
                    />
                    <div className="text-[11px] text-gray-400">
                      上传走后台 /api/upload，写入前需点保存
                    </div>
                  </div>
                )}
                {!loading && !media && (
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    rows={selection.field === 'content' ? 10 : 4}
                    className="w-full border border-os-border p-2 text-[12.5px] font-mono"
                  />
                )}

                {/* 跳转 URL 关联：展示位/链接类字段通用 */}
                {!loading && (
                  <div className="pt-2 border-t border-os-border mt-2">
                    <div className="text-[12px] mb-1">跳转 URL 关联（link）</div>
                    <input
                      type="text"
                      value={linkDraft}
                      onChange={(e) => setLinkDraft(e.target.value)}
                      placeholder="/pkg/pages/goods/detail?id=1 或 https://… 或 电话"
                      className="w-full border border-os-border p-2 text-[12px] font-mono"
                    />
                    <div className="text-[11px] text-gray-400 mt-1">
                      支持：包内页面路径 / 外链 http(s) / 电话号码；留空则不跳转
                    </div>
                  </div>
                )}

                {/* 轮播专属：一次传多张，统一配上面的跳转 URL */}
                {!loading && isBanner && (
                  <div className="pt-2 border-t border-os-border mt-2 bg-blue-50 p-2">
                    <div className="text-[12px] mb-1 font-medium text-blue-800">
                      轮播批量上传
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => void onBatchUpload(e.target.files)}
                      className="text-[12px] w-full"
                    />
                    <div className="text-[11px] text-blue-700 mt-1">
                      选多张图会新增多条轮播记录，每张都套用上面的跳转 URL。新增后立即刷新预览。
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  className="at-btn-primary"
                  isDisabled={saving}
                  onPress={() => void save()}
                >
                  {saving ? '处理中…' : '保存并刷新预览'}
                </Button>
                <Button size="sm" variant="ghost" onPress={() => postToFrame({ type: 'clear' })}>
                  取消选中
                </Button>
              </div>

              {msg && <div className="text-[12px] text-orange-700">{msg}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
