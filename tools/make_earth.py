"""Makes js/earthmap.js and js/earthpic.js from two NASA pictures of the real Earth.
Both pictures are public domain (NASA Visible Earth) and ship in the npm package three-globe:
  npm pack three-globe && tar xzf three-globe-*.tgz
  python3 tools/make_earth.py package/example/img
Needs Pillow and numpy. Only run it again to change the pictures."""
import base64, io, os, sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js')
colour = Image.open(os.path.join(src, 'earth-blue-marble.jpg')).convert('RGB')
height = Image.open(os.path.join(src, 'earth-topology.png')).convert('L')
W, H = colour.size
a = np.asarray(colour).astype(np.int16)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
# water is clearly blue, or a lake so deep it is nearly black
water = Image.fromarray((((b - r > 14) & (r < 90) & (b >= g) | (a.max(2) < 24)) * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5))

def data(img, q):
    f = io.BytesIO(); img.save(f, 'JPEG', quality=q, subsampling=0 if img is not colour else 2, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(f.getvalue()).decode()

# red = height, green = water
form = Image.merge('RGB', (height.resize((W, H), Image.BICUBIC), water, Image.new('L', (W, H))))
with open(os.path.join(out, 'earthpic.js'), 'w') as f:
    f.write('/* Made by tools/make_earth.py from NASA Blue Marble (public domain). Do not edit by hand. */\n')
    f.write('const EARTHPIC={colour:"%s",\nform:"%s"};\n' % (data(colour, 84), data(form, 72)))

# the small map the life rules use: one letter per half degree. A = sea, then 3 kinds of ground (dry, some green, green) with 20 heights each
w, h = 720, 360
box = lambda i: np.asarray(i.resize((w, h), Image.BOX)).astype(float)
sea, up, col = box(water) > 127, box(height), box(colour)
green = col[..., 1] - col[..., 0]
kind = np.where(col.max(2) > 150, 0, np.where(green > 1, 2, np.where(green > -14, 1, 0)))
v = np.where(sea, 0, 1 + kind * 20 + np.minimum(19, up // 8).astype(int))
abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
with open(os.path.join(out, 'earthmap.js'), 'w') as f:
    f.write('/* Made by tools/make_earth.py. The real Earth, one letter per half degree, north at the top. Do not edit by hand. */\nconst EARTHMAP=`\n')
    f.write('\n'.join(''.join(abc[x] for x in row) for row in v) + '`.replace(/\\n/g,\'\');\n')
