#!/usr/bin/env python3
"""pipeline_extract —— 把 Word/网页素材转成「发布流水线」可粘贴的纯文本。

后端 `POST /zb/api/v2/pipeline/extract` 只吃纯文本/HTML，不引 zip/deflate 依赖。
.docx 是 zip + XML，用标准库在这里预处理即可，不需要 python-docx：

    python scripts/pipeline_extract.py 素材.docx > /tmp/material.txt
    python scripts/pipeline_extract.py 素材.docx --json | python -c "..."

    # 批量：整个目录逐一转换
    python scripts/pipeline_extract.py ./素材目录 --out-dir ./extracted

输出保留段落与列表换行 —— 流水线的标签匹配和列表识别依赖行结构。
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
BLOCK = {W + "p", W + "tr"}
BR = {W + "br", W + "cr"}
TAB = W + "tab"


def docx_text(path: Path) -> str:
    with zipfile.ZipFile(path) as z:
        name = "word/document.xml"
        if name not in z.namelist():
            raise ValueError(f"{path}: 不是有效的 .docx（缺少 {name}）")
        root = ET.fromstring(z.read(name))

    lines: list[str] = []
    for para in root.iter(W + "p"):
        buf: list[str] = []
        for node in para.iter():
            if node.tag == W + "t" and node.text:
                buf.append(node.text)
            elif node.tag in BR:
                buf.append("\n")
            elif node.tag == TAB:
                buf.append("\t")
        text = "".join(buf).strip()
        if text:
            lines.append(text)
    return "\n".join(lines)


def html_text(path: Path) -> str:
    raw = path.read_text(encoding="utf-8", errors="replace")
    raw = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", raw)
    raw = re.sub(r"(?i)<br\s*/?>|</(p|div|li|tr|h[1-6])>", "\n", raw)
    raw = re.sub(r"(?s)<[^>]+>", "", raw)
    text = html.unescape(raw)
    return "\n".join(line.strip() for line in text.splitlines() if line.strip())


def extract(path: Path) -> tuple[str, str]:
    ext = path.suffix.lower()
    if ext == ".docx":
        return docx_text(path), "text"
    if ext in (".html", ".htm", ".xhtml"):
        return html_text(path), "html"
    if ext in (".txt", ".md", ".csv"):
        text = path.read_text(encoding="utf-8", errors="replace")
        return "\n".join(line.strip() for line in text.splitlines() if line.strip()), (
            "html" if ext == ".md" else "text"
        )
    raise ValueError(f"不支持的扩展名 {ext}（支持 .docx/.html/.txt/.md）")


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="Word/网页素材 → 发布流水线纯文本")
    p.add_argument("input", help="文件或目录")
    p.add_argument("--json", action="store_true", help="输出 {text,source,chars} JSON")
    p.add_argument("--out-dir", help="批量模式：写到该目录，文件名改 .txt")
    a = p.parse_args(argv)

    src = Path(a.input)
    files = sorted(src.glob("*")) if src.is_dir() else [src]
    files = [f for f in files if f.suffix.lower() in (".docx", ".html", ".htm", ".txt", ".md")]
    if not files:
        print("没有可转换的文件", file=sys.stderr)
        return 1

    results = []
    for f in files:
        try:
            text, source = extract(f)
        except Exception as e:  # noqa: BLE001 - CLI 工具，错误直接报给人看
            print(f"{f}: {e}", file=sys.stderr)
            continue
        if a.out_dir:
            out = Path(a.out_dir)
            out.mkdir(parents=True, exist_ok=True)
            target = out / (f.stem + ".txt")
            target.write_text(text, encoding="utf-8")
            print(f"{f} -> {target} ({len(text)} chars)")
        else:
            results.append({"file": f.name, "text": text, "source": source,
                            "chars": len(text)})

    if not a.out_dir:
        if a.json:
            print(json.dumps(results if len(results) > 1 else results[0],
                             ensure_ascii=False, indent=2))
        else:
            for r in results:
                print(r["text"])

    print(f"\n转换 {len(results or files)} 个文件", file=sys.stderr)
    return 0 if results else 1


if __name__ == "__main__":
    raise SystemExit(main())
