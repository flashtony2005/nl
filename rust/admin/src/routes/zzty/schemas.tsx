import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@heroui/react'

import {
  createSchemaDraft,
  getSchemaVersion,
  listSchemaVersions,
  listSchemas,
  listUiComponents,
  publishSchema,
  saveSchemaDraft,
} from '../../api/zzty'
import { CmsPageHeader } from '../../components/cms/CmsPageHeader'

/**
 * 描述管理（JSON 描述注册中心）。
 *
 * 左表：每个业务域当前线上版本 / 草稿态 / 内容数 / 待升级数。
 * 右侧：选中版本的 form / view / ui 三套 JSON，可编辑草稿、发布。
 *
 * 设计约定：
 * - 已发布版本只读（发布即冻结），任何修改都要先「建草稿」生成 v(N+1)；
 * - 发布由服务端跑 4 道门禁（组件白名单 / 节点完整性 / $bind 路径 / 最低端版本），
 *   前端不重复校验，只展示服务端返回的拒绝理由；
 * - 老内容绑在旧版本上，发新版不会改写它们（待升级数会涨）。
 */
function SchemasPage() {
  const qc = useQueryClient()
  const [kind, setKind] = useState('')
  const [versionId, setVersionId] = useState('')
  const [formText, setFormText] = useState('')
  const [viewText, setViewText] = useState('')
  const [uiText, setUiText] = useState('')
  const [changelog, setChangelog] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const list = useQuery({ queryKey: ['zzty-schemas'], queryFn: listSchemas })
  const items = list.data?.items ?? []
  const active = useMemo(
    () => items.find((x) => x.kind === kind) ?? items[0],
    [items, kind],
  )
  const activeKind = active?.kind ?? ''

  const versions = useQuery({
    queryKey: ['zzty-schema-versions', activeKind],
    queryFn: () => listSchemaVersions(activeKind),
    enabled: !!activeKind,
  })

  // 默认选草稿（有则选），否则选当前发布版
  const rows = versions.data?.items ?? []
  const picked = useMemo(() => {
    if (!rows.length) return undefined
    return rows.find((v) => v.id === versionId) ?? rows.find((v) => v.status === 'draft') ?? rows[0]
  }, [rows, versionId])

  const detail = useQuery({
    queryKey: ['zzty-schema-version', picked?.id],
    queryFn: () => getSchemaVersion(picked!.id),
    enabled: !!picked?.id,
  })

  const comps = useQuery({ queryKey: ['zzty-ui-components'], queryFn: listUiComponents })

  useEffect(() => {
    const d = detail.data
    if (!d) return
    setFormText(JSON.stringify(d.formSchema ?? {}, null, 2))
    setViewText(JSON.stringify(d.viewSchema ?? {}, null, 2))
    setUiText(JSON.stringify(d.uiSchema ?? {}, null, 2))
    setChangelog(d.changelog || '')
  }, [detail.data])

  const readonly = picked?.status !== 'draft'

  async function run(fn: () => Promise<unknown>, okMsg: string) {
    setBusy(true)
    setMsg('')
    try {
      await fn()
      setMsg(okMsg)
      await qc.invalidateQueries({ queryKey: ['zzty-schemas'] })
      await qc.invalidateQueries({ queryKey: ['zzty-schema-versions', activeKind] })
      await qc.invalidateQueries({ queryKey: ['zzty-schema-version', picked?.id] })
    } catch (e) {
      setMsg(`失败：${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  function parse(text: string, label: string) {
    try {
      return JSON.parse(text)
    } catch {
      throw new Error(`${label} 不是合法 JSON`)
    }
  }

  return (
    <div>
      <CmsPageHeader
        title="描述管理"
        desc="JSON 描述注册中心：字段契约按版本冻结，发布后线上按内容绑定的版本渲染"
        actions={
          <Button variant="ghost" size="sm" onPress={() => void list.refetch()}>
            刷新
          </Button>
        }
      />

      <div className="grid grid-cols-[minmax(280px,340px)_1fr] gap-4">
        {/* 左：业务域列表 */}
        <div className="border border-os-border rounded-lg overflow-hidden bg-os-surface">
          <div className="px-3 py-2 text-[12px] text-os-text-muted border-b border-os-border">
            业务域 {items.length} 个 · 组件 {comps.data?.total ?? 0} 个
          </div>
          <div className="max-h-[70vh] overflow-auto">
            {items.map((it) => {
              const on = it.kind === activeKind
              return (
                <button
                  key={it.kind}
                  onClick={() => {
                    setKind(it.kind)
                    setVersionId('')
                    setMsg('')
                  }}
                  className={`w-full text-left px-3 py-2 border-b border-os-border/60 ${
                    on ? 'bg-os-surface-muted' : 'hover:bg-os-surface-muted/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-os-text-primary">
                      {it.label || it.kind}
                    </span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-os-surface-muted text-os-text-muted">
                      v{it.currentVersion}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-os-text-muted">
                    <span>{it.kind}</span>
                    <span>· 内容 {it.contentCount}</span>
                    {it.pendingUpgrade > 0 && (
                      <span className="text-os-warning">· 待升级 {it.pendingUpgrade}</span>
                    )}
                    {it.hasDraft && <span className="text-os-info">· 有草稿</span>}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* 右：版本与编辑器 */}
        <div className="border border-os-border rounded-lg bg-os-surface min-w-0">
          <div className="px-3 py-2 border-b border-os-border flex items-center gap-2 flex-wrap">
            <span className="text-[13px] font-medium">
              {active?.label || activeKind || '选择业务域'}
            </span>
            {rows.map((v) => (
              <button
                key={v.id}
                onClick={() => setVersionId(v.id)}
                className={`text-[11px] px-2 py-0.5 rounded border ${
                  picked?.id === v.id
                    ? 'border-os-primary text-os-primary'
                    : 'border-os-border text-os-text-muted'
                }`}
              >
                v{v.version} · {v.status === 'draft' ? '草稿' : v.status === 'archived' ? '归档' : '已发布'}
              </button>
            ))}
            <div className="ml-auto flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                isDisabled={busy || !activeKind}
                onPress={() =>
                  void run(async () => {
                    const r = await createSchemaDraft(activeKind)
                    setVersionId(r.id)
                  }, '草稿已就绪')
                }
              >
                建草稿
              </Button>
              <Button
                size="sm"
                variant="primary"
                isDisabled={busy || readonly || !activeKind}
                onPress={() =>
                  void run(
                    () =>
                      saveSchemaDraft(activeKind, {
                        formSchema: parse(formText, 'form'),
                        viewSchema: parse(viewText, 'view'),
                        uiSchema: parse(uiText, 'ui'),
                        changelog,
                      }),
                    '草稿已保存',
                  )
                }
              >
                保存草稿
              </Button>
              <Button
                size="sm"
                variant="primary"
                isDisabled={busy || readonly || !activeKind}
                onPress={() =>
                  void run(() => publishSchema(activeKind), '已发布（老内容仍绑旧版本）')
                }
              >
                发布
              </Button>
            </div>
          </div>

          {msg && (
            <div className="px-3 py-1.5 text-[12px] text-os-text-secondary border-b border-os-border">
              {msg}
            </div>
          )}

          <div className="p-3 space-y-3">
            {readonly && (
              <div className="text-[12px] text-os-text-muted">
                已发布版本只读。要修改请点「建草稿」生成 v{((picked?.version ?? 0) + 1)}。
              </div>
            )}
            {(
              [
                ['录入契约 form_schema', formText, setFormText],
                ['展示布局 view_schema（L1 区块）', viewText, setViewText],
                ['组件布局 ui_schema（L2，Phase 3）', uiText, setUiText],
              ] as const
            ).map(([label, value, setter]) => (
              <div key={label}>
                <div className="text-[12px] text-os-text-secondary mb-1">{label}</div>
                <textarea
                  value={value}
                  readOnly={readonly}
                  onChange={(e) => setter(e.target.value)}
                  rows={label.startsWith('录入') ? 12 : 7}
                  spellCheck={false}
                  className="w-full border border-os-border p-2 text-[11.5px] font-mono bg-os-surface-muted/40"
                />
              </div>
            ))}
            <div>
              <div className="text-[12px] text-os-text-secondary mb-1">变更说明</div>
              <input
                value={changelog}
                readOnly={readonly}
                onChange={(e) => setChangelog(e.target.value)}
                placeholder="如：新增「停车说明」字段"
                className="w-full border border-os-border px-2 py-1.5 text-[12.5px]"
              />
            </div>
            <div className="text-[11px] text-os-text-muted">
              发布门禁：组件白名单 · 节点完整性 · $bind 路径 · 最低端版本（服务端校验）
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/zzty/schemas')({
  component: SchemasPage,
})
