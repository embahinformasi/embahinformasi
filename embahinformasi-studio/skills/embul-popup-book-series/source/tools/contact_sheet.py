#!/usr/bin/env python3
"""Make a labelled contact sheet from frames. usage: python3 contact_sheet.py <frames_dir> <fps> out.jpg t1 t2 t3 ..."""
import sys
from PIL import Image, ImageDraw
d, fps, out, ts = sys.argv[1], float(sys.argv[2]), sys.argv[3], [float(t) for t in sys.argv[4:]]
cw, ch = 240, 427; cols = min(7, len(ts)); rows = (len(ts) + cols - 1) // cols
W = Image.new('RGB', (cw * cols, ch * rows), 'white')
for k, t in enumerate(ts):
    im = Image.open(f'{d}/f{int(round(t * fps)):05d}.jpg').convert('RGB').resize((cw, ch)); ImageDraw.Draw(im).text((6, 6), f't={t}', fill=(255, 0, 0)); W.paste(im, ((k % cols) * cw, (k // cols) * ch))
W.save(out, quality=88); print(out)
