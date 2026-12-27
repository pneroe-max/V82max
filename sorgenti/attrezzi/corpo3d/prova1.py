import numpy as np, json
from mh import *; from maglia import *
def scrivi(nome, P, T, C=None, E=None):
    N = normali(P, T); C = np.full_like(P, .52) if C is None else C; E = np.zeros_like(P) if E is None else E
    with open('dati/' + nome, 'wb') as f: f.write(np.array([len(P), len(T)], np.uint32).tobytes()); [f.write(np.asarray(x, np.float32).tobytes()) for x in (P, N, C, E)]; f.write(np.asarray(T, np.uint32).tobytes())
def corpo(V, F):
    P, Q, u = compatta(V, F['body'] + F['helper-l-eye'] + F['helper-r-eye']); y0 = P[:, 1].min(); H = P[:, 1].max() - y0; P = (P - [0, y0, 0]) * 1.8 / H; return P, Q, u
if __name__ == '__main__':
    viste = []
    for n, a in [('medio', dict(muscoli=.5)), ('atleta', dict(muscoli=.75)), ('max', dict(muscoli=1.)), ('maxmagro', dict(muscoli=1., peso=.3))]:
        V, F = uomo(**a); P, Q, u = corpo(V, F); scrivi(n, P, triangoli(Q)); viste += [dict(file=n, az=z, nome=n + ' ' + str(z)) for z in (0, 40, 180)]
    json.dump(dict(viste=viste, w=300, h=560, col=6, k=2), open('v1.json', 'w'))
