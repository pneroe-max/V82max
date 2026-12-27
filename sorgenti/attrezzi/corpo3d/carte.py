# Le carte: la pelle con i muscoli distesa in piano. Taglia mezzo corpo in pezzi, li spiana, li impacchetta in un quadrato
import numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sla
from corpo_e import *; from sculto import *
import json as js
D2 = '/home/claude/corpo/anny/anny/data/mpfb2/'
def pesi(u):
    # pesi dell'artista (CC0), per vertice compattato: { osso: array }
    W = js.load(open(D2 + 'rigs/standard/weights.default.json'))['weights']; pos = {int(v): i for i, v in enumerate(u)}; out = {}
    for b, l in W.items():
        a = np.zeros(len(u)); k = 0
        for v, w in l:
            i = pos.get(int(v))
            if i is not None: a[i] = w; k += 1
        if k: out[b] = a
    return out
def parte(b):
    n = b[:-2] if b[-2:] in ('.L', '.R') else b
    if n in ('root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'clavicle', 'shoulder01', 'breast', 'pelvis', 'neck01', 'neck02'): return 'torso'
    if n.startswith('upperarm'): return 'braccio'
    if n.startswith('lowerarm'): return 'avambraccio'
    if n.startswith(('wrist', 'metacarpal', 'finger')): return 'mano'
    if n.startswith('upperleg'): return 'coscia'
    if n.startswith('lowerleg'): return 'gamba'
    if n.startswith(('foot', 'toe')): return 'piede'
    return 'testa'
NIRIDE = 0
PARTI = ['torso', 'braccio', 'avambraccio', 'mano', 'coscia', 'gamba', 'piede', 'testa']
def spiana(P, T, giri=60):
    # LSCM e poi ARAP: tiene forma e misura
    n = len(P); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; e1 = b - a; l1 = np.linalg.norm(e1, axis=1); X = e1 / l1[:, None]; N = np.cross(e1, c - a); N /= np.linalg.norm(N, axis=1)[:, None]; Y = np.cross(N, X)
    q = np.zeros((len(T), 3, 2)); q[:, 1, 0] = l1; q[:, 2, 0] = ((c - a) * X).sum(1); q[:, 2, 1] = ((c - a) * Y).sum(1); ar = l1 * q[:, 2, 1] / 2
    W = np.zeros((len(T), 3), complex)
    for k in range(3): i, j = (k + 1) % 3, (k + 2) % 3; d = q[:, j] - q[:, i]; W[:, k] = (d[:, 0] + 1j * d[:, 1]) / np.sqrt(2 * ar)
    r = np.repeat(np.arange(len(T)), 3); M = sp.csr_matrix((W.ravel(), (r, T.ravel())), (len(T), n))
    d0 = np.linalg.norm(P - P.mean(0), axis=1).argmax(); d1 = np.linalg.norm(P - P[d0], axis=1).argmax(); lib = np.setdiff1d(np.arange(n), [d0, d1]); A = M[:, lib]; rhs = -(M[:, [d0, d1]] @ np.array([0, np.linalg.norm(P[d1] - P[d0])]))
    x = sla.spsolve((A.conj().T @ A).tocsc(), A.conj().T @ rhs); u = np.zeros(n, complex); u[lib] = x; u[d1] = np.linalg.norm(P[d1] - P[d0]); U = np.stack([u.real, u.imag], 1)
    # ARAP
    cot = np.zeros((len(T), 3))
    for k in range(3): i, j = (k + 1) % 3, (k + 2) % 3; v1, v2 = q[:, i] - q[:, k], q[:, j] - q[:, k]; cot[:, k] = (v1 * v2).sum(1) / np.abs(v1[:, 0] * v2[:, 1] - v1[:, 1] * v2[:, 0])
    cot = np.clip(cot, .02, 20); I, JJ, S = [], [], []
    for k in range(3): i, j = T[:, (k + 1) % 3], T[:, (k + 2) % 3]; w = cot[:, k]; I += [i, j, i, j]; JJ += [j, i, i, j]; S += [-w, -w, w, w]
    L = sp.csc_matrix((np.concatenate(S), (np.concatenate(I), np.concatenate(JJ))), (n, n)) + sp.eye(n) * 1e-9; lu = sla.splu(L)
    for g in range(giri):
        C = np.zeros((len(T), 2, 2)); ee = []
        for k in range(3): i, j = (k + 1) % 3, (k + 2) % 3; d3 = q[:, i] - q[:, j]; d2 = U[T[:, i]] - U[T[:, j]]; C += cot[:, k][:, None, None] * d2[:, :, None] * d3[:, None, :]; ee.append((i, j, d3))
        uu, s, vt = np.linalg.svd(C); R = uu @ vt; neg = np.linalg.det(R) < 0; uu[neg, :, 1] *= -1; R = uu @ vt
        B = np.zeros((n, 2))
        for k in range(3): i, j, d3 = ee[k]; t = cot[:, k][:, None] * (R @ d3[:, :, None])[:, :, 0]; np.add.at(B, T[:, i], t); np.add.at(B, T[:, j], -t)
        U = lu.solve(B)
    f = U[T]; area2 = ((f[:, 1, 0] - f[:, 0, 0]) * (f[:, 2, 1] - f[:, 0, 1]) - (f[:, 1, 1] - f[:, 0, 1]) * (f[:, 2, 0] - f[:, 0, 0])) / 2
    return U, area2 / ar, ar
def impacca(uv, tri, lato=1024, bordo=5, rot=12):
    # uv: lista di carte (metri); tri: lista di triangoli. Restituisce scala (texel/m) e trasformazioni
    import cv2
    ord_ = sorted(range(len(uv)), key=lambda i: -np.ptp(uv[i][:, 0]) * np.ptp(uv[i][:, 1])); G = 2
    def prova(s):
        m = lato // G; occ = np.zeros((m, m), np.uint8); out = {}
        for i in ord_:
            best = None
            for r in range(rot):
                a = 2 * np.pi * r / rot; c, sn = np.cos(a), np.sin(a); q = uv[i] @ np.array([[c, -sn], [sn, c]]).T * s; q0 = q.min(0) - bordo; q = q - q0; w, h = np.ceil((q.max(0) + bordo) / G).astype(int)
                if w >= m or h >= m: continue
                im = np.zeros((h, w), np.uint8); cv2.fillPoly(im, [np.round(q[t] / G * 16).astype(np.int32) for t in tri[i]], 1, shift=4); im = cv2.dilate(im, np.ones((2 * int(np.ceil(bordo / 2 / G)) + 1,) * 2, np.uint8))
                res = cv2.matchTemplate(occ.astype(np.float32), im.astype(np.float32), cv2.TM_CCORR); ok = np.argwhere(res < .5)
                if not len(ok): continue
                k = (ok[:, 0] + h) * 1. + (ok[:, 1] + w) * .35 + np.maximum(ok[:, 0] + h, ok[:, 1] + w) * .3; j = k.argmin()
                if best is None or k[j] < best[0]: best = (k[j], a, q0, ok[j], im)
            if best is None: return None
            _, a, q0, (y, x), im = best; occ[y:y + im.shape[0], x:x + im.shape[1]] |= im; out[i] = (a, q0, x * G, y * G)
        return out, occ.mean()
    lo, hi, r = 300., 1400., None
    for _ in range(9):
        mid = (lo + hi) / 2; q = prova(mid)
        if q: lo, r = mid, (mid, q)
        else: hi = mid
    s, (tr, pieno) = r; res = []
    for i in range(len(uv)): a, q0, x, y = tr[i]; c, sn = np.cos(a), np.sin(a); res.append(uv[i] @ np.array([[c, -sn], [sn, c]]).T * s - q0 + [x, y])
    return s, res, pieno
def mezzo():
    global NIRIDE; V, F = corpo_e(); P, Q, u = corpo(V, F); Q = np.array(Q); nb = len(F['body'])
    # occhi nuovi: due sfere col disco dell'iride pulito, al posto di quelle di servizio
    oc = np.unique(Q[nb:]); sx = oc[P[oc, 0] > 0]; c = P[sx].mean(0); r = np.linalg.norm(P[sx] - c, axis=1).mean(); tieni = np.unique(Q[:nb]); m = np.full(len(P), -1); m[tieni] = np.arange(len(tieni)); Qb = m[Q[:nb]]; Pb = P[tieni]; ub = np.asarray(u)[tieni]
    g = np.array([.02, -.035, 1.]); g /= np.linalg.norm(g); ex = np.cross([0, 1, 0], g); ex /= np.linalg.norm(ex); ey = np.cross(g, ex); n = 14; anelli = np.radians([7.5, 20.5, 38, 62, 92]); pv = [c + g * r]
    for a in anelli: pv += [c + r * (g * np.cos(a) + np.sin(a) * (ex * np.cos(t) + ey * np.sin(t))) for t in np.arange(n) * 2 * np.pi / n]
    iride = [[0, 1 + k, 1 + (k + 1) % n, 0] for k in range(n)]; sclera = []
    for a in range(len(anelli) - 1):
        for k in range(n): f = [1 + a * n + k, 1 + (a + 1) * n + k, 1 + (a + 1) * n + (k + 1) % n, 1 + a * n + (k + 1) % n]; (iride if a == 0 else sclera).append(f)
    pv = np.array(pv); fo = np.array(sclera + iride); fs = fo[:, [3, 2, 1, 0]]; b0 = len(Pb); P = np.concatenate([Pb, pv, pv * [-1, 1, 1]]); Q = np.concatenate([Qb, fo + b0, fs + b0 + len(pv)]); u = np.concatenate([ub, np.full(2 * len(pv), -1)]); NIRIDE = len(iride); W = pesi(u)
    # zone: il pezzo del corpo che pesa di più su ogni faccia
    tot = np.stack([sum([w for b, w in W.items() if parte(b) == p] + [np.zeros(len(P))]) for p in PARTI], 1); zona = tot[Q].sum(1).argmax(1); zona[nb:] = PARTI.index('testa')
    return P, Q, u, W, zona, nb, V, F
if __name__ == '__main__':
    P, Q, u, W, zona, nb, V, F = mezzo(); c = P[Q].mean(1); sin = c[:, 0] > 0
    for i, p in enumerate(PARTI): print(p, (zona == i).sum(), len(np.unique(Q[zona == i])))
    print('occhi', len(Q) - nb, 'simmetria', np.abs(np.sort(P[P[:, 0] > 1e-5, 0]) - np.sort(-P[P[:, 0] < -1e-5, 0])).max(), 'sulla mezzeria', (np.abs(P[:, 0]) < 1e-5).sum(), 'facce a cavallo', ((P[Q][:, :, 0].min(1) < -1e-5) & (P[Q][:, :, 0].max(1) > 1e-5)).sum())
