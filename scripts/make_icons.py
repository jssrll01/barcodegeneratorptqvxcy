import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
ICONS = os.path.join(PUBLIC, "icons")

TOP = (11, 107, 99)
BOTTOM = (16, 163, 127)
WHITE = (255, 255, 255)
MINT = (167, 243, 208)
BARS = [(0.27, 0.31), (0.35, 0.37), (0.41, 0.47), (0.51, 0.53), (0.57, 0.61), (0.65, 0.73)]
BAR_Y = (0.30, 0.70)
FRAME_LO, FRAME_HI = 0.17, 0.83
FRAME_T, FRAME_A = 0.04, 0.16
RADIUS = 0.22


def lerp(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def in_rounded(x, y):
    if x < 0 or y < 0 or x > 1 or y > 1:
        return False
    cx = min(max(x, RADIUS), 1 - RADIUS)
    cy = min(max(y, RADIUS), 1 - RADIUS)
    return (x - cx) ** 2 + (y - cy) ** 2 <= RADIUS ** 2


def mark_color(x, y):
    if BAR_Y[0] <= y <= BAR_Y[1]:
        for a, b in BARS:
            if a <= x <= b:
                return WHITE
    if FRAME_LO <= x <= FRAME_HI and FRAME_LO <= y <= FRAME_HI:
        dx = min(x - FRAME_LO, FRAME_HI - x)
        dy = min(y - FRAME_LO, FRAME_HI - y)
        if (dx < FRAME_T and dy < FRAME_A) or (dy < FRAME_T and dx < FRAME_A):
            return MINT
    return None


def tile(x, y, rounded, scale):
    if rounded and not in_rounded(x, y):
        return None
    base = lerp(TOP, BOTTOM, (x + y) / 2)
    mark = mark_color(0.5 + (x - 0.5) / scale, 0.5 + (y - 0.5) / scale)
    return mark or base


def square_sampler(size, rounded, scale):
    return lambda px, py: tile(px / size, py / size, rounded, scale)


def og_sampler(width, height):
    size = height * 0.56
    ox = (width - size) / 2
    oy = (height - size) / 2

    def sample(px, py):
        inside = ox <= px <= ox + size and oy <= py <= oy + size
        found = tile((px - ox) / size, (py - oy) / size, True, 1.0) if inside else None
        return found or lerp((10, 26, 24), (14, 58, 52), px / width)

    return sample


def render(width, height, sampler, samples):
    rows = []
    step = 1.0 / samples
    total = samples * samples
    for py in range(height):
        row = bytearray([0])
        for px in range(width):
            r = g = b = hits = 0.0
            for sy in range(samples):
                for sx in range(samples):
                    c = sampler(px + (sx + 0.5) * step, py + (sy + 0.5) * step)
                    if c is not None:
                        r += c[0]
                        g += c[1]
                        b += c[2]
                        hits += 1
            if hits:
                row += bytes((int(r / hits + 0.5), int(g / hits + 0.5), int(b / hits + 0.5), int(255 * hits / total + 0.5)))
            else:
                row += b"\x00\x00\x00\x00"
        rows.append(bytes(row))
    return rows


def chunk(kind, data):
    body = kind + data
    return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)


def write_png(path, width, height, rows):
    header = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b"")
    with open(path, "wb") as handle:
        handle.write(data)


def svg_source():
    full = 512
    bars = "".join(
        f'<rect x="{a * full:.2f}" y="{BAR_Y[0] * full:.2f}" width="{(b - a) * full:.2f}" height="{(BAR_Y[1] - BAR_Y[0]) * full:.2f}" fill="#ffffff"/>'
        for a, b in BARS
    )
    t = FRAME_T * full
    arm = FRAME_A * full
    lo = FRAME_LO * full
    hi = FRAME_HI * full
    p = t / 2
    corners = [
        (lo + p, lo + arm, lo + p, lo + p, lo + arm, lo + p),
        (hi - arm, lo + p, hi - p, lo + p, hi - p, lo + arm),
        (lo + p, hi - arm, lo + p, hi - p, lo + arm, hi - p),
        (hi - arm, hi - p, hi - p, hi - p, hi - p, hi - arm),
    ]
    paths = "".join(f'<path d="M{c[0]:.2f} {c[1]:.2f}L{c[2]:.2f} {c[3]:.2f}L{c[4]:.2f} {c[5]:.2f}"/>' for c in corners)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Barcoder">'
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b6b63"/><stop offset="1" stop-color="#10a37f"/></linearGradient></defs>'
        f'<rect width="512" height="512" rx="{RADIUS * full:.1f}" fill="url(#g)"/>{bars}'
        f'<g fill="none" stroke="#a7f3d0" stroke-width="{t:.2f}">{paths}</g></svg>'
    )


def main():
    os.makedirs(ICONS, exist_ok=True)
    jobs = [
        ("icon-512.png", 512, 512, square_sampler(512, True, 1.0), 2),
        ("icon-maskable-512.png", 512, 512, square_sampler(512, False, 0.7), 2),
        ("icon-192.png", 192, 192, square_sampler(192, True, 1.0), 3),
        ("apple-touch-icon.png", 180, 180, square_sampler(180, False, 0.86), 3),
        ("favicon-32.png", 32, 32, square_sampler(32, True, 1.0), 4),
        ("favicon-16.png", 16, 16, square_sampler(16, True, 1.0), 4),
    ]
    for name, width, height, sampler, samples in jobs:
        write_png(os.path.join(ICONS, name), width, height, render(width, height, sampler, samples))
        print("wrote", name)
    write_png(os.path.join(PUBLIC, "og-image.png"), 1200, 630, render(1200, 630, og_sampler(1200, 630), 1))
    print("wrote og-image.png")
    for name in ("icon.svg", "favicon.svg"):
        with open(os.path.join(PUBLIC, name), "w", encoding="utf-8") as handle:
            handle.write(svg_source())
        print("wrote", name)


main()
