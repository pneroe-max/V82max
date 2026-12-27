# Corpo di partenza: MakeHuman (dati CC0). Legge la base e le deformazioni, restituisce vertici in metri, facce, articolazioni
import numpy as np, gzip, json, os
D = '/home/claude/corpo/anny/anny/data/mpfb2/'
def base():
    V, F, g = [], {}, None
    for r in open(D + '3dobjs/base.obj'):
        if r[:2] == 'v ': V.append([float(x) for x in r.split()[1:4]])
        elif r[:2] == 'g ': g = r.split()[1]; F.setdefault(g, [])
        elif r[:2] == 'f ': F[g].append([int(x.split('/')[0]) - 1 for x in r.split()[1:]])
    return np.array(V), F
def bersaglio(nome):
    d = {}
    p = D + 'targets/' + nome + '.target.gz'
    I, X = [], []
    for r in gzip.open(p, 'rt'):
        if r[0] in '#\n' or not r.strip(): continue
        c = r.split(); I.append(int(c[0])); X.append([float(x) for x in c[1:4]])
    return np.array(I, int), np.array(X, float).reshape(-1, 3)
def componi(ricetta):
    V, F = base()
    for n, k in ricetta:
        if abs(k) < 1e-6: continue
        i, x = bersaglio(n); V[i] += k * x
    return V, F
def giunti(V, F): return {g[6:]: V[np.unique(np.array(q).ravel())].mean(0) for g, q in F.items() if g.startswith('joint-')}
def uomo(muscoli=.85, peso=.5, ideale=.7, altezza=0., extra=()):
    # muscoli 0.5 medio, 1 massimo; peso 0 minimo, .5 medio, 1 massimo
    m = {'maxmuscle': max(0, muscoli * 2 - 1), 'averagemuscle': 1 - abs(muscoli * 2 - 1), 'minmuscle': max(0, 1 - muscoli * 2)}
    w = {'maxweight': max(0, peso * 2 - 1), 'averageweight': 1 - abs(peso * 2 - 1), 'minweight': max(0, 1 - peso * 2)}
    r = [('macrodetails/caucasian-male-young', 1.)]
    for a, x in m.items():
        for b, y in w.items():
            k = x * y; r.append((f'macrodetails/universal-male-young-{a}-{b}', k)); r.append((f'macrodetails/proportions/male-young-{a}-{b}-' + ('idealproportions' if ideale > 0 else 'uncommonproportions'), k * abs(ideale)))
            if altezza: r.append((f'macrodetails/height/male-young-{a}-{b}-' + ('maxheight' if altezza > 0 else 'minheight'), k * abs(altezza)))
    return componi(r + list(extra))
if __name__ == '__main__':
    V, F = uomo(); J = giunti(V, F); b = np.unique(np.array(F['body']).ravel()); print(len(V), len(b), len(F['body']), V[b].min(0), V[b].max(0)); H = V[b, 1].max() - V[b, 1].min(); k = 1.8 / H; y0 = V[b, 1].min()
    for n in ['pelvis', 'spine-1', 'spine-2', 'spine-3', 'spine-4', 'neck', 'head', 'head-2', 'l-clavicle', 'l-scapula', 'l-shoulder', 'l-elbow', 'l-hand', 'l-finger-3-1', 'l-finger-3-4', 'l-upper-leg', 'l-knee', 'l-ankle', 'l-foot-1', 'l-foot-2', 'l-toe-1-1', 'l-toe-2-1', 'l-toe-2-4', 'l-eye']: print(n, ((J[n] - [0, y0, 0]) * k * 1000).round().astype(int))
