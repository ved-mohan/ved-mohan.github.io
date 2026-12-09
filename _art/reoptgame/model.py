"""Exam-timetable toy model for the ReOpt-LLM game. Mirrors the JS solver exactly (same search order),
so node counts printed here are the ones the page shows.

Model: blocks 1..N go into slots, at most CAP per slot, some (block, slot) pairs forbidden.
pc[(i, j)] = students shared by blocks i and j, stored in both directions.
Cost of a schedule = double-booked students * W + blocks moved from the current schedule (tie-break: stability).
Double-booked students for a slot pair = (pc[i,j] + pc[j,i]) / 2  (the model reads both entries).
"""
import itertools

CAP = 2
W = 64   # > max moves, so conflicts dominate


def pair(pc, i, j):
    return pc.get((i, j), 0) + pc.get((j, i), 0)          # twice the shared students


def cost(pc, sched, cur):
    by = {}
    for b, s in sched.items():
        by.setdefault(s, []).append(b)
    c2 = sum(pair(pc, a, b) for bl in by.values() for a, b in itertools.combinations(bl, 2))
    mv = sum(1 for b in sched if cur and cur.get(b) != sched[b])
    return c2 * W // 2 + mv, c2 // 2, mv


def solve(m, cur=None, order=None, slot_first_cur=False, incumbent=None, fixed=None):
    """DFS branch and bound. Returns (best_sched, best_cost, nodes)."""
    blocks, slots, forbid, pc = m["blocks"], m["slots"], m["forbid"], m["pc"]
    order = order or blocks
    fixed = fixed or {}
    best = [None, incumbent[1] if incumbent else float("inf")]
    if incumbent:
        best[0] = dict(incumbent[0])
    nodes = [0]
    assign, load = {}, {s: 0 for s in slots}

    def rec(k, part):
        nodes[0] += 1
        if part >= best[1]:
            return
        if k == len(order):
            best[0], best[1] = dict(assign), part
            return
        b = order[k]
        cand = [fixed[b]] if b in fixed else list(slots)
        if slot_first_cur and cur and cur.get(b) in cand:
            cand.remove(cur[b]); cand.insert(0, cur[b])
        for s in cand:
            if load[s] >= CAP or (b, s) in forbid or s not in load:
                continue
            add = sum(pair(pc, b, o) for o, so in assign.items() if so == s) * W // 2
            add += 1 if (cur and cur.get(b) != s) else 0
            assign[b] = s; load[s] += 1
            rec(k + 1, part + add)
            del assign[b]; load[s] -= 1

    rec(0, 0)
    return best[0], best[1], nodes[0]


def feasible(m, sched):
    from collections import Counter
    ld = Counter(sched.values())
    return all(v <= CAP for v in ld.values()) and all((b, s) not in m["forbid"] for b, s in sched.items()) \
        and all(s in m["slots"] for s in sched.values())

