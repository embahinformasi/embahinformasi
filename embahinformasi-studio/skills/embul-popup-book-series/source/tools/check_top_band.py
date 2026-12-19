#!/usr/bin/env python3
"""List frames whose top rows are dark (camera sees past the backdrop) and write redo.json.
usage: python3 check_top_band.py <frames_dir> [fps=12] [threshold=60]
Frame 0 is dark on purpose (fade-in). Re-render only the listed frames: REDO=redo.json node render_frames.mjs ..."""
import sys, json, glob, os
import numpy as np
from PIL import Image
d = sys.argv[1]; fps = float(sys.argv[2]) if len(sys.argv) > 2 else 12; thr = float(sys.argv[3]) if len(sys.argv) > 3 else 60
bad = []
for f in sorted(glob.glob(os.path.join(d, 'f*.jpg'))):
    i = int(os.path.basename(f)[1:6]); im = Image.open(f).convert('L'); w, h = im.size
    m = np.asarray(im.crop((0, 0, w, 40)).resize((72, 4)), dtype=float).mean()
    if m < thr: bad.append(i)
json.dump(bad, open('redo.json', 'w'))
print(len(bad), 'dark-top frames; first seconds:', [round(b / fps, 1) for b in bad[:30]])
