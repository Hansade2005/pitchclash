# Textures for the crew garage (concrete floor, brick wall, block wall, roller shutter). Run: python3 make_textures.py
import random, math
from PIL import Image, ImageDraw, ImageFilter
random.seed(7)
def noise(img, amt, n):
    px = img.load(); w, h = img.size
    for _ in range(n):
        x, y = random.randrange(w), random.randrange(h); d = random.randint(-amt, amt)
        r, g, b = px[x, y]; px[x, y] = (max(0, min(255, r + d)), max(0, min(255, g + d)), max(0, min(255, b + d)))
# polished concrete floor with expansion joints, oil stains and tyre marks
f = Image.new('RGB', (1024, 1024), (78, 80, 84)); noise(f, 18, 260000); f = f.filter(ImageFilter.GaussianBlur(1.1)); d = ImageDraw.Draw(f, 'RGBA')
for _ in range(14): x, y, r = random.randrange(1024), random.randrange(1024), random.randint(30, 120); d.ellipse([x - r, y - r * 0.7, x + r, y + r * 0.7], fill=(30, 30, 34, random.randint(25, 60)))
for _ in range(6): x = random.randrange(1024); d.arc([x - 600, 200, x + 600, 1600], 200, 250, fill=(25, 25, 28, 70), width=18)
for k in (0, 512): d.line([(k, 0), (k, 1024)], fill=(40, 41, 45, 255), width=4); d.line([(0, k), (1024, k)], fill=(40, 41, 45, 255), width=4)
f.save('floor.jpg', quality=88)
# brick wall
b = Image.new('RGB', (512, 512), (70, 70, 72)); d = ImageDraw.Draw(b)
bh, bw = 32, 96
for row in range(16):
    off = 0 if row % 2 else bw // 2
    for col in range(-1, 7):
        x = col * bw + off; c = random.randint(-14, 14); base = (122 + c, 58 + c // 2, 44 + c // 2)
        d.rectangle([x + 3, row * bh + 3, x + bw - 3, row * bh + bh - 3], fill=base)
noise(b, 16, 90000); b = b.filter(ImageFilter.GaussianBlur(0.6)); b.save('brick.jpg', quality=86)
# painted block wall (lower half dark band)
w = Image.new('RGB', (512, 512), (176, 178, 182)); d = ImageDraw.Draw(w)
for row in range(8):
    for col in range(4): d.rectangle([col * 128 + (0 if row % 2 else 64) - 64, row * 64, col * 128 + (0 if row % 2 else 64) + 62, row * 64 + 61], outline=(150, 152, 156), width=3)
d.rectangle([0, 384, 512, 512], fill=(40, 44, 52)); d.rectangle([0, 376, 512, 384], fill=(255, 120, 20))
noise(w, 10, 60000); w.save('blockwall.jpg', quality=86)
# corrugated roller shutter
s = Image.new('RGB', (256, 256)); d = ImageDraw.Draw(s)
for y in range(256): v = int(120 + 40 * math.sin(y / 256 * math.pi * 2 * 16)); d.line([(0, y), (256, y)], fill=(v, v + 4, v + 10))
noise(s, 10, 20000); s.save('shutter.jpg', quality=86)
print('ok')
