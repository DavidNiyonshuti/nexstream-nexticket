#!/usr/bin/env python3
"""
Builds every NexStream / NexTicket logo variant as clean, editable SVG.

All letterforms are hand-built vector geometry (no font dependency), so the
files open identically in Figma, Illustrator, Inkscape, Affinity and browsers.
Edit the colour tokens below (or the geometry functions) and re-run:

    python3 tools/build_logos.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "logos"

# ---------------------------------------------------------------- colour tokens
NS = {  # NexStream
    "ink": "#1A1E1F",       # Midnight Ink  — "NEX" + X
    "stream": "#DD4200",    # Stream Orange — "STREAM"
    "play": "#FF5401",      # Live Orange   — play button
    "dark": "#0E0F11",      # Screen Black  — dark backgrounds
    "white": "#FFFFFF",
}
NT = {  # NexTicket
    "ne": "#004B4B",        # Deep Teal     — "ne"
    "x": "#2AE196",         # Pass Mint     — x + ticket
    "shadow": "#11A465",    # Fold Green    — fold shadow on the x
    "ticket": "#0E4B32",    # Forest Green  — "ticket"
    "dark": "#062B22",      # Night Forest  — dark backgrounds
    "white": "#FFFFFF",
}


def svg(view_box, body, title, w=None, h=None):
    vb = view_box.split()
    w = w or vb[2]
    h = h or vb[3]
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view_box}" '
        f'width="{w}" height="{h}" role="img" aria-labelledby="title">\n'
        f'  <title id="title">{title}</title>\n{body}</svg>\n'
    )


# ============================================================== NEXSTREAM
# Letterforms traced from reference/nexstream-original.webp by
# tools/trace_nexstream.py (re-run it if the reference changes).
import json as _json
NS_PATHS = _json.loads((ROOT / "tools" / "nexstream_paths.json").read_text())


def ns_nex(c):
    n, e, _x = NS_PATHS["nex"]
    return f'''  <g id="nex" fill="{c}">
    {_p("N", n)}
    {_p("E", e)}
  </g>
'''


def ns_x(c, uid=None):
    """The X; the white gap around the play button is part of the traced shape."""
    x = NS_PATHS["nex"][2]
    return f'''  <g id="x-mark" fill="{c}">
    {_p("x-strokes", x)}
  </g>
'''


def ns_play(c):
    return "  " + _p("play", NS_PATHS["play"][0], ' fill="%s"' % c) + "\n"


def ns_stream(c):
    ids = ["S", "T", "R", "E2", "A", "M"]
    body = "\n    ".join(_p(i, sh) for i, sh in zip(ids, NS_PATHS["stream"]))
    return f'''  <g id="stream" fill="{c}">
    {body}
  </g>
'''


def nexstream_wordmark(nex, stream, play, title, uid):
    body = ns_nex(nex) + ns_x(nex, uid) + ns_play(play) + ns_stream(stream)
    return svg("200 920 1690 315", body, title)


def nexstream_icon(bg, x, play, title, uid, radius=112):
    # X-mark bbox ≈ 559–794 × 942–1212 (235×270)
    s = 300 / 270
    tx = 256 - (559 + 235 / 2) * s
    ty = 256 - (942 + 270 / 2) * s
    bgrect = (f'  <rect id="tile" width="512" height="512" rx="{radius}" fill="{bg}"/>\n'
              if bg else "")
    body = (bgrect + f'  <g id="mark" transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">\n'
            + ns_x(x, uid) + ns_play(play) + "  </g>\n")
    return svg("0 0 512 512", body, title)


# ============================================================== NEXTICKET
# x-height 842 → baseline 997; ascender ≈ 780. Stroke ≈ 38–42.


import json

# Letterforms traced from reference/nexticket-original.webp by
# tools/trace_nexticket.py (re-run it if the reference changes).
NT_PATHS = json.loads((ROOT / "tools" / "nexticket_paths.json").read_text())
NT_PERFORATION = [(806.0, 843.8), (813.8, 848.8), (822.4, 854.6), (830.4, 860.6)]


def _d(shape):
    """Outer contour + any inner holes as one even-odd path."""
    return shape["d"] + "".join(shape.get("holes", []))


def _p(pid, shape, extra=""):
    return f'<path id="{pid}" fill-rule="evenodd"{extra} d="{_d(shape)}"/>'


def nt_ne(c):
    n, e = NT_PATHS["ne"]
    return f'''  <g id="ne" fill="{c}">
    {_p("n", n)}
    {_p("e", e)}
  </g>
'''


def nt_x(body, ticket, shadow, perf_dots, uid):
    """The x: a mint body plus a separate ticket stub with perforation."""
    xbody, stub = NT_PATHS["x"]
    sh_cross = next(s for s in NT_PATHS["shadow"] if s["bbox"][1] > 900)   # where the strokes cross
    sh_stub = next(s for s in NT_PATHS["shadow"] if s["bbox"][1] <= 900)   # folded corner of the stub
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="2.7"/>' for x, y in NT_PERFORATION)
    fill_sh = ' fill="%s"' % shadow
    sh1 = "\n    " + _p("fold-shadow", sh_cross, fill_sh) if shadow else ""
    sh2 = "\n      " + _p("stub-fold", sh_stub, fill_sh) if shadow else ""
    xbody_el = _p("x-body", xbody, ' fill="%s"' % body)
    stub_el = _p("ticket-stub", stub, ' fill="%s" mask="url(#%s-perforation)"' % (ticket, uid))
    return f'''  <defs>
    <mask id="{uid}-perforation" maskUnits="userSpaceOnUse" x="700" y="700" width="250" height="250">
      <rect x="700" y="700" width="250" height="250" fill="#fff"/>
      <g fill="#000">{dots}</g>
    </mask>
  </defs>
  <g id="x-mark">
    {xbody_el}{sh1}
    <g id="ticket-group">
      {stub_el}{sh2}
    </g>
  </g>
'''


def nt_ticket(c):
    t1, idot, istem, cc, k, e2, t2 = NT_PATHS["ticket"]
    return f'''  <g id="ticket" fill="{c}">
    {_p("t1", t1)}
    <g id="i">{_p("i-dot", idot)}{_p("i-stem", istem)}</g>
    {_p("c", cc)}
    {_p("k", k)}
    {_p("e2", e2)}
    {_p("t2", t2)}
  </g>
'''


def nexticket_wordmark(ne, x, shadow, ticket_ink, title, uid):
    body = nt_ne(ne) + nt_x(x, x, shadow, True, uid) + nt_ticket(ticket_ink)
    return svg("340 755 1320 275", body, title)


def nexticket_icon(bg, x, shadow, title, uid, radius=112):
    # x-mark bbox ≈ 692–873 × 792–998 (181×206)
    s = 300 / 206
    tx = 256 - (692 + 181 / 2) * s
    ty = 256 - (792 + 206 / 2) * s
    bgrect = (f'  <rect id="tile" width="512" height="512" rx="{radius}" fill="{bg}"/>\n'
              if bg else "")
    body = (bgrect + f'  <g id="mark" transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">\n'
            + nt_x(x, x, shadow, True, uid) + "  </g>\n")
    return svg("0 0 512 512", body, title)


# ================================================================== write all
def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    print("wrote", path.relative_to(ROOT))


def main():
    ns, nt = OUT / "nexstream", OUT / "nexticket"
    write(ns / "nexstream-logo-primary.svg",
          nexstream_wordmark(NS["ink"], NS["stream"], NS["play"], "NexStream", "nsp"))
    write(ns / "nexstream-logo-reversed.svg",
          nexstream_wordmark(NS["white"], NS["stream"], NS["play"], "NexStream (on dark)", "nsr"))
    write(ns / "nexstream-logo-mono-black.svg",
          nexstream_wordmark(NS["ink"], NS["ink"], NS["ink"], "NexStream (mono)", "nsb"))
    write(ns / "nexstream-logo-mono-white.svg",
          nexstream_wordmark(NS["white"], NS["white"], NS["white"], "NexStream (mono white)", "nsw"))
    write(ns / "nexstream-icon.svg",
          nexstream_icon(NS["dark"], NS["white"], NS["play"], "NexStream app icon", "nsi"))
    write(ns / "nexstream-mark.svg",
          nexstream_icon(None, NS["ink"], NS["play"], "NexStream mark", "nsm"))

    write(nt / "nexticket-logo-primary.svg",
          nexticket_wordmark(NT["ne"], NT["x"], NT["shadow"], NT["ticket"], "NexTicket", "ntp"))
    write(nt / "nexticket-logo-reversed.svg",
          nexticket_wordmark(NT["white"], NT["x"], NT["shadow"], NT["white"], "NexTicket (on dark)", "ntr"))
    write(nt / "nexticket-logo-mono-black.svg",
          nexticket_wordmark(NT["ticket"], NT["ticket"], None, NT["ticket"], "NexTicket (mono)", "ntb"))
    write(nt / "nexticket-logo-mono-white.svg",
          nexticket_wordmark(NT["white"], NT["white"], None, NT["white"], "NexTicket (mono white)", "ntw"))
    write(nt / "nexticket-icon.svg",
          nexticket_icon(NT["ticket"], NT["x"], NT["shadow"], "NexTicket app icon", "nti"))
    write(nt / "nexticket-mark.svg",
          nexticket_icon(None, NT["x"], NT["shadow"], "NexTicket mark", "ntm"))


if __name__ == "__main__":
    main()
