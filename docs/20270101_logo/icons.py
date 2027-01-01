# Renders Proofmap's icon set into public/: favicon.svg, favicon.ico (16/32/48), favicon-96x96.png, apple-touch-icon.png
# (180, opaque), web-app-manifest-192x192.png / -512x512.png (maskable). The white mark on a near-black tile.
# Run from the repo root: python3 docs/20270101_logo/icons.py
import re
from PIL import Image, ImageDraw
from mark import panels

TILE, MARK, SHADE, SS = '#18181b', '#ffffff', 0.35, 8


def polygon(path):
    """A mark path's points, its corner curves sampled."""
    out = []
    for cmd, nums in re.findall(r'([MLQ])([^MLQZ]+)', path):
        v = [float(n) for n in nums.split()]
        if cmd == 'Q':
            x0, y0 = out[-1]
            cx, cy, x, y = v
            out += [((1-t)**2*x0 + 2*t*(1-t)*cx + t*t*x, (1-t)**2*y0 + 2*t*(1-t)*cy + t*t*y) for t in (i/12 for i in range(1, 13))]
        else:
            out.append((v[0], v[1]))
    return out


def icon(px, scale, radius):
    """`scale`: the mark's share of the tile. `radius`: the tile's corner in 64ths, 0 for a full-bleed square."""
    n = px * SS
    mask = Image.new('L', (n, n), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, n - 1, n - 1), radius * n / 64, fill=255)
    tile = Image.new('RGB', (n, n), TILE)
    draw = ImageDraw.Draw(tile)
    shade = tuple(round(int(TILE[i:i+2], 16) * (1 - SHADE) + 255 * SHADE) for i in (1, 3, 5))
    for path, fill in zip(panels(), (MARK, shade, MARK)):
        draw.polygon([((32 + (x - 32) * scale) * n / 64, (32 + (y - 32) * scale) * n / 64) for x, y in polygon(path)], fill=fill)
    if radius:
        tile.putalpha(mask)
    return tile.resize((px, px), Image.LANCZOS)


a, b, c = panels()
open('public/favicon.svg', 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="{TILE}"/>'
    f'<g fill="{MARK}" transform="translate(32 32) scale(.78) translate(-32 -32)"><path d="{a}"/><path d="{b}" opacity="{SHADE}"/><path d="{c}"/></g></svg>\n')
icon(96, .78, 14).save('public/favicon-96x96.png')
sizes = [icon(s, .84, 14) for s in (16, 32, 48)]
sizes[2].save('public/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)], append_images=sizes[:2])
icon(180, .68, 0).save('public/apple-touch-icon.png')
for s in (192, 512):
    icon(s, .6, 0).save(f'public/web-app-manifest-{s}x{s}.png')
