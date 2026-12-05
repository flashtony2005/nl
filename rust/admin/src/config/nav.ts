/**
 * 产品导航配置 —— zzty 体育业务后台
 *
 * 2026-11-09 重构：原先的「左步旅游」导览业务整体退役（marker / route / post
 * 已从库里删除），导航改为 11 个体育业务域 + 分类 / 字段 / 码表三项基础数据。
 *
 * 设计约定：
 * - 菜单由前端持有（本文件），不依赖后端动态下发；
 * - 只有「概览 / 内容 / 分类 / 字段 / 字典」是新增页面，团队与设置沿用既有实现；
 * - 不再声明 perm：权限码矩阵来自旧 CMS 的业务域（content.articles 等），
 *   与 zzty 的 kind 体系对不上，硬套会让菜单在 editor 角色下整组消失。
 *   按钮级控制仍在页面内用 <Auth> 包关键操作。
 */

/** 叶子节点：一个真实页面 */
export interface NavLeaf {
  key: string
  label: string
  path: string
  /** Sidebar ICON_D 的图标名 */
  icon: string
  /** 一句话说明（Home 快捷入口等场景复用） */
  desc?: string
  /** 准入权限码；空 = 登录即可见 */
  perm?: string
}

/** 分组节点：产品 IA 的一级模块 */
export interface NavSection {
  key: string
  label: string
  icon: string
  children: NavLeaf[]
}

export type NavNode = NavLeaf | NavSection

export function isSection(n: NavNode): n is NavSection {
  return 'children' in n
}

/** 产品信息架构 */
export const PRODUCT_NAV: NavNode[] = [
  {
    key: 'overview',
    label: '概览',
    path: '/zzty/overview',
    icon: 'home',
    desc: '内容规模与数据健康度',
  },
  {
    key: 'content',
    label: '内容',
    path: '/zzty/content',
    icon: 'article',
    desc: '11 个业务域共用一张内容表',
  },
  {
    key: 'pipeline',
    label: '发布流水线',
    path: '/zzty/pipeline',
    icon: 'article',
    desc: 'Word/网页素材抽取字段，批量传图，一键入库',
  },
  {
    key: 'simulator',
    label: '模拟器',
    path: '/zzty/simulator',
    icon: 'page',
    desc: '可视化预览小程序，点选元素直接改图改字',
  },
  {
    key: 'categories',
    label: '分类',
    path: '/zzty/categories',
    icon: 'tag',
    desc: '小程序列表页的筛选项',
  },
  {
    key: 'fields',
    label: '字段说明',
    path: '/zzty/fields',
    icon: 'book',
    desc: 'ext_json 里每个键的定义与落库位置',
  },
  {
    key: 'schemas',
    label: '描述管理',
    path: '/zzty/schemas',
    icon: 'page',
    desc: '字段契约的版本、草稿与发布',
  },
  {
    key: 'dict',
    label: '数据字典',
    path: '/zzty/dict',
    icon: 'role',
    desc: '系统码表（只读）',
  },
  {
    key: 'team',
    label: '团队',
    icon: 'shield',
    children: [
      { key: 'users', label: '成员', path: '/team/users', icon: 'users', desc: '成员管理' },
      { key: 'roles', label: '角色', path: '/team/roles', icon: 'shield', desc: '角色与权限' },
      { key: 'audit', label: '审计日志', path: '/team/audit', icon: 'role', desc: '全站写操作留痕' },
    ],
  },
  {
    key: 'settings',
    label: '设置',
    icon: 'settings',
    children: [
      { key: 'settingsGeneral', label: '企业设置', path: '/settings', icon: 'settings', desc: '企业资料与账号设置' },
    ],
  },
]

/** 展开为叶子列表（HorizontalMenuBar / 快捷入口等场景） */
export function flattenNavLeaves(nodes: NavNode[] = PRODUCT_NAV): NavLeaf[] {
  const out: NavLeaf[] = []
  for (const n of nodes) {
    if (isSection(n)) out.push(...flattenNavLeaves(n.children))
    else out.push(n)
  }
  return out
}

/** 按 path 查找导航标签（面包屑等场景），未命中返回 undefined */
export function findNavLabel(path: string): string | undefined {
  for (const leaf of flattenNavLeaves()) {
    if (leaf.path === path) return leaf.label
  }
  return undefined
}

/**
 * 按「准入权限」过滤导航树：has(perm) 为 true 才保留。
 * - 管理员（owner）持全量码 → 看到全部菜单；
 * - 经办者（editor）只持其职责内的码 → 只看到与其相关的菜单；
 * - 分组下所有叶子被过滤光时整组隐藏。
 */
export function filterNavByPerm(
  nodes: NavNode[] = PRODUCT_NAV,
  has: (perm: string) => boolean,
): NavNode[] {
  const keepLeaf = (leaf: NavLeaf) => !leaf.perm || has(leaf.perm)
  return nodes
    .map((n) => {
      if (isSection(n)) {
        const children = n.children.filter(keepLeaf)
        return children.length > 0 ? { ...n, children } : null
      }
      return keepLeaf(n) ? n : null
    })
    .filter((n): n is NavNode => n !== null)
}
