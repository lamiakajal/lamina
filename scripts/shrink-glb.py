"""Makes a .glb lighter for the web: big colour textures go down to 1024 px JPEG. Normal, occlusion and
metal/roughness maps are dropped and the surface is made matte, because the site has no reflections for
a metal surface to show (it would just look black).

Usage: python3 scripts/shrink-glb.py in.glb out.glb
Needs Pillow. Geometry, skeleton and animation are copied untouched.
"""
import io
import json
import struct
import sys

from PIL import Image


def read_glb(path):
    data = open(path, "rb").read()
    jlen, _ = struct.unpack("<II", data[12:20])
    doc = json.loads(data[20:20 + jlen])
    return doc, data[20 + jlen + 8:]


def main(src, dst):
    doc, blob = read_glb(src)
    views = doc["bufferViews"]
    mats = doc["materials"]

    # keep the colour pictures (and small glow maps); everything else is thrown away
    colour, glow, other = set(), set(), set()
    for m in mats:
        pbr = m.setdefault("pbrMetallicRoughness", {})
        t = pbr.get("baseColorTexture")
        if t:
            colour.add(doc["textures"][t["index"]]["source"])
        e = m.get("emissiveTexture")
        if e:
            glow.add(doc["textures"][e["index"]]["source"])
        for holder, key in ((m, "normalTexture"), (m, "occlusionTexture"), (pbr, "metallicRoughnessTexture")):
            t = holder.pop(key, None)
            if t:
                other.add(doc["textures"][t["index"]]["source"])
        pbr["metallicFactor"] = 0.0
        pbr["roughnessFactor"] = max(pbr.get("roughnessFactor", 0.7), 0.6)
    other -= colour | glow
    normal = other

    tiny = io.BytesIO()
    Image.new("RGB", (4, 4), (128, 128, 255)).save(tiny, "PNG")

    replaced = {}
    for i, img in enumerate(doc["images"]):
        v = views[img["bufferView"]]
        raw = blob[v.get("byteOffset", 0): v.get("byteOffset", 0) + v["byteLength"]]
        if i in colour:
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            if max(im.size) > 1024:
                im = im.resize((1024, 1024), Image.LANCZOS)
            out = io.BytesIO()
            im.save(out, "JPEG", quality=85, optimize=True)
            replaced[img["bufferView"]] = out.getvalue()
            img["mimeType"] = "image/jpeg"
        elif i in normal:
            replaced[img["bufferView"]] = tiny.getvalue()

    # write every buffer view again, one after the other, 4-byte aligned
    chunks, offset = [], 0
    for idx, v in enumerate(views):
        body = replaced.get(idx)
        if body is None:
            start = v.get("byteOffset", 0)
            body = blob[start:start + v["byteLength"]]
        pad = (-offset) % 4
        if pad:
            chunks.append(b"\0" * pad)
            offset += pad
        v["byteOffset"] = offset
        v["byteLength"] = len(body)
        chunks.append(body)
        offset += len(body)
    pad = (-offset) % 4
    chunks.append(b"\0" * pad)
    offset += pad
    doc["buffers"] = [{"byteLength": offset}]

    js = json.dumps(doc, separators=(",", ":")).encode()
    js += b" " * ((-len(js)) % 4)
    total = 12 + 8 + len(js) + 8 + offset
    with open(dst, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
        f.write(struct.pack("<II", offset, 0x004E4942))
        for c in chunks:
            f.write(c)
    print(f"{src}: {len(blob) / 1e6:.1f} MB data -> {dst}: {total / 1e6:.1f} MB")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
