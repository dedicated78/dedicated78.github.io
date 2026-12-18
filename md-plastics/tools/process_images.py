"""Clean, crop and compress MD Plastics product photos into WebP (800px + 280px)."""
import sys, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
names = ['barrel','multipurpose','xla','mbxla','extrusion','screw3d','nrv','minishut','posishut',
         'injectex','injectex-tp','injectex-3d','3dprint','meltiq','profiler','tempsense','bbu','pcp']
for n in names:
    f = next(os.path.join(src, x) for x in os.listdir(src) if x.split('.')[0] == n)
    im = Image.open(f).convert('RGBA')
    if im.size == (2000, 2000):
        # remove the baked-in "MD PLASTICS" watermark (bottom-right corner)
        px = im.load()
        for y in range(1800, 2000):
            for x in range(1300, 2000):
                px[x, y] = (0, 0, 0, 0)
    bb = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox() or (0, 0) + im.size
    im = im.crop(bb)
    w, h = im.size; pad = int(max(w, h) * 0.04)
    c = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0)); c.paste(im, (pad, pad)); im = c
    for size, q in ((800, 78), (280, 72)):
        t = im.copy(); t.thumbnail((size, size), Image.LANCZOS)
        out = os.path.join(dst, f'{n}-{size}.webp'); t.save(out, 'WEBP', quality=q, method=6)
        print(out, t.size, os.path.getsize(out))
