# Seal faces from Chongxi Seal (崇羲篆體, © Academia Sinica) glyph outlines, laid out as carved seals.
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
F = TTFont('/tmp/font/c2/崇羲篆体.otf'); gs = F.getGlyphSet(); cmap = F.getBestCmap()
def glyph(ch):
    n = cmap[ord(ch)]; bp = BoundsPen(gs); gs[n].draw(bp); sp = SVGPathPen(gs); gs[n].draw(sp)
    return sp.getCommands(), bp.bounds
def cells(text):
    # traditional order: right column first, top to bottom
    n = len(text)
    if n == 4: return [(1,0,2,2),(1,1,2,2),(0,0,2,2),(0,1,2,2)], (1,1)
    if n == 2: return [(0,0,1,2),(0,1,1,2)], (1,1.0)   # stacked, tall seal
    if n == 3: return [(1,0,2,2),(0,0,2,2),(0,1,2,2)], (1,1)
    return [(0,0,1,1)], (1,1)
def seal(text, kind="bai", sid="s", W=200):
    lay, _ = cells(text)
    H = W if len(text) != 2 else int(W*1.55)
    m = W*0.09; gap = W*0.03; out = []
    for (cx, cy, ncol, nrow), ch in zip(lay, text):
        d, (x0, y0, x1, y1) = glyph(ch)
        if len(text) == 3 and cx == 1:   # first char takes the whole right column
            cw = (W-2*m-gap)/2; chh = H-2*m; ox = m+cw+gap; oy = m
        else:
            cw = (W-2*m-gap*(ncol-1))/ncol; chh = (H-2*m-gap*(nrow-1))/nrow
            ox = m + cx*(cw+gap); oy = m + cy*(chh+gap)
        gw, gh = x1-x0, y1-y0
        sx, sy = cw/gw, chh/gh        # seal glyphs stretch to fill their cell, as carvers do
        out.append(f'<path vector-effect="non-scaling-stroke" d="{d}" transform="translate({ox - x0*sx:.2f} {oy + y1*sy:.2f}) scale({sx:.4f} {-sy:.4f})"/>')
    glyphs = "".join(out)
    rough = f'''<filter id="{sid}-r" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="{len(sid)*7}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="{W*0.016:.1f}"/></filter>
<filter id="{sid}-w"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="{len(sid)*13}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  40 0 0 0 -29"/></filter>'''
    if kind == "line":  # Fusion: the same seal drawn as lines of light, crisp and scanned
        pat = f'<pattern id="{sid}-sl" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#fff"/><rect y="2" width="4" height="1" fill="#fff" opacity=".35"/></pattern><mask id="{sid}-m" maskUnits="userSpaceOnUse"><rect width="{W}" height="{H}" fill="url(#{sid}-sl)"/></mask>'
        g2 = glyphs.replace('<path ', '<path vector-effect="non-scaling-stroke" ') if 'vector-effect' not in glyphs else glyphs
        shape = (f'<g mask="url(#{sid}-m)" fill="none" stroke="currentColor" stroke-linejoin="round">'
                 f'<rect x="{W*.03:.1f}" y="{W*.03:.1f}" width="{W*.94:.1f}" height="{H-W*.06:.1f}" stroke-width="{W*.012:.1f}"/>'
                 f'<rect x="{W*.065:.1f}" y="{W*.065:.1f}" width="{W*.87:.1f}" height="{H-W*.13:.1f}" stroke-width="{W*.005:.1f}" opacity=".6"/>'
                 f'<g stroke-width="{W*.009:.1f}" transform="translate({W*.5} {H*.5}) scale(.86) translate({-W*.5} {-H*.5})">{g2}</g>'
                 f'<g transform="translate({W*.5} {H*.5}) scale(.86) translate({-W*.5} {-H*.5})" fill="currentColor" stroke="none" opacity=".12">{glyphs}</g></g>')
        return f'<svg class="seal-svg" viewBox="0 0 {W} {H}" role="img" aria-label="{text}"><defs>{pat}</defs>{shape}</svg>'
    if kind == "bai":   # 白文: characters cut away, red ground
        body = f'''<mask id="{sid}-m" maskUnits="userSpaceOnUse"><rect width="{W}" height="{H}" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="{(W*0.011 if len(text)==4 else W*0.010)*1/1:.1f}" stroke-linejoin="round" filter="url(#{sid}-r)">{glyphs}</g><rect width="{W}" height="{H}" fill="#000" filter="url(#{sid}-w)" opacity=".8"/></mask>'''
        shape = f'<rect x="{W*.015:.1f}" y="{W*.015:.1f}" width="{W*.97:.1f}" height="{H-W*.03:.1f}" rx="{W*.03:.1f}" fill="currentColor" mask="url(#{sid}-m)" filter="url(#{sid}-r)"/>'
    else:               # 朱文: red characters inside a red frame
        body = f'''<mask id="{sid}-m" maskUnits="userSpaceOnUse"><rect width="{W}" height="{H}" fill="#fff"/><rect width="{W}" height="{H}" fill="#000" filter="url(#{sid}-w)" opacity=".8"/></mask>'''
        fw = W*0.045
        shape = f'<g fill="currentColor" mask="url(#{sid}-m)" filter="url(#{sid}-r)"><rect x="{fw/2+W*.02:.1f}" y="{fw/2+W*.02:.1f}" width="{W-fw-W*.04:.1f}" height="{H-fw-W*.04:.1f}" rx="{W*.02:.1f}" fill="none" stroke="currentColor" stroke-width="{fw:.1f}"/><g transform="translate({W*.5} {H*.5}) scale(.9) translate({-W*.5} {-H*.5})">{glyphs}</g></g>'
    return f'<svg class="seal-svg" viewBox="0 0 {W} {H}" role="img" aria-label="{text}"><defs>{rough}{body}</defs>{shape}</svg>'
if __name__ == "__main__":
    items = [("知白守黑","bai","墨"),("觀象","zhu","星"),("臥遊","bai","青绿"),("暗香","zhu","雪"),("格物","bai","融")]
    html = ['<!doctype html><meta charset=utf-8><style>body{margin:0;background:#f3eee2;font-family:serif;display:flex;gap:56px;padding:60px 70px;align-items:flex-end;flex-wrap:wrap}figure{margin:0;text-align:center;color:#b3312a}figure svg{width:120px;height:auto;mix-blend-mode:multiply}figcaption{color:#555;margin-top:14px;font-size:15px;letter-spacing:.2em}</style>']
    for i,(t,k,th) in enumerate(items):
        html.append(f'<figure>{seal(t,k,"s%d"%i)}<figcaption>{th}境 · {t}</figcaption></figure>')
    open('/tmp/seal2/preview.html','w').write("".join(html))
    print("ok")
