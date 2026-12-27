# Dal corpo di MakeHuman ai dati dell'app: mezza maglia, carte, pesi, ombre dei dettagli, tratti dei muscoli
import base64, struct, sys, json as js
import carte as carte_mod
from atlante import *
from numba import njit, prange
K = 27; TRONCO = ['B', 'L', 'T', 'C', 'H']; LATO = ['s', 'b1', 'b2', 'a1', 'a2', 'm', 'c1', 'c2', 'g1', 'g2', 'p', 'd'] + ['f%d%d' % (i, j) for i in range(1, 6) for j in range(1, 4)]
def leva(b):
    # osso dell'artista → [(leva, quota)]
    n, l = (b[:-2], b[-1]) if b[-2:] in ('.L', '.R') else (b, None); o = 5 if l == 'L' else 5 + K; d = lambda x: [(o + LATO.index(x), 1.)]
    if n in ('root', 'spine05', 'pelvis'): return [(0, 1.)]
    if n in ('spine04', 'spine03'): return [(1, 1.)]
    if n in ('spine02', 'spine01', 'breast'): return [(2, 1.)]
    if n in ('neck01', 'neck02'): return [(3, 1.)]
    if n == 'neck03': return [(3, .5), (4, .5)]
    m = {'clavicle': 's', 'shoulder01': 's', 'upperarm01': 'b1', 'upperarm02': 'b2', 'lowerarm01': 'a1', 'lowerarm02': 'a2', 'upperleg01': 'c1', 'upperleg02': 'c2', 'lowerleg01': 'g1', 'lowerleg02': 'g2', 'foot': 'p'}
    if n in m: return d(m[n])
    if n.startswith('toe'): return d('d')
    if n.startswith(('wrist', 'metacarpal')): return d('m')
    if n.startswith('finger'): return d('f' + n[6] + n[8])
    return [(4, 1.)]
@njit(parallel=True, fastmath=True)
def chiuso(P, N, A, E1, E2, dirs, R):
    # quanta luce arriva: raggi corti attorno alla normale
    out = np.zeros(len(P))
    for v in prange(len(P)):
        nx, ny, nz = N[v]; s = 0.; tot = 0.
        for k in range(len(dirs)):
            dx, dy, dz = dirs[k]; c = dx * nx + dy * ny + dz * nz
            if c <= .05: continue
            ox, oy, oz = P[v, 0] + nx * 4e-4, P[v, 1] + ny * 4e-4, P[v, 2] + nz * 4e-4; tm = R
            for t in range(len(A)):
                ax, ay, az = ox - A[t, 0], oy - A[t, 1], oz - A[t, 2]
                if ax * ax + ay * ay + az * az > (R + .05) ** 2: continue
                hx, hy, hz = dy * E2[t, 2] - dz * E2[t, 1], dz * E2[t, 0] - dx * E2[t, 2], dx * E2[t, 1] - dy * E2[t, 0]; det = E1[t, 0] * hx + E1[t, 1] * hy + E1[t, 2] * hz
                if abs(det) < 1e-14: continue
                i = 1 / det; u = (ax * hx + ay * hy + az * hz) * i
                if u < 0 or u > 1: continue
                qx, qy, qz = ay * E1[t, 2] - az * E1[t, 1], az * E1[t, 0] - ax * E1[t, 2], ax * E1[t, 1] - ay * E1[t, 0]; w = (dx * qx + dy * qy + dz * qz) * i
                if w < 0 or u + w > 1: continue
                r = (E2[t, 0] * qx + E2[t, 1] * qy + E2[t, 2] * qz) * i
                if r > 1e-5 and r < tm: tm = r
            tot += c; s += c * (tm / R) ** .7
        out[v] = s / tot
    return out
def varint(a):
    # differenze a zigzag, 7 bit per volta
    b = bytearray(); p = 0
    for x in np.asarray(a).ravel().tolist():
        d = x - p; p = x; z = d * 2 if d >= 0 else -d * 2 - 1
        while z > 127: b.append(z & 127 | 128); z >>= 7
        b.append(z)
    return bytes(b)
