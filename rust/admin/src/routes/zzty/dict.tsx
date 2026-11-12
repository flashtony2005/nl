import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { fetchDictCatalogs, fetchDictItems, type DictItem } from '../../api/zzty'
import { CmsDataTable, type CmsColumn } from '../../components/cms/CmsDataTable'
import { CmsPageHeader } from '../../components/cms/CmsPageHeader'
import { CmsToolbar } from '../../components/cms/CmsToolbar'

/**
 * 数据字典（只读）：承接 MySQL `dictionary` 表。
 *
 * 与「分类」的分工：业务筛选项在 category（可增删改、被内容引用），
 * 这里是系统码表（籍贯等），由外部导入、后台只读。
 */
function DictPage() {
  const [code, setCode] = useState('')
  const [kw, setKw] = useState('')

  const catalogs = useQuery({ queryKey: ['zzty-dict'], queryFn: fetchDictCatalogs })
  const list = catalogs.data ?? []
  const active = code || list[0]?.catalog_code || ''

  useEffect(() => {
    if (!code && list[0]) setCode(list[0].catalog_code)
  }, [list, code])

  const items = useQuery({
    queryKey: ['zzty-dict-items', active],
    queryFn: () => fetchDictItems(active),
    enabled: !!active,
  })

  const rows = (items.data ?? []).filter((r) => {
    const q = kw.trim().toLowerCase()
    if (!q) return true
    return (
      String(r.code).toLowerCase().includes(q) || String(r.name).toLowerCase().includes(q)
    )
  })

  const columns: CmsColumn<DictItem>[] = [
    {
      id: 'code',
      header: '编码',
      isRowHeader: true,
      render: (r) => <span className="font-mono text-[12.5px]">{r.code}</span>,
    },
    { id: 'name', header: '名称', render: (r) => r.name },
    {
      id: 'state',
      header: '状态',
      render: (r) => (
        <span className={r.state === 0 ? 'text-gray-400 text-[12px]' : 'text-emerald-600 text-[12px]'}>
          {r.state === 0 ? '停用' : '启用'}
        </span>
      ),
    },
  ]

  return (
    <div className="p-1 md:p-2">
      <CmsPageHeader
        title="数据字典"
        desc="系统码表（只读）。业务筛选项请到「分类」页维护"
      />

      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        {list.map((c) => {
          const on = c.catalog_code === active
          return (
            <button
              key={c.catalog_code}
              type="button"
              onClick={() => setCode(c.catalog_code)}
              className={`at-tab${on ? ' is-on' : ''}`}
              title={c.catalog_code}
            >
              {c.catalog_name || c.catalog_code}
            </button>
          )
        })}
      </div>

      <CmsToolbar searchPlaceholder="搜索编码或名称…" searchValue={kw} onSearchChange={setKw}>
        <span className="text-[11.5px] text-gray-400">
          {active} · {rows.length} 条
        </span>
      </CmsToolbar>

      <CmsDataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => `${r.catalog_code}_${r.code}`}
        isLoading={items.isLoading}
        emptyTitle="这个码表没有条目"
        emptyHint="由导入脚本从 MySQL dictionary 表灌入"
      />
    </div>
  )
}

export const Route = createFileRoute('/zzty/dict')({
  component: DictPage,
})
