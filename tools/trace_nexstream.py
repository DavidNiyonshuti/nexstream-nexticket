#!/usr/bin/env python3
"""
Traces reference/nexstream-original.webp into clean vector paths, reusing the
contour → Bézier → regularisation pipeline from trace_nexticket.py.

Writes tools/nexstream_paths.json, consumed by build_logos.py.
"""
import json
from pathlib import Path

import numpy as np

import trace_nexticket as T

ROOT = Path(__file__).resolve().parent.parent
T.SRC = ROOT / "reference" / "nexstream-original.webp"
OUT = ROOT / "tools" / "nexstream_paths.json"

T.COLORS = {
    "ink": (26, 30, 31),       # NEX + X
    "stream": (221, 66, 0),    # STREAM
    "play": (255, 84, 1),      # play button
}
PLAY_STREAM_SPLIT_X = 770      # play sits left of this, STREAM letters right of it


def masks(img):
    names, idx, a = T.unmix(img)
    H, W = a.shape
    xs = np.arange(W)[None, :].repeat(H, 0)
    ink = idx == names.index("ink")
    orange = (idx == names.index("stream")) | (idx == names.index("play"))
    return {
        "nex": np.where(ink, a, 0),
        "play": np.where(orange & (xs < PLAY_STREAM_SPLIT_X), a, 0),
        "stream": np.where(orange & (xs >= PLAY_STREAM_SPLIT_X), a, 0),
    }


def main():
    img = T.load()
    data = {k: T.trace_layer(m) for k, m in masks(img).items()}
    for k, v in data.items():
        print(k, [(round(s["bbox"][0]), round(s["bbox"][1]), round(s["bbox"][2]), round(s["bbox"][3]),
                   len(s["holes"])) for s in v])
    OUT.write_text(json.dumps(data, indent=1))
    print("wrote", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
