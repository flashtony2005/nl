"""一键复现：从原始 V1MMWX 加密包重建解包目录。
用法: python reproduce.py <appid> <raw_dir> <out_dir>
      python reproduce.py wx99b79066e76d74f6 01_raw 03_unpacked_rebuild
依赖: pycryptodome (D:/Programs/Python/Python311/python.exe)
"""
import sys, os, hashlib, struct
from Crypto.Cipher import AES

APPID_EXPECT = "wx99b79066e76d74f6"
EXPECT_FILES = 333


def u32(data, pos):
    return struct.unpack_from(">I", data, pos)[0]


def decrypt(wxid, path):
    data = open(path, "rb").read()
    assert data[:6] == b"V1MMWX", f"not V1MMWX: {path}"
    body = data[6:]
    key = hashlib.pbkdf2_hmac("sha1", wxid.encode("utf-8"), b"saltiest", 1000, 32)
    head = AES.new(key, AES.MODE_CBC, b"the iv: 16 bytes").decrypt(body[:1024])
    xor_key = ord(wxid[-2]) if len(wxid) >= 2 else 0x66
    rest = bytes(b ^ xor_key for b in body[1024:])
    result = head[:1023] + rest
    assert result[0] == 0xBE, f"bad magic after decrypt: {result[0]:#x}"
    return result


def unpack(data, outdir):
    assert data[0] == 0xBE, f"bad magic {data[0]:#x}"
    pos = 14
    count = u32(data, pos); pos += 4
    entries = []
    for _ in range(count):
        nl = u32(data, pos); pos += 4
        name = data[pos:pos + nl].decode("utf-8", "replace"); pos += nl
        off = u32(data, pos); pos += 4
        size = u32(data, pos); pos += 4
        entries.append((name, off, size))
    os.makedirs(outdir, exist_ok=True)
    for name, off, size in entries:
        dest = os.path.join(outdir, name.lstrip("/"))
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "wb") as f:
            f.write(data[off:off + size])
    return entries


def main():
    wxid = sys.argv[1]
    raw_dir = sys.argv[2]
    out_dir = sys.argv[3]
    assert wxid == APPID_EXPECT, f"appid mismatch: {wxid}"
    packs = sorted(f for f in os.listdir(raw_dir) if f.endswith(".wxapkg"))
    assert len(packs) == 3, f"expect 3 wxapkg, got {len(packs)}: {packs}"
    total = 0
    for p in packs:
        dec = decrypt(wxid, os.path.join(raw_dir, p))
        base = p.replace(".wxapkg", "")
        entries = unpack(dec, os.path.join(out_dir, base))
        total += len(entries)
        print(f"[ok] {p}: {len(entries)} files")
    print(f"[total] {total} files")
    assert total == EXPECT_FILES, f"expect {EXPECT_FILES}, got {total}"
    print("[PASS] reproduce OK")


if __name__ == "__main__":
    main()
