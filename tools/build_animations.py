#!/usr/bin/env python3
"""
Builds animated logo intros as self-contained SVG (CSS keyframes, no JS).
Run after build_logos.py:

    python3 tools/build_logos.py && python3 tools/build_animations.py

Outputs logos/<brand>/<brand>-logo-animated[-dark].svg (play once, then hold)
and  logos/<brand>/<brand>-logo-animated-loop.svg (repeats every cycle).
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOGOS = ROOT / "logos"
EASE_OUT = "cubic-bezier(.22,1,.36,1)"
EASE_BACK = "cubic-bezier(.34,1.56,.64,1)"


def inject(svg_text, css, replacements=()):
    for old, new in replacements:
        assert old in svg_text, old
        svg_text = svg_text.replace(old, new, 1)
    return svg_text.replace("</title>\n", f"</title>\n  <style>{css}\n  </style>\n", 1)


# ------------------------------------------------------------------ NexStream
def nexstream_css(loop=False):
    it = "infinite" if loop else "1"
    letters_nex = ["N", "E"]
    letters_stream = ["S", "T", "R", "E2", "A", "M"]
    css = f"""
    #x-strokes, #play, #N, #E, #S, #T, #R, #E2, #A, #M {{ transform-box: fill-box; }}
    @media (prefers-reduced-motion: reduce) {{ * {{ animation: none !important; }} }}
    #x-strokes {{ transform-origin: 50% 50%; animation: ns-x 3.6s {EASE_OUT} {it} both; }}
    #play {{ transform-origin: 40% 50%; animation: ns-play 3.6s {EASE_BACK} {it} both; }}
    #N, #E {{ animation: ns-nex 3.6s {EASE_OUT} {it} both; }}
    #S, #T, #R, #E2, #A, #M {{ animation: ns-stream 3.6s {EASE_OUT} {it} both; }}
    @keyframes ns-x {{ 0% {{ transform: scale(2.2) rotate(-25deg); opacity: 0 }} 6% {{ opacity: 1 }} 20%,100% {{ transform: none }} }}
    @keyframes ns-play {{
      0%,20% {{ transform: scale(0) rotate(-90deg); opacity: 0 }}
      34% {{ transform: scale(1) rotate(0); opacity: 1 }}
      78% {{ transform: scale(1) }} 84% {{ transform: scale(1.18) }} 92%,100% {{ transform: scale(1) }} }}
    @keyframes ns-nex    {{ 0%,26% {{ transform: translateX(60px); opacity: 0 }} 46%,100% {{ transform: none; opacity: 1 }} }}
    @keyframes ns-stream {{ 0%,30% {{ transform: translateX(-70px); opacity: 0 }} 50%,100% {{ transform: none; opacity: 1 }} }}
"""
    for i, l in enumerate(reversed(letters_nex)):
        css += f"    #{l} {{ animation-delay: {i*0.07:.2f}s; }}\n"
    for i, l in enumerate(letters_stream):
        css += f"    #{l} {{ animation-delay: {i*0.06:.2f}s; }}\n"
    return css


# ------------------------------------------------------------------ NexTicket
def nexticket_css(loop=False):
    it = "infinite" if loop else "1"
    css = f"""
    #x-body, #fold-shadow, #ticket-group, #n, #e, #t1, #i, #c, #k, #e2, #t2 {{ transform-box: fill-box; }}
    @media (prefers-reduced-motion: reduce) {{ * {{ animation: none !important; }} }}
    #x-body {{ transform-origin: 50% 60%; animation: nt-x 3.6s {EASE_BACK} {it} both; }}
    #fold-shadow {{ animation: nt-fade 3.6s ease {it} both; }}
    #ticket-group {{ transform-origin: 0% 100%; animation: nt-ticket 3.6s {EASE_BACK} {it} both; }}
    #n, #e, #t1, #i, #c, #k, #e2, #t2 {{ animation: nt-letter 3.6s {EASE_BACK} {it} both; transform-origin: 50% 100%; }}
    @keyframes nt-x {{ 0% {{ transform: scale(0) rotate(-45deg); opacity: 0 }} 3% {{ opacity: 1 }} 18%,100% {{ transform: none }} }}
    @keyframes nt-fade   {{ 0%,20% {{ opacity: 0 }} 28%,100% {{ opacity: 1 }} }}
    @keyframes nt-ticket {{
      0%,18% {{ transform: translate(40px,-90px) rotate(-28deg); opacity: 0 }}
      34% {{ transform: none; opacity: 1 }}
      80% {{ transform: none }} 85% {{ transform: rotate(-7deg) }} 90% {{ transform: rotate(3deg) }} 95%,100% {{ transform: none }} }}
    @keyframes nt-letter {{ 0%,24% {{ transform: translateY(40px) scale(.6); opacity: 0 }} 40%,100% {{ transform: none; opacity: 1 }} }}
"""
    order = ["e", "n", "t1", "i", "c", "k", "e2", "t2"]
    delays = [0.00, 0.07, 0.10, 0.16, 0.22, 0.28, 0.34, 0.40]
    for l, d in zip(order, delays):
        css += f"    #{l} {{ animation-delay: {d:.2f}s; }}\n"
    return css


def main():
    jobs = [
        ("nexstream", "primary", "", nexstream_css, None),
        ("nexstream", "reversed", "-dark", nexstream_css, None),
        ("nexticket", "primary", "", nexticket_css, None),
        ("nexticket", "reversed", "-dark", nexticket_css, None),
    ]
    for brand, src, suffix, css_fn, pre in jobs:
        base = (LOGOS / brand / f"{brand}-logo-{src}.svg").read_text()
        if pre:
            base = pre(base)
        for loop, tag in ((False, ""), (True, "-loop")):
            out = LOGOS / brand / f"{brand}-logo-animated{suffix}{tag}.svg"
            out.write_text(inject(base, css_fn(loop)))
            print("wrote", out.relative_to(ROOT))


if __name__ == "__main__":
    main()
