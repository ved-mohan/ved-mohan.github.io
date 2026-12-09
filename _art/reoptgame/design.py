"""Hand-built data for the ReOpt-LLM toy, checked with the same exact search the page runs.
Run: python design.py   (plays every tap order; asserts the fast re-solve is still optimal; writes data.json)"""
import itertools, json, random
from model import solve, cost, feasible

SLOTS = ["MON AM", "MON PM", "TUE AM", "TUE PM", "WED AM"]
B = list(range(1, 11))
BASE = {3: "MON AM", 6: "MON AM", 4: "MON PM", 9: "MON PM", 2: "TUE AM", 7: "TUE AM",
        1: "TUE PM", 5: "TUE PM", 8: "WED AM", 10: "WED AM"}
LOW = {(3, 6): 20, (4, 9): 151, (2, 7): 40, (1, 5): 25, (8, 10): 30,      # saved schedule's pairs
       (1, 4): 100, (5, 9): 110,                                           # where 4 and 9 go once (4,9) = 271
       (2, 8): 60, (7, 10): 75,                                            # where 2 and 7 go once (2,7) = 130
       (4, 7): 85}                                                         # request 5's stored count
r = random.Random(7)
PC = {}
for i in B:
    for j in B:
        if i < j:
            v = LOW.get((i, j), r.randrange(165, 245))
            PC[(i, j)] = PC[(j, i)] = v

def mk(pc, slots=SLOTS, forbid=()):
    return {"blocks": B, "slots": list(slots), "forbid": set(forbid), "pc": dict(pc)}
def add(pc, i, j, d, both=True):
    pc = dict(pc); pc[(i, j)] += d
    if both: pc[(j, i)] += d
    return pc
def setv(pc, i, j, v):
    pc = dict(pc); pc[(i, j)] = pc[(j, i)] = v; return pc
def show(tag, m, s):
    by = {}
    for b, sl in s.items(): by.setdefault(sl, []).append(b)
    print(f"{tag:8s} conflicts={cost(m['pc'], s, None)[1]:4d}  " + "  ".join(f"{sl}:{sorted(by.get(sl, []))}" for sl in m["slots"]))
def same(s, a, b): return s[a] == s[b]

base = mk(PC)
opt, oc, n = solve(base)
assert cost(PC, opt, None)[1] == cost(PC, BASE, None)[1], "saved schedule must be optimal"
show("base", base, BASE)

# ---- the toy: three requests, tapped in any order; each re-solve starts from the last schedule ----
def tuned_order(pc):
    tot = {b: sum(v for (i, j), v in pc.items() if i == b) for b in B}
    return sorted(B, key=lambda b: (-tot[b], b))
TUNED = tuned_order(PC)          # tuned in advance on the original instance
REQ = {"4,9": lambda m: mk(add(m["pc"], 4, 9, 120), m["slots"], m["forbid"]),
       "6 off MON AM": lambda m: mk(m["pc"], m["slots"], set(m["forbid"]) | {(6, "MON AM")}),
       "WED PM": lambda m: mk(m["pc"], m["slots"] + ["WED PM"], m["forbid"])}
for order in itertools.permutations(REQ):
    m, cur, line = base, BASE, []
    for k in order:
        m = REQ[k](m)
        inc = (cur, cost(m["pc"], cur, cur)[0]) if feasible(m, cur) else None
        s, c, n = solve(m, cur, order=TUNED, slot_first_cur=True, incumbent=inc)
        s0, c0, n0 = solve(m, cur)
        assert c == c0, "tuned warm start must reach the same optimum"
        line.append(f"{k}: moved {sum(cur[b] != s[b] for b in B)}, {n}/{n0} steps")
        cur = s
    print(" | ".join(line))

json.dump({"pc": {f"{i},{j}": v for (i, j), v in PC.items() if i < j}, "base": BASE, "tuned": TUNED},
          open("data.json", "w"), indent=0)
