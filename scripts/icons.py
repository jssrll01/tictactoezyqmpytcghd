import math, struct, zlib

XC, OC, ARM, R, W, GAP = 186, 310, 76, 92, 28, 14
BG = ((33, 27, 48), (12, 12, 16))
XG = ((167, 139, 250), (244, 114, 182))
OG = ((252, 211, 77), (251, 113, 133))

def clamp(v, lo=0.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v

def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

def png(path, n, scale=1.0, rounded=True):
    out = bytearray()
    k = scale * n / 512
    for j in range(n):
        out.append(0)
        py = (j + 0.5) * 512 / n
        v = 256 + (py - 256) / scale
        for i in range(n):
            px = (i + 0.5) * 512 / n
            u = 256 + (px - 256) / scale
            bg = mix(*BG, (px + py) / 1024)
            t = clamp((v - 150) / 212)
            c = bg
            ring = abs(math.hypot(u - OC, v - 256) - R) - W
            c = mix(c, mix(*OG, t), clamp(0.5 - ring * k))
            dx, dy = abs(u - XC), abs(v - 256)
            s = clamp((dx + dy) / 2, 0, ARM)
            d = math.hypot(dx - s, dy - s) - W
            c = mix(c, bg, clamp(0.5 - (d - GAP) * k))
            c = mix(c, mix(*XG, t), clamp(0.5 - d * k))
            alpha = 1.0
            if rounded:
                qx = max(abs(px - 256) - 144, 0)
                qy = max(abs(py - 256) - 144, 0)
                alpha = clamp(0.5 - (math.hypot(qx, qy) - 112) * n / 512)
            out += bytes((round(c[0]), round(c[1]), round(c[2]), round(alpha * 255)))

    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data))

    head = struct.pack('>IIBBBBB', n, n, 8, 6, 0, 0, 0)
    with open('public/icons/' + path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', head) + chunk(b'IDAT', zlib.compress(bytes(out), 9)) + chunk(b'IEND', b''))
    print('made', path)

png('icon-192.png', 192)
png('icon-512.png', 512)
png('maskable-512.png', 512, 0.8, False)
png('apple-touch-icon.png', 180, 0.92, False)
png('favicon.png', 48)

def grad(name, colors, x1, y1, x2, y2):
    a, b = ('#%02x%02x%02x' % c for c in colors)
    return f'<linearGradient id="{name}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'

cross = f'M{XC-ARM} {256-ARM}L{XC+ARM} {256+ARM}M{XC+ARM} {256-ARM}L{XC-ARM} {256+ARM}'
svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>'
       + grad('b', BG, 0, 0, 512, 512) + grad('x', XG, 0, 150, 0, 362) + grad('o', OG, 0, 150, 0, 362)
       + '</defs><rect width="512" height="512" rx="112" fill="url(#b)"/>'
       + f'<circle cx="{OC}" cy="256" r="{R}" fill="none" stroke="url(#o)" stroke-width="{2*W}"/>'
       + f'<path d="{cross}" fill="none" stroke="url(#b)" stroke-width="{2*(W+GAP)}" stroke-linecap="round"/>'
       + f'<path d="{cross}" fill="none" stroke="url(#x)" stroke-width="{2*W}" stroke-linecap="round"/></svg>')
with open('public/icons/favicon.svg', 'w') as f:
    f.write(svg)
