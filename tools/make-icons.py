# Draws the home screen icons from the favicon's design (the white square, the
# orange line, the white station dot): icons/icon-192.png, icon-512.png,
# icon-maskable-512.png and apple-touch-icon.png. Drawn 4x and scaled down for smooth edges.
#   python tools/make-icons.py
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
ORANGE, WHITE = (224, 120, 32, 255), (255, 255, 255, 255)

def icon(size, rounded, scale=1.0):
    """The favicon's 32-unit design at size px. rounded keeps its corners; scale
    shrinks the mark inside a full square, for icons the phone crops to a shape."""
    k = 4; S = size * k; u = S / 32
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=6 * u, fill=WHITE)
    else: d.rectangle([0, 0, S, S], fill=WHITE)
    m = u * scale; c = S / 2
    d.rectangle([c - 2 * m, 0, c + 2 * m, S], fill=ORANGE)                 # the line, 4 units wide
    r_out, r_in = 6.5 * m, 3.5 * m                                         # dot r 5 with a 3-unit stroke
    d.ellipse([c - r_out, c - r_out, c + r_out, c + r_out], fill=ORANGE)
    d.ellipse([c - r_in, c - r_in, c + r_in, c + r_in], fill=WHITE)
    return img.resize((size, size), Image.LANCZOS)

os.makedirs(OUT, exist_ok=True)
icon(192, True).save(os.path.join(OUT, 'icon-192.png'))
icon(512, True).save(os.path.join(OUT, 'icon-512.png'))
icon(512, False, 0.8).save(os.path.join(OUT, 'icon-maskable-512.png'))   # Android crops to its own shape
icon(180, False).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'))  # iPhone rounds the corners itself
print('ok')
