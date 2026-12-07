/* SWAP! - a single-screen arcade puzzle for the FAIR-SUB post (vedm.dev/research).
   Seven cities on a blocky US map, three zones, twelve scheduled truck trips. Each trip carries one
   53' trailer or two 28' trailers; two loads are locked to the trailer they need. Goal: balance every
   city with as few swaps as possible, without overloading any zone (a swap is work for the zone the
   trip leaves; more than 2 is over capacity). The fewest-swaps answer puts all 4 swaps on Central;
   the best answer within capacity takes 6, two per zone. Both are exact: the page checks every
   assignment on load. Playfield, cities and pixel sprites come from _art/swapgame/build.py
   (Aseprite sources in _art/swapgame). */
(function () {
    "use strict";
    var root = document.getElementById("swapgame");
    if (!root) return;

    var NS = "http://www.w3.org/2000/svg";
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var PIXEL = "'Press Start 2P', monospace";

    /*HUBS*/
    var MAPW = 600, MAPH = 377;
    var HUBXY = {"a": [55.6, 25.9, "Seattle", "SEA"], "c": [48.8, 224.5, "Los Angeles", "LA"], "d": [346.2, 88.5, "Minneapolis", "MSP"], "e": [299.8, 183.7, "Kansas City", "KC"], "f": [262.8, 294.7, "Dallas", "DAL"], "g": [539.2, 132.2, "New York", "NYC"], "i": [455.6, 254.1, "Atlanta", "ATL"]};
    /*END HUBS*/
    /*PIXMAP*/
    var CELL = 6;
    var PIX = [[],[[10,1,1]],[[6,2,1],[10,5,1]],[[6,3,1],[10,9,1]],[[6,19,1],[95,1,3]],[[6,25,1],[93,3,3]],[[6,32,1],[38,3,2],[52,1,2],[93,4,3]],[[6,32,1],[38,15,2],[93,4,3]],[[5,33,1],[38,20,2],[93,5,3]],[[5,33,1],[38,22,2],[93,6,3]],[[4,34,1],[38,21,2],[63,1,3],[92,6,3]],[[4,34,1],[38,20,2],[62,3,3],[67,2,3],[90,6,3]],[[4,34,1],[38,23,2],[61,11,3],[86,10,3]],[[3,35,1],[38,26,2],[64,3,3],[69,1,3],[85,9,3]],[[3,35,1],[38,27,2],[65,1,3],[69,3,3],[84,10,3]],[[2,36,1],[38,27,2],[69,3,3],[85,9,3]],[[2,36,1],[38,26,2],[68,4,3],[84,10,3]],[[2,35,1],[37,28,2],[67,5,3],[73,1,3],[81,14,3]],[[2,35,1],[37,28,2],[67,7,3],[80,15,3]],[[1,36,1],[37,28,2],[68,6,3],[80,14,3]],[[1,36,1],[37,28,2],[68,6,3],[79,12,3],[92,1,3]],[[2,35,1],[37,28,2],[68,5,3],[78,14,3]],[[1,36,1],[37,24,2],[61,4,3],[68,5,3],[76,14,3]],[[1,36,1],[37,24,2],[61,5,3],[67,23,3]],[[2,35,1],[37,23,2],[60,30,3]],[[2,38,1],[40,20,2],[60,30,3]],[[3,37,1],[40,20,2],[60,26,3],[87,1,3]],[[2,38,1],[40,19,2],[59,27,3],[87,2,3]],[[3,37,1],[40,19,2],[59,28,3],[88,1,3]],[[3,37,1],[40,20,2],[60,27,3],[88,1,3]],[[3,37,1],[40,22,2],[62,27,3]],[[3,37,1],[40,22,2],[62,26,3]],[[4,36,1],[40,22,2],[62,27,3]],[[4,36,1],[40,23,2],[63,26,3]],[[4,36,1],[40,23,2],[63,26,3]],[[5,33,1],[38,26,2],[64,25,3]],[[6,32,1],[38,25,2],[63,26,3]],[[8,30,1],[38,25,2],[63,24,3]],[[8,30,1],[38,25,2],[63,23,3]],[[9,29,1],[38,24,2],[62,24,3]],[[9,28,1],[37,25,2],[62,22,3]],[[10,27,1],[37,24,2],[61,23,3]],[[14,23,1],[37,24,2],[61,22,3]],[[16,21,1],[37,24,2],[61,21,3]],[[17,20,1],[37,24,2],[61,20,3]],[[19,18,1],[37,24,2],[61,20,3]],[[21,6,1],[28,2,1],[30,4,2],[34,3,1],[37,24,2],[61,20,3]],[[31,29,2],[60,20,3]],[[32,28,2],[60,21,3]],[[33,31,2],[64,17,3]],[[33,31,2],[64,3,3],[68,1,3],[72,3,3],[76,5,3]],[[33,31,2],[77,5,3]],[[34,3,2],[40,19,2],[60,4,2],[78,5,3]],[[35,2,2],[41,12,2],[61,1,2],[79,4,3]],[[41,12,2],[79,5,3]],[[42,8,2],[79,5,3]],[[43,6,2],[79,6,3]],[[43,5,2],[81,4,3]],[[44,4,2],[81,4,3]],[[44,4,2],[82,3,3]],[[45,3,2],[83,2,3]],[]];
    /*END PIXMAP*/
    /*SPRITES*/
    var PAL = ["#2c2838", "#1e1b26", "#ffd24a", "#543a2a", "#c9a46a", "#7a5230", "#25252d", "#6b5b8c", "#cfe0ee", "#8d7db0", "#4f4268", "#1b1b20", "#9a9a9a", "#8a8578", "#ece8de", "#9b968a", "#5a5a60", "#ff00ff", "#9a96a2", "#ececd6", "#2e2a38", "#3a3646", "#605c6c", "#6ec6ff", "#c49628", "#96bee4", "#5c8ec4", "#406894", "#d6a15e", "#b97a33", "#8e5c22"];
    var SPR = {"acc_central": ["....00000000....", "...0........0...", "..0..........0..", "..0..........0..", ".11..........11.", ".11..........11.", ".11..........11.", "..1.............", "..1.............", "...1............", "....2...........", "................", "................", "................", "................", "................"], "acc_east": ["................", ".....333333.....", "....33333333....", "...3333333333...", "...4444444444...", "...4...44...4...", "...4...44...4...", "................", "................", "................", "................", "................", "................", "................", "................", "................"], "acc_west": ["....55555555....", "...5555555555...", "...5555555555...", "...4444444444...", "5555555555555555", "5..............5", "................", "................", "................", "................", "................", "................", "................", "................", "................", "................"], "cab": ["...666666.......", "..67788876......", "..677888876.....", "..677777776666..", "666777777799996.", "6777777777777776", "6aaaaaaaaaaaaaa6", ".66666666666666.", "..bbb.....bbb...", "..bcb.....bcb...", "..bbb.....bbb..."], "depot": [".....666.....", "...66ddd66...", ".66ddddddd66.", "6ddddddddddd6", "6666666666666", "6eeeeeeeeeee6", "6effffffffee6", "6efgfgfgffee6", "6effffffffee6", "6666666666666"], "face_happy": ["hhhhhhhhhhhhhhhh", "hhhhhiiiiiihhhhh", "hhhhiiiiiiiihhhh", "hhhiiiiiiiiiihhh", "hhhiiiiiiiiiihhh", "hhiijjjiijjjiihh", "hhiijhjiijhjiihh", "hhiiiiiiiiiiiihh", "hhhiiiiiiiiiihhh", "hhhikiiiiiikihhh", "hhhiikkkkkkiihhh", "hhhhiiiiiiiihhhh", "hhhhhiiiiiihhhhh", "hhhllliiiilllhhh", "hhllmmmmmmmmllhh", "hllllllllllllllh"], "face_ok": ["hhhhhhhhhhhhhhhh", "hhhhhiiiiiihhhhh", "hhhhiiiiiiiihhhh", "hhhiiiiiiiiiihhh", "hhhiiiiiiiiiihhh", "hhiijjjiijjjiihh", "hhiijhjiijhjiihh", "hhiiiiiiiiiiiihh", "hhhiiiiiiiiiihhh", "hhhiiiiiiiiiihhh", "hhhiikkkkkkiihhh", "hhhhiiiiiiiihhhh", "hhhhhiiiiiihhhhh", "hhhllliiiilllhhh", "hhllmmmmmmmmllhh", "hllllllllllllllh"], "face_sad": ["hhhhhhhhhhhhhhhh", "hhhhhiiiiiihhhhh", "hhhhiiiiiiiihhhh", "hhhiiiiiiiiiihhh", "hhhiiiiiiiiiihhh", "hhiijjjiijjjiihh", "hhiijhjiijhjiihh", "hhiiiiiiiiniiihh", "hhhiiiiiiiiiihhh", "hhhiikkkkkkiihhh", "hhhikiiiiiikihhh", "hhhhiiiiiiiihhhh", "hhhhhiiiiiihhhhh", "hhhllliiiilllhhh", "hhllmmmmmmmmllhh", "hllllllllllllllh"], "lock": ["..ccc..", ".c...c.", ".c...c.", "6666666", "6222226", "6226226", "6oo6oo6", "6666666"], "order": ["..6666..", ".697796.", "6eeeeee6", "6egggge6", "6eeeeee6", "6egggge6", "6eeeeee6", "6egggee6", "6eeeeee6", "66666666"], "trailer53": [".66666666666666666666666666.", "6pppppppppppppppppppppppppp6", "6qqqqqqqqqqqqqqqqqqqqqqqqqq6", "6qqqqqqqqqqqqqqqqqqqqqqqqqq6", "6qqqqqqqqqqqqqqqqqqqqqqqqqq6", "6qqqqqqqqqqqqqqqqqqqqqqqqqq6", "6rrrrrrrrrrrrrrrrrrrrrrrrrr6", ".66666666666666666666666666.", "..bbb.bbb...........g.......", "..bcb.bcb...........g.......", "..bbb.bbb..........ggg......"], "twins28": [".6666666666.....6666666666..", "6ssssssssss6...6ssssssssss6.", "6tttttttttt6...6tttttttttt6.", "6tttttttttt6...6tttttttttt6.", "6tttttttttt6...6tttttttttt6.", "6tttttttttt6...6tttttttttt6.", "6uuuuuuuuuu6...6uuuuuuuuuu6.", ".6666666666.....6666666666..", "..bbb...bbbggggg.bbb....g...", "..bcb...bcb......bcb....g...", "..bbb...bbb......bbb...ggg.."]};
    /*END SPRITES*/

    // ---- toy network ------------------------------------------------------------------
    var ZONE = { a: 1, c: 1, d: 2, e: 2, f: 2, g: 3, i: 3 };
    var ZNAME = ["WEST", "CENTRAL", "EAST"], ZWORD = ["West", "Central", "East"];
    var ZACC = ["acc_west", "acc_central", "acc_east"];
    // playfield colours: rich but dark enough that trailers and routes stand out: idle -> loaded
    var ZCOL = [["#1d3a50", "#2c5f86"], ["#2d2450", "#4c3b8f"], ["#3e2f14", "#74521d"]];
    var ZTILE = ["#3f7fa8", "#8a6fd0", "#c4873a"];          // dispatcher tiles and zone names
    // trips: from, to, initial type (L = one 53' trailer, T = two 28' trailers),
    // side offset of a parallel lane, trailer position along the route, locked (load needs that trailer)
    // bend = how far the route curves off the straight line (share of its length; the sign picks the side),
    // so paired and opposite trips separate.
    var TRIPS = [
        ["c", "a", "T", 0.10, 0.5],                            // LA -> Seattle
        ["a", "d", "T", -0.07, 0.25],                          // Seattle -> Minneapolis
        ["d", "e", "L", 0.42, 0.3, true], ["d", "e", "L", -0.42, 0.7],    // Minneapolis -> Kansas City (x2)
        ["e", "f", "T", 0.42, 0.3], ["e", "f", "T", -0.42, 0.7, true],    // Kansas City -> Dallas (x2)
        ["f", "c", "L", 0.08, 0.5],                            // Dallas -> LA
        ["f", "i", "T", -0.10, 0.5],                           // Dallas -> Atlanta
        ["i", "g", "L", -0.10, 0.5],                           // Atlanta -> New York
        ["g", "d", "L", 0.08, 0.6],                            // New York -> Minneapolis
        ["d", "a", "L", -0.10, 0.4],                           // Minneapolis -> Seattle
        ["a", "d", "L", -0.22, 0.5]                            // Seattle -> Minneapolis (second trip)
    ];
    var STORY = [0, 1, 10, 11, 8, 9, 2, 3, 4, 5, 6, 7];     // order in which a plan's swaps are shown
    var INIT = TRIPS.map(function (t) { return t[2]; });
    var LIMIT = 2, BARCELLS = 5;
    var TYPEWORD = { L: "a 53-foot trailer", T: "two 28-foot trailers" };   // for screen readers
    function locked(j) { return !!TRIPS[j][5]; }

    // ---- model ------------------------------------------------------------------------
    function net(types) {
        var x = {};
        for (var k in ZONE) x[k] = { L: 0, T: 0 };
        types.forEach(function (r, j) { x[TRIPS[j][0]][r]--; x[TRIPS[j][1]][r]++; });
        return x;
    }
    function hubImb(n) { return Math.abs(n.L) + Math.abs(n.T); }
    function imbalance(types) {          // the paper's network imbalance
        var x = net(types), s = 0;
        for (var k in x) s += hubImb(x[k]);
        return s;
    }
    function work(types) {               // swaps per zone, counted at the zone the trip leaves
        var z = [0, 0, 0];
        types.forEach(function (r, j) { if (r !== INIT[j]) z[ZONE[TRIPS[j][0]] - 1]++; });
        return z;
    }
    function sum(a) { return a[0] + a[1] + a[2]; }

    // exact: every assignment of the swappable trips
    var EFF = null, FAIR = null, I0 = imbalance(INIT);
    (function solve() {
        var m = TRIPS.length;
        for (var mask = 0; mask < (1 << m); mask++) {
            var t = [], ok = true;
            for (var j = 0; j < m; j++) {
                t.push(mask & (1 << j) ? "L" : "T");
                if (locked(j) && t[j] !== INIT[j]) ok = false;
            }
            if (!ok || imbalance(t) !== 0) continue;
            var z = work(t), c = sum(z), b = Math.max.apply(null, z);
            if (!EFF || c < EFF.c || (c === EFF.c && b < EFF.b)) EFF = { t: t, c: c, b: b, z: z };
            if (!FAIR || b < FAIR.b || (b === FAIR.b && c < FAIR.c)) FAIR = { t: t, c: c, b: b, z: z };
        }
    })();

    // ---- drawing helpers ------------------------------------------------------------
    function el(name, attrs, parent) {
        var e = document.createElementNS(NS, name);
        for (var k in attrs) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
    }
    function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }
    var PALKEY = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";   // same order as build.py
    function sprite(parent, name, x, y, recolor) {
        var rows = SPR[name], g = el("g", { "shape-rendering": "crispEdges" }, parent);
        rows.forEach(function (row, yy) {
            var run = 1;
            for (var xx = 0; xx < row.length; xx += run) {
                var ch = row[xx];
                run = 1;
                while (xx + run < row.length && row[xx + run] === ch) run++;
                if (ch === ".") continue;
                var hex = PAL[PALKEY.indexOf(ch)];
                el("rect", { x: x + xx, y: y + yy, width: run, height: 1, fill: (recolor && recolor[hex]) || hex }, g);
            }
        });
        return g;
    }
    // the trailer sprites as inline icons for text (screen readers get words)
    function iconSVG(name, label) {
        var rows = SPR[name], out = "";
        rows.forEach(function (row, yy) {
            var run = 1;
            for (var xx = 0; xx < row.length; xx += run) {
                var ch = row[xx];
                run = 1;
                while (xx + run < row.length && row[xx + run] === ch) run++;
                if (ch !== ".") out += "<rect x=\"" + xx + "\" y=\"" + yy + "\" width=\"" + run + "\" height=\"1\" fill=\"" + PAL[PALKEY.indexOf(ch)] + "\"/>";
            }
        });
        return "<svg class=\"sg-ico\" viewBox=\"0 0 " + rows[0].length + " " + rows.length + "\" role=\"img\" aria-label=\"" + label + "\">" + out + "</svg>";
    }
    var ICON = { L: iconSVG("trailer53", "a 53-foot trailer"), T: iconSVG("twins28", "two 28-foot trailers") };
    function text(parent, str, x, y, size, cls, anchor) {
        var t = el("text", { x: x, y: y, "font-size": size, "font-family": PIXEL, "class": cls || "", "text-anchor": anchor || "start" }, parent);
        t.textContent = str;
        return t;
    }
    function mix(a, b, t) {
        var p = function (h, i) { return parseInt(h.substr(1 + 2 * i, 2), 16); };
        return "#" + [0, 1, 2].map(function (i) { return ("0" + Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16)).slice(-2); }).join("");
    }
    function bez(p0, c, p2, t) {
        var u = 1 - t;
        return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]];
    }
    function toward(p, q, d) {
        var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
        return [p[0] + dx / L * d, p[1] + dy / L * d];
    }
    function city(k) { return HUBXY[k][2]; }
    function plateW(k) { return (HUBXY[k][3].length + 2) * 8 + 8; }   // tag: code, space, number
    function code(k) { return HUBXY[k][3]; }
    function tripName(j) {
        var tr = TRIPS[j], twin = TRIPS.filter(function (o) { return o[0] === tr[0] && o[1] === tr[1]; });
        return city(tr[0]) + " to " + city(tr[1]) + (twin.length > 1 ? " (trip " + (twin.indexOf(tr) + 1) + ")" : "");
    }

    // per-layout knobs: k = trailer scale, hk = city marker/label scale. Every city tag sits
    // above and to the left of its marker.
    var LAYOUTS = { wide: { k: 1.5, hk: 1.25 }, narrow: { k: 1.75, hk: 1.55 } };

    // ---- build the playfield ------------------------------------------------------------
    var svg = root.querySelector("svg");
    var lay, paths, chips, hubs, zoneG, truckLayer, hot = [], twoStep = false, sel = -1;

    function build() {
        var narrow = window.matchMedia && window.matchMedia("(max-width: 520px)").matches;
        // on phones and touch screens a tap selects the nearest trailer and a second tap swaps it
        twoStep = narrow || !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
        sel = -1;
        var focused = chips ? chips.map(function (c) { return c.g; }).indexOf(document.activeElement) : -1;
        lay = LAYOUTS[narrow ? "narrow" : "wide"];
        var k = lay.k, hk = lay.hk;
        clear(svg);
        // tags hang off the top-left of each city: widen the frame so none are cut off at the edge
        var minX = 0, minY = 0;
        Object.keys(ZONE).forEach(function (h) {
            minX = Math.min(minX, HUBXY[h][0] - (plateW(h) + 6) * hk);
            minY = Math.min(minY, HUBXY[h][1] - 26 * hk);
        });
        minX = Math.floor(minX); minY = Math.floor(minY);
        svg.setAttribute("viewBox", minX + " " + minY + " " + (MAPW - minX) + " " + (MAPH - minY));
        paths = []; chips = []; hubs = {}; zoneG = [];

        var defs = el("defs", {}, svg);
        // auras: a soft glow around a trailer (cream = selected, yellow = swapped) instead of a box
        [["sg-aura-hot", "#f2ecdf", 2.4, 1], ["sg-aura-on", "#ffd24a", 1.6, 0.85]].forEach(function (a) {
            var fl = el("filter", { id: a[0], x: "-60%", y: "-120%", width: "220%", height: "340%" }, defs);
            el("feMorphology", { "in": "SourceAlpha", operator: "dilate", radius: 1, result: "d" }, fl);
            el("feGaussianBlur", { "in": "d", stdDeviation: a[2], result: "b" }, fl);
            el("feFlood", { "flood-color": a[1], "flood-opacity": a[3], result: "c" }, fl);
            el("feComposite", { "in": "c", in2: "b", operator: "in", result: "g" }, fl);
            var mg = el("feMerge", {}, fl);
            el("feMergeNode", { "in": "g" }, mg); el("feMergeNode", { "in": "SourceGraphic" }, mg);
        });
        ["", "-on", "-hot"].forEach(function (s) {
            var mk = el("marker", { id: "sg-arrow" + s, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 4.5, markerHeight: 4.5, orient: "auto" }, defs);
            el("path", { d: "M0,0 L10,5 L0,10 z", "class": "sg-arrowhead" + s }, mk);
        });

        [1, 2, 3].forEach(function (z) { zoneG.push(el("g", { "shape-rendering": "crispEdges", fill: ZCOL[z - 1][0] }, svg)); });
        PIX.forEach(function (runs, ry) {
            runs.forEach(function (r) { el("rect", { x: r[0] * CELL, y: ry * CELL, width: r[1] * CELL, height: CELL }, zoneG[r[2] - 1]); });
        });

        TRIPS.forEach(function (tr) {
            var p = HUBXY[tr[0]], q = HUBXY[tr[1]];
            var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy);
            // a gentle curve; paired and opposite trips bend apart
            var c = [(p[0] + q[0]) / 2 - dy / L * tr[3] * L, (p[1] + q[1]) / 2 + dx / L * tr[3] * L];
            var a = toward(p, c, 9 * hk), b = toward(q, c, 10 * hk);
            paths.push(el("path", { d: "M" + a + " Q" + c + " " + b, "class": "sg-trip", "marker-end": "url(#sg-arrow)" }, svg));
            tr.pos = bez(a, c, b, tr[4]);
        });

        TRIPS.forEach(function (tr, j) {
            var g = el("g", { "class": "sg-chip" + (locked(j) ? " is-locked" : ""), transform: "translate(" + tr.pos[0].toFixed(1) + "," + tr.pos[1].toFixed(1) + ") scale(" + k + ")", tabindex: 0, role: "button" }, svg);
            el("rect", { x: -16, y: -9, width: 32, height: 18, "class": "sg-hit" }, g);
            var inner = el("g", { "class": "sg-inner" }, g);
            if (locked(j)) sprite(el("g", { transform: "translate(10,-14)" }, g), "lock", 0, 0);
            g.addEventListener("click", function (ev) { ev.stopPropagation(); tapTrip(j); });
            g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); userFlip(j); } });
            g.addEventListener("focus", function () { showTrip(j); });
            chips.push({ g: g, inner: inner });
        });
        // city tags on top of the trailers, so every imbalance number stays readable
        Object.keys(ZONE).forEach(function (h) {
            var p = HUBXY[h], w = plateW(h), px = -w - 2, py = -22;   // tag: up and to the left of the marker
            var g = el("g", { "class": "sg-city", transform: "translate(" + p[0] + "," + p[1] + ") scale(" + hk + ")", tabindex: 0, role: "button" }, svg);
            el("rect", { x: px - 2, y: py - 2, width: 10 - px, height: 10 - py, "class": "sg-cityhit" }, g);
            el("rect", { x: -6, y: -6, width: 12, height: 12, "class": "sg-marker", "shape-rendering": "crispEdges" }, g);
            el("rect", { x: -2, y: -2, width: 4, height: 4, "class": "sg-markercore", "shape-rendering": "crispEdges" }, g);
            el("rect", { x: px, y: py, width: w, height: 14, "class": "sg-plate", "shape-rendering": "crispEdges" }, g);
            text(g, code(h), px + 4, py + 11, 8, "sg-code");
            var num = text(g, "0", px + 4 + (code(h).length + 1) * 8, py + 11, 8, "sg-num");
            g.addEventListener("click", function (ev) { ev.stopPropagation(); selectCity(h); });
            g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); selectCity(h); } });
            hubs[h] = { g: g, num: num };
        });

        truckLayer = el("g", { "aria-hidden": "true" }, svg);

        // One resolver for every pointer: hover and click go to whatever is nearest - a trailer, or a
        // city (its marker or its tag) - so nothing drawn on top can swallow a click. Touch screens use
        // a wider reach (and a tap selects first, a second tap swaps). Keyboard and screen readers
        // still activate the trailer and city elements themselves.
        function nearest(ev, reachT, reachC) {
            var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
            var m = svg.getScreenCTM(); if (!m) return null;
            var p = pt.matrixTransform(m.inverse()), best = null, bd = Infinity;
            TRIPS.forEach(function (tr, j) {
                var d = Math.hypot(tr.pos[0] - p.x, tr.pos[1] - p.y);
                if (d < reachT && d < bd) { bd = d; best = { trip: j }; }
            });
            Object.keys(ZONE).forEach(function (h) {
                var c = HUBXY[h], tx = c[0] - (plateW(h) / 2 + 2) * hk, ty = c[1] - 15 * hk;
                var d = Math.min(Math.hypot(c[0] - p.x, c[1] - p.y), Math.hypot(tx - p.x, ty - p.y));
                if (d < reachC && d < bd) { bd = d; best = { city: h }; }
            });
            return best;
        }
        var hovered = null;
        svg.onclick = function (ev) {
            var t = twoStep ? nearest(ev, 60 * k, 60 * k) : nearest(ev, 24 * k, 20 * hk);
            if (!t) { sel = -1; selCity = null; markCity(null); pin(null); setHot([]); }
            else if (t.city) selectCity(t.city);
            else tapTrip(t.trip);
        };
        svg.onmousemove = function (ev) {
            if (twoStep) return;
            var t = nearest(ev, 24 * k, 20 * hk), key = t ? (t.city || "t" + t.trip) : null;
            svg.style.cursor = !t ? "" : t.trip !== undefined && locked(t.trip) ? "not-allowed" : "pointer";
            if (key === hovered) return;
            hovered = key;
            if (!t) unhover(); else if (t.city) showCity(t.city); else showTrip(t.trip);
        };
        svg.onmouseleave = function () { hovered = null; svg.style.cursor = ""; unhover(); };
        if (focused >= 0) chips[focused].g.focus();
    }

    // ---- state ------------------------------------------------------------------------------
    // level 1: fewest swaps. level 2: share the work - the busiest zone does as few swaps as possible
    // (the paper's fairness goal; no number is given away). mode: play | cpu | demo
    var level = 1, types = INIT.slice(), mode = "play", run = 0, history = [], ledger = [], touched = false, wasWon = false;
    var demoOn = false, demoTimer = null, resumeDemo = false, started = false;
    var q = function (s) { return root.querySelector(s); };
    var S = { you: q("[data-s=you]"), youl: q("[data-s=youl]"), best: q("[data-s=best]"), imb: q("[data-s=imb]"),
              status: q(".sg-status"), sr: q(".sg-sr"), flash: q(".sg-flash"), info: q(".sg-info"),
              goal: q(".sg-goal"), tipsr: q(".sg-tipsr") };
    var btn = {};
    root.querySelectorAll("[data-a]").forEach(function (b) { btn[b.getAttribute("data-a")] = b; });
    var tabs = root.querySelectorAll(".sg-levels button");
    function plan() { return level === 1 ? EFF : FAIR; }
    var GOALS = {
        1: ["Level 1: balance every city with as few swaps as possible.", "Balance every city in as few swaps as you can."],
        2: ["Level 2: balance it again, but share the work: keep the busiest zone's swaps as low as you can.",
            "Balance it again, but keep the busiest zone's swaps low."]
    };

    // dispatchers: one column per zone - portrait, name, zone swaps, workload bar, their swaps
    function mood(n) { return n <= 1 ? "happy" : n === 2 ? "ok" : "sad"; }
    var desks = ZNAME.map(function (name, i) {
        var d = document.createElement("div");
        d.className = "sg-desk";
        d.style.setProperty("--zc", ZTILE[i]);
        var cells = "";
        for (var c = 0; c < BARCELLS; c++) cells += "<i></i>";
        d.innerHTML = "<svg class=\"sg-face\" viewBox=\"0 0 " + SPR.face_ok[0].length + " " + SPR.face_ok.length + "\" aria-hidden=\"true\"></svg>" +
            "<div class=\"sg-dname\">" + name + "</div>" +
            "<div class=\"sg-dswaps\"><b>0</b> zone swaps</div>" +
            "<div class=\"sg-bar\" aria-hidden=\"true\">" + cells + "</div>" +
            "<ul class=\"sg-dlist\"></ul>";
        q(".sg-desks").appendChild(d);
        return { d: d, face: d.querySelector("svg"), n: d.querySelector("b"), cells: d.querySelectorAll(".sg-bar i"), list: d.querySelector("ul"), mood: "" };
    });

    // the info line right under the map: what you tapped, in plain words and trailer icons.
    // (The tapped trailer or city glows on the map, so nothing has to cover the map.)
    var DEFAULT_INFO = "Tap a city to see what it needs. Tap a trailer to swap it.";
    var tip = null;
    function plain(html) {
        return html.replace(/<svg[^>]*aria-label="([^"]*)"[^>]*>[\s\S]*?<\/svg>/g, "$1").replace(/<[^>]+>/g, "");
    }
    function showTip(t) { S.info.innerHTML = t ? t.html : DEFAULT_INFO; S.info.classList.toggle("is-on", !!t); }
    function pin(html) {
        tip = html ? { html: html } : null;
        showTip(tip);
        if (!demoOn) S.tipsr.textContent = html ? plain(html) : "";
    }
    function tripAt() { return null; }
    function cityAt() { return null; }

    function render() {
        var x = net(types), z = work(types), I = imbalance(types), c = sum(z), b = Math.max.apply(null, z);

        TRIPS.forEach(function (tr, j) {
            var ch = chips[j], swapped = types[j] !== INIT[j];
            // redraw only when the trailer changes: replacing the element under the pointer between
            // press and release would swallow the click
            if (ch.drawn !== types[j]) {
                clear(ch.inner);
                sprite(ch.inner, types[j] === "L" ? "trailer53" : "twins28", -14, -6);
                ch.drawn = types[j];
            }
            ch.g.classList.toggle("is-swapped", swapped);
            paths[j].classList.toggle("is-swapped", swapped);
            paths[j].setAttribute("marker-end", hot.indexOf(j) >= 0 ? "url(#sg-arrow-hot)" : swapped ? "url(#sg-arrow-on)" : "url(#sg-arrow)");
            ch.g.setAttribute("aria-label", tripName(j) + ", " + ZWORD[ZONE[tr[0]] - 1] + " zone: carries " + TYPEWORD[types[j]] +
                (locked(j) ? ". Locked: this load needs it." : (swapped ? ", swapped" : "") + ". Press to swap."));
        });

        var off = [];
        Object.keys(hubs).forEach(function (h) {
            var v = hubImb(x[h]);
            hubs[h].num.textContent = v;
            hubs[h].num.setAttribute("class", "sg-num " + (v ? "is-bad" : "is-ok"));
            hubs[h].g.setAttribute("aria-label", city(h) + ": " + (v ? "off balance by " + v : "balanced") + ". Press to see what it needs.");
            if (v) off.push(h);
        });

        var tied = z.filter(function (v) { return v === b; }).length;
        desks.forEach(function (dk, i) {
            var n = z[i], m = mood(n);
            zoneG[i].setAttribute("fill", mix(ZCOL[i][0], ZCOL[i][1], Math.min(1, n / EFF.b)));
            if (dk.mood !== m) {
                clear(dk.face);
                sprite(dk.face, "face_" + m, 0, 0, { "#ff00ff": ZTILE[i] });
                sprite(dk.face, ZACC[i], 0, 0);
                dk.mood = m; dk.d.setAttribute("data-mood", m);
            }
            dk.n.textContent = n;
            dk.d.classList.toggle("is-busiest", n > 0 && n === b && tied < 3);
            Array.prototype.forEach.call(dk.cells, function (cell, ci) { cell.className = ci < n ? "on" : ""; });
            var mine = ledger.filter(function (j) { return ZONE[TRIPS[j][0]] - 1 === i; });
            var shown = mine.length > 4 ? mine.slice(0, 3) : mine;
            dk.list.innerHTML = shown.map(function (j) {
                return "<li>" + code(TRIPS[j][0]) + "&gt;" + code(TRIPS[j][1]) + " " + ICON[types[j]] + "</li>";
            }).join("") + (mine.length > 4 ? "<li>+" + (mine.length - 3) + " more</li>" : "");
        });

        // scoreboard. Level 1: your swaps vs the CPU's fewest. Level 2: your busiest zone vs the CPU's.
        var cpu = mode !== "play";
        if (level === 1) { S.youl.textContent = cpu ? "CPU SWAPS" : "YOUR SWAPS"; S.you.textContent = c; S.best.textContent = EFF.c; }
        else { S.youl.textContent = cpu ? "CPU BUSIEST ZONE" : "BUSIEST ZONE"; S.you.textContent = b; S.best.textContent = FAIR.b; }
        S.you.parentNode.classList.toggle("is-best", I === 0 && +S.you.textContent <= +S.best.textContent);
        S.imb.textContent = I;
        S.imb.className = I === 0 ? "is-ok" : "is-bad";

        // one status line under the dispatchers
        var busy = ZWORD[z.indexOf(b)], st, tone = "";
        if (mode === "cpu" && run === cpuRun && cpuBusy) st = "CPU is playing...";
        else if (I !== 0) st = off.length + (off.length === 1 ? " city" : " cities") + " off balance.";
        else if (level === 1) {
            var who = b === c ? " " + busy + " had to make all " + c + "." : "";
            st = (cpu ? "CPU: the fewest swaps (" + c + ")." :
                c === EFF.c ? "Balanced with the fewest swaps (" + c + ")." : "Balanced in " + c + " swaps. The CPU needs only " + EFF.c + ".") + who;
            tone = "good";
        } else if (b <= FAIR.b) {
            st = cpu ? "CPU: no zone makes more than " + b + " swaps (" + c + " in all)." :
                "Work shared: no zone makes more than " + b + " swaps." + (c === FAIR.c ? " Perfect!" : " The CPU uses " + FAIR.c + " in all.");
            tone = "good";
        } else { st = "Balanced, but " + busy + " has to make " + (b === c ? "all " + c : b) + " swaps. Share the work more."; tone = "bad"; }
        S.status.textContent = st;
        S.status.className = "sg-status" + (tone ? " is-" + tone : "");

        btn.undo.disabled = mode !== "play" || !history.length;
        if (!demoOn) S.sr.textContent = st + " Network imbalance " + I + ". Your swaps " + c + "; busiest zone " + b + "." +
            " Zone swaps: West " + z[0] + ", Central " + z[1] + ", East " + z[2] + ".";
        return { I: I, c: c, b: b, z: z };
    }

    // ---- selection: the routes of a city or a trailer light up, with a plain-language hint --------
    function setHot(list) {
        hot = list;
        paths.forEach(function (p, j) { p.classList.toggle("is-hot", list.indexOf(j) >= 0); });
        chips.forEach(function (ch, j) { ch.g.classList.toggle("is-hot", list.indexOf(j) >= 0); });
        if (chips.length) render();
    }
    function cityText(h) {
        var n = net(types)[h], extra = [], miss = [];
        ["L", "T"].forEach(function (r) {
            if (n[r] > 0) extra.push(n[r] + " " + ICON[r]);
            if (n[r] < 0) miss.push((-n[r]) + " " + ICON[r]);
        });
        if (!extra.length && !miss.length) return city(h) + " is balanced: what arrives, leaves.";
        return city(h) + ":" + (extra.length ? " " + extra.join(" and ") + " extra" : "") +
            (miss.length ? (extra.length ? "," : "") + " " + miss.join(" and ") + " missing" : "") + ". Swap a trailer in or out of it.";
    }
    function routesOf(h) { var r = []; TRIPS.forEach(function (tr, j) { if (tr[0] === h || tr[1] === h) r.push(j); }); return r; }
    var selCity = null;
    function markCity(h) { Object.keys(hubs).forEach(function (k) { hubs[k].g.classList.toggle("is-sel", k === h); }); }
    function showCity(h) { if (demoOn || twoStep) return; markCity(h); setHot(routesOf(h)); showTip({ html: cityText(h), at: cityAt(h) }); }
    function selectCity(h) {
        if (demoOn) return;
        sel = -1;
        touched = true; track("city");
        selCity = h; markCity(h);
        setHot(routesOf(h)); pin(cityText(h), cityAt(h));
    }
    function tripText(j, again) {
        var tr = TRIPS[j];
        return locked(j) ? city(tr[0]) + " to " + city(tr[1]) + " needs " + ICON[INIT[j]] + ". Locked."
            : city(tr[0]) + " to " + city(tr[1]) + ": " + ICON[types[j]] + (again ? ". Tap again for " : ". Tap to swap to ") + ICON[types[j] === "L" ? "T" : "L"] + ".";
    }
    function showTrip(j) { if (demoOn || twoStep) return; setHot([j]); showTip({ html: tripText(j), at: tripAt(j) }); }
    function unhover() { if (demoOn || twoStep) return; markCity(selCity); setHot(tip ? hot : []); showTip(tip); }
    function tapTrip(j) {
        selCity = null; markCity(null);
        if (twoStep && sel !== j) {                 // first tap: select (glow + highlighted route + hint)
            touched = true; sel = j;
            setHot([j]); pin(tripText(j, true), tripAt(j));
            return;
        }
        sel = -1;
        userFlip(j);
    }

    // a pixel truck drives the trip with its new trailer
    function drive(j) {
        if (reduce) return;
        var p = paths[j], len = p.getTotalLength(), k = lay.k;
        var g = el("g", {}, truckLayer), inner = el("g", {}, g);
        sprite(inner, types[j] === "L" ? "trailer53" : "twins28", -22, -11);
        sprite(inner, "cab", 6, -11);
        var a = p.getPointAtLength(0), b = p.getPointAtLength(len);
        var dir = b.x < a.x ? -1 : 1, t0 = null, dur = 500 + len * 1.4;
        function done() { if (g.parentNode) g.parentNode.removeChild(g); }
        function step(ts) {
            if (t0 === null) t0 = ts;
            var u = Math.min(1, (ts - t0) / dur), pt = p.getPointAtLength(u * len);
            g.setAttribute("transform", "translate(" + Math.round(pt.x / 3) * 3 + "," + Math.round(pt.y / 3) * 3 + ") scale(" + (dir * k * 0.75) + "," + k * 0.75 + ")");
            if (u < 1) requestAnimationFrame(step); else done();
        }
        requestAnimationFrame(step);
        setTimeout(done, dur + 400);
    }
    function flip(j, quiet) {
        types[j] = types[j] === "L" ? "T" : "L";
        var at = ledger.indexOf(j);                  // ledger = swapped trips, in the order they were made
        if (types[j] !== INIT[j]) { if (at < 0) ledger.push(j); } else if (at >= 0) ledger.splice(at, 1);
        if (!quiet) drive(j);
        if (!reduce) {
            var g = chips[j].g;
            g.classList.remove("is-flipping"); void g.getBoundingClientRect(); g.classList.add("is-flipping");
        }
    }

    // ---- game flow ------------------------------------------------------------------------
    var seen = {};
    function track(a) {
        if (seen[a] || !window.track) return;
        seen[a] = 1; window.track("#research/swapgame-" + a, "Swap game: " + a);
        if (a !== "view" && !seen.play) { seen.play = 1; window.track("#research/swapgame-play", "Swap game: played"); }
    }
    function celebrate() {
        if (reduce) return;
        S.flash.classList.remove("is-on"); void S.flash.offsetWidth; S.flash.classList.add("is-on");
    }
    function reset() {
        run++; mode = "play"; clear(truckLayer);
        types = INIT.slice(); history = []; ledger = []; wasWon = false; sel = -1; selCity = null;
        if (hubs) markCity(null);
        S.flash.classList.remove("is-on");
        setHot([]); render(); pin(null);
    }
    function afterMove() {
        var r = render(), busy = ZWORD[r.z.indexOf(r.b)];
        var won = r.I === 0 && (level === 1 || r.b <= FAIR.b);
        if (won && !wasWon) { celebrate(); track("win" + level); if (r.c === plan().c) track("perfect" + level); }
        wasWon = won;
        if (won && level === 1) {
            tabs[1].classList.add("is-next");
            pin((r.b === r.c ? busy + " had to make every swap. " : "") + "Now try level 2: share the work.");
        } else if (won) pin("The fairest split there is: no zone makes more than " + FAIR.b + " swaps.");
        else if (r.I === 0) pin(busy + " still has to make " + r.b + " swaps. Move work to the other zones.");
        else {
            var x = net(types), worst = null;
            Object.keys(x).forEach(function (h) { if (hubImb(x[h]) && (!worst || hubImb(x[h]) > hubImb(x[worst]))) worst = h; });
            pin(worst ? city(worst) + " is off by " + hubImb(x[worst]) + ". Tap it to see why." : null);
        }
    }
    function userFlip(j) {
        touched = true;
        if (locked(j)) {
            var g = chips[j].g;
            g.classList.remove("is-nope"); void g.getBoundingClientRect(); g.classList.add("is-nope");
            setHot([j]); pin(tripText(j), tripAt(j));
            return;
        }
        if (mode !== "play") reset();     // the CPU's board isn't yours: start fresh
        history.push(j);
        flip(j);
        setHot([]);
        afterMove();
        track("tap");
    }
    function undo() {
        if (mode !== "play" || !history.length) return;
        var j = history.pop();
        flip(j);
        afterMove();
        track("undo");
    }
    var cpuRun = -1, cpuBusy = false;
    function playPlan(plan, done) {
        var my = ++run;
        clear(truckLayer);
        types = INIT.slice(); history = []; ledger = []; wasWon = false; mode = "cpu"; pin(null);
        cpuRun = my; cpuBusy = true;
        setHot([]); render();
        var steps = STORY.filter(function (j) { return plan.t[j] !== INIT[j]; }), i = 0;
        (function next() {
            if (my !== run) return;
            if (i >= steps.length) { cpuBusy = false; render(); if (done) done(my); return; }
            flip(steps[i++]); render();
            if (reduce) next(); else setTimeout(next, 700);
        })();
    }
    function setLevel(n) {
        level = n;
        tabs.forEach(function (t) { t.setAttribute("aria-selected", +t.getAttribute("data-l") === n ? "true" : "false"); t.classList.remove("is-next"); });
        S.goal.innerHTML = "<span class=\"sg-long\">" + GOALS[n][0] + "</span><span class=\"sg-short\">" + GOALS[n][1] + "</span>";
        reset();
    }
    function showCpu() {
        playPlan(plan(), function () {
            celebrate();
        });
        track("cpu" + level);
    }

    // ---- attract mode: the CPU plays the fewest-swaps plan (one zone overloaded), then the fair one ----
    function wait(my, ms, fn) { demoTimer = setTimeout(function () { if (my === run && demoOn) fn(); }, ms); }
    function demo() {
        started = true; resumeDemo = false; demoOn = true;
        root.classList.add("is-demo");
        S.status.setAttribute("aria-live", "off");
        setLevel(1);
        var my = run;
        wait(my, 1500, function () {
            playPlan(EFF, function (m2) {
                wait(m2, 3800, function () {
                    setLevel(2);
                    var m3 = run;
                    wait(m3, 1200, function () {
                        playPlan(FAIR, function (m4) { wait(m4, 4200, demo); });
                    });
                });
            });
        });
    }
    function startGame() {
        if (!demoOn) return;
        demoOn = false; clearTimeout(demoTimer);
        root.classList.remove("is-demo");
        S.status.setAttribute("aria-live", "polite");
        setLevel(1);
    }
    // during the demo, the first tap anywhere starts the game (and still counts if it was a trailer)
    root.addEventListener("click", function () { started = true; resumeDemo = false; if (demoOn) track("start"); startGame(); }, true);
    root.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { started = true; resumeDemo = false; startGame(); }
        if ((ev.key === "z" || ev.key === "Z") && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); undo(); }
    }, true);

    btn.undo.addEventListener("click", undo);
    btn.reset.addEventListener("click", function () { touched = true; reset(); track("reset"); });
    btn.cpu.addEventListener("click", function () { touched = true; showCpu(); });
    tabs.forEach(function (t) { t.addEventListener("click", function () { touched = true; setLevel(+t.getAttribute("data-l")); track("level" + t.getAttribute("data-l")); }); });
    btn.start.addEventListener("click", function () { touched = true; });

    build();
    setLevel(1);

    if (window.matchMedia) {
        var mq = window.matchMedia("(max-width: 520px)");
        var relayout = function () { build(); setHot(hot); render(); };
        if (mq.addEventListener) mq.addEventListener("change", relayout); else if (mq.addListener) mq.addListener(relayout);
    }
    if (document.fonts && document.fonts.load) document.fonts.load("8px 'Press Start 2P'").then(function () { render(); });

    if (reduce && "IntersectionObserver" in window) {
        new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) track("view"); }); }, { threshold: 0.5 }).observe(root);
    }
    // attract mode while at least half the game is on screen and nobody has played yet
    if (!reduce && "IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                var seenEnough = e.isIntersecting && e.intersectionRatio >= 0.5;
                if (seenEnough) track("view");
                if (seenEnough && !touched && (!started || resumeDemo)) demo();
                else if (!e.isIntersecting && demoOn) { startGame(); resumeDemo = !touched; }
            });
        }, { threshold: [0, 0.5] }).observe(root);
        // the observer's first reading can come before fonts and layout settle: check again once they have
        var recheck = function () {
            var r = root.getBoundingClientRect(), vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
            if (!started && !touched && !demoOn && vis >= Math.min(r.height, innerHeight) * 0.5) demo();
        };
        window.addEventListener("load", function () { setTimeout(recheck, 300); });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(recheck, 300); });
    }
})();
