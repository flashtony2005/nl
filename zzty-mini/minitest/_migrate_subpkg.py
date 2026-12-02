# -*- coding: utf-8 -*-
# zzty-mini 分包瘦身迁移脚本（P0）
# 1) 16 个详情/列表页 + my 页移入 pkg/ 分包；wxParse 移入 pkg
# 2) data 图拆分：主包留 slot/a_home_slot/venue(在用)，其余入 pkg/images/data
# 3) 照片统一转 webp，删除原图
# 4) 全项目引用重写 + cms.db 富文本路径重写
# 5) app.json 改为 主包4页 + subPackages
import os, re, shutil, sqlite3, json, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

MOVED_PAGES = [
    'course/detail', 'site/index', 'site/detail', 'site/info',
    'train/index', 'train/detail', 'study/index', 'study/detail',
    'event/index', 'event/detail', 'partner/index', 'partner/detail',
    'goods/detail', 'company/detail', 'channels/index', 'channels/detail',
    'my',
]
EXTS = ('.js', '.wxml', '.wxss', '.json')

# ---------- 1. 移动 ----------
moved_files = []
for p in MOVED_PAGES:
    src = os.path.join('pages', *p.split('/'))
    dst = os.path.join('pkg', 'pages', *p.split('/'))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.isdir(src):
        shutil.move(src, dst)
        for dp, _, fns in os.walk(dst):
            for fn in fns:
                moved_files.append(os.path.join(dp, fn))
    else:
        for fn in glob.glob(src + '.*'):
            d = os.path.join(dst + os.path.splitext(fn)[1])
            shutil.move(fn, d)
            moved_files.append(d)

# wxParse 整体入分包
if os.path.isdir('wxParse'):
    shutil.move('wxParse', os.path.join('pkg', 'wxParse'))

# data 图拆分
PKG_DATA = {'a_teambuilding_1', 'a_tutorial_3', 'buddy_tennis', 'gear_1',
            'honors_cert1', 'venue_y3'}
for f in os.listdir('images/data'):
    name, ext = os.path.splitext(f)
    if name.startswith(('fac_', 'poster_')) or name in PKG_DATA:
        os.makedirs('pkg/images/data', exist_ok=True)
        shutil.move(os.path.join('images/data', f), os.path.join('pkg/images/data', f))

# ---------- 2. 分包文件内相对路径改写 ----------
def sub_text(t):
    t = re.sub(r'\.\./\.\./images/data/', '/pkg/images/data/', t)
    t = re.sub(r'\.\./\.\./images/', '/images/', t)
    t = re.sub(r'\.\./\.\./utils/', '../../../utils/', t)
    t = re.sub(r'\.\./\.\./api/', '../../../api/', t)
    t = re.sub(r'\.\./\.\./config/', '../../../config/', t)
    t = re.sub(r'\.\./\.\./cmpts/', '/cmpts/', t)
    t = re.sub(r'\.\./\.\./pages/', '/pkg/pages/', t)
    return t

n_sub = 0
for dp, _, fns in os.walk('pkg'):
    for fn in fns:
        if fn.endswith(EXTS):
            p = os.path.join(dp, fn)
            t = open(p, encoding='utf-8', errors='ignore').read()
            nt = sub_text(t)
            if nt != t:
                open(p, 'w', encoding='utf-8', newline='').write(nt); n_sub += 1

# ---------- 3. webp 转换（照片类） ----------
from PIL import Image
conv_map = {}  # 旧完整路径 -> 新完整路径
def to_webp(relpath, q=60):
    if not os.path.exists(relpath): return
    if relpath.lower().endswith('.webp'): return
    im = Image.open(relpath)
    has_alpha = im.mode in ('RGBA', 'LA')
    new = os.path.splitext(relpath)[0] + '.webp'
    kw = dict(quality=q, method=4)
    if has_alpha:
        kw['lossless'] = False
    im.save(new, 'WEBP', **kw)
    os.remove(relpath)
    conv_map[relpath.replace('\\', '/')] = new.replace('\\', '/')

for f in os.listdir('images/online'):
    if f.lower().endswith('.jpg') or f.lower().endswith('.jpeg'):
        to_webp('images/online/' + f, 60)
for f in os.listdir('images/data'):
    if f.lower().endswith(('.jpg', '.jpeg', '.png')):
        # 主包 slot 图 png 有必要保真? 均为照片，统一 q60
        to_webp('images/data/' + f, 60)
if os.path.isdir('pkg/images/data'):
    for f in os.listdir('pkg/images/data'):
        if f.lower().endswith(('.jpg', '.jpeg', '.png')):
            to_webp('pkg/images/data/' + f, 62)

# ---------- 4. 全项目引用重写 ----------
moved_tok = [p for p in MOVED_PAGES]
tok_re = re.compile(r'(?<![\w/])pages/(' + '|'.join(re.escape(p) for p in moved_tok) + r')(?![\w-])')

def main_text(t):
    t = tok_re.sub(r'pkg/pages/\1', t)
    for old, new in conv_map.items():
        t = t.replace(old, new)
    return t

n_main = 0
for dp, dirs, fns in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in ('node_modules', '.git', 'minitest')]
    for fn in fns:
        if not fn.endswith(EXTS): continue
        p = os.path.join(dp, fn)
        rel = p.replace('\\', '/')
        if rel.startswith('./pkg/'): continue
        t = open(p, encoding='utf-8', errors='ignore').read()
        nt = main_text(t)
        if nt != t:
            open(p, 'w', encoding='utf-8', newline='').write(nt); n_main += 1

# ---------- 5. app.json ----------
app = json.load(open('app.json', encoding='utf-8'))
app['pages'] = ['pages/index/index', 'pages/site/list', 'pages/course/index', 'pages/card/index']
app['subPackages'] = [{'root': 'pkg', 'pages': ['pages/' + p for p in MOVED_PAGES]}]
json.dump(app, open('app.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

# ---------- 6. DB 富文本路径 ----------
def db_fix(path):
    con = sqlite3.connect(path)
    tabs = [r[0] for r in con.execute("select name from sqlite_master where type='table'")]
    total = 0
    for tab in tabs:
        cols = [c[1] for c in con.execute(f'pragma table_info({tab})')]
        for col in cols:
            try:
                rows = con.execute(f'select rowid, {col} from {tab}').fetchall()
            except sqlite3.Error:
                continue
            for rid, v in rows:
                if not isinstance(v, str) or '/images/data/' not in v:
                    continue
                nv = v
                for old, new in conv_map.items():
                    nv = nv.replace(old, new)
                if nv != v:
                    con.execute(f'update {tab} set {col}=? where rowid=?', (nv, rid)); total += 1
    con.commit(); con.close()
    return total

d1 = db_fix('F:/project/zzty/rust/server/cms.db')
print(f"moved files: {len(moved_files)}, sub files rewritten: {n_sub}, main files rewritten: {n_main}, conv: {len(conv_map)}, db rows: {d1}")