def modello(lato=1024):
    P, Q, u, W, zona, nb, V, F, R, lab, res, qq, s = fai(lato)
    # mezza maglia, prima i punti sulla mezzeria
    x = P[:, 0]; cen = np.where(np.abs(x) < 1e-5)[0]; sin = np.where(x > 1e-5)[0]; ordv = np.concatenate([cen, sin]); nuovo = np.full(len(P), -1); nuovo[ordv] = np.arange(len(ordv)); cf = P[Q].mean(1)[:, 0] > 0
    inR = np.zeros(len(Q), bool); inR[R] = True
    # il cranio ha facce grandi: si suddivide anche lui, senza carta dei muscoli
    lm = np.mean([np.linalg.norm(P[Q[:, k]] - P[Q[:, (k + 1) % 4]], axis=1) for k in range(4)], 0); g = cf & ~inR & (zona == PARTI.index('testa')) & (np.arange(len(Q)) < nb); S_ = g & (lm > .0078); fv = {}
    for f in np.where(g)[0]:
        for v in Q[f]: fv.setdefault(int(v), []).append(f)
    for _ in range(4): # senza buchi né punte
        n = S_.copy()
        for f in np.where(g)[0]: v = np.unique(np.concatenate([fv[int(a)] for a in Q[f]])); q = S_[v].mean(); n[f] = q > .62 or (S_[f] and q > .38)
        S_ = n
    print('facce del cranio suddivise', S_.sum()); sub = np.where(S_)[0]; altre = np.where(cf & ~inR & ~S_)[0]
    # le carte in fila, ognuna con le sue facce
    fr = np.concatenate([R[lab == k] for k in range(len(res))]); facce = np.concatenate([nuovo[Q[fr]], nuovo[Q[sub]], nuovo[Q[altre]]]); assert facce.min() >= 0
    nR = len(fr); carte_ = []
    for k in range(len(res)): v, i = qq[k]; carte_.append((int((lab == k).sum()), nuovo[v], res[k] / lato))
    # pesi: al massimo 5 leve per punto
    M = np.zeros((len(P), 5 + 2 * K))
    for b, a in W.items():
        for i, q in leva(b): M[:, i] += a * q
    occ = np.zeros(len(P), bool); occ[np.unique(Q[nb:])] = True; M[occ] = 0; M[occ, 4] = 1; M = M[ordv]; M[:len(cen)] = (M[:len(cen)] + M[:len(cen)][:, [0, 1, 2, 3, 4] + list(range(5 + K, 5 + 2 * K)) + list(range(5, 5 + K))]) / 2
    t = np.sort(M, 1)[:, -5][:, None]; M[M < np.maximum(t, 1.5 / 255)] = 0
    alt = np.array([0, 1, 2, 3, 4] + list(range(5 + K, 5 + 2 * K)) + list(range(5, 5 + K)))
    for r in np.where((M > 0).sum(1) > 5)[0]: # a parità di peso ne restano di più: si toglie la coppia più debole, così destra e sinistra restano uguali
        while (M[r] > 0).sum() > 5: j = np.where(M[r] > 0)[0]; j = j[M[r][j].argmin()]; M[r, j] = 0; M[r, alt[j]] = 0
    M /= M.sum(1, keepdims=True); print('leve per punto, media', (M > 0).sum(1).mean())
    Tq = triangoli(Q); N = normali(P, Tq); g = np.arange(96) + .5; ph = np.arccos(1 - 2 * g / 96); th = np.pi * (1 + 5 ** .5) * g; dirs = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)
    a, b, c = P[Tq[:, 0]], P[Tq[:, 1]], P[Tq[:, 2]]; ao = chiuso(P[ordv], N[ordv], a, b - a, c - a, dirs, .045); print('luce dei dettagli', np.percentile(ao, [1, 10, 50]).round(2))
    pq = np.round(P[ordv] * 17000).astype(np.int16)
    B = {}; B['pos'] = varint(pq[:, 0]) + varint(pq[:, 1]) + varint(pq[:, 2]); B['facce'] = varint(facce)
    B['carte'] = b''.join(varint(v) + varint(np.round(r[:, 0] * 16384).astype(int)) + varint(np.round(r[:, 1] * 16384).astype(int)) for _, v, r in carte_)
    nl = (M > 0).sum(1).astype(np.uint8); ii = [np.where(m > 0)[0] for m in M]; il = [np.maximum(1, np.round(m[i] * 255)).astype(np.uint8) for m, i in zip(M, ii)]; B['nl'] = nl.tobytes(); B['leve'] = np.concatenate(ii).astype(np.uint8).tobytes(); B['pesi'] = np.concatenate(il).tobytes(); B['luce'] = np.round(ao * 255).clip(0, 255).astype(np.uint8).tobytes()
    J = giunti(V, F); bb = np.unique(np.array(F['body']).ravel()); y0 = V[bb, 1].min(); ks = 1.8 / (V[bb, 1].max() - y0); J = {n: ((J[n] - [0, y0, 0]) * ks * 1000).round(1).tolist() for n in J if not n.startswith('r-')}
    testa = dict(nv=len(ordv), nm=len(cen), nf=len(facce), nR=nR, nS=len(sub), nI=carte_mod.NIRIDE, carte=[[n, len(v)] for n, v, _ in carte_], pezzi=[[n, len(b)] for n, b in B.items()], lato=lato, scala=s)
    print({n: len(b) for n, b in B.items()}, 'totale', sum(map(len, B.values()))); return testa, b''.join(B.values()), J, P, Q
def tratti3(P, Q):
    # i tratti come punti nello spazio, già appoggiati alla pelle (mm)
    import importlib, tratti; P1, Q1 = suddividi(P, Q); import sculto; S = sculto.prepara(P1, triangoli(Q1)); out = []
    for x, (q, w) in zip(tratti.T, S): out.append(dict(m=x['mus'], n=x['n'], t=list(x['ten']), pe=x['penna'], so=x['sopra'], h=x['h'], q=x['q'], f=x['fam'], p=[[round(float(a) * 1000, 1) for a in p] + [round(float(r) * 1000, 1)] for p, r in zip(q, w)]))
    return out
if __name__ == '__main__':
    t, b, J, P, Q = modello(); js.dump(dict(testa=t, dati=base64.b64encode(b).decode()), open('dati/modello.json', 'w')); js.dump(J, open('dati/giunti.json', 'w'), indent=0); pickle_ = __import__('pickle'); pickle_.dump((P, Q), open('dati/corpo.pkl', 'wb')); print(js.dumps(t)[:400])
