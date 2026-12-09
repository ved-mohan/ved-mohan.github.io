/* ASK THE MODEL - a small pixel toy for the ReOpt-LLM post (vedm.dev/research).
   An exam timetable: ten subjects, two exams per time slot. Tap a request in plain words. The agent writes
   it as a small model patch, the solver re-solves from the saved timetable, and a check confirms the request.
   Then compare: the same request as a direct code edit that never reaches the model. The solver still
   returns a timetable that is valid under the old rules, and the request is missing (the paper's
   direct-code-edit baseline). Agent outputs are scripted; every re-solve is a real exact branch-and-bound
   search in your browser. Data and checks: _art/reoptgame/design.py (same search).
   Sprites: _art/reoptgame/*.aseprite, written into this file by _art/reoptgame/build.py. */
(function () {
    "use strict";
    var root = document.getElementById("reoptgame");
    if (!root) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /*DATA*/
    var PC0 = {"1,2":206,"1,3":184,"1,4":100,"1,5":25,"1,6":174,"1,7":233,"1,8":177,"1,9":211,"1,10":239,"2,3":172,"2,4":229,"2,5":192,"2,6":169,"2,7":40,"2,8":60,"2,9":218,"2,10":173,"3,4":195,"3,5":176,"3,6":20,"3,7":219,"3,8":172,"3,9":237,"3,10":180,"4,5":193,"4,6":239,"4,7":85,"4,8":238,"4,9":151,"4,10":215,"5,6":171,"5,7":193,"5,8":170,"5,9":110,"5,10":182,"6,7":202,"6,8":218,"6,9":183,"6,10":234,"7,8":180,"7,9":238,"7,10":75,"8,9":236,"8,10":30,"9,10":178};
    var BASE = {"3":"MON AM","6":"MON AM","4":"MON PM","9":"MON PM","2":"TUE AM","7":"TUE AM","1":"TUE PM","5":"TUE PM","8":"WED AM","10":"WED AM"};
    var TUNED = [9, 4, 6, 3, 1, 10, 8, 7, 2, 5];
    /*END DATA*/
    /*SPRITES*/
    var PAL = ["#f2ecdf", "#ff96a0", "#ffd24a", "#25252d", "#c49628", "#7fb0f0", "#3f7fd8", "#12101a", "#2a5aa8", "#543a2a", "#f2ddc4", "#ff6a55", "#6b5b8c"];
    var SPR = {"icon_check": ["......0", ".....00", "0...00.", "00.00..", ".000...", "..0...."], "icon_cross": ["00...00", ".00.00.", "..000..", ".00.00.", "00...00", "......."], "planner": [".......1........", ".......2........", ".......2........", "......343.......", "................", "..333333333333..", ".35555555555553.", ".36666666666663.", ".36007666600763.", ".36007666600763.", ".36666666666663.", ".36667777776663.", ".38888888888883.", "..333333333333..", "...3666666663...", "..388888888883.."], "registrar": [".....333333.....", "....39999993....", "...3999999993...", "..399aaaaaa993..", "..39aaaaaaaa93..", "..3a373aa373a3..", "..3aaaaaaaaaa3..", "..3aaaaaaaaaa3..", "...3aabbbbaa3...", "....3aaaaaa3....", ".....3aaaa3.....", "...33cccccc33...", "..3ccc0000ccc3..", ".3cccc0000cccc3.", ".3ccccc00ccccc3.", ".3cccccccccccc3."]};
    /*END SPRITES*/
    var PALKEY = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

    // ---- model: exams into time slots, at most CAP per slot ---------------------------------------------
    var W = 64, CAP = 2;
    var SLOTS5 = ["MON AM", "MON PM", "TUE AM", "TUE PM", "WED AM"];
    var BLOCKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    var NAME = ["", "BIO", "CHEM", "PHYS", "CALC", "HIST", "ENG", "ECON", "CS", "STATS", "PSYCH"];
    var TILE = ["#e58f6f", "#f2cc8f", "#8fc6a6", "#7fb0f0", "#b9a2e8", "#f29a98", "#9cc0b6", "#f6c56c", "#86d0ff", "#d4b27a"];

    function baseModel() {
        var pc = {};
        Object.keys(PC0).forEach(function (k) { var ij = k.split(","); pc[ij[0] + "," + ij[1]] = PC0[k]; pc[ij[1] + "," + ij[0]] = PC0[k]; });
        return { slots: SLOTS5.slice(), forbid: {}, pc: pc };
    }
    function copy(m) { return { slots: m.slots.slice(), forbid: Object.assign({}, m.forbid), pc: Object.assign({}, m.pc) }; }
    function pair(pc, a, b) { return (pc[a + "," + b] || 0) + (pc[b + "," + a] || 0); }      // twice the shared students
    function slotConf(m, s, slot) {
        var in_ = BLOCKS.filter(function (b) { return s[b] === slot; }), c = 0;
        for (var i = 0; i < in_.length; i++) for (var j = i + 1; j < in_.length; j++) c += pair(m.pc, in_[i], in_[j]);
        return c / 2;
    }
    function clashes(m, s) { return m.slots.reduce(function (t, sl) { return t + slotConf(m, s, sl); }, 0); }
    function feasible(m, s) {
        var load = {};
        return BLOCKS.every(function (b) {
            load[s[b]] = (load[s[b]] || 0) + 1;
            return m.slots.indexOf(s[b]) >= 0 && load[s[b]] <= CAP && !m.forbid[b + "|" + s[b]];
        });
    }
    // exact search; cost = exam clashes * W + exams moved from the saved timetable
    function solve(m, cur, o) {
        o = o || {};
        var order = o.order || BLOCKS, bestS = null, best = Infinity, nodes = 0;
        if (o.incumbent) { bestS = Object.assign({}, o.incumbent.s); best = o.incumbent.c; }
        var assign = {}, load = {};
        m.slots.forEach(function (s) { load[s] = 0; });
        (function rec(k, part) {
            nodes++;
            if (part >= best) return;
            if (k === order.length) { bestS = Object.assign({}, assign); best = part; return; }
            var b = order[k], cand = m.slots.slice();
            if (o.curFirst && cur && cand.indexOf(cur[b]) >= 0) { cand.splice(cand.indexOf(cur[b]), 1); cand.unshift(cur[b]); }
            for (var i = 0; i < cand.length; i++) {
                var s = cand[i];
                if (load[s] >= CAP || m.forbid[b + "|" + s]) continue;
                var add = 0;
                for (var x in assign) if (assign[x] === s) add += pair(m.pc, b, x);
                add = add * W / 2 + (cur && cur[b] !== s ? 1 : 0);
                assign[b] = s; load[s]++;
                rec(k + 1, part + add);
                delete assign[b]; load[s]--;
            }
        })(0, 0);
        return { s: bestS, nodes: nodes };
    }
    // the toolbox: warm start from the saved timetable + a search order tuned in advance
    function resolve(m, cur) {
        var inc = feasible(m, cur) ? { s: cur, c: clashes(m, cur) * W } : null;
        var fast = solve(m, cur, { order: TUNED, curFirst: true, incumbent: inc });
        return { s: fast.s, nodes: fast.nodes, scratch: solve(m, cur).nodes };
    }

    // ---- the requests: plain words, the patch the agent writes, the code edit, and an independent check.
    // Every string is short enough to sit on one line of a phone. ----
    var WHY = "The edit never reached the model.";
    var REQ = [
        { chip: "SHARED +120", ask: "120 more take both Calc and Stats.", hi: [4, 9],
          patch: "UPDATE shared(CALC,STATS) +120 → 271", code: "shared[\"CALC\",\"STATS\"] += 120",
          apply: function (m) { m.pc["4,9"] += 120; m.pc["9,4"] += 120; },
          // the model holds the new count (both directions); separation is the optimizer's call, reported as such
          check: function (m) { return m.pc["4,9"] === stored(4, 9) + 120 && m.pc["9,4"] === stored(4, 9) + 120; },
          good: function (m, s, moved) {
              return ["Shared students: 151 → 271.", s[4] !== s[9] ? (moved ? "Calc and Stats now sit apart." : "They were already apart.") : "Together is still best."];
          },
          bad: function () { return ["The model still says 151 shared.", WHY]; } },
        { chip: "BLOCK TIME", ask: "English can’t run Monday morning.", hi: [6],
          patch: "FORBID ENG in MON AM", code: "eng_slots.remove(\"MON AM\")",
          apply: function (m) { m.forbid["6|MON AM"] = 1; },
          check: function (m, s) { return !!m.forbid["6|MON AM"] && s[6] !== "MON AM"; },
          good: function () { return ["English is off Monday morning."]; },
          bad: function (m, s) { return [s[6] === "MON AM" ? "English is still on Monday morning." : "The rule is not in the model.", WHY]; } },
        { chip: "ADD TIME", ask: "Add Wednesday afternoon exams.", hi: [],
          patch: "ADD slot WED PM (2 exams)", code: "SLOTS.append(\"WED PM\")",
          apply: function (m) { m.slots.push("WED PM"); },
          check: function (m) { return m.slots.indexOf("WED PM") >= 0; },
          good: function (m, s) { return [BLOCKS.some(function (b) { return s[b] === "WED PM"; }) ? "Wednesday afternoon is open and in use." : "Wednesday afternoon is open."]; },
          bad: function () { return ["Wednesday afternoon sits empty.", WHY]; } }
    ];
    function stored(i, j) { return PC0[Math.min(i, j) + "," + Math.max(i, j)]; }

    // ---- drawing --------------------------------------------------------------------------------------
    function spriteSVG(name, cls, mono) {
        var rows = SPR[name], out = "";
        rows.forEach(function (row, yy) {
            var run;
            for (var xx = 0; xx < row.length; xx += run) {
                var ch = row[xx];
                run = 1;
                while (xx + run < row.length && row[xx + run] === ch) run++;
                if (ch !== ".") out += "<rect x=\"" + xx + "\" y=\"" + yy + "\" width=\"" + run + "\" height=\"1\" fill=\"" + (mono ? "currentColor" : PAL[PALKEY.indexOf(ch)]) + "\"/>";
            }
        });
        return "<svg class=\"" + (cls || "") + "\" viewBox=\"0 0 " + rows[0].length + " " + rows.length + "\" shape-rendering=\"crispEdges\" aria-hidden=\"true\">" + out + "</svg>";
    }
    function ico(ok) { return spriteSVG(ok ? "icon_check" : "icon_cross", "rg-ico", true); }
    // Nothing on screen is torn down and rebuilt: text cross-fades in place, buttons only change state.
    function swap(el, fn) {
        if (reduce) { fn(); el.classList.remove("is-stale"); return; }
        clearTimeout(el._t);
        el._fn = fn;
        el.classList.add("is-out");
        el._t = setTimeout(function () { el._fn(); el.classList.remove("is-out", "is-stale"); }, 160);
    }
    function setText(el, text) { if (el.textContent !== text) swap(el, function () { el.textContent = text; }); }
    // status: pixel badges (what happened) + short lines (why)
    function badge(ok, text) { return "<span class=\"rg-badge " + (ok == null ? "is-wait" : ok ? "is-ok" : "is-bad") + "\">" + (ok == null ? "" : ico(ok)) + text + "</span>"; }
    function status(badges, lines) {
        swap(S.result, function () {
            S.result.innerHTML = "<span class=\"rg-badges\">" + badges.join("") + "</span>" +
                (lines || []).map(function (t) { return "<span class=\"rg-say\">" + t + "</span>"; }).join("");
        });
    }
    function stale() { S.result.classList.add("is-stale"); S.details.classList.add("is-stale"); }
    function fmt(n) { return n.toLocaleString("en-US"); }
    var q = function (s) { return root.querySelector(s); };
    var S = { who: q(".rg-who"), bubble: q(".rg-bubble"), chips: q(".rg-chips"), bot: q(".rg-bot"), line: q(".rg-line"),
              table: q(".rg-table"), result: q(".rg-result"), conf: q(".rg-conf"), views: q(".rg-views"),
              details: q(".rg-details"), reset: q("[data-a=reset]") };
    S.who.innerHTML = spriteSVG("registrar", "rg-face");
    S.bot.innerHTML = spriteSVG("planner", "rg-botimg");

    var tiles = {};
    BLOCKS.forEach(function (b) {
        var t = document.createElement("div");
        t.className = "rg-tile";
        t.style.setProperty("--bc", TILE[b - 1]);
        t.textContent = NAME[b];
        tiles[b] = t;
    });
    // a real timetable: days across, AM / PM down the left, two exams per cell. Built once; only tiles move.
    var DAYS = ["MON", "TUE", "WED"], HALVES = ["AM", "PM"], cells = {};
    (function buildTable() {
        var html = "<div class=\"rg-corner\"></div>" + DAYS.map(function (d) { return "<div class=\"rg-day\">" + d + "</div>"; }).join("");
        HALVES.forEach(function (h) {
            html += "<div class=\"rg-half\">" + h + "</div>";
            DAYS.forEach(function (d) {
                html += "<div class=\"rg-slot\" data-slot=\"" + d + " " + h + "\"><div class=\"rg-cell\"></div><div class=\"rg-cell\"></div>" +
                        "<div class=\"rg-cf\"><span class=\"rg-ban\"></span><span class=\"rg-cc\"></span></div></div>";
            });
        });
        S.table.innerHTML = html;
        [].slice.call(S.table.querySelectorAll(".rg-slot")).forEach(function (el) {
            cells[el.getAttribute("data-slot")] = { el: el, places: el.querySelectorAll(".rg-cell"), cc: el.querySelector(".rg-cc"), ban: el.querySelector(".rg-ban") };
        });
    })();
    function drawTable(m, s, hi, animate) {
        var first = {};
        if (animate && !reduce) BLOCKS.forEach(function (b) { if (tiles[b].isConnected) first[b] = tiles[b].getBoundingClientRect(); });
        Object.keys(cells).forEach(function (sl) {
            var c = cells[sl], open = m.slots.indexOf(sl) >= 0, inSlot = BLOCKS.filter(function (b) { return s[b] === sl; });
            if (open && c.el.classList.contains("is-off") && animate && !reduce) { c.el.classList.remove("is-new"); void c.el.offsetWidth; c.el.classList.add("is-new"); }
            c.el.classList.toggle("is-off", !open);
            [0, 1].forEach(function (i) {
                var cell = c.places[i], b = inSlot[i];
                if (b) cell.appendChild(tiles[b]);
                [].slice.call(cell.children).forEach(function (t) { if (t !== tiles[b]) cell.removeChild(t); });
            });
            var n = slotConf(m, s, sl);
            c.cc.textContent = !open ? "NO EXAMS" : inSlot.length > 1 ? n : "0";
            c.cc.className = "rg-cc" + (open && n >= 150 ? " is-bad" : "");
            var bans = BLOCKS.filter(function (b) { return m.forbid[b + "|" + sl]; });
            c.ban.textContent = bans.length ? "NO " + bans.map(function (b) { return NAME[b]; }).join(",") : "";
            c.el.classList.toggle("is-closed", bans.length > 0);
        });
        BLOCKS.forEach(function (b) {
            tiles[b].classList.toggle("is-hi", (hi || []).indexOf(b) >= 0);
            tiles[b].classList.toggle("is-bad", !!m.forbid[b + "|" + s[b]]);
        });
        S.conf.textContent = clashes(m, s);
        if (animate && !reduce) {
            BLOCKS.forEach(function (b) {
                var f = first[b];
                if (!f) return;
                var l = tiles[b].getBoundingClientRect(), dx = f.left - l.left, dy = f.top - l.top;
                if (!dx && !dy) return;
                var t = tiles[b];
                t.style.transition = "none";
                t.style.transform = "translate(" + dx + "px," + dy + "px)";
                void t.offsetWidth;
                t.style.transition = "transform 0.7s cubic-bezier(.5,0,.3,1)";
                t.style.transform = "";
            });
        }
    }

    // ---- state: the patch path is the real timeline; the code edit is a what-if from the same start -------
    var model, sched, used, busy = false, run = 0, touched = false, last = null;
    function later(ms, fn) { var my = run; setTimeout(function () { if (my === run) fn(); }, reduce ? 0 : ms); }

    // request buttons and outcome tabs are built once; afterwards only their state changes
    S.chips.innerHTML = REQ.map(function (r, i) { return "<button type=\"button\" data-r=\"" + i + "\">" + ico(true) + "<span>" + r.chip + "</span></button>"; }).join("");
    var chipEls = [].slice.call(S.chips.children);
    chipEls.forEach(function (b, i) { b.addEventListener("click", function () { touched = true; ask(i); }); });
    S.views.innerHTML = "<button type=\"button\" data-v=\"patch\">" + ico(true) + "<span>PATCH</span></button>" +
        "<button type=\"button\" data-v=\"code\">" + ico(false) + "<span></span></button>";
    var viewEls = [].slice.call(S.views.children), codeLabel = viewEls[1].querySelector("span");
    viewEls.forEach(function (b) { b.addEventListener("click", function () { touched = true; view(b.getAttribute("data-v")); }); });
    function drawChips() {
        chipEls.forEach(function (b, i) { b.disabled = !!(used[i] || busy); b.classList.toggle("is-used", !!used[i]); });
    }
    function drawViews() {
        var on = !!last && !busy;
        viewEls.forEach(function (b) {
            b.disabled = !on;
            b.setAttribute("aria-pressed", last && last.view === b.getAttribute("data-v") ? "true" : "false");
        });
        var seenIt = !!(last && last.codeSeen);
        viewEls[1].classList.toggle("is-seen", seenIt);
        codeLabel.textContent = seenIt ? "CODE EDIT" : "COMPARE: CODE EDIT";
    }
    function setLine(cls, text) { swap(S.line, function () { S.line.className = "rg-line " + cls; S.line.textContent = text; }); }
    function reset() {
        run++; busy = false; last = null;
        model = baseModel(); sched = Object.assign({}, BASE); used = {};
        setText(S.bubble, "Tap a request above.");
        setLine("is-idle", "The agent writes a model patch.");
        setText(S.details, "");
        swap(S.result, function () { S.result.innerHTML = ""; });
        drawChips(); drawViews();
        drawTable(model, sched, [], true);
    }
    function typeLine(cls, text, done) {
        clearTimeout(S.line._t); S.line.classList.remove("is-out");
        S.line.className = "rg-line " + cls;
        if (reduce) { S.line.textContent = text; done(); return; }
        var i = 0, my = run;
        (function step() {
            if (my !== run) return;
            S.line.textContent = text.slice(0, i) + (i < text.length ? "█" : "");
            if (i++ < text.length) setTimeout(step, 30); else done();
        })();
    }
    function showPatch(typed) {
        var r = REQ[last.i];
        if (!typed) setLine("is-patch", r.patch);
        drawTable(last.model, last.sched, r.hi, true);
        var ok = r.check(last.model, last.sched);
        status([badge(ok, ok ? "REQUEST MET" : "CHECK FAILED")], r.good(last.model, last.sched, last.moved));
        setText(S.details, fmt(last.nodes) + " nodes warm, " + fmt(last.scratch) + " cold");
    }
    function showCode(typed) {
        var r = REQ[last.i];
        if (!typed) setLine("is-code", r.code);
        // the request as asked, against the timetable that came back from the unchanged model
        var asked = copy(last.before.model); r.apply(asked);
        drawTable(asked, last.before.sched, r.hi, true);
        status([badge(true, "VALID, OLD RULES"), badge(false, "REQUEST MISSING")], r.bad(last.before.model, last.before.sched));
        setText(S.details, "Scripted, like the paper’s baseline.");
    }
    function view(v) {
        if (!last || busy || v === last.view) return;
        last.view = v;
        track("view-" + v);
        if (v === "patch") { showPatch(false); drawViews(); return; }
        if (last.codeSeen) { showCode(false); drawViews(); return; }
        // first time: type the code edit, then show what the solver does with it
        busy = true; drawChips(); drawViews();
        stale();
        typeLine("is-code", REQ[last.i].code, function () {
            later(300, function () {
                status([badge(null, "RE-SOLVING…")]);
                later(500, function () {
                    last.codeSeen = true; busy = false;
                    showCode(true); drawChips(); drawViews();
                });
            });
        });
    }
    function ask(i) {
        if (busy || used[i]) return;
        busy = true;
        var r = REQ[i];
        used[i] = true;
        last = null;
        drawChips(); drawViews();
        setText(S.bubble, "“" + r.ask + "”");
        stale();
        drawTable(model, sched, r.hi, true);
        track("ask-" + i);
        later(500, function () {
            typeLine("is-patch", r.patch, function () {
                later(300, function () {
                    status([badge(null, "RE-SOLVING…")]);
                    var m = copy(model); r.apply(m);
                    var res = resolve(m, sched);
                    later(500, function () {
                        var moved = BLOCKS.filter(function (b) { return sched[b] !== res.s[b]; }).length;
                        last = { i: i, before: { model: model, sched: sched }, model: m, sched: res.s, moved: moved,
                                 nodes: res.nodes, scratch: res.scratch, view: "patch", codeSeen: false };
                        model = m; sched = res.s;
                        busy = false;
                        showPatch(true);
                        drawChips(); drawViews();
                    });
                });
            });
        });
    }
    S.reset.addEventListener("click", function () { touched = true; reset(); track("reset"); });

    var seen = {};
    function track(a) {
        if (seen[a] || !window.track) return;
        seen[a] = 1; window.track("#research/reoptgame-" + a, "ReOpt toy: " + a);
        if (a !== "seen" && !seen.play) { seen.play = 1; window.track("#research/reoptgame-play", "ReOpt toy: played"); }
    }

    reset();
    // the first time it is on screen, play the first request once (after a beat) so something moves
    if ("IntersectionObserver" in window) {
        var shown = false;
        new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                if (!e.isIntersecting || e.intersectionRatio < 0.6 || shown) return;
                shown = true; track("seen");
                if (!reduce) setTimeout(function () { if (!touched && !busy && !Object.keys(used).length) ask(0); }, 2200);
            });
        }, { threshold: [0.6] }).observe(root);
    }
})();
