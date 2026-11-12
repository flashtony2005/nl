"""微信开发者工具 CLI 包装器：先自动同步端口，再转调 cli.bat。

背景（踩过的坑）：
    CLI 读 `User Data/<hash>/Default/.cli` 里的数字当 IDE 服务端口。
    这个值经常和实际监听端口对不上（IDE 重启后端口会变，.cli 可能是旧值或差一位），
    一旦不一致就报 "IDE service port disabled" —— 错误文案完全误导，
    看着像「服务端口没开」，实际是端口号写错了。

用法：
    python scripts/devtools_cli.py islogin
    python scripts/devtools_cli.py open --project F:\\project\\zzty\\zzty-mini
    python scripts/devtools_cli.py auto --project ... --auto-port 9420   # 【已知不可用】--auto-port 自动指定端口实测不生效，别再照抄
    python scripts/devtools_cli.py --sync-only      # 只同步端口

端口会自动探测（枚举 IDE 窗口 -> 取 pid -> 找该 pid 的 127.0.0.1 监听端口），
不需要手工维护。
"""
import ctypes
import ctypes.wintypes as wt
import io
import os
import subprocess
import sys
import urllib.error
import urllib.request

CLI = r"D:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat"
USER_DATA = os.path.expandvars(
    r"%LOCALAPPDATA%\微信开发者工具\User Data"
)
WINDOW_TITLES = ("WeChat Web Devtools", "微信开发者工具")
# 进程路径里一定含这段；窗口标题不可靠（无边框版主窗口标题是空的）
EXE_MARK = "微信web开发者工具"


def proc_path(pid):
    """用 QueryFullProcessImageNameW 拿进程 exe 路径（不依赖 tasklist 的中文编码）。"""
    k32 = ctypes.windll.kernel32
    h = k32.OpenProcess(0x1000, False, pid)  # PROCESS_QUERY_LIMITED_INFORMATION
    if not h:
        return ""
    try:
        buf = ctypes.create_unicode_buffer(1024)
        size = wt.DWORD(1024)
        ok = k32.QueryFullProcessImageNameW(h, 0, buf, ctypes.byref(size))
        return buf.value if ok else ""
    finally:
        k32.CloseHandle(h)


def ide_pids():
    """枚举顶层可见窗口，找出开发者工具的进程号（可能有多个，取主窗口那个）。

    只按标题匹配会漏：2.02+ 的无边框主窗口标题为空，但进程 exe 路径是稳定的。
    """
    user32 = ctypes.windll.user32
    found = []
    cache = {}

    @ctypes.WINFUNCTYPE(ctypes.c_bool, wt.HWND, wt.LPARAM)
    def cb(hwnd, _):
        if not user32.IsWindowVisible(hwnd):
            return True
        rect = wt.RECT()
        user32.GetWindowRect(hwnd, ctypes.byref(rect))
        if rect.right - rect.left <= 400 or rect.bottom - rect.top <= 300:
            return True  # 过滤太小的窗口（弹窗/浮层）
        buf = ctypes.create_unicode_buffer(512)
        user32.GetWindowTextW(hwnd, buf, 512)
        title = buf.value
        pid = wt.DWORD()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
        p = pid.value
        if p not in cache:
            cache[p] = proc_path(p)
        if any(t in title for t in WINDOW_TITLES) or EXE_MARK in cache[p]:
            found.append((p, title or "(无标题)"))
        return True

    user32.EnumWindows(cb, 0)
    return found


def listening_by_pid():
    """netstat 一次，返回 {pid: [127.0.0.1 监听端口]}。"""
    out = subprocess.run(
        ["netstat", "-ano"], capture_output=True, text=True, encoding="gbk", errors="ignore"
    ).stdout
    by_pid = {}
    for line in out.splitlines():
        if "LISTENING" not in line:
            continue
        parts = line.split()
        if len(parts) < 5:
            continue
        local, pid_s = parts[1], parts[-1]
        if not local.startswith("127.0.0.1:") or not pid_s.isdigit():
            continue
        try:
            port = int(local.rsplit(":", 1)[1])
        except ValueError:
            continue
        by_pid.setdefault(int(pid_s), set()).add(port)
    return {p: sorted(v) for p, v in by_pid.items()}


