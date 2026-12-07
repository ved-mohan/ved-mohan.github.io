# Find a non-trivial toy: locked trips (fixed type) + extra out-and-back routes, so "all one type" is impossible.
import itertools, random, sys
import numpy as np
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 0)
Z = dict(a=1, c=1, d=2, e=2, f=2, g=3, i=3)
NODES = list(Z)
BASE = [("c","a"),("a","d"),("d","e"),("d","e"),("e","f"),("e","f"),("f","c"),("f","i"),("i","g"),("g","d")]
EXTRA = {"SEA<->LA": [("a","c"),("c","a")], "DAL<->ATL": [("i","f"),("f","i")], "NYC<->ATL": [("g","i"),("i","g")],
         "LA<->DAL": [("c","f"),("f","c")], "MSP<->NYC": [("d","g"),("g","d")], "SEA<->MSP": [("d","a"),("a","d")],
         "KC<->ATL": [("e","i"),("i","e")]}
def imb_matrix(arcs, A):          # A: (n_assign, m) of 0 (T) / 1 (L)
    n = len(NODES); idx = {k: i for i, k in enumerate(NODES)}
    M = np.zeros((len(arcs), n))
    for j, (u, v) in enumerate(arcs): M[j, idx[u]] -= 1; M[j, idx[v]] += 1
    L = A @ M; T = (1 - A) @ M
    return np.abs(L).sum(1) + np.abs(T).sum(1)
best = []
for trial in range(6000):
    k = random.choice([1, 2])
    extras = random.sample(sorted(EXTRA), k)
    arcs = BASE + [a for e in extras for a in EXTRA[e]]
    m = len(arcs)
    init = np.array([random.random() < 0.5 for _ in range(m)], dtype=float)
    nl = random.choice([2, 3, 4])
    locked = sorted(random.sample(range(m), nl))
    if len(set(init[locked])) < 2: continue          # locks of both types, so "all one type" is impossible
    free = [j for j in range(m) if j not in locked]
    G = np.array(list(itertools.product([0, 1], repeat=len(free))), dtype=float)
    A = np.tile(init, (len(G), 1)); A[:, free] = G
    I = imb_matrix(arcs, A)
    I0 = imb_matrix(arcs, init[None, :])[0]
    if I.min() != 0 or not (12 <= I0 <= 20): continue
    bal = A[I == 0]
    ch = (bal != init)
    zarr = np.array([Z[u] for u, v in arcs])
    zw = np.stack([(ch & (zarr == z)).sum(1) for z in (1, 2, 3)], 1)
    c = ch.sum(1); b = zw.max(1)
    ce = c.min(); eff = np.where(c == ce)[0]
    if ce < 4 or not all(b[eff] == ce): continue                  # every fewest-swaps plan loads one zone
    if len(set(int(np.argmax(zw[e])) for e in eff)) != 1: continue
    fair = np.where(b <= 2)[0]
    if len(fair) == 0: continue
    cf = c[fair].min()
    if not (1 <= cf - ce <= 3): continue
    fset = fair[c[fair] == cf]
    # non-trivial: the best plan mixes both types among swappable trips
    ef = bal[eff[0]][free]
    if ef.min() == ef.max(): continue
    # first taps: how many single swaps lower the imbalance
    singles = []
    for j in free:
        x = init.copy(); x[j] = 1 - x[j]; singles.append(imb_matrix(arcs, x[None, :])[0])
    good = sum(s < I0 for s in singles)
    if good < 2: continue
    # greedy player: always the biggest drop (ties: first); count swaps to 0 or stall
    x = init.copy(); steps = 0; cur = I0; seen = 0
    while cur > 0 and steps < 12:
        cand = []
        for j in free:
            y = x.copy(); y[j] = 1 - y[j]; cand.append((imb_matrix(arcs, y[None, :])[0], j))
        v, j = min(cand)
        if v >= cur: break
        x[j] = 1 - x[j]; cur = v; steps += 1
    greedy = int((x != init).sum()) if cur == 0 else -1
    best.append(dict(score=(greedy == -1 or greedy > ce, good, -len(eff), -len(fset)), extras=extras, init="".join("L" if v else "T" for v in init),
                     locked=locked, I0=int(I0), ce=int(ce), cf=int(cf), n_eff=len(eff), n_fair=len(fset), zone=int(np.argmax(zw[eff[0]])) + 1,
                     greedy=greedy, good=good, m=m))
best.sort(key=lambda d: d["score"], reverse=True)
print(len(best))
for d in best[:8]: print(d)
