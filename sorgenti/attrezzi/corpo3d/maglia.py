import numpy as np
def triangoli(Q):
    T = []
    for q in Q:
        T.append(q[:3])
        if len(q) == 4: T.append([q[0], q[2], q[3]])
    return np.array(T, np.uint32)
def normali(P, T):
    n = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for k in range(3): np.add.at(n, T[:, k], f)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
def suddividi(P, Q, extra=None):
    # Catmull-Clark; Q quadrati (n,4). extra: attributi per vertice, interpolati lineari
    Q = np.asarray(Q); n = len(P); E = np.concatenate([Q[:, [0, 1]], Q[:, [1, 2]], Q[:, [2, 3]], Q[:, [3, 0]]]); Es = np.sort(E, 1); U, inv, cnt = np.unique(Es, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); nf = len(Q); ne = len(U)
    F = P[Q].mean(1); ef = np.zeros((ne, 3)); np.add.at(ef, inv, np.tile(F, (4, 1))); mid = P[U].mean(1); ep = np.where((cnt == 2)[:, None], (P[U].sum(1) + ef) / 4, mid)
    val = np.zeros(n); np.add.at(val, Q.ravel(), 1); fa = np.zeros((n, 3)); np.add.at(fa, Q.ravel(), np.repeat(F, 4, 0)); fa /= np.maximum(val, 1)[:, None]
    me = np.zeros((n, 3)); vm = np.zeros(n); np.add.at(me, U.ravel(), np.repeat(mid, 2, 0)); np.add.at(vm, U.ravel(), 1); me /= np.maximum(vm, 1)[:, None]
    k = np.maximum(val, 1)[:, None]; vp = (fa + 2 * me + (k - 3) * P) / k
    bo = cnt == 1; b = np.unique(U[bo].ravel())
    if len(b): s = np.zeros((n, 3)); c = np.zeros(n); np.add.at(s, U[bo].ravel(), np.repeat(mid[bo], 2, 0)); np.add.at(c, U[bo].ravel(), 1); vp[b] = (s[b] / c[b][:, None] + P[b]) / 2
    e = inv.reshape(4, nf).T + n + nf; f = np.arange(nf) + n
    N = np.concatenate([np.stack([Q[:, i], e[:, i], f, e[:, (i + 3) % 4]], 1) for i in range(4)])
    out = np.concatenate([vp, F, ep])
    if extra is None: return out, N
    return out, N, np.concatenate([extra, extra[Q].mean(1), extra[U].mean(1)])
def compatta(P, Q):
    u, i = np.unique(np.asarray(Q).ravel(), return_inverse=True); return P[u], i.reshape(np.asarray(Q).shape), u