def listen_ports(pid):
    return listening_by_pid().get(pid, [])


def ide_by_ports():
    """窗口被隐藏/最小化时，按「进程路径 + Express 服务端口」反查 IDE pid。

    IDE 主窗口可能被 CLI 隐藏，只看可见窗口会漏判；但服务端口一直都在。
    """
    for pid, ports in listening_by_pid().items():
        if len(ports) < 2 or EXE_MARK not in proc_path(pid):
            continue
        if any(is_ide_http(p) for p in ports):
            return pid, ports
    return None, []


def is_ide_http(port):
    """IDE 的 CLI/HTTP 服务是 Express，根路径带 `X-Powered-By: Express`。

    同一个 pid 还会监听若干 WebSocket / 内部服务端口（426 / 403），
    靠 `.cli` 里的旧值「猜最近的一个」会选错，直接握手判定最稳。
    """
    try:
        req = urllib.request.Request("http://127.0.0.1:%d/" % port, method="GET")
        with urllib.request.urlopen(req, timeout=1) as r:
            return r.headers.get("X-Powered-By", "").lower() == "express"
    except urllib.error.HTTPError as e:
        return e.headers.get("X-Powered-By", "").lower() == "express"
    except Exception:
        return False


def current_cli_port():
    best = None
    for name in os.listdir(USER_DATA) if os.path.isdir(USER_DATA) else []:
        f = os.path.join(USER_DATA, name, "Default", ".cli")
        if os.path.isfile(f) and (best is None or os.path.getmtime(f) > os.path.getmtime(best)):
            best = f
    if not best:
        return None, None
    try:
        with io.open(best, encoding="utf-8", errors="ignore") as fh:
            return best, int(fh.read().strip() or 0)
    except Exception:
        return best, None


def sync_port(verbose=True):
    pids = ide_pids()
    pid = pids[0][0] if pids else None
    ports = listen_ports(pid) if pid else []
    if not ports:
        pid, ports = ide_by_ports()
    if not ports:
        if verbose:
            print("[x] 没找到运行中的开发者工具（窗口和服务端口都没有），先把 IDE 打开")
        return None

    cli_file, old = current_cli_port()
    if not cli_file:
        if verbose:
            print("[x] 找不到 .cli 文件，IDE 是否从未启动过 CLI？")
        return None

    # 先握手确认哪个是 Express 的 IDE HTTP 服务；都不像时再退回旧值近似猜测
    express = [p for p in ports if is_ide_http(p)]
    if express:
        port = express[0]
    elif old:
        port = min(ports, key=lambda p: abs(p - old))
    else:
        port = ports[0]

    if old != port:
        with io.open(cli_file, "w", encoding="utf-8", newline="") as fh:
            fh.write(str(port))
        if verbose:
            print(f"[*] .cli {old} -> {port}（pid {pid} 实际监听）")
    elif verbose:
        print(f"[*] .cli 已是 {port}，无需改动")
    return port


def main():
    args = sys.argv[1:]
    port = sync_port()
    if "--sync-only" in args:
        return 0 if port else 1
    if not port:
        # IDE 没开时也得能执行：`cli open` 自己会把 IDE 拉起来并写对端口，
        # 这里提前 return 反而把唯一能救场的命令挡住了。
        print("[!] 端口未同步，继续执行（IDE 未运行时 CLI 会自行拉起）")
    if not args:
        print(__doc__)
        return 0

    cmd = [CLI] + args
    proc = subprocess.run(cmd, text=True, encoding="utf-8", errors="replace")
    return proc.returncode


if __name__ == "__main__":
    sys.exit(main())
