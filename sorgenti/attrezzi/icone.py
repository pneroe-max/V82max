# Le icone dell'app, dalla foto del disco «V8» scelta da Emanuele il 27/12/2026 (attrezzi/icona.jpg, 2048×2048).
# uso: python3 attrezzi/icone.py <cartella di uscita>
#   icona-192, icona-512            il disco ritagliato, fuori trasparente (purpose any)
#   icona-tonda-192, -512           fondo pieno (purpose maskable): il telefono ci taglia sopra la sua forma. Il disco è all'87%, perché
#                                   Chrome ingrandisce l'icona finché il cerchio dell'80% riempie la zona sicura: il bordo del disco cade sul bordo dell'icona
#   icona-180                       iPhone, fondo pieno
#   icon-192, icon-512              i nomi di prima, per chi ha ancora l'app installata con quelli
#   badge-96                        segno piccolo per la barra degli avvisi: bianco su trasparente
# Chrome (dalla 144) guarda l'indirizzo dell'icona, non il contenuto: se l'icona cambia, cambia anche il nome del file.
import sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw
QUI = os.path.dirname(os.path.abspath(__file__)); fuori = sys.argv[1]
foto = np.asarray(Image.open(os.path.join(QUI, 'icona.jpg')).convert('RGB')).astype(np.float32); L = foto.mean(2); N = L.shape[0]
# la sagoma: il bordo si legge nella metà alta, dove non c'è ombra, e si ribalta sotto
scuro = L < 108; r0 = next(y for y in range(N) if scuro[y].sum() > 200); c0 = [np.where(scuro[y])[0] for y in range(900, 1000)]; sx = float(np.mean([c[0] for c in c0])); dx = float(np.mean([c[-1] for c in c0])); cx = (sx + dx) / 2; lato = dx - sx; cy = r0 + lato / 2
mezza = np.array([(np.where(scuro[y])[0][-1] - np.where(scuro[y])[0][0]) / 2 for y in range(r0 + 2, int(cy))]); mezza = np.maximum.accumulate(mezza); k = 31; mezza[k:-k] = np.convolve(mezza, np.ones(k) / k, 'same')[k:-k]
S = 4; g = np.zeros((N, N), np.float32); yy = np.arange(r0 + 2, int(cy)); STRINGI = 5 # si toglie il filo chiaro del bordo
su = [(cx - m + STRINGI, y + STRINGI * .6) for m, y in zip(mezza, yy)]; giu = [(x, 2 * cy - y) for x, y in reversed(su)]; destra = [(2 * cx - x, y) for x, y in reversed(su + giu)]
poli = np.array([(x * 16, y * 16) for x, y in su + giu + destra]).round().astype(np.int32); m8 = np.zeros((N, N), np.uint8); cv2.fillPoly(m8, [poli], 255, cv2.LINE_AA, 4); sagoma = m8.astype(np.float32) / 255
# fuori dal disco: il colore del bordo che prosegue, sfumato
dentro = (cv2.erode(m8, np.ones((25, 25), np.uint8)) > 250); _, lab = cv2.distanceTransformWithLabels((~dentro).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
tav = np.zeros((lab.max() + 1, 3), np.float32); tav[lab[dentro]] = foto[dentro]; lontano = cv2.distanceTransform((~dentro).astype(np.uint8), cv2.DIST_L2, 5)[..., None]; intorno = cv2.GaussianBlur(tav[lab], (0, 0), 46) * (1 - .34 * np.clip(lontano / 150, 0, 1))
pieno = foto * sagoma[..., None] + intorno * (1 - sagoma[..., None])
def ritaglio(im, parte): # quadrato centrato sul disco: «parte» è quanto del lato occupa il disco
    m = lato / parte / 2; M = np.float32([[1, 0, -(cx - m)], [0, 1, -(cy - m)]]); d = int(round(2 * m)); return cv2.warpAffine(im, M, (d, d), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def salva(im, n, nome): v = np.clip(cv2.resize(im, (n, n), interpolation=cv2.INTER_AREA), 0, 255).round().astype(np.uint8); Image.fromarray(v).save(os.path.join(fuori, nome), optimize=True)
alfa = np.dstack([pieno * sagoma[..., None], sagoma * 255])
for n in (512, 192):
    a = cv2.resize(ritaglio(alfa, .97), (n, n), interpolation=cv2.INTER_AREA); q = a[..., 3:] / 255; a[..., :3] = np.where(q > 0, a[..., :3] / np.maximum(q, 1e-3), 0); v = np.clip(a, 0, 255).round().astype(np.uint8); Image.fromarray(v).save(os.path.join(fuori, f'icona-{n}.png'), optimize=True)
    salva(ritaglio(pieno, .87), n, f'icona-tonda-{n}.png'); salva(ritaglio(pieno, .87), n, f'icon-{n}.png')
salva(ritaglio(pieno, .97), 180, 'icona-180.png')
# il segno per gli avvisi: la forma del disco con V8 bucato, grande abbastanza da leggersi a 24 punti
K = 8; b = Image.new('L', (96 * K, 96 * K), 0); d = ImageDraw.Draw(b); d.rounded_rectangle([4 * K, 10 * K, 92 * K, 86 * K], 26 * K, fill=255)
v8 = ((L > 170) & (sagoma > .99)).astype(np.uint8); y0, y1, x0, x1 = 490, 780, 720, 1325; lett = Image.fromarray(v8[y0:y1, x0:x1] * 255); w = 76 * K; h = int(w * (y1 - y0) / (x1 - x0)); lett = lett.resize((w, h), Image.LANCZOS); p = Image.new('L', b.size, 0); p.paste(lett, ((96 * K - w) // 2, (96 * K - h) // 2)); b.paste(0, mask=p)
bianco = Image.new('RGBA', b.size, (255, 255, 255, 0)); bianco.putalpha(b); bianco.resize((96, 96), Image.LANCZOS).save(os.path.join(fuori, 'badge-96.png'))
print('disco: lato %.0f, centro %.0f %.0f' % (lato, cx, cy))
