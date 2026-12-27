# il corpo definitivo: atleta asciutto come nelle immagini di riferimento
import json
from prova1 import *; from ricetta import VISO, figura
def due(n, k): return [(n, k), (n.replace('/l-', '/r-'), k)]
CORPO_E = due('arms/l-upperarm-muscle-incr', .5) + due('arms/l-upperarm-shoulder-muscle-incr', .4) + due('arms/l-lowerarm-muscle-incr', .55) + due('legs/l-upperleg-muscle-incr', .9) + due('legs/l-lowerleg-muscle-incr', .7) + [('torso/torso-muscle-pectoral-incr', .5), ('torso/torso-muscle-dorsi-incr', .1), ('stomach/stomach-tone-incr', .8), ('buttocks/buttocks-volume-incr', .5), ('torso/torso-scale-horiz-decr', .28), ('arms/measure-upperarm-length-incr', .5)] + due('hands/l-hand-scale-decr', .55)
def corpo_e(): V, F = figura(CORPO_E, VISO, .88, .40, .45); return V, F
if __name__ == '__main__':
    V, F = corpo_e(); P, Q, u = corpo(V, F); P1, Q1 = suddividi(P, np.array(Q)); scrivi('e', P1, triangoli(Q1), np.full_like(P1, .72))
    J = giunti(V, F); b = np.unique(np.array(F['body']).ravel()); y0 = V[b, 1].min(); k = 1.8 / (V[b, 1].max() - y0)
    for n in sorted(J):
        if n.startswith('r-') or 'eye' in n or 'mouth' in n or 'jaw' in n or 'tongue' in n: continue
        print(n, ((J[n] - [0, y0, 0]) * k * 1000).round().astype(int))
    v = [dict(file='e', az=z, nome=str(z), orto=.95, mira=[0, .93, 0], passo=50) for z in (0, 90, 180)]
    json.dump(dict(viste=v, w=640, h=1000, col=3, k=2), open('v8.json', 'w'))
