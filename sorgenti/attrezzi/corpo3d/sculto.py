import numpy as np
from numba import njit, prange
from tratti import T
MUS = []
for x in T:
    if x['mus'] not in MUS: MUS.append(x['mus'])
def raggio(P, Tr, o, d):
    # primo triangolo incontrato da o verso d
    a, b, c = P[Tr[:, 0]], P[Tr[:, 1]], P[Tr[:, 2]]; e1, e2 = b - a, c - a; h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0); s = o - a; u = (s * h).sum(1) * inv; q = np.cross(s, e1); v = (q * d).sum(1) * inv; t = (e2 * q).sum(1) * inv; ok &= (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (t > 0)
    return o + d * t[ok].min() if ok.any() else None
import json as _js
_J = _js.load(open('/home/claude/corpo/lavoro/dati/giunti.json')); _g = lambda n: np.array(_J[n], float)
_S, _E, _W, _H, _KN, _AN = (_g('l-' + n) for n in ('shoulder', 'elbow', 'hand', 'upper-leg', 'knee', 'ankle'))
def _uni(v): return v / np.linalg.norm(v)
def _braccio():
    d = _uni(_W - _S); v = (_E - _S) - d * ((_E - _S) @ d); z = -_uni(v); yb = _uni(_S - _E); zb = _uni(z - yb * (z @ yb)); xb = np.cross(yb, zb); ya = _uni(_E - _W); za = np.cross(xb, ya); return yb, zb, xb, ya, za
_yb, _zb, _xb, _ya, _za = _braccio()
def _gradi(a): return np.cos(np.radians(a)), np.sin(np.radians(a))
def vistaC(a, y): c, s = _gradi(a); z0 = np.interp(y, [900, 1100, 1300, 1450, 1520, 1650], [0, 5, 10, 5, 15, 40]); return [0, y, z0], [s, 0, c]
def vistaK(a, y):
    c, s = _gradi(a); o = _H + (_KN - _H) * (_H[1] - y) / (_H[1] - _KN[1]) if y > _KN[1] else _KN + (_AN - _KN) * (_KN[1] - y) / (_KN[1] - _AN[1]); return o, [s, 0, c]
def vistaA(a, t):
    c, s = _gradi(a); Lb = np.linalg.norm(_E - _S)
    if t < Lb: return _S - _yb * t, _zb * c + _xb * s
    return _E - _ya * (t - Lb), _za * c + _xb * s
VISTE = {'F': (lambda a, b: ([a, b, 1000], [0, 0, -1])), 'D': (lambda a, b: ([a, b, -1000], [0, 0, 1])), 'L': (lambda a, b: ([1000, b, a], [-1, 0, 0])), 'S': (lambda a, b: ([a, 2500, b], [0, -1, 0])), 'C': vistaC, 'K': vistaK, 'A': vistaA}
def prepara(P, Tr):
    # punti sulla pelle, in metri, infittiti lungo la superficie
    out = []; Pm = P * 1000
    for k, x in enumerate(T):
        q = []
        for v, a, b, w in x['p']:
            o, d = VISTE[v](a, b); r = raggio(Pm, Tr, np.array(o, float), np.array(d, float))
            if r is None: print('fuori dalla pelle:', x['mus'], x['n'], (v, a, b)); r = q[-1][0] if q else np.zeros(3)
            q.append((r, w))
        out.append((np.array([z[0] for z in q]) / 1000, np.array([z[1] for z in q], float) / 1000))
    return out
def fitta(S, P, n=7):
    # interpola con curva morbida e riappoggia ogni punto sul vertice di pelle più vicino
    from scipy.interpolate import PchipInterpolator; from scipy.spatial import cKDTree
    K = cKDTree(P); A, B, WA, WB, HA, HB, ID, LEN = [], [], [], [], [], [], [], []
    for k, (q, w) in enumerate(S):
        l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; u = np.linspace(0, l[-1], (len(q) - 1) * n + 1); c = np.stack([PchipInterpolator(l, q[:, i])(u) for i in range(3)], 1); ww = PchipInterpolator(l, w)(u); d, i = K.query(c); c = P[i] * .5 + c * .5 if False else P[i]
        # liscia la spezzata dopo l'aggancio
        for _ in range(3): c[1:-1] = c[1:-1] * .5 + (c[:-2] + c[2:]) * .25
        m = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
        for j in range(len(c) - 1): A.append(c[j]); B.append(c[j + 1]); WA.append(ww[j]); WB.append(ww[j + 1]); HA.append(m[j]); HB.append(m[j + 1]); ID.append(k)
        LEN.append(m[-1])
    return [np.array(z, float) for z in (A, B, WA, WB, HA, HB)] + [np.array(ID, np.int64), np.array(LEN)]
@njit(parallel=True, fastmath=True)
def campi(P, N, A, B, WA, WB, HA, HB, ID, LEN, gru, sopra, esp, ng):
    # per ogni punto: gruppo, r (0 asse, 1 bordo), r del gruppo vicino, coordinate di fibra (di lato, lungo), mezza larghezza, tratto
    n = len(P); mio = np.full(n, -1, np.int64); r1 = np.full(n, 9.); r2 = np.full(n, 9.); lat = np.zeros(n); lon = np.zeros(n); lar = np.full(n, .01); tr = np.full(n, -1, np.int64); K = 9.
    for v in prange(n):
        br = np.full(ng, 9.); so = np.zeros(ng); bl = np.zeros(ng); bh = np.zeros(ng); bw = np.full(ng, .01); bt = np.full(ng, -1, np.int64); s = 0; ns = len(A)
        while s < ns:
            t = ID[s]; m = gru[t]; mr = 9.; ml = 0.; mh = 0.; mw = .01
            while s < ns and ID[s] == t: # il pezzo più vicino di questo tratto
                ax, ay, az = A[s, 0], A[s, 1], A[s, 2]; dx, dy, dz = B[s, 0] - ax, B[s, 1] - ay, B[s, 2] - az; px, py, pz = P[v, 0] - ax, P[v, 1] - ay, P[v, 2] - az
                L2 = dx * dx + dy * dy + dz * dz + 1e-12; h = (px * dx + py * dy + pz * dz) / L2; hc = min(1., max(0., h)); qx, qy, qz = px - dx * hc, py - dy * hc, pz - dz * hc; d2 = qx * qx + qy * qy + qz * qz; w = WA[s] + (WB[s] - WA[s]) * hc
                if d2 < (2.2 * w) ** 2:
                    if esp[t] > 2: # squadrato: lungo e di lato contano separati
                        lu = abs(h - hc) * np.sqrt(L2); la = np.sqrt(max(0., d2 - lu * lu)); d = (la ** 4 + lu ** 4) ** .25
                    else: d = np.sqrt(d2)
                    r = d / w
                    if r < mr:
                        cx = N[v, 1] * dz - N[v, 2] * dy; cy = N[v, 2] * dx - N[v, 0] * dz; cz = N[v, 0] * dy - N[v, 1] * dx; c = np.sqrt(cx * cx + cy * cy + cz * cz) + 1e-12
                        mr = r; ml = (qx * cx + qy * cy + qz * cz) / c / w; mh = HA[s] + (HB[s] - HA[s]) * hc; mw = w
                s += 1
            if mr < 3.:
                so[m] += np.exp(-K * mr)
                if mr < br[m]: br[m] = mr; bl[m] = ml; bh[m] = mh; bw[m] = mw; bt[m] = t
        k = 0; e1 = 9.; e2 = 9.
        for m in range(ng):
            if bt[m] < 0: continue
            e = -np.log(so[m]) / K - sopra[bt[m]]
            if e < e1: e2 = e1; e1 = e; k = m
            elif e < e2: e2 = e
        if bt[k] >= 0 and e1 < 9.: mio[v] = k; r1[v] = e1 + sopra[bt[k]]; r2[v] = e2 + sopra[bt[k]]; lat[v] = bl[k]; lon[v] = bh[k]; lar[v] = bw[k]; tr[v] = bt[k]
    return mio, r1, r2, lat, lon, lar, tr
