"""小程序导入/导出校验（替代 bundler 的「no matching export」检查）。

背景：改完 `api/api.js` 之后，页面里 `import { xxx }` 引用的名字如果已经不存在，
微信开发者工具不会在保存时提示，而是运行到那一行才 `undefined is not a function`。
这里在提交前把它们一次性找出来。

同时做语法检查：把 .js 复制成 .mjs 交给 `node --check`，能捕获括号/箭头函数写错。

用法：
    python scripts/verify_mini_imports.py                  # 只扫在册页面 + 被引用组件
    python scripts/verify_mini_imports.py --include-dead   # 额外把死目录里引了已删除 api 导出的坏 import 列为警告
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "zzty-mini"))
fails = []
checks = 0
warnings = []
INCLUDE_DEAD = "--include-dead" in sys.argv


def check(ok, msg):
    global checks
    checks += 1
    if not ok:
        fails.append(msg)


EXPORTS_CACHE = {}


def parse_exports(path):
    if path in EXPORTS_CACHE:
        return EXPORTS_CACHE[path]
    names = set()
    text = open(path, encoding="utf-8").read()
    for m in re.finditer(r"export\s+(?:async\s+)?(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)", text):
        names.add(m.group(1))
    for m in re.finditer(r"export\s*\{([^}]*)\}", text):
        for piece in m.group(1).split(","):
            piece = piece.strip()
            if not piece:
                continue
            names.add(piece.split(" as ")[-1].strip())
    if re.search(r"export\s+default\b", text):
        names.add("default")
    # CJS: module.exports = { a, b: c }
    m = re.search(r"module\.exports\s*=\s*\{([\s\S]*?)\n\};", text)
    if m:
        body = m.group(1)
        for mm in re.finditer(r"([A-Za-z_$][\w$]*)\s*(?:,|:|\n|\})", body):
            names.add(mm.group(1))
    # module.exports.a = ...
    for mm in re.finditer(r"module\.exports\.([A-Za-z_$][\w$]*)\s*=", text):
        names.add(mm.group(1))
    EXPORTS_CACHE[path] = names
    return names


def resolve(spec, from_file):
    if spec.startswith("/"):
        base = os.path.join(ROOT, spec.lstrip("/"))
    else:
        base = os.path.normpath(os.path.join(os.path.dirname(from_file), spec))
    for cand in (base + ".js", base, os.path.join(base, "index.js")):
        if os.path.isfile(cand):
            return cand
    return None


app = json.load(open(os.path.join(ROOT, "app.json"), encoding="utf-8"))
src_files = [os.path.join(ROOT, p + ".js") for p in app["pages"]]
src_files.append(os.path.join(ROOT, "app.js"))

# 组件只扫「被引用得到」的那些：未引用的文件不会进编译，扫它们只会产生噪声
# （仓库里有几个模板残留组件引用了不存在的 helper 目录）。
def comp_dir(path_spec):
    base = os.path.join(ROOT, path_spec.lstrip("/"))
    if os.path.isfile(base + ".json"):
        return base
    return None


seen, queue = set(), []
for p in app["pages"]:
    queue.append(os.path.join(ROOT, p + ".json"))
while queue:
    jp = queue.pop()
    if not os.path.isfile(jp) or jp in seen:
        continue
    seen.add(jp)
    try:
        data = json.load(open(jp, encoding="utf-8"))
    except Exception:
        continue
    for name, spec in (data.get("usingComponents") or {}).items():
        if spec.startswith("plugin://"):
            continue
        d = comp_dir(spec)
        if d and d + ".json" not in seen:
            queue.append(d + ".json")
for jp in sorted(seen):
    js = jp[: -len(".json")] + ".js"
    if os.path.isfile(js) and js not in src_files:
        src_files.append(js)

unreachable = []
for dirpath, _, files in os.walk(os.path.join(ROOT, "cmpts")):
    for f in files:
        if f.endswith(".js"):
            full = os.path.join(dirpath, f)
            if full not in src_files:
                unreachable.append(os.path.relpath(full, ROOT))

print("1) import / require 的导出是否存在")
IMPORT_RE = re.compile(
    r"import\s+(?:([\w$]+)\s*,\s*)?(?:\{([^}]*)\}|\*\s+as\s+([\w$]+)|([\w$]+))\s+from\s+['\"]([^'\"]+)['\"]",
    re.S,
)
REQUIRE_RE = re.compile(r"(?:const|let|var)\s+(?:\{([^}]*)\}|([\w$]+))\s*=\s*require\(\s*['\"]([^'\"]+)['\"]\s*\)", re.S)

for f in src_files:
    text = open(f, encoding="utf-8").read()
    own = os.path.relpath(f, ROOT)

    for m in IMPORT_RE.finditer(text):
        default_name, named, star, bare, spec = m.groups()
        target = resolve(spec, f)
        if not target:
            check(False, f"{own}: 找不到模块 {spec}")
            continue
        exported = parse_exports(target)
        is_cjs = "module.exports" in open(target, encoding="utf-8").read()
        # CJS 模块（module.exports = {...}）经 babel 互操作后，默认导入拿到的就是
        # module.exports 本身，不需要 export default。本仓库 utils/*.js 都是这个模式。
        if (default_name or bare) and not is_cjs and "default" not in exported:
            check(False, f"{own}: 默认导入 {spec}，但该模块没有 export default（CJS 模块可忽略此条）")
        if named:
            for piece in named.split(","):
                piece = piece.strip()
                if not piece:
                    continue
                name = piece.split(" as ")[0].strip()
                check(
                    name in exported,
                    f"{own}: 从 {spec} 导入的 {name} 不存在",
                )

    for m in REQUIRE_RE.finditer(text):
        named, whole, spec = m.groups()
        target = resolve(spec, f)
        if not target:
            check(False, f"{own}: 找不到模块 {spec}")
            continue
        if named:
            exported = parse_exports(target)
            for piece in named.split(","):
                piece = piece.strip()
                if not piece:
                    continue
                name = piece.split(":")[0].strip()
                check(name in exported, f"{own}: 从 {spec} 解构的 {name} 不存在")

# --include-dead：app.json 未注册的死目录 / 散文件也扫一遍。
# 这些文件引了 api/api.js 早已删除的导出（channels/markers/router/hots/article 等），
# 默认不参与编译、原逻辑有意跳过，故只作为警告列出，不计入 fail。
if INCLUDE_DEAD:
    print("1b) 未注册页面 / 死目录的 import（--include-dead，仅警告）")
    dead_files = []
    for dirpath, _, files in os.walk(os.path.join(ROOT, "pages")):
        for fn in files:
            if fn.endswith(".js"):
                full = os.path.join(dirpath, fn)
                if full not in src_files:
                    dead_files.append(full)
    for f in sorted(dead_files):
        text = open(f, encoding="utf-8").read()
        own = os.path.relpath(f, ROOT)
        missing_names = set()
        missing_modules = set()
        for m in IMPORT_RE.finditer(text):
            _default, named, _star, _bare, spec = m.groups()
            target = resolve(spec, f)
            if not target:
                missing_modules.add(spec)
                continue
            if named:
                exported = parse_exports(target)
                for piece in named.split(","):
                    piece = piece.strip()
                    if not piece:
                        continue
                    name = piece.split(" as ")[0].strip()
                    if name not in exported:
                        missing_names.add(name)
        # 按文件聚合成一条警告，正好对应 F16 的「7 个 js 引了已删除的 api 导出」
        if missing_names:
            warnings.append(f"{own}: 引用了 api/api.js 已删除的导出 {sorted(missing_names)}")
        if missing_modules:
            warnings.append(f"{own}: 找不到模块 {sorted(missing_modules)}（死目录残留）")
    print(f"    扫描未注册 js {len(dead_files)} 个，坏 import 文件 {len(warnings)} 个")

print("2) 语法检查（node --check，按 ESM 解析）")
node = shutil.which("node")
if not node:
    check(False, "找不到 node：无法用 node --check 做 .js 语法检查（计为 fail）")
else:
    tmp = tempfile.mkdtemp()
    for f in src_files:
        dst = os.path.join(tmp, "x.mjs")
        shutil.copyfile(f, dst)
        r = subprocess.run([node, "--check", dst], capture_output=True, text=True)
        check(r.returncode == 0, f"{os.path.relpath(f, ROOT)}: 语法错误\n{(r.stderr or '').strip()[:400]}")
    shutil.rmtree(tmp, ignore_errors=True)

print()
if unreachable:
    print(f"（未引用的组件，不参与编译，已跳过 {len(unreachable)} 个：{', '.join(unreachable[:5])}）")
if warnings:
    print(f"--include-dead 警告 {len(warnings)} 条（不计入 fail）：")
    for w in warnings:
        print("  !", w)
print(f"检查项 {checks} 个，问题 {len(fails)} 个")
for f in fails:
    print("  ✗", f)
sys.exit(1 if fails else 0)
