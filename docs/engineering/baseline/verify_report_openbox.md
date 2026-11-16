# zzty CMS 开箱验收报告

- 时间：2026-11-16T18:16:44
- API：http://127.0.0.1:18088
- SITE：http://127.0.0.1:15188
- 种子库：F:\project\zzty\dist-release\shadow-verify\zzty-cms-20261116\server\cms.db
- 结论：**PASS（16/16）**

| 检查项 | 结果 | 详情 |
|---|---|---|
| 服务就绪（API + 站点） | PASS |  |
| 健康探针 /healthz | PASS | status=200 |
| 健康探针 /zb/api/v2/health | PASS | status=200 |
| R3 注册表自检 | PASS | kinds=12 degraded=False |
| 只读端点 /zb/api/v2/kinds | PASS | status=200 items=12 |
| 只读端点 /zb/api/v2/site_template | PASS | status=200 items=4 |
| 只读端点 /zb/api/v2/course?limit=5 | PASS | status=200 items=3 |
| 只读端点 /zb/api/v2/venue?limit=5 | PASS | status=200 items=2 |
| 只读端点 /zb/api/v2/event?limit=5 | PASS | status=200 items=1 |
| 只读端点 /zb/api/v2/dict/kcyylx | PASS | status=200 items=3 |
| 种子库内置（cms.db） | PASS | 文章 52 / 分类 34 / 字典 139 / 站点 13 |
| 素材真实可达（抽样） | PASS | 16/16 真图 |
| 默认账号可登录（owner/demo1234） | PASS | status=200 token=yes |
| 页面可打开 官网 /site | PASS | status=200 bytes=5075 |
| 页面可打开 移动站 /H5 | PASS | status=200 bytes=2846 |
| 页面可打开 后台 /zzty/overview | PASS | status=200 bytes=1508 |

## 内置数据量

| 指标 | 数量 |
|---|---|
| articles_published | 52 |
| articles_total | 56 |
| categories | 34 |
| dictionary | 139 |
| content_types | 12 |
| site_settings | 13 |

## 四端地址

- 后台：http://127.0.0.1:15188/zzty/overview
- 官网：http://127.0.0.1:15188/site
- H5：http://127.0.0.1:15188/H5
- 健康检查：http://127.0.0.1:18088/healthz
