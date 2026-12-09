import sys, hashlib, os
from Crypto.Cipher import AES

def decrypt(wxid, path, out=None):
    data = open(path, "rb").read()
    if data[:6] != b"V1MMWX":
        print("NOT ENCRYPTED, skip:", path)
        return
    body = data[6:]
    key = hashlib.pbkdf2_hmac("sha1", wxid.encode("utf-8"), b"saltiest", 1000, 32)
    aes = AES.new(key, AES.MODE_CBC, b"the iv: 16 bytes")
    head = aes.decrypt(body[:1024])
    xor_key = ord(wxid[-2]) if len(wxid) >= 2 else 0x66
    rest = bytes(b ^ xor_key for b in body[1024:])
    result = head[:1023] + rest
    if out is None:
        out = path + ".dec"
    open(out, "wb").write(result)
    print(f"{os.path.basename(path)} -> {out} size={len(result)} head={result[:8].hex()} magic={result[0]:#x} xor_key={xor_key:#x}")

if __name__ == "__main__":
    wxid = sys.argv[1]
    for p in sys.argv[2:]:
        decrypt(wxid, p)
