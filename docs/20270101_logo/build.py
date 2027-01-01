# Draws the logo options page: python3 build.py -> options.html. Marks live in a 64-unit box and use currentColor only.
def trifold(a, b, c, g=1.25):
    return (f'<path opacity="{a}" d="M6 18 {22-g} 10V46L6 54Z"/><path opacity="{b}" d="M{22+g} 10 {42-g} 18V54L{22+g} 46Z"/>'
            f'<path opacity="{c}" d="M{42+g} 18 58 10V46L{42+g} 54Z"/>')
M = [
 ('Trifold', 'A map opened to three panels, the middle one in shade.', trifold(1, .45, 1)),
 ('Route', 'The same map with a path cut through it, crossing each fold.',
  '<mask id="ID"><rect width="64" height="64" fill="#fff"/><path d="M14 42 32 26 50 34" fill="none" stroke="#000" stroke-width="4"/><circle cx="14" cy="42" r="5" fill="#000"/><circle cx="50" cy="34" r="5" fill="#000"/></mask><g mask="url(#ID)">' + trifold(1, .6, 1) + '</g>'),
 ('End of proof', 'An unfolded sheet whose last panel is ∎, the mark that ends a proof.',
  '<path opacity=".3" d="M8 8H31V31H8Z"/><path opacity=".5" d="M33 8H56V31H33Z"/><path opacity=".5" d="M8 33H31V56H8Z"/><path d="M33 33H56V56H33Z"/>'),
 ('Opening corner', 'A square sheet with its last corner still folded over.',
  '<path d="M8 8H56V31L31 56H8Z" opacity=".4"/><path d="M33.5 56V33.5H56Z"/>'),
 ('Laid flat', 'A four-panel map lying on a table, folds catching the light.',
  '<path d="M32 12 46.5 20.5 32 29 17.5 20.5Z" opacity=".45"/><path d="M15.5 21.8 30 30.3 30 47 1.5 30.2Z" opacity="0"/>'
  '<path d="M4 32 17 24.4 31 32.6 18 40.2Z"/><path d="M33 32.6 47 24.4 60 32 46 40.2Z"/><path d="M19 41.4 32 33.8 45 41.4 32 49Z" opacity=".45"/>'),
 ('Folds as steps', 'The top edge and folds of an open map, drawn as linked steps.',
  '<path d="M8 20 24 12 40 20 56 12V44L40 52 24 44 8 52ZM24 12V44M40 20V52" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>'),
]
# Laid flat: one isometric 2x2 sheet, neighbours alternating.
def iso(cx, cy, w=13.4, h=8.2): return f'M{cx} {cy-h} {cx+w} {cy} {cx} {cy+h} {cx-w} {cy}Z'
M[4] = (M[4][0], M[4][1], f'<path d="{iso(32,22.6)}"/><path opacity=".45" d="{iso(17.4,32)}"/><path opacity=".45" d="{iso(46.6,32)}"/><path d="{iso(32,41.4)}"/>')
M.append(('Trifold, highlighted', 'Option 1 with the middle panel in the new highlight blue.', trifold(1, 1, 1).replace('<path opacity="1" d="M23', '<path class="hi" d="M23')))
n = 0
def svg(body, px):
    global n; n += 1
    return f'<svg width="{px}" height="{px}" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">{body.replace("ID", f"m{n}")}</svg>'
def card(i, name, about, body):
    row = lambda: f'<div class="lock">{svg(body,24)}<b>Proofmap</b></div><div class="sizes">{svg(body,32)}{svg(body,16)}</div>'
    return f'<article><div class="big">{svg(body,128)}</div><div class="strip light">{row()}</div><div class="strip dark">{row()}</div><h2>{i}. {name}</h2><p>{about}</p></article>'
open('options.html', 'w').write('''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Proofmap logo options</title><style>
body{margin:0;padding:28px;font:15px/1.5 Geist,system-ui,sans-serif;background:#fff;color:#18181b}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;max-width:1080px;margin:auto}
article{border:1px solid #e4e4e7;border-radius:10px;overflow:hidden;padding-bottom:14px}.hi{fill:#155dfc}.dark .hi{fill:#51a2ff}.big{display:grid;place-items:center;height:190px}.strip{display:flex;align-items:center;justify-content:space-between;padding:12px 16px}.light{border-top:1px solid #e4e4e7}.dark{background:#18181b;color:#fff}
.lock,.sizes{display:flex;align-items:center;gap:8px}.sizes{gap:14px}b{font-weight:600;letter-spacing:-.02em;font-size:16px}h2{font-size:15px;margin:14px 16px 2px}p{margin:0 16px;color:#71717a;font-size:14px}</style><main>''' + ''.join(card(i+1, *m) for i, m in enumerate(M)) + '</main>')
