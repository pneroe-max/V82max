from carte import *
from scipy.sparse.csgraph import connected_components
def spigoli(Q):
    # facce vicine per spigolo: coppie (f, g) e spigoli (a, b)
    E = {}; out = []
    for f, q in enumerate(Q):
        for k in range(4): a, b = int(q[k]), int(q[(k + 1) % 4]); E.setdefault((min(a, b), max(a, b)), []).append(f)
    return [(v[0], v[1], e) for e, v in E.items() if len(v) == 2]
def carte_mezzo(P, Q, zona):
    # facce di sinistra da spianare e numero di carta di ognuna
    c = P[Q].mean(1); R = np.where((c[:, 0] > 0) & np.isin(zona, [PARTI.index(x) for x in ('torso', 'braccio', 'avambraccio', 'coscia', 'gamba')]))[0]; q = Q[R]; n = np.cross(P[q[:, 2]] - P[q[:, 0]], P[q[:, 3]] - P[q[:, 1]]); n /= np.linalg.norm(n, axis=1)[:, None]
    sp_ = spigoli(q); I = np.array([[a, b] for a, b, _ in sp_]); m = len(R); A = sp.csr_matrix((np.ones(len(I) * 2), (np.r_[I[:, 0], I[:, 1]], np.r_[I[:, 1], I[:, 0]])), (m, m)); g = np.asarray(A.sum(1)).ravel()
    z = zona[R].copy()
    # braccio e avambraccio in un pezzo solo per lato, coscia e gamba anche: meno tagli
    gr = z.copy(); n2 = n.copy()
    for _ in range(6): n2 = (n2 + A @ n2) / (1 + g)[:, None]
    # verso «davanti» di ogni pezzo: per il braccio è l'asse del gomito ruotato
    ass = {0: np.array([0, 0, 1.]), 4: np.array([.12, 0, 1.]), 5: np.array([.12, 0, 1.])}; S, E_, W_ = np.array([196, 1445, 22.]), np.array([369, 1247, 20.]), np.array([507, 1117, 213.]); hx = np.cross(E_ - S, W_ - E_); hx /= np.linalg.norm(hx); d = (W_ - S) / np.linalg.norm(W_ - S); ass[1] = np.cross(hx, d); ass[1] *= np.sign(ass[1][2]) or 1; ass[2] = ass[1]
    lato = np.zeros(m, int)
    for k, a in ass.items(): lato[gr == k] = ((n2[gr == k] @ (a / np.linalg.norm(a))) > 0)
    car = gr * 2 + lato
    # isolotti: vanno col vicino più grande
    for _ in range(4):
        same = car[I[:, 0]] == car[I[:, 1]]; B = sp.csr_matrix((np.ones(same.sum()), (I[same, 0], I[same, 1])), (m, m)); nc, lab = connected_components(B, False); s = np.bincount(lab)
        for k in np.where(s < 60)[0]:
            f = np.where(lab == k)[0]; v = np.concatenate([I[np.isin(I[:, 0], f), 1], I[np.isin(I[:, 1], f), 0]]); v = v[~np.isin(v, f)]
            if len(v): car[f] = np.bincount(car[v]).argmax()
        # bordi più lisci: chi ha più vicini dell'altra carta passa di là
        for _ in range(3):
            for k in range(m):
                v = np.r_[I[I[:, 0] == k, 1], I[I[:, 1] == k, 0]]; v = v[gr[v] == gr[k]]; o = (car[v] != car[k]).sum()
                if o >= 3 or (len(v) and o > len(v) / 2): car[k] = car[v][car[v] != car[k]][0]
    same = car[I[:, 0]] == car[I[:, 1]]; B = sp.csr_matrix((np.ones(same.sum()), (I[same, 0], I[same, 1])), (m, m)); nc, lab = connected_components(B, False)
    return R, lab, nc
def fai(lato=1024):
    P, Q, u, W, zona, nb, V, F = mezzo(); R, lab, nc = carte_mezzo(P, Q, zona); uv, tri, qq, info = [], [], [], []
    for k in range(nc):
        q = Q[R[lab == k]]; v, i = np.unique(q.ravel(), return_inverse=True); i = i.reshape(-1, 4); t = np.concatenate([i[:, [0, 1, 2]], i[:, [0, 2, 3]]]); e = {}
        for f in i:
            for j in range(4): a, b = f[j], f[(j + 1) % 4]; e[(min(a, b), max(a, b))] = e.get((min(a, b), max(a, b)), 0) + 1
        chi = len(v) - len(e) + len(i); U, st, ar = spiana(P[v], t); print('carta', k, 'facce', len(i), 'eulero', chi, 'area %.3f' % ar.sum(), 'stiro %.2f..%.2f' % (np.percentile(st, 1), np.percentile(st, 99)), 'capovolte', (st < 0).sum()); uv.append(U); tri.append(t); qq.append((v, i)); info.append((ar.sum(), st))
    s, res, pieno = impacca(uv, tri, lato); print('scala %.1f texel/m = %.2f mm a texel, pieno %.2f' % (s, 1000 / s, pieno)); return P, Q, u, W, zona, nb, V, F, R, lab, res, qq, s
if __name__ == '__main__':
    import cv2, pickle
    o = fai(); pickle.dump(o, open('dati/atlante.pkl', 'wb')); im = np.zeros((1024, 1024, 3), np.uint8); rng = np.random.default_rng(3)
    for r, (v, i) in zip(o[10], o[11]):
        col = rng.integers(60, 230, 3).tolist()
        for f in i: cv2.fillPoly(im, [np.round(r[f] * 16).astype(np.int32)], col, cv2.LINE_AA, 4)
        for f in i: cv2.polylines(im, [np.round(r[f] * 16).astype(np.int32)], True, (20, 20, 20), 1, cv2.LINE_AA, 4)
    cv2.imwrite('atl.png', im)
