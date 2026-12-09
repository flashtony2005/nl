import sys, os, struct

def read_uint32(data, pos):
    return struct.unpack_from(">I", data, pos)[0]

def unpack(path, outdir):
    data = open(path, "rb").read()
    assert data[0] == 0xBE, f"bad magic {data[0]:#x}"
    # wxapkg v1: 1 magic + 4 unknown + 4 index_len + 4 data_len + 4 reserved
    pos = 14
    file_count = read_uint32(data, pos); pos += 4
    entries = []
    for _ in range(file_count):
        name_len = read_uint32(data, pos); pos += 4
        name = data[pos:pos+name_len].decode("utf-8", "replace"); pos += name_len
        offset = read_uint32(data, pos); pos += 4
        size = read_uint32(data, pos); pos += 4
        entries.append((name, offset, size))
    os.makedirs(outdir, exist_ok=True)
    print(f"{os.path.basename(path)}: {file_count} files -> {outdir}")
    for name, offset, size in entries:
        content = data[offset:offset+size]
        dest = os.path.join(outdir, name.lstrip("/"))
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "wb") as f:
            f.write(content)
    return entries

if __name__ == "__main__":
    for path in sys.argv[1:]:
        base = os.path.basename(path).replace(".wxapkg.dec", "").replace(".wxapkg", "")
        unpack(path, os.path.join(os.path.dirname(path), "unpacked", base))
