# The Proofmap mark: a map opened to three panels, in a 64-unit box. The sheet's outer corners are round, the folds barely.
# `python3 mark.py` prints the three path strings used by AppLogo.vue and icons.py.
from math import hypot

OUTER, FOLD = 5.5, 1.2
GAP = 2.4  # between panels


def rounded(points):
    """A polygon [(x, y, radius)] as a path, each corner cut `radius` along both sides and bent through the corner."""
    d = []
    n = len(points)
    for i, (x, y, r) in enumerate(points):
        ends = []
        for px, py, _ in (points[i - 1], points[(i + 1) % n]):
            t = r / hypot(px - x, py - y)
            ends.append(f'{round(x + (px - x) * t, 2):g} {round(y + (py - y) * t, 2):g}')
        d.append(f'{"L" if i else "M"}{ends[0]}Q{x:g} {y:g} {ends[1]}')
    return ''.join(d) + 'Z'


def panels():
    a, b, c, d = 5, 23, 41, 59
    g = GAP / 2
    hi, lo, h = 9, 17, 38  # top edge at a raised and a lowered fold, panel height
    def panel(x0, y0, x1, y1, r0, r1):
        return rounded([(x0, y0, r0), (x1, y1, r1), (x1, y1 + h, r1), (x0, y0 + h, r0)])
    return [panel(a, lo, b - g, hi, OUTER, FOLD), panel(b + g, hi, c - g, lo, FOLD, FOLD), panel(c + g, lo, d, hi, FOLD, OUTER)]


if __name__ == '__main__':
    print('\n'.join(panels()))
