# Icona dell'app in Grafica Strumento: corpo crema, schermo scuro con V8, tre tasti di cui uno arancio.
# uso: python3 attrezzi/icone.py <cartella di uscita> <font a larghezza fissa .ttf>
import sys, os
from PIL import Image, ImageDraw, ImageFont
CORPO, TASTO, FESSURA, SCHERMO, TESTO, ARANCIO, LINEA = '#F2EDE5', '#FBF9F4', '#D7D2C8', '#191713', '#F4F0E7', '#FF6A20', '#3F3D38'
fuori, font = sys.argv[1], sys.argv[2]; K = 4; L = 512 * K
im = Image.new('RGB', (L, L), CORPO); d = ImageDraw.Draw(im); r = lambda *b: [int(v * K) for v in b]
def testo(dis, t, cx, cy, dim, colore, spesso):
    f = ImageFont.truetype(font, dim * K); b = dis.textbbox((0, 0), t, font=f, stroke_width=spesso * K); dis.text((cx * K - (b[0] + b[2]) / 2, cy * K - (b[1] + b[3]) / 2), t, font=f, fill=colore, stroke_width=spesso * K, stroke_fill=colore)
d.rounded_rectangle(r(104, 122, 408, 312), 14 * K, fill=SCHERMO); testo(d, 'V8', 256, 203, 182, TESTO, 5)
for i in range(24):
    x = 126 + i * 10.95; d.rectangle(r(x, 288, x + 5.4, 299), fill=TESTO if i < 16 else LINEA)
for i, c in enumerate([TASTO, TASTO, ARANCIO]):
    x = 104 + i * 104; d.rounded_rectangle(r(x, 324, x + 96, 388), 10 * K, fill=c, outline=FESSURA if c == TASTO else None, width=3 * K)
for n in (512, 192): im.resize((n, n), Image.LANCZOS).save(os.path.join(fuori, f'icon-{n}.png'))
# segno piccolo per la barra degli avvisi: bianco su trasparente
b = Image.new('RGBA', (96 * K, 96 * K), (255, 255, 255, 0)); e = ImageDraw.Draw(b); K0 = K
e.rounded_rectangle([6 * K, 16 * K, 90 * K, 80 * K], 8 * K, fill=(255, 255, 255, 255)); t = Image.new('L', b.size, 0); q = ImageDraw.Draw(t); testo(q, 'V8', 48, 48, 50, 255, 2)
a = b.split()[3]; a.paste(0, mask=t); b.putalpha(a); b.resize((96, 96), Image.LANCZOS).save(os.path.join(fuori, 'badge-96.png'))
