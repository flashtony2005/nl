"""用 Win32 GDI 直接抓屏（不依赖 Pillow / System.Drawing，绕开 PowerShell 程序集策略）。

用法：
    python scripts/grab_screen.py                 # 抓主屏，输出 backups/screen-now.png
    python scripts/grab_screen.py --hwnd 1130550  # 只抓指定窗口
    python scripts/grab_screen.py --crop 0,0,900,300   # 再裁一块（给菜单栏特写）
"""
import ctypes
import struct
import sys
import os
import zlib
from ctypes import wintypes

user32 = ctypes.windll.user32
gdi32 = ctypes.windll.gdi32

SRCCOPY = 0x00CC0020
DIB_RGB_COLORS = 0


class BITMAPINFOHEADER(ctypes.Structure):
    _fields_ = [
        ("biSize", wintypes.DWORD),
        ("biWidth", ctypes.c_long),
        ("biHeight", ctypes.c_long),
        ("biPlanes", wintypes.WORD),
        ("biBitCount", wintypes.WORD),
        ("biCompression", wintypes.DWORD),
        ("biSizeImage", wintypes.DWORD),
        ("biXPelsPerMeter", ctypes.c_long),
        ("biYPelsPerMeter", ctypes.c_long),
        ("biClrUsed", wintypes.DWORD),
        ("biClrImportant", wintypes.DWORD),
    ]


class BITMAPINFO(ctypes.Structure):
    _fields_ = [("bmiHeader", BITMAPINFOHEADER), ("bmiColors", wintypes.DWORD * 3)]


def grab(hwnd=None):
    if hwnd:
        rect = wintypes.RECT()
        # PrintWindow 之前先取客户区尺寸
        user32.GetWindowRect(hwnd, ctypes.byref(rect))
        left, top = rect.left, rect.top
        w, h = rect.right - rect.left, rect.bottom - rect.top
    else:
        left = top = 0
        w = user32.GetSystemMetrics(0)
        h = user32.GetSystemMetrics(1)

    hdc_screen = user32.GetDC(0)
    hdc_mem = gdi32.CreateCompatibleDC(hdc_screen)
    hbmp = gdi32.CreateCompatibleBitmap(hdc_screen, w, h)
    gdi32.SelectObject(hdc_mem, hbmp)

    if hwnd:
        # 优先 PrintWindow（能抓到被遮挡的窗口），失败再退回屏幕拷贝
        ok = user32.PrintWindow(hwnd, hdc_mem, 2)
        if not ok:
            gdi32.BitBlt(hdc_mem, 0, 0, w, h, hdc_screen, left, top, SRCCOPY)
    else:
        gdi32.BitBlt(hdc_mem, 0, 0, w, h, hdc_screen, 0, 0, SRCCOPY)

    bi = BITMAPINFO()
    bi.bmiHeader.biSize = ctypes.sizeof(BITMAPINFOHEADER)
    bi.bmiHeader.biWidth = w
    bi.bmiHeader.biHeight = -h  # 负值 = 自上而下
    bi.bmiHeader.biPlanes = 1
    bi.bmiHeader.biBitCount = 32
    bi.bmiHeader.biCompression = 0

    buf_size = w * h * 4
    buf = ctypes.create_string_buffer(buf_size)
    got = gdi32.GetDIBits(hdc_mem, hbmp, 0, h, buf, ctypes.byref(bi), DIB_RGB_COLORS)

    gdi32.DeleteObject(hbmp)
    gdi32.DeleteDC(hdc_mem)
    user32.ReleaseDC(0, hdc_screen)

    if got == 0:
        raise RuntimeError("GetDIBits 失败")

    return w, h, buf.raw


def to_png(w, h, raw, path, crop=None):
    """手写最小 PNG 编码（BGRA -> RGB，逐行 filter 0）。"""
    if crop:
        cx, cy, cw, ch = crop
        cw = min(cw, w - cx)
        ch = min(ch, h - cy)
        rows = []
        for y in range(cy, cy + ch):
            off = (y * w + cx) * 4
            rows.append(raw[off:off + cw * 4])
        w, h = cw, ch
        pixels = b"".join(rows)
    else:
        pixels = raw

    stride = w * 4
    scan = b""
    for y in range(h):
        line = pixels[y * stride:(y + 1) * stride]
        # BGRA -> RGB
        rgb = bytearray(w * 3)
        rgb[0::3] = line[2::4]
        rgb[1::3] = line[1::4]
        rgb[2::3] = line[0::4]
        scan += b"\x00" + bytes(rgb)

    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(scan, 6))
    png += chunk(b"IEND", b"")

    with open(path, "wb") as f:
        f.write(png)
    return w, h, len(png)


def main():
    hwnd = None
    crop = None
    out = "backups/screen-now.png"
    args = sys.argv[1:]
    for i, a in enumerate(args):
        if a == "--hwnd":
            hwnd = int(args[i + 1])
        elif a == "--crop":
            crop = tuple(int(x) for x in args[i + 1].split(","))
        elif a == "--out":
            out = args[i + 1]

    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    if hwnd:
        user32.SetForegroundWindow(hwnd)
    w, h, raw = grab(hwnd)
    cw, ch, size = to_png(w, h, raw, out, crop)
    print(f"抓屏成功：{out}  {cw}x{ch}  {size} bytes")


if __name__ == "__main__":
    main()
