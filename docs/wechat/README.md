# 微信公众号「南岭禅寺」文章抓取与入库

目标：把公众号文章（正文＋图片）落到本站后台，正文图片本地化（不依赖 `mmbiz.qpic.cn`，避免外链失效与防盗链）。

```
docs/wechat/
├─ fetch.py          抓 HTML → 抽正文/图片 → raw/<slug>.json（+ html/ 留档，images/ 落图）
├─ build_entries.py  清洗正文 → 图片上传后台 → entries.json
├─ urls.txt          待抓链接清单（一行一条，# 注释）
├─ inbox/            手工另存的 HTML / TXT 放这里（风控时兜底）
├─ html/ raw/ images/ 产物（可随时删掉重抓）
└─ entries.json      build 的产物，喂给 ../../_recon/import_wechat.py 入库
```

## 一、抓取

```bash
python fetch.py                 # 抓 urls.txt 里所有未抓过的
python fetch.py --url "<文章链接>"
python fetch.py --force         # 重抓
```

抓到会打印：标题 / 正文字数 / 图片数 / slug。

**如果被风控**（微信按 IP 限流，文章详情会 302 到验证码页 `wappoc_appmsgcaptcha`），脚本会明确报
`⛔ BLOCKED`，**不会写出看起来成功的空记录**。此时三条退路：

1. 换个网络或等一会儿（冷却后常自行放行）再跑；
2. 浏览器打开文章 → `Ctrl+S` 存为 html → 放进 `inbox/` → `python fetch.py --local inbox/xxx.html`；
3. 微信客户端打开 → 全文复制 → 存成 `inbox/xxx.txt`（首行当标题，其余按段落入库）。

> 抓取只用标准库；装了 `curl_cffi` 会自动启用浏览器 TLS 指纹（成功率更高）。
> 默认与上一篇间隔 2~4 秒，别把 IP 打急。

## 二、清洗与图片上传

```bash
python build_entries.py            # 需后台在跑（登录 owner 拿令牌）
python build_entries.py --no-upload  # 只清洗不出图（调试）
python build_entries.py --allow-risk # 命中合规红线也生成（会强制 status=draft）
```

- **清洗**：去 `script/style/iframe/视频`、去全部内联 `style` 与微信专属 `class/data-*`，只留 `p/section/h/strong/em/br/ul/li/blockquote/a/img`，清空段与「轻点两下取消赞」等尾巴。
- **合规扫描**：账号、开户行、收款二维码、募捐/筹款链接 —— 命中即跳过（红线：不公示收款信息、不发起网络募捐）。`--allow-risk` 时仍会生成但 `status=draft`。
- **图片**：每张 `POST /api/upload`（multipart 字段 `file`），把正文 `src` 换成 `/uploads/xxx.webp`；首图作为 `cover`。
- **栏目推断**：`重建/工程/修缮` → `nl_rebuild`；`禅七/佛七/共修/念佛/止观/拜忏` → `nl_practice`；`法会/通启/通告/启建/佛讯` → `nl_event`；`经/论/开示/祖师` → `nl_canon`；其余 `nl_article`。生成后可手改 `entries.json` 里的 `kind`。

## 三、入库

```bash
python ../../_recon/import_wechat.py entries.json --dry-run   # 演练
python ../../_recon/import_wechat.py entries.json             # 真跑（走 zzcli publish）
```

`import_wechat.py` 会再扫一遍合规红线、要求 `sourceUrl`、按 `kind` 落库；默认 `published`，`entries.json` 里 risk 命中的条目已标 `draft`。

入库后还需要（脚本未做，人工或后续补）：

- 挂分类：`PUT /zb/api/v2/manage/article-categories/{article_id}` body `{"categories":["nl_event_xx"],"primary":"nl_event_xx"}`；
- 法讯类建议先 `draft`，由住持（owner）核准后再发布——这是本站的既定流程。

## 四、已知限制

- 微信**不提供**公众号文章列表接口：`urls.txt` 只能靠人工/后台导出维护。要批量拿历史文章，只能从公众号后台（图文素材）导出或逐篇复制。
- 抓取到的手工存档 HTML 可能是「微信客户端」渲染版，结构略有差异；`fetch.py --local` 用的是同一套解析器，失败会明确报「没解析出正文」。
- 图片超过 20MB 会被后台拒（`upload.limits.image`）；公众号图片通常 100~500KB，不受影响。
