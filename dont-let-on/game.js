(async () => {
/* Part a: the close-ups, worked out block by block in the painting's own colours. One block is a 260th of the screen's width.
   Everything here is made once, behind the start screen; after that it is only copied about. */
const PT = (() => {
  const h2 = (x, y, s) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mx = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const m3 = (a, b, t) => [mx(a[0], b[0], t), mx(a[1], b[1], t), mx(a[2], b[2], t)];
  const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  /* a mask: anything drawn in white at four times the size, brought down to blocks */
  function mask(w, h, draw) { const c = cv(w * 4, h * 4), x = c.getContext("2d"); x.scale(4, 4); x.fillStyle = x.strokeStyle = "#fff"; x.lineCap = x.lineJoin = "round"; draw(x); const d = x.getImageData(0, 0, w * 4, h * 4).data, o = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) s += d[((j * 4 + b) * w * 4 + i * 4 + a) * 4 + 3]; o[j * w + i] = s / 4080; } return o; }
  /* paint a picture from a rule: f(x, y) gives [r, g, b, a?] in 0..1 */
  function make(w, h, f) { const c = cv(w, h), x = c.getContext("2d"), m = x.createImageData(w, h), d = m.data; for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const p = f(i, j); if (!p) continue; d[k] = cl(p[0]) * 255; d[k + 1] = cl(p[1]) * 255; d[k + 2] = cl(p[2]) * 255; d[k + 3] = (p.length > 3 ? cl(p[3]) : 1) * 255; } x.putImageData(m, 0, 0); return c; }
  /* the brush: light goes on in steps, broken up by grain, with the odd bright fleck */
  const step = (v, x, y, n = 9, s = 3) => { const q = Math.floor(v * n + h2(x, y, s) * .95) / n; return mx(v, q, .6); };
  const grit = (x, y, s) => .90 + .20 * vn(x / 2.3, y / 1.7, s) + .10 * (h2(x, y, s + 1) - .5) + (h2(x, y, s + 2) > .985 ? .13 : 0) - (h2(x, y, s + 4) > .985 ? .12 : 0);

  /* ---- Handwriting: capitals and figures as pen strokes on a 4 by 6 grid ---- */
  const GL = { A: "0,6 1.9,0 4,6|.8,4 3.3,3.9", B: "0,0 0,6|0,.1 2.7,.2 3.2,1.5 2.3,2.7 .1,2.9|.1,2.9 3.1,3.1 3.7,4.6 2.7,5.9 0,6", C: "3.8,1 2.6,0 .9,.5 0,2.6 .3,4.9 1.6,6 3.8,5.2", D: "0,0 .1,6|0,0 2.4,.3 3.8,2.6 2.9,5.2 .1,6", E: "3.5,0 0,.1 .1,6 3.7,5.9|.1,2.9 2.9,2.8", G: "3.8,1 2.5,0 .8,.6 0,3 .5,5.3 2,6 3.8,5.2 3.8,3.4 2.3,3.4", H: "0,0 .1,6|3.8,0 3.8,6|.1,3 3.8,2.9", I: "1.5,0 1.5,6", J: "3,0 3,4.6 2,6 .3,5.2", K: "0,0 .1,6|3.6,0 .1,3.4|1.2,2.5 3.9,6", L: "0,0 .1,6 3.5,5.9", M: "0,6 .4,0 2.3,3.9 4.2,0 4.7,6", N: "0,6 .2,0 3.6,6 3.8,0", O: "2,0 .4,1.2 0,3.3 .8,5.6 2.4,6 3.8,4.4 3.7,1.7 2,0", P: "0,0 .1,6|0,.1 2.8,.2 3.6,1.6 2.7,3.1 .1,3.4", R: "0,0 .1,6|0,.1 2.8,.2 3.4,1.6 2.5,2.9 .1,3.2|1.4,3.1 3.8,6", S: "3.5,.8 2,0 .4,.7 .5,2.2 2.9,3.4 3.6,4.8 2.2,6 .1,5.2", T: "0,.1 4,0|2,0 2,6", U: "0,0 .1,4.4 1.3,6 3,5.6 3.8,4 3.8,0", V: "0,0 1.9,6 3.9,0", W: "0,0 1,6 2.4,1.6 3.7,6 4.8,0", X: "0,0 3.8,6|3.7,0 .1,6", Y: "0,0 1.9,3 3.8,0|1.9,3 1.8,6", Z: "0,.1 3.7,0 0,6 3.8,5.9", F: "3.5,0 0,.1 .1,6|.1,2.9 2.8,2.8",
    0: "2,0 .4,1.3 .1,3.6 1,5.8 2.5,5.9 3.6,4.1 3.4,1.5 2,0", 1: "1,1.1 2.1,0 2.1,6", 2: "0,1.3 1.4,0 3,.6 3.1,2.2 0,6 3.7,5.9", 3: "0,.6 1.8,0 3.2,1.2 2.6,2.6 1.2,2.9|1.2,2.9 3,3.3 3.6,4.6 2,6 0,5.3", 4: "2.6,0 0,3.9 3.9,3.9|2.9,2.2 2.8,6", 6: "3,.1 1,1.8 0,4.2 1,5.9 2.9,5.7 3.5,4.1 2.2,3 .3,3.9", 7: "0,.1 3.7,0 1.3,6", 8: "2,2.8 .4,1.6 1.1,.1 2.8,.1 3.4,1.5 2,2.8 .1,4.4 1,5.9 2.8,5.9 3.7,4.4 2,2.8", 9: "3.4,1.9 2.2,3.1 .5,2.6 .3,.9 1.9,0 3.4,1 3.3,3.2 2.2,6", 5: "3.5,0 .5,.1 .3,2.6 2.3,2.3 3.6,3.9 2.5,5.8 0,5.4", $: "3.4,1.3 2,.7 .6,1.3 .8,2.6 2.9,3.4 3.4,4.6 2,5.4 .2,4.8|2.1,-.3 1.9,6.4", ",": ".9,5.6 .3,7", ".": ".6,5.7 .7,6",
    c: "3,3 1.6,2.4 .2,3.6 .3,5.3 1.7,6 3.1,5.2", o: "1.7,2.5 .3,3.4 .4,5.4 1.8,6 3.1,4.8 2.9,3 1.7,2.5", l: ".9,0 .8,5.4 1.6,6", p: ".3,2.6 .2,8|.3,3.2 1.9,2.4 3.1,3.7 2.4,5.6 .4,5.7", a: "2.9,3 1.5,2.4 .2,3.8 .5,5.7 1.9,5.7 2.9,4|2.9,2.6 2.8,5.2 3.5,6", i: ".6,2.6 .6,6|.6,.8 .7,1", d: "3,3.4 1.6,2.5 .2,3.9 .5,5.7 1.9,5.9 3,4.6|3.1,0 3,5.4 3.6,6" };
  const WD = { I: 3, M: 4.9, W: 5, 1: 3.4, ",": 1.7, ".": 1.7, l: 2, i: 1.7, " ": 2.6 };
  /* write words with their top left at x, y; capitals ht blocks high. sq squeezes across. Gives back where it ended */
  function write(c, str, x, y, ht, o) { o = o || {}; const u = ht / 6, sq = o.sq || 1, gap = (o.gap == null ? 1.35 : o.gap); let sd = o.seed || 1; c.lineWidth = o.w || 1.2; for (const ch of str) { const g = GL[ch], w = (WD[ch] || 3.9); if (g) { const by = (h2(sd, 3, 9) - .5) * .5 * u, sl = (h2(sd, 5, 9) - .5) * .05 - .02; for (const [k, l] of g.split("|").entries()) { const p = l.split(" ").map((s, i) => { const [a, b] = s.split(",").map(Number), jx = (h2(sd, i + k * 9, 1) - .5) * .42, jy = (h2(sd, i + k * 9, 2) - .5) * .42; return [x + (a + jx) * u * sq - (b - 3) * u * sl, y + (b + jy) * u + by]; }); c.beginPath(); c.moveTo(...p[0]); if (p.length < 3) c.lineTo(...p[1]); else { for (let i = 1; i < p.length - 1; i++) { const n = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; if (/[AEFHIKLMNTVWXYZ147]/.test(ch)) { c.lineTo(...p[i]); if (i === p.length - 2) c.lineTo(...p[i + 1]); } else c.quadraticCurveTo(...p[i], ...n); } } c.stroke(); } } x += (w + gap) * u * sq; sd++; } return x; }
  const wide = (str, ht, o) => { o = o || {}; let x = 0; for (const ch of str) x += ((WD[ch] || 3.9) + (o.gap == null ? 1.35 : o.gap)) * ht / 6 * (o.sq || 1); return x - (o.gap == null ? 1.35 : o.gap) * ht / 6; };
  const tickPts = (x, y, u, s) => [[x, y + 3.4 * u + h2(s, 1, 5)], [x + 1.7 * u, y + 5.7 * u + h2(s, 2, 5)], [x + 5.6 * u + h2(s, 3, 5), y - .6 * u]];
  function tick(c, x, y, u, s, k = 1) { const p = tickPts(x, y, u, s), a = cl(k / .3), b = cl((k - .3) / .7); if (k <= 0) return p[0]; const q = [mx(p[0][0], p[1][0], a), mx(p[0][1], p[1][1], a)], r = [mx(p[1][0], p[2][0], b), mx(p[1][1], p[2][1], b)]; c.beginPath(); c.moveTo(...p[0]); c.lineTo(...q); if (b > 0) c.lineTo(...r); c.stroke(); return b > 0 ? r : q; }
  return { h2, vn, cl, mx, ss, m3, cv, mask, make, step, grit, write, wide, tick, tickPts };
})();

/* Part b: the close-ups themselves: the page (last week, any week, this week), the board, the telephone, the red book, the crumbs, the hand. */
const ART = (() => {
  const { h2, vn, cl, mx, ss, m3, cv, mask, make, step, grit, write, wide, tick } = PT, rgb = (a, b, c) => [a / 255, b / 255, c / 255];
  const INK = rgb(26, 15, 28);
  /* ---------- the page ---------- */
  const PG = { w: 260, h: 262, x0: 8, x1: 252, top: 6, bot: 246, row0: 34, pitch: 15, ht: 10, name: 28, ten: 122, tick: 154, paid: 178, tot: 190, sum: 207 };
  const LIT = rgb(240, 209, 150), MID = rgb(214, 172, 126), LOW = rgb(118, 88, 104), LEAD = rgb(58, 42, 56);
  const NAMES = ["DOT", "TREV", "RAJ", "SHAZ", "BIG MICK", "LITTLE MICK", "NGA", "KEV", "PROF", "COL"];
  const rowY = (i) => PG.row0 + i * PG.pitch;
  const light = (x, y) => cl(1.08 - Math.hypot((x - 86) / 250, (y - 70) / 235) * .86);            // the lamp is up and to the left
  const paper = (x, y, s) => { const l = step(light(x, y) * (.93 + .10 * vn(x / 19, y / 15, s)), x, y, 11, s); const c = l > .55 ? m3(MID, LIT, (l - .55) / .45) : m3(LOW, MID, l / .55), g = .965 + .05 * vn(x / 2.1, y / 1.4, s + 3) + (h2(x, y, s + 5) > .988 ? .05 : 0) - (h2(x, y, s + 6) > .990 ? .10 : 0); return [c[0] * g, c[1] * g, c[2] * g]; };
  const edgeL = (y, s) => PG.x0 + 12 + 1.2 * vn(y / 17, 1, s), edgeR = (y, s) => PG.x1 - 2 - 1.7 * vn(y / 13, 2, s) - (h2(0, y, s) > .95 ? 1 : 0);
  function pencilInto(a, m, w, h, s) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (m[k] <= .03) continue; const g = .62 + .5 * vn(i / 1.3, j / 1.3, s) + .25 * (h2(i, j, s) - .5); a[k] = Math.max(a[k], cl(ss(.10, .62, m[k]) * g)); } }
  /* which: 0 last week, 1 this week, 2 this week with the sums. date: words for the top, or none (the pages that flick past) */
  function page(which, date, o) {
    o = o || {}; const W = PG.w, H = PG.h, s = which ? 41 : 17, now = which > 0, lead = new Float32Array(W * H);
    const put = (d, sd) => pencilInto(lead, mask(W, H, d), W, H, sd || 7);
    put((c) => {
      if (date) write(c, date, PG.name, 13, PG.ht, { seed: date.length * 7 + 3 });
      NAMES.forEach((n, i) => { const y = rowY(i), prof = i === 8, col = i === 9; write(c, n, PG.name, y, PG.ht, { seed: 31 + i * 13 + which, sq: .97 }); if (col && now) return; if (prof && o.noProf) return; write(c, "$10", PG.ten, y, PG.ht, { seed: 5 + i * 3 }); c.lineWidth = 1.5; tick(c, PG.tick, y + .5, 1.65, i + 3); if (prof) write(c, "Col paid", PG.paid, y + .6, PG.ht - .6, { seed: 77, w: 1.05, gap: 1.25 }); });
      write(c, now ? "$90" : "$100", PG.ten, PG.tot, PG.ht, { seed: 90 + which });
      if (which === 2) { write(c, "9 TICKS  $200,000 EACH", 34, PG.sum, 9, { seed: 210, sq: .98 }); write(c, "10 TICKS  $180,000 EACH", 28, PG.sum + 14, 9, { seed: 260, sq: .98 }); }
    });
    const ry = rowY(9) + 5;                                                                       // the middle of the last line
    const worn = (x, y) => { if (!now) return 0; const dx = (x - 149) / 36, dy = (y - ry - .5) / 9.4, d = Math.pow(Math.pow(Math.abs(dx), 2.6) + Math.pow(Math.abs(dy), 2.2), .42) + (vn(x / 6, y / 3, 91) - .5) * .42; return 1 - ss(.70, 1.12, d); };
    /* what is left of ten goes: the ghosts of old marks, each rubbed nearly to nothing */
    const ghost = now ? mask(W, H, (c) => { for (let i = 0; i < 4; i++) { c.globalAlpha = .55; write(c, "$10", PG.ten + [0, 1.6, -1.4, .8][i], rowY(9) + [0, -1.2, 1, 1.8][i], PG.ht, { seed: 400 + i * 9, w: 1.5 }); } for (let i = 0; i < 6; i++) { c.lineWidth = 1.7; tick(c, PG.tick + [0, 2.4, -2, 1, -3, 3.6][i], rowY(9) + [.5, -1, 1.6, 2, -.6, 1][i], 1.65, 60 + i); } }) : null;
    const line = (y) => { const k = (y - PG.row0 - PG.ht - 2 + PG.pitch * 40) % PG.pitch; return k < 1; };
    return make(W, H, (x, y) => {
      const L = edgeL(y, s), Rr = edgeR(y, s), T0 = PG.top + .8 * vn(x / 21, 3, s), B0 = PG.bot - 1.2 * vn(x / 17, 4, s), k = y * W + x;
      /* the cover, and the sheets under this one */
      if (x < PG.x0 - 3 || x > PG.x1 + 3 || y < PG.top - 3 || y > PG.bot + 5) return null;
      if (x > Rr || y > B0 || y < T0 || x < PG.x0) { if (x === PG.x0 - 3 || x === PG.x1 + 3 || y === PG.top - 3 || y === PG.bot + 5) return INK; const l = light(x, y), under = x > Rr && x < PG.x1 || y > B0 && y < PG.bot + 2 && x < PG.x1; if (under && (x + y) % 2 === 0 || under && y > B0 + 1) return m3(INK, MID, .30 + .30 * l); const r = m3(rgb(66, 18, 28), rgb(176, 52, 40), step(l * .9, x, y, 8, 5)), g = grit(x, y, 77); return [r[0] * g, r[1] * g, r[2] * g]; }
      if (Math.abs(x - Rr) < .8 || Math.abs(y - B0) < .8) return m3(INK, LOW, .45);
      /* left of the fold: the sheet before, falling away into the gutter */
      if (x < L) { const t = (x - PG.x0) / (L - PG.x0), p = paper(x, y, s + 2), q = .80 - .62 * ss(.35, 1, t); return [p[0] * q, p[1] * q * .94, p[2] * q]; }
      let p = paper(x, y, s); const g = ss(0, 13, x - L), q = .42 + .58 * g; p = [p[0] * q, p[1] * (q * .96 + .04 * g), p[2] * (q * .98 + .02)];
      const w = worn(x, y), fray = now ? vn(x / 1.2, y / 2.6, 12) : 0;
      if (line(y)) p = m3(p, rgb(112, 92, 128), .42 * (w > .25 + .5 * fray ? 0 : 1));
      if (Math.abs(x - 24.5) < .6) p = m3(p, rgb(168, 66, 58), .55);
      if (w > 0) {
        /* worn: lead ground into the paper, the nap standing up in short hairs along the way it was rubbed, and the sheet behind showing */
        const streak = vn((x + y * .8) / 9, (y - x * .34) / 1.25, 21), nap = vn((x + y * .8) / 3.6, (y - x * .40) / .95, 22), smear = m3(rgb(136, 112, 112), rgb(206, 176, 152), cl(streak * .85 + nap * .35 - .08));
        const thin = ss(.60, .97, w); p = m3(p, smear, w * .90); p = m3(p, rgb(186, 172, 174), thin * .42);
        if ((y - PG.row0 - PG.ht - 2 + PG.pitch * 40 + 6) % PG.pitch < 1 && w > .45) p = m3(p, rgb(92, 78, 122), .55 * thin + .1);
        const gh = ghost[k]; if (gh > .06) p = m3(p, rgb(84, 62, 76), cl(gh * 1.3) * (.22 + .34 * vn(x / 5, y / 3, 31)));
        const n1 = h2(x, y, 33), rim = w * (1 - w) * 4; if (n1 > .88) p = m3(p, rgb(240, 222, 190), .34 * w); else if (n1 < .09) p = m3(p, rgb(92, 72, 84), .30 * w); if (rim > .60 && h2(x >> 1, y, 34) > .62) p = m3(p, n1 > .5 ? rgb(246, 226, 190) : rgb(104, 82, 90), .45);
      } else if (now) { const d = Math.hypot((x - 151) / 62, (y - ry) / 17); if (d < 1) p = m3(p, rgb(120, 98, 104), .46 * Math.pow(1 - d, .8) * cl(vn((x + y * .8) / 10, (y - x * .34) / 1.3, 23) * 1.5 - .15)); }
      /* the line somebody has rubbed out just now: once, and not hard */
      if (o.noProf && x > 114 && x < 240 && y > rowY(8) - 3 && y < rowY(8) + 13) { const e = Math.min(1, (x - 114) / 9, (240 - x) / 9, (y - rowY(8) + 3) / 3, (rowY(8) + 13 - y) / 3); p = m3(p, rgb(150, 124, 116), .50 * e * cl(vn((x + y * .8) / 9, (y - x * .34) / 1.25, 51) * 1.5 - .2)); }
      const a = lead[k]; if (a > 0) p = m3(p, LEAD, a * .93);
      return p;
    });
  }
  /* a layer of pencil marks to lay over a page: fn draws them in white */
  function marks(fn, sd) { const W = PG.w, H = PG.h, a = new Float32Array(W * H); pencilInto(a, mask(W, H, fn), W, H, sd || 7); return make(W, H, (x, y) => { const v = a[y * W + x]; return v > .02 ? [...LEAD, v * .95] : null; }); }
  /* rubber crumbs: short grey rolls, lit on top, each with its own small shadow */
  function crumb(c, x, y, s) { const l = 1 + (h2(s, 1, 3) * 3 | 0), d = h2(s, 2, 3) > .5; c.fillStyle = "rgba(38,24,40,.50)"; c.fillRect(x, y + 1, l + 1, 1); for (let i = 0; i < l; i++) { c.fillStyle = h2(s, i, 4) > .4 ? "#8d7c84" : "#a7969a"; c.fillRect(x + i, y - (d && i > l / 2 ? 1 : 0), 1, 1); } c.fillStyle = "#cdbcb4"; c.fillRect(x + (l >> 1), y - (d && (l >> 1) > l / 2 ? 1 : 0), 1, 1); }
  function crumbs(n, k) { const c = cv(PG.w, PG.h), x = c.getContext("2d"), ry = rowY(9) + 5; for (let i = 0; i < n; i++) { const a = h2(i, 7, 8), b = h2(i, 8, 8); if (i % 3 === 0) crumb(x, 21 + a * 9 | 0, ry - 30 + b * 78 * k | 0, i); else crumb(x, 104 + a * 92 | 0, ry - 11 + b * 26 + Math.abs(a - .5) * 6 | 0, i); } return c; }
  /* the ticket, clipped to the top */
  function ticket() {
    const W = 132, H = 34, nums = ["4", "11", "19", "27", "33", "42"], m = mask(W, H, (c) => { nums.forEach((n, i) => { const w = wide(n, 8.5, { gap: 1.1 }); write(c, n, 16 + i * 20 + (i > 3 ? 3 : 0) - w / 2, 15, 8.5, { w: 1.6, seed: 500 + i, gap: 1.1 }); }); c.lineWidth = .8; for (let i = 0; i < 26; i++) { const h = 3 + (h2(i, 1, 6) * 2 | 0); c.fillRect(8 + i * 2, 8, h2(i, 2, 6) > .5 ? 1 : .6, h); } });
    const clip = mask(W, H, (c) => { c.lineWidth = 1.3; c.beginPath(); c.moveTo(89.5, 12); c.lineTo(89.5, 3); c.quadraticCurveTo(89.5, .8, 92, .8); c.quadraticCurveTo(94.5, .8, 94.5, 3); c.lineTo(94.5, 13); c.quadraticCurveTo(94.5, 14.6, 91, 14.6); c.quadraticCurveTo(87.1, 14.6, 87.1, 13); c.lineTo(87.1, 5); c.stroke(); });
    return make(W, H, (x, y) => { const k = y * W + x; if (clip[k] > .30 && !(y > 2 && y < 6 && x < 88)) return m3(rgb(92, 78, 90), rgb(236, 226, 214), clip[k] * (h2(x, y, 3) * .3 + .6)); if (x < 2 || x > 127 || y < 4 || y > 29) { return x > 2 && x < 130 && y > 6 && y < 32 && (x > 127 || y > 29) ? [.12, .07, .13, .40] : null; } if (x === 2 || x === 127 || y === 4 || y === 29) return m3(INK, LOW, .5); const l = .94 - x * .0011, p = [l * .98, l * .885, l * .80], g = .96 + .06 * vn(x / 2, y / 2, 8); let q = [p[0] * g, p[1] * g, p[2] * g]; if (y < 7) q = m3(q, rgb(196, 70, 54), .85); return m3(q, rgb(44, 30, 54), ss(.15, .6, m[k]) * .95); });
  }
  /* the desk under the book: boards, going away from the lamp */
  const desk = (h, y0) => make(PG.w, h, (x, y) => { const Y = y - y0, l = cl(.95 - Math.hypot((x - 70) / 260, (Y - 40) / 330)), b = Math.floor((x + 7) / 47), sm = (x + 7) % 47, gr = vn(x / 1.6 + b * 9, y / 26, 3 + b) * .55 + vn(x / 3.4 + b * 5, y / 9, 4) * .45; let c = m3(rgb(30, 19, 38), rgb(120, 70, 54), step(l * (.42 + .62 * gr), x, y, 9, 2)); const g = grit(x, y, 9); c = [c[0] * g, c[1] * g, c[2] * g]; if (sm < 1) c = m3(c, INK, .85); else if (sm < 2) c = m3(c, rgb(170, 104, 70), .25 * l);
    /* the book's own shadow, thrown away from the lamp */
    if (x > PG.x1 + 3 && Y > 12 || Y > PG.bot + 5 && x > 10) { const d = Math.max((x - PG.x1 - 3) / 6, (Y - PG.bot - 5) / 9); if (d < 1) c = m3(c, INK, .62 * (1 - d * d)); } return c; });
  return { PG, rowY, NAMES, page, marks, crumbs, crumb, ticket, desk, INK, rgb, light };
})();

/* Part c: the board, the telephone, the small red book, the crumbs, and the player's own hand. Same blocks, same brush. */
Object.assign(ART, (() => {
  const { h2, vn, cl, mx, ss, m3, cv, mask, make, step, grit, write, wide, tick } = PT, { rgb, INK } = ART;
  const BD = { w: 520, h: 330, card: [12, 38, 248, 112], six: [4, 11, 19, 27, 33, 42], nx: (i) => 34 + i * 38.4, ny: 74, nh: 17, sign: [40, 134, 222, 168], nail: [390, 47], patch: [351, 52, 429, 152], book: [354, 50] };
  /* tube light from above, a little to the right; or daylight through the office window, from the left */
  function boardArt(day) {
    const W = BD.w, H = BD.h, A = day ? rgb(222, 190, 142) : rgb(150, 164, 158), B = day ? rgb(150, 118, 106) : rgb(84, 88, 112), C = day ? rgb(92, 70, 86) : rgb(36, 32, 60);
    const [x0, y0, x1, y1] = BD.card, [a0, b0, a1, b1] = BD.sign, [p0, q0, p1, q1] = BD.patch;
    const ink = mask(W, H, (c) => { write(c, "OUR SIX", 34, 46, 12, { w: 1.7, seed: 3, gap: 1.6 }); c.lineWidth = 1.2; c.beginPath(); c.moveTo(34, 62.5); c.quadraticCurveTo(64, 60.8, 98, 62.8); c.stroke(); });
    const mark = mask(W, H, (c) => { const s = "NO TICK, NO SHARE", w = wide(s, 13, { sq: .92 }); write(c, s, (a0 + a1 - w) / 2, 144, 13, { w: 2.7, seed: 60, sq: .92 }); });
    const lit = (x, y) => day ? cl(1.02 - Math.hypot((x - 250) / 420, (y - 40) / 300) * .85) : cl(1.0 - y / 420 - Math.pow((x - 270) / 400, 2) * .5);
    const tone = (l) => l > .5 ? m3(B, A, (l - .5) * 2) : m3(C, B, l * 2);
    const pins = [[30, 43, rgb(190, 60, 48)], [231, 43, rgb(190, 60, 48)], [131, 139, rgb(214, 168, 70)]], holes = []; for (let i = 0; i < 46; i++) holes.push([h2(i, 1, 2) * W | 0, 34 + h2(i, 2, 2) * 270 | 0]);
    const holeAt = new Set(holes.map(([a, b]) => b * W + a));
    return make(W, H, (x, y) => {
      const l = lit(x, y), g = grit(x, y, 5);
      if (y < 24) { const f = vn(x / 20, y / 1.7, 8), t = tone(cl(l * .9)); let c = [t[0] * (.52 + .3 * f) * 1.05, t[1] * (.44 + .26 * f), t[2] * (.42 + .24 * f)]; if (y > 21) c = INK; else if (y === 19) c = m3(c, A, .5); return c; }
      const e0 = x0 + .9 * vn(y / 9, 1, 4), e1 = x1 - 1.2 * vn(y / 11, 2, 4), on = x >= e0 && x <= e1 && y >= y0 && y <= y1, sk = (x - a0) * .012, s0 = b0 + sk + .9 * vn(x / 7, 1, 6), s1 = b1 + sk - 1.4 * vn(x / 5, 2, 6), sg = x >= a0 && x <= a1 && y >= s0 && y <= s1, k = y * W + x;
      for (const [a, b, c] of pins) { const d = Math.hypot(x - a, y - b); if (d < 3.4) { if (d > 2.6) return INK; return m3([c[0] * .45, c[1] * .45, c[2] * .5], c, cl(1.1 - (y - b + 2) / 5)); } if (Math.hypot(x - a - 1, y - b - 4) < 2.8 && (on || sg)) { const t = tone(l); return [t[0] * .62, t[1] * .6, t[2] * .62]; } }
      if (on) { if (x - e0 < 1 || e1 - x < 1 || y === y0 || y === y1) return INK; const t = tone(cl(l + .42)), q = .97 + .06 * vn(x / 2, y / 1.6, 7) - (h2(x, y, 9) > .99 ? .1 : 0); let c = [cl(t[0] * 1.34) * q, cl(t[1] * 1.26) * q, cl(t[2] * 1.12) * q]; if (y === y0 + 1) c = m3(c, [1, 1, .95], .35); return m3(c, rgb(44, 34, 72), ss(.12, .6, ink[k]) * .92); }
      if (sg) { if (x === a0 || x === a1 || y - s0 < 1 || s1 - y < 1) return INK; const t = tone(cl(l + .22)), corr = .95 + .05 * Math.sin(y * 1.6), q = corr * g; const c = [t[0] * 1.16 * q, t[1] * .94 * q, t[2] * .70 * q]; return m3(c, rgb(30, 18, 34), ss(.14, .6, mark[k]) * .95); }
      /* what the paper throws on the board: down, and a touch to the left (by day, to the right) */
      const o = day ? 3 : -2, shd = x - o >= x0 && x - o <= x1 && y - 4 >= y0 && y - 4 <= y1 || x - o >= a0 && x - o <= a1 && y - 3 >= b0 + sk && y - 3 <= b1 + sk - 1;
      let t = tone(step(l * (.80 + .22 * vn(x / 9, y / 8, 3)), x, y, 9, 4)), c = [t[0] * .80 * g, t[1] * .86 * g, t[2] * .90 * g];
      const fr = vn(x / 1.3, y / 1.3, 12); c = m3(c, [c[0] * .78, c[1] * .78, c[2] * .84], ss(.55, .8, fr) * .5);
      /* where the book has hung for years: the same board, only cleaner. No edge of its own: it fades in over a few blocks, unevenly, and the board round it has gone dark with smoke and hands */
      { const r = 7, dx = Math.max(p0 + r - x, x - p1 + r), dy = Math.max(q0 + r - y, y - q1 + r), d = Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - r + 2.2 * (vn(x / 16, y / 16, 40) - .5) + 1.6 * (vn(x / 2, y / 2, 42) - .5), low = ss(q0 + 30, q1, y), inP = 1 - ss(-2 - 5 * low, 2 + 3 * low, d), u = tone(step(cl(l * (.80 + .22 * vn(x / 9, y / 8, 3)) + .15 - .05 * low), x, y, 9, 4)), v = g;
        c = m3(c, [u[0] * .88 * v, u[1] * .92 * v, u[2] * .94 * v], inP * .92); c = m3(c, INK, .13 * ss(-2, 3, d) * (1 - ss(3, 60, d))); }
      if (holeAt.has(k)) c = m3(c, INK, .7);
      if (shd) c = m3(c, INK, .50);
      const nx = x - BD.nail[0], ny = y - BD.nail[1]; if (ny > 2 && ny < 9 && Math.abs(nx + (day ? -ny : ny) * .45) < 1.2) c = m3(c, INK, .6); if (nx * nx + ny * ny < 7.5) c = nx * nx + ny * ny > 3.6 ? INK : m3(rgb(96, 92, 110), rgb(236, 236, 228), ny < 0 ? .95 : .35);
      return c;
    });
  }
  /* one number on the card, by itself, so that it can shake its head */
  const numArt = (n, i) => { const W = 36, H = 26, s = String(n), w = wide(s, BD.nh, { gap: 1.2 }), m = mask(W, H, (c) => write(c, s, (W - w) / 2, 4.5, BD.nh, { w: 2.3, seed: 120 + i * 7, gap: 1.2 })); return make(W, H, (x, y) => { const v = ss(.12, .55, m[y * W + x]); return v > .02 ? [...rgb(36, 28, 66), v * (.86 + .14 * h2(x, y, 5))] : null; }); };
  /* the circle round it, as far as the pencil has got */
  function ring(i, k) { const W = 42, H = 34; return make(W, H, ((m) => (x, y) => { const v = ss(.10, .5, m[y * W + x]); return v > .02 ? [...rgb(150, 44, 46), v * (.80 + .2 * h2(x, y, 6))] : null; })(mask(W, H, (c) => { c.lineWidth = 1.9; c.beginPath(); const n = 40; for (let j = 0; j <= n * k; j++) { const a = -2.2 + j / n * 6.9, r = 1 + .05 * Math.sin(a * 2 + i) + j / n * .05; c.lineTo(21 + Math.cos(a) * 17.4 * r, 17 + Math.sin(a) * 13.2 * r); } c.stroke(); }))); }
  /* the telephone: k "num" shows one ball, "prize" the result, "wait" nothing but the time */
  function phone(k, n) {
    const W = 132, H = 176, txt = mask(W, H, (c) => { const mid = (s, y, ht, o) => { const w = wide(s, ht, o); write(c, s, (W - w) / 2, y, ht, o); }; if (k === "num") mid(String(n), 45, 34, { w: 4.6, seed: 300 + n, gap: 1.2 }); if (k === "prize") { mid("FIRST PRIZE.", 26, 11, { w: 1.9, seed: 330, sq: .92 }); mid("1 WINNING TICKET.", 50, 8.5, { w: 1.45, seed: 350, sq: .78 }); mid("$1,800,000", 72, 15, { w: 2.4, seed: 370, sq: .82 }); } });
    return make(W, H, (x, y) => {
      const rx = Math.max(Math.abs(x - W / 2 + .5) - (W / 2 - 13), 0), ry = Math.max(12 - y, 0), d = Math.hypot(rx, ry) - 12; if (d > 0) return null; if (d > -1.4) return INK;
      if (d > -3) return m3(rgb(60, 54, 84), rgb(196, 196, 206), y < 40 ? cl(.8 - y / 50) : .06);
      const sx = Math.max(Math.abs(x - W / 2 + .5) - (W / 2 - 14), 0), sy = Math.max(15 - y, 0), e = Math.hypot(sx, sy) - 6; if (e > 0) { if (y > 4 && y < 7 && Math.abs(x - W / 2) < 9) return rgb(12, 9, 18); return m3(rgb(24, 20, 38), rgb(40, 34, 58), vn(x / 3, y / 3, 2)); }
      const gl = cl(1.05 - Math.hypot((x - 66) / 110, (y - 60) / 150)); let c = m3(rgb(26, 40, 84), rgb(72, 118, 168), step(gl, x, y, 7, 3)); const v = ss(.15, .6, txt[y * W + x]);
      if (k === "num") { const b = Math.hypot(x - 65.5, y - 62) - 34; if (b < 0) { if (b > -1.6) c = INK; else { const q = cl(1.1 - Math.hypot(x - 54, y - 48) / 62); c = m3(rgb(196, 120, 48), rgb(255, 232, 150), step(q, x, y, 7, 6)); } c = m3(c, rgb(40, 24, 44), v); } else if (b < 5 && y > 62) c = m3(c, INK, .3 * (1 - b / 5)); } else if (k === "prize") c = m3(c, y > 68 && y < 92 ? rgb(255, 226, 132) : rgb(238, 240, 232), v);
      return c;
    });
  }
  /* the red book, shut */
  function book(w, h) { const m = mask(w, h, (c) => { c.lineWidth = .9; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(w * .36, h * (.27 + i * .05)); for (let j = 1; j < 9; j++) c.lineTo(w * (.36 + j * .05), h * (.27 + i * .05) + (h2(i, j, 1) - .5) * 1.4); if (i < 2) c.stroke(); } }); return make(w, h, (x, y) => { const c0 = (x < 2 || x > w - 3) && (y < 2 || y > h - 3) && !(x > 0 && y > 0 && x < w - 1 && y < h - 1); if (c0) return null; if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return INK; if (x === w - 2 || y === h - 2) return m3(INK, rgb(228, 200, 158), (x + y) % 2 ? .75 : .45); const l = step(cl(1.05 - Math.hypot(x / w - .2, y / h - .12) * .75), x, y, 8, 4), sp = x < w * .13; let c = sp ? m3(rgb(34, 16, 26), rgb(96, 34, 38), l) : m3(rgb(92, 22, 32), rgb(214, 64, 46), l); const g = grit(x, y, 14); c = [c[0] * g, c[1] * g, c[2] * g]; if (x === Math.round(w * .13)) c = m3(c, INK, .6); if (y === 1 || x === 1) c = m3(c, rgb(255, 170, 120), .4); const a = x > w * .28 && x < w * .84 && y > h * .19 && y < h * .43; if (a) { c = m3(rgb(168, 132, 112), rgb(244, 224, 178), l); if (x < w * .28 + 1 || x > w * .84 - 1 || y < h * .19 + 1 || y > h * .43 - 1) c = m3(c, INK, .7); c = m3(c, rgb(60, 44, 60), ss(.2, .7, m[y * w + x]) * .8); } return c; }); }
  /* a short pencil, and a heap of what it left */
  function heap() { const W = 84, H = 46, c = cv(W, H), x = c.getContext("2d"); x.drawImage(make(W, H, (a, b) => { const d = Math.hypot((a - 32) / 25, (b - 34) / 9); if (d < 1.15 && b > 30) return [.07, .04, .09, .55 * (1 - ss(.8, 1.15, d))]; const u = (a - 48) * .94 + (b - 35) * -.34, v = (a - 48) * .34 + (b - 35) * .94; if (u > 0 && u < 34 && v > 3.5 && v < 7) return [.07, .04, .09, .45]; return null; }), 0, 0);
    for (let i = 0; i < 190; i++) { const a = h2(i, 1, 21) + h2(i, 2, 21) - 1, t = i / 190, hh = 15 * (1 - Math.abs(a)) * (1 - Math.abs(a) * .3); ART.crumb(x, 32 + a * 24 | 0, 37 + (h2(i, 4, 21) - .5) * 5 - hh * (.25 + .75 * h2(i, 3, 21)) * (.5 + .5 * t) | 0, i + 50); }
    x.drawImage(make(W, H, (a, b) => { const u = (a - 48) * .94 + (b - 35) * -.34, v = (a - 48) * .34 + (b - 35) * .94; if (u < -1 || u > 33 || Math.abs(v) > 3.6) return null; const tip = cl(u / 8), r = u < 8 ? .5 + tip * 3 : 3.4; if (Math.abs(v) > r) return null; if (Math.abs(v) > r - .9 || u > 32) return INK; if (u < 2.5) return rgb(40, 30, 44); if (u < 8) return m3(rgb(150, 98, 64), rgb(236, 190, 132), cl(.7 - v / 5)); return v < -1 ? rgb(238, 176, 74) : v < 1.2 ? rgb(206, 128, 50) : rgb(130, 68, 44); }), 0, 0); return c; }
  /* the player's hand, holding a pencil. Its point is at HP */
  const HP = [7, 9];
  function hand(noPencil) {
    const W = 118, H = 104, B = [["s", 104, 92, 78, 74, 17, 15], ["h", 86, 76, 62, 58, 15.5, 13], ["h", 74, 74, 44, 60, 6.4, 5.6], ["h", 44, 60, 36, 50, 5.6, 4.6], ["h", 70, 66, 42, 50, 6.6, 5.8], ["h", 42, 50, 30, 41, 5.8, 4.6], ["p", 9, 11, 84, 78, 2.9, 2.9], ["h", 70, 52, 48, 34, 6.8, 6], ["h", 48, 34, 32, 33, 6, 4.7], ["h", 78, 62, 58, 52, 8, 6.4], ["h", 58, 52, 37, 42.5, 6.2, 5]];
    return make(W, H, (x, y) => { let hit = null; B.forEach(([k, ax, ay, bx, by, r0, r1], i) => { if (k === "p" && noPencil) return; const vx = bx - ax, vy = by - ay, t = cl(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)), px = x - ax - vx * t, py = y - ay - vy * t; let r = mx(r0, r1, t); if (k === "p" && t < .11) r = .4 + t / .11 * 2.6; const d = Math.hypot(px, py) - r; if (d < 0) hit = { k, d, t, r, nx: px / r, ny: py / r, i }; });
      if (!hit) return null; if (hit.d > -1.15) return INK; const l = step(cl(.52 - hit.ny * .40 - hit.nx * .30 + .10 * (vn(x / 5, y / 5, 3) - .5)), x, y, 8, 7), g = grit(x, y, 31); let c;
      if (hit.k === "p") c = hit.t < .035 ? rgb(38, 28, 42) : hit.t < .11 ? m3(rgb(140, 90, 62), rgb(240, 196, 138), l) : m3(rgb(112, 54, 40), rgb(244, 184, 76), l); else if (hit.k === "s") c = m3(rgb(24, 20, 42), rgb(92, 84, 118), l * (.75 + .35 * ((x + y * 2) % 5 < 2))); else c = m3(rgb(74, 38, 52), rgb(226, 156, 108), l); return [c[0] * g, c[1] * g, c[2] * g]; });
  }
  /* a tick as far as the pencil has got; a date for the pages that flick past; the pencil laid along the fold */
  const lead = (W, H, m, sd) => make(W, H, (x, y) => { const v = ss(.10, .62, m[y * W + x]) * (.70 + .5 * vn(x / 1.3, y / 1.3, sd)); return v > .02 ? [...rgb(46, 32, 46), v] : null; });
  const tickArt = (k) => lead(28, 24, mask(28, 24, (c) => { c.lineWidth = 1.9; tick(c, 5, 5.5, 1.9, 3, k); }), 4);
  const date = (s) => lead(84, 16, mask(84, 16, (c) => write(c, s, 2, 2, ART.PG.ht, { seed: s.length * 7 + 3 })), 7);
  const lying = () => make(12, 74, (x, y) => { const c = 4 + (y > 40 ? 1 : 0) * 0 + Math.round(Math.sin(y / 74) * 1.5), d = x - c; if (y < 1 || y > 72) return null; const r = y < 9 ? .4 + y / 9 * 2 : 2.4; if (d > r + .5 && d < r + 3 && y > 6) return [.08, .04, .10, .4]; if (Math.abs(d) > r) return null; if (Math.abs(d) > r - .8 && y > 3) return INK; if (y < 3) return rgb(38, 28, 42); if (y < 9) return rgb(226, 180, 124); if (y > 68) return rgb(120, 60, 50); return d < 0 ? rgb(244, 184, 76) : rgb(176, 104, 46); });
  return { tickArt, date, lying, BD, boardArt, numArt, ring, phone, book, heap, hand, HP };
})());

/* Part g: all the sound, made here on the phone from noise and small resonances. Nothing is loaded. Quiet and steady underneath;
   every one-off sound goes with something on the screen. */
const Sound=(()=>{
  const SR=22050;let C=null,out=null,muted=false,ready=false;const made={},bed={hum:0,buzz:0,wind:0,yard:0,talk:0},node={};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  // a small resonant body: damped tones struck by a train of knocks
  function ring(len,hits,modes,noise=0){const n=len*SR|0,b=new Float32Array(n);
    for(const[t0,amp,det=1]of hits){const s=t0*SR|0;for(const[f,dec,a]of modes){const w=2*Math.PI*f*det*rnd(.985,1.015)/SR,k=Math.exp(-1/(dec*SR));let e=amp*a,ph=0;for(let i=s,m=Math.min(n,s+dec*7*SR|0);i<m;i++){b[i]+=Math.sin(ph)*e*Math.min(1,(i-s)/18);ph+=w;e*=k}}
      if(noise){let e=amp*noise,y=0;for(let i=s,m=Math.min(n,s+700);i<m;i++){y+=(Math.random()*2-1-y)*.35;b[i]+=y*e;e*=.9935}}}
    return b}
  // stick and slip: many tiny catches, speeding up and slowing down
  function grain(len,r0,r1,modes,shape=1){const h=[];let t=.02;while(t<len-.15){const p=t/len,env=Math.pow(Math.sin(Math.PI*Math.min(1,p*1.04)),shape);h.push([t,env*rnd(.35,1),1+.16*Math.sin(p*3.1)]);t+=1/(r0+(r1-r0)*Math.sin(p*Math.PI))*rnd(.72,1.35)}return ring(len,h,modes,.10)}
  function rub(len,lo,hi,am,shape){const n=len*SR|0,b=new Float32Array(n);let a=0,c=0;for(let i=0;i<n;i++){const p=i/n,w=Math.random()*2-1;a+=(w-a)*hi;c+=(a-c)*lo;const g=1-am+am*Math.abs(Math.sin(i/SR*2*Math.PI*(13+7*Math.sin(p*5)))*Math.sin(i/SR*41));b[i]=(a-c)*g*shape(p)}return b}
  const hump=p=>Math.min(1,p*7)*Math.min(1,(1-p)*4),wood=[[212,.05,.5],[388,.04,.55],[655,.03,.4],[1130,.016,.2]],floor=[[118,.09,.7],[196,.07,.6],[334,.045,.4],[590,.03,.2]],
    fibre=[[430,.02,.5],[760,.016,.5],[1240,.011,.35],[2050,.007,.2]],brass=[[1830,.10,.35],[2710,.13,.4],[4120,.08,.28],[5630,.05,.16]];
  const mix=(len,...p)=>{const n=len*SR|0,b=new Float32Array(n);for(const[s,at,g]of p){const o=at*SR|0;for(let i=0;i<s.length&&i+o<n;i++)b[i+o]+=s[i]*g}return b};
  const foot=[[150,.03,.6],[260,.022,.5],[420,.014,.35]],crisp=(len,am,lo,hi)=>rub(len,lo,hi,am,hump);
  // a few soft vowels at once: people talking, no words in it
  function crowd(len,n,up,b=null,v0=0,v1=n){const N=len*SR|0;b=b||new Float32Array(N);for(let v=v0;v<v1;v++){const f0=rnd(95,235)*(up?1.25:1),F=[rnd(420,720),rnd(950,1700)],w=[[0,0],[0,0]];let ph=0,y=0;const r=rnd(3,5.4),o=rnd(0,9),g=rnd(.5,1);for(let i=0;i<N;i++){const t=i/SR,sy=Math.max(0,Math.sin(t*r*2+o)*.7+Math.sin(t*r*1.31+o*2)*.6),p=t/len,en=up?Math.min(1,p*9)*Math.pow(1-p,.7):Math.min(1,p*5)*Math.min(1,(1-p)*5);
        ph+=f0*(1+.06*Math.sin(t*r*1.7+o)+(up?.18*Math.sin(p*3):0))/SR;if(ph>1)ph-=1;const s=(ph<.4?1-ph*4:-.6+ph*.6)*.35+(Math.random()*2-1)*(up?.22:.10);let q=0;for(let k=0;k<2;k++){const fr=F[k]*(1+.16*Math.sin(t*r*1.2+o+k)),a=2*Math.PI*fr/SR,R0=.975;const z=s+2*R0*Math.cos(a)*w[k][0]-R0*R0*w[k][1];w[k][1]=w[k][0];w[k][0]=z;q+=z*(k?.5:1)*.05}y+=(q-y)*.6;b[i]+=y*sy*en*g/Math.sqrt(n)}}return b}
  function engine(len,shape,r0,r1){const N=len*SR|0,b=new Float32Array(N);let y=0,z=0,ph=0;for(let i=0;i<N;i++){const p=i/N,f=r0+(r1-r0)*p+3*Math.sin(p*20);ph+=f/SR;if(ph>1)ph-=1;const pulse=Math.pow(1-ph,5)*1.6-.27,w=Math.random()*2-1;y+=(w-y)*.10;z+=(pulse+y*.9-z)*.16;b[i]=z*shape(p)}return b}
  const part={},got={},raw={};
  const recipe={
    pencil:()=>mix(.5,[crisp(.42,.35,.10,.62),0,.55],[grain(.4,60,120,[[1900,.003,.5],[3100,.002,.4]],.8),0,.10]),
    tick:()=>mix(.42,[crisp(.10,.1,.10,.62),0,.5],[crisp(.24,.2,.10,.62),.13,.62]),
    write:()=>mix(1.6,...[0,.17,.30,.52,.66,.86,1.02,1.22].map((a,i)=>[crisp(rnd(.09,.2),.2,.10,.6),a,rnd(.3,.5)])),
    rubber:()=>mix(1.5,...[0,.16,.32,.48,.64,.82,1.0,1.18].map(a=>[rub(.17,.04,.22,.2,hump),a,rnd(.7,1)])),
    paper:()=>mix(.6,[crisp(.5,.75,.07,.55),0,.8],[grain(.35,26,60,[[1300,.005,.4],[2300,.003,.4]],1),.08,.12]),
    flick:()=>mix(.16,[crisp(.13,.5,.08,.6),0,.75]),
    thump:()=>mix(.8,[ring(.7,[[0,1],[.05,.25]],[[74,.10,.8],[128,.08,.6],[212,.05,.5],[360,.03,.35]],.7),0,.75]),
    board:()=>ring(.28,[[0,.55],[.03,.25]],[[96,.05,.7],[171,.04,.6],[305,.03,.5],[490,.02,.4],[760,.012,.2]],.5),
    gravel:()=>mix(.34,[grain(.24,70,130,[[900,.004,.5],[1700,.003,.5],[2900,.002,.3]],.7),0,.30],[crisp(.2,.8,.10,.5),0,.45],[ring(.14,[[0,.4]],foot,.2),0,.3]),
    door:()=>mix(.9,[grain(.32,20,44,wood,.7),0,.18],[ring(.5,[[0,1],[.03,.4]],[[88,.08,.8],[150,.06,.6],[270,.04,.5],[460,.025,.3]],.8),.34,.62],[ring(.25,[[0,.6],[.04,.4]],brass,.3),.37,.12]),
    creak:()=>mix(.8,[grain(.7,14,34,wood,1),0,.30]),
    chain:()=>{const h=[];for(let i=0;i<13;i++)h.push([.04+i*.075+rnd(0,.05),rnd(.3,.8)*(1-i/18),rnd(.85,1.2)]);return mix(1.5,[ring(1.4,h,[[1500,.05,.4],[2370,.06,.4],[3650,.04,.3]],.1),0,.30])},
    latch:()=>ring(.2,[[0,.7],[.028,.5]],[[1450,.012,.5],[2600,.009,.4],[610,.016,.4]],.4),
    cloth:()=>mix(.6,[rub(.5,.05,.3,.3,hump),0,.9]),
    clink:()=>ring(.4,[[0,.5],[.06,.3]],[[1240,.05,.5],[2110,.04,.35],[3300,.02,.2]],.1),
    cardoor:()=>mix(.9,[ring(.3,[[0,.5]],brass,.3),0,.12],[ring(.6,[[0,1]],[[68,.09,.9],[118,.07,.7],[205,.04,.5],[390,.02,.3]],.9),.12,.75]),
    phone:()=>{const N=1.5*SR|0,b=new Float32Array(N);for(let i=0;i<N;i++){const t=i/SR,on=t<.42||t>.62&&t<1.04?1:0;b[i]=on*.16*(Math.sin(t*2*Math.PI*400)+Math.sin(t*2*Math.PI*450))*(.75+.25*Math.sin(t*2*Math.PI*17))}return b},
    cab:()=>engine(3.2,p=>.5*Math.min(1,p*14)*Math.min(1,(1-p)*3),42,46),
    far:()=>mix(4,[engine(3.8,p=>.34*Math.sin(Math.PI*Math.min(1,p*1.05))*(p>.44&&p<.52?.35:1),62,40),0,1]),
    arrive:()=>mix(5,[engine(3.4,p=>.75*Math.min(1,p*2.6)*Math.min(1,(1-p)*5),70,34),0,1],[engine(3.2,p=>.6*Math.min(1,p*2.6)*Math.min(1,(1-p)*5),64,38),1.5,1],[rub(1.0,.05,.5,.3,p=>Math.exp(-p*4)),3.2,.35]),
    doors:()=>{const c=()=>ring(.5,[[0,1]],[[68,.08,.9],[118,.06,.7],[205,.04,.5],[390,.02,.3]],.9);return mix(1.7,[c(),0,.5],[c(),.42,.38],[c(),1.05,.44])},
    bang:()=>mix(1.1,[ring(1,[[0,1],[.045,.5],[.16,.2]],[[62,.16,.8],[104,.13,.7],[178,.09,.6],[290,.07,.55],[430,.05,.45],[690,.03,.3]],.9),0,.75]),
    talk:()=>crowd(4.2,8,0,part.talk,got.talk||0),cheer:()=>crowd(3.4,12,1,part.cheer,got.cheer||0),
    tap:()=>ring(.12,[[0,.5]],[[320,.02,.6],[610,.012,.4]],.4)};
  function data(n){if(!raw[n]){const d=recipe[n]();let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m>.75)for(let i=0;i<d.length;i++)d[i]*=.75/m;const f=Math.min(400,d.length/4|0);for(let i=0;i<f;i++)d[d.length-1-i]*=i/f;raw[n]=d}return raw[n]}
  function buf(n){if(!made[n]){const d=data(n),b=C.createBuffer(1,d.length,SR);b.getChannelData(0).set(d);made[n]=b}return made[n]}
  function loop(sec,col){const n=sec*SR|0,b=C.createBuffer(1,n,SR),d=b.getChannelData(0);let y=0;for(let i=0;i<n;i++){y+=(Math.random()*2-1-y)*col;d[i]=y}const k=2000;for(let i=0;i<k;i++)d[i]=d[i]*i/k+d[n-k+i]*(1-i/k);const s=C.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-k)/SR;return s}
  function chain(src,...f){let p=src;for(const x of f){p.connect(x);p=x}return p}
  const bi=(t,f,q)=>{const b=C.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b},gn=v=>{const g=C.createGain();g.gain.value=v;return g};
  function start(){try{
      if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();out=gn(muted?0:.9);const cp=C.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;out.connect(cp);cp.connect(C.destination);
        const s=C.createBufferSource();s.buffer=C.createBuffer(1,1,SR);s.connect(out);s.start(0);                        // unlocks the phone's audio inside the tap
        const tone=(f0,hs,lo,hi)=>{const re=new Float32Array(hs.length+1),im=new Float32Array(hs.length+1);hs.forEach((v,i)=>{im[i+1]=v});const w=C.createPeriodicWave(re,im),a=C.createOscillator(),g=gn(0);a.setPeriodicWave(w);a.frequency.value=f0;const q=C.createOscillator(),qg=gn(f0*.004);q.frequency.value=5.3;q.connect(qg);qg.connect(a.frequency);q.start();chain(a,bi('highpass',lo,.5),bi('lowpass',hi,.5),g).connect(out);a.start();return g};
        node.hum=tone(100,[.5,.9,.1,.6,.05,.35,.03,.22,.02,.14,0,.08],160,2400);
        node.buzz=tone(100,[.6,1,.55,.7,.4,.42,.25,.22,.15,.10],110,1100);
        const wd=(col,f,q)=>{const g=gn(0),n=loop(9,col),l=bi('bandpass',f,q);chain(n,l,g).connect(out);n.start();const o=C.createOscillator(),og=gn(f*.3);o.frequency.value=.09;o.connect(og);og.connect(l.frequency);o.start();return g};
        node.wind=wd(.4,430,.7);node.yard=wd(.3,300,.5);node.talk=gn(0);node.talk.connect(out);ready=true;set({},.8)}
      if(C.state!=='running'&&!document.hidden)C.resume().catch(()=>{})}catch(e){C=null}}
  const LEVEL={hum:.034,buzz:.040,wind:.16,yard:.30,talk:.5};
  /* the steady sounds: 0 off, 1 on. fast: how quickly it changes */
  function set(o,fast=.4){Object.assign(bed,o);if(!C||!ready)return;for(const k in LEVEL){node[k].gain.cancelScheduledValues(C.currentTime);node[k].gain.setTargetAtTime(bed[k]*LEVEL[k],C.currentTime,fast)}crowdOn()}
  let cs=null;function crowdOn(){if(bed.talk&&!cs){cs=C.createBufferSource();cs.buffer=buf('talk');cs.loop=true;cs.connect(node.talk);cs.start()}else if(!bed.talk&&cs){const s=cs;cs=null;setTimeout(()=>{try{s.stop()}catch(e){}},1500)}}
  function play(n,g=1,rate=1){log.push(n);if(!C||!ready||muted||document.hidden)return;try{const s=C.createBufferSource();s.buffer=buf(n);s.playbackRate.value=rate*rnd(.97,1.03);chain(s,gn(g)).connect(out);s.start()}catch(e){}}
  /* work the sounds out a little at a time while the title is up (numbers only: the phone's audio isn't touched until the first tap), so that nothing has to be made in the middle of play */
  function prep(){const l=[];for(const [n,c,u,k] of [['talk',4.2,0,8],['cheer',3.4,1,12]])for(let v=0;v<k;v++)l.push(()=>{if(!raw[n]&&(got[n]||0)===v){part[n]=crowd(c,k,u,part[n],v,v+1);got[n]=v+1}});for(const n in recipe)l.unshift(()=>data(n==='talk'||n==='cheer'?'tap':n));l.push(()=>data('talk'),()=>data('cheer'));const go=()=>{const f=l.shift();if(!f)return;try{f()}catch(e){}setTimeout(go,30)};setTimeout(go,200)}
  const log=[];
  function mute(v){muted=v;if(out)out.gain.setTargetAtTime(v?0:.9,C.currentTime,.05)}
  document.addEventListener('visibilitychange',()=>{if(!C)return;(document.hidden?C.suspend():C.resume()).catch(()=>{})});
  addEventListener('pagehide',()=>{if(C)C.suspend().catch(()=>{})});
  addEventListener('pageshow',()=>{if(C&&!document.hidden)C.resume().catch(()=>{})});
  return{prep,start,play,set,mute,bed,log,state:()=>C?C.state:'none',hold:v=>{if(C)(v?C.suspend():C.resume()).catch(()=>{})},_buf:n=>recipe[n](),names:Object.keys(recipe)}
})();

/* Part e: every word, and where it leads. Words can be changed here without touching anything else.
   A block: s = steps, do = the instruction that stays up, q = replies [words, goes to, only if], to = next block, set = what it does to the state, turn = which of the three questions.
   A step: [who, words, only if]. N narrator, C Col, D Dot, T Trev, E the player's own words said back, F something seen or heard (see FX in f_play.js).
   "Only if" names a test in IF. {thing}, {side} and {where} are filled in by the game. */
const THINGS = { Graham: { sp: "chair", side: "right", say: "Graham", where: "under Graham's cushion" }, suitcase: { sp: "bench", side: "left", say: "the suitcase", where: "in the suitcase" }, picture: { sp: "pic", side: "right", say: "the picture", where: "behind the picture" }, jug: { sp: "jug", side: "left", say: "the jug", where: "next to the jug" } };
const TAG = { Graham: "Graham", suitcase: "the suitcase", picture: "the picture", jug: "the jug" };
const IF = {
  ute: (S) => S.ute, warm: (S) => S.warm, aboutMe: (S) => S.aboutMe, IN: (S) => S.answer === "IN", OUT: (S) => S.answer === "OUT", NOTHING: (S) => S.answer === "NOTHING", keepQuiet: (S) => S.keepQuiet, owe: (S) => S.owe, rang: (S) => S.rang, peep: (S) => S.peep, notPeep: (S) => !S.peep, notRang: (S) => !S.rang,
  heard: (S) => S.heardInUte, notHeard: (S) => !S.heardInUte, macca: (S) => S.macca, notMacca: (S) => !S.macca, noHalf: (S) => !S.half, noFeb: (S) => !S.feb,
  Graham: (S) => S.at === "Graham", suitcase: (S) => S.at === "suitcase", picture: (S) => S.at === "picture", jug: (S) => S.at === "jug",
  ten: (S) => S.end === "ten", nine: (S) => S.end === "nine", swap: (S) => S.end === "swap", tell: (S) => S.end === "tell",
  /* the four questions: never one already asked, never more than four showing */
  q1: (S) => !S.BOOK, q2: (S) => S.turn === 1 ? !S.gate : S.turn === 2 ? S.BOOK && !S.askedWhen && !S.gate : false, q4: (S) => S.turn === 1 ? S.gate : S.turn === 2 ? !S.paidUp : false, q5: () => true
};
/* F3: only the first of these that is true is said */
const FIRST3 = ["TOLD", "notMissing", "notOne", "firstCouple", "aCouple", "noDraw", "paidUp", "ute", "warm"]; FIRST3.forEach((k) => { IF["f3_" + k] = (S) => FIRST3.find((j) => S[j]) === k; });
const BLOCKS = {
  A1: { sc: "board", s: [["N", "Saturday night, ten to nine. Trev and Dot still have the trucks out. You've just locked the side gate, and you can't feel your hands."], ["N", "Ten of you at the removals yard put in ten bucks a week each for Lotto. Same six numbers for nine years."]], q: [["Check tonight's numbers", "A3"]] },
  A3: { sc: "board", do: "Tonight's numbers are coming up on your phone. Tap each one on the card.", s: [["F", "draw"], ["N", "Six."]], after: { 2: "Two. You often get two.", 4: "Four. You've only had four once.", 5: "Five. You check it's the right week." }, to: "A4" },
  A4: { sc: "board", s: [["F", "prize"], ["N", "One winning ticket. It's the yard's."]], q: [["Check who's paid", "A5"]] },
  A5: { sc: "nail", s: [["F", "slide"], ["N", "Col ticks off who's paid, in a red exercise book. It lives on that nail."], ["N", "It was there ten minutes ago, when you went out to do the gate. Now there's just the nail, and a clean patch the shape of a book."], ["N", "You haven't put in since your hours got cut in February. Nobody's ever said anything."], ["N", "But the second you say \"We've won\", someone's going to say, \"Who's we?\""], ["N", "Col's ute is in the yard, and there's a light on in the back room."]], q: [["Go in", "B0"]] },

  B0: { sc: "room", s: [["F", "goin"], ["N", "Something thumps as you open the door."], ["N", "It's only Col, still in his hat and his big coat."], ["C", "Prof! I thought you'd gone home."], ["N", "They call you Prof because you once fixed the spelling on a truck."], ["C", "Mind Graham."], ["N", "Graham's the armchair. This is where things end up when nobody comes back for them, and Col gets attached. Graham has a seatbelt because he's fallen off two trucks."]], to: "B1" },
  B1: { sc: "room", s: [["C", "The trucks are twenty minutes away. What have you been doing out there?"]], q: [["Checking our numbers.", "1a"], ["Locking the side gate.", "1b"], ["Getting warm.", "1c"]] },
  "1a": { sc: "room", set: { SEEN: 1 }, s: [["E", "Our numbers."], ["C", "And? Any good?"]], q: [["Not one.", "1a1"], ["I only did a couple. Did you see it?", "1a2"], ["We've won, Col.", "O0"]] },
  "1a1": { sc: "room", set: { notOne: 1 }, s: [["F", "nod"], ["N", "He takes a long time to nod."], ["C", "Not one. Well. There you go."]], to: "B2" },
  "1a2": { sc: "room", set: { aCouple: 1 }, s: [["C", "Me? No. I just buy the ticket."], ["C", "I wouldn't bother with the rest. It's never us."]], to: "B2" },
  "1b": { sc: "room", set: { gate: 1 }, s: [["C", "I know. I drove in right past you, ten minutes ago. I waved."], ["C", "You didn't see the draw, did you?"]], q: [["No.", "1b1"], ["Just the first couple.", "1b2"]] },
  "1b1": { sc: "room", set: { noDraw: 1 }, s: [["C", "Good."], ["N", "He hears himself say it."], ["C", "I mean, don't bother. It's never us."]], to: "B2" },
  "1b2": { sc: "room", set: { SEEN: 1, firstCouple: 1 }, s: [["E", "Just the first couple."], ["C", "And then you stopped?"], ["N", "You say you got cold. He doesn't say anything to that."]], to: "B2" },
  "1c": { sc: "room", set: { warm: 1 }, s: [["C", "In the office? That heater's been dead since June."], ["N", "He laughs."], ["C", "You fell asleep out there. I would've. Trev had a go at fixing that heater, you know. That's what killed it."], ["N", "That's five minutes gone, on the heater."]], to: "B3" },

  B2: { sc: "room", turn: 1, s: [["C", "They'll be fifteen minutes yet."]], do: "Ask Col something.", q: [["Where's the book?", "Q1", "q1"], ["When did you get in?", "Q2", "q2"], ["Is everyone paid up this week?", "Q4", "q4"], ["Ask about something in the room", "Q5"]] },
  B4: { sc: "room", turn: 2, s: [["C", "Ten minutes."]], do: "Ask Col something.", q: [["Where's the book?", "Q1", "q1"], ["When did you get in?", "Q2", "q2"], ["Is everyone paid up this week?", "Q4", "q4"], ["Ask about something in the room", "Q5"], ["We've won, Col.", "O0"]] },
  B6: { sc: "room", turn: 3, s: [["C", "They can't be more than five minutes."]], do: "Ask Col one more thing.", q: [["Where's the book?", "Q1", "q1"], ["Ask about something in the room", "Q5"], ["We've won, Col.", "O0"], ["Say nothing", "6n"]] },
  Q1: { sc: "room", set: { BOOK: 1, ute: 1 }, s: [["E", "The book."], ["F", "lookSide"], ["N", "He looks over to the {side}, then back at you."], ["C", "It's in the ute. I've been adding it up."]], to: "AFTER" },
  Q1b: { sc: "room", set: { BOOK: 1, ute: 1 }, s: [["E", "Its nail."], ["F", "lookSide"], ["N", "He looks over to the {side}, then back at you."], ["C", "It's in the ute. I've been adding it up."]], to: "AFTER" },
  Q2: { sc: "room", set: { askedWhen: 1 }, s: [["C", "Ten minutes ago. You were out at the gate. I waved."], ["C", "Why? Is something missing?"]], q: [["The book's not on its nail.", "Q1b"], ["No. Just wondering.", "Q2n"]] },
  Q2n: { sc: "room", set: { notMissing: 1 }, s: [["E", "Just wondering."], ["F", "lookDoor"], ["N", "He looks past you at the door. The nail's just on the other side of it."], ["C", "Right."]], to: "AFTER" },
  Q4: { sc: "room", set: { SEEN: 1, paidUp: 1 }, s: [["C", "Nine. Nine ticks."], ["E", "Paid up."], ["C", "What makes you ask that tonight?"]], to: "AFTER" },
  Q5: { sc: "room", do: "Tap the thing you want to ask about.", s: [["F", "askThing"]], to: "THING" },
  "6n": { sc: "room", s: [["C", "You're quiet."], ["N", "You let him talk."], ["C", "I was going to do it on Friday."], ["N", "You wait."], ["C", "Nothing. Doesn't matter."]], to: "ACT" },

  "Graham-no": { sc: "room", s: [["F", "goto", "Graham"], ["C", "Seven years he's been here. Look at this."], ["F", "reach", "Graham"], ["N", "He lifts the cushion to show you."], ["C", "Forty cents and a pen. That's his life savings."], ["F", "goback"]], to: "AFTER" },
  "Graham-yes": { sc: "room", set: { PLACE: 1 }, s: [["E", "Graham."], ["C", "Don't sit on him. His springs have gone."], ["N", "You ate your lunch in Graham on Thursday."]], to: "AFTER" },
  "suitcase-no": { sc: "room", s: [["F", "goto", "suitcase"], ["F", "reach", "suitcase"], ["N", "He flips the catches and shows you."], ["C", "Empty. It was empty when we picked it up. Someone paid us to move an empty suitcase."], ["F", "goback"]], to: "AFTER" },
  "suitcase-yes": { sc: "room", set: { PLACE: 1 }, s: [["E", "The suitcase."], ["C", "It's locked. It's always been locked."], ["N", "The Christmas lights were in it last year. You packed them yourself."]], to: "AFTER" },
  "picture-no": { sc: "room", s: [["F", "goto", "picture"], ["F", "reach", "picture"], ["N", "He tilts it off the wall and blows the dust off the back."], ["C", "Nobody knows where it is. Trev reckons it's Wales. Trev's never been to Wales."], ["F", "goback"]], to: "AFTER" },
  "picture-yes": { sc: "room", set: { PLACE: 1 }, s: [["E", "The picture."], ["C", "I wouldn't touch it. The hook's loose."], ["N", "You put that hook in yourself."]], to: "AFTER" },
  "jug-no": { sc: "room", s: [["F", "goto", "jug"], ["F", "reach", "jug"], ["N", "He tips the jug upside down. A button falls out."], ["C", "Someone's nanna's. I rang her every month for a year. She said keep it, she's always hated it."], ["F", "goback"]], to: "AFTER" },
  "jug-yes": { sc: "room", set: { PLACE: 1 }, s: [["E", "The jug."], ["C", "Leave the jug. It's cracked."], ["N", "You had cordial out of it on Thursday."]], to: "AFTER" },

  B3: { sc: "room", s: [["C", "What would you do with it? If our numbers ever came up?"]], q: [["Pay back what I owe.", "3a"], ["How much are we talking?", "3b"], ["Keep it quiet.", "3c"]] },
  "3a": { sc: "room", set: { owe: 1 }, s: [["C", "You don't owe anybody anything."], ["N", "He says it very fast."]], to: "MOVERS" },
  "3b": { sc: "room", set: { SEEN: 1 }, s: [["C", "Say, one point eight."], ["E", "How much."], ["C", "You asked that like someone who wants to know."]], to: "MOVERS" },
  "3c": { sc: "room", set: { keepQuiet: 1 }, s: [["C", "Who from?"], ["N", "You say you haven't worked that out."], ["C", "No. No, you'd have to have a think."]], to: "MOVERS" },
  MOVERS: { sc: "room", set: { movers: 1 }, s: [["C", "You know what I'd do? I'd get the movers in. Two big blokes. I'd sit in my chair, and they'd have to carry me out in it."], ["C", "Nineteen years. I'd never lift another fridge."]], to: "AFTERMOVERS" },
  B5: { sc: "room", s: [["C", "Can I ask you something?"], ["C", "Say a bloke's been in it for years, and then he doesn't pay. Is he in, or is he out?"]], q: [["He's in. You don't chuck a bloke out over that.", "5a"], ["He's out. No tick, no share.", "5b"], ["Is this about me?", "5c"]] },
  B5b: { sc: "room", s: [["C", "Say a bloke's been in it for years, and then he doesn't pay. Is he in, or is he out?"]], q: [["He's in. You don't chuck a bloke out over that.", "5a"], ["He's out. No tick, no share.", "5b"], ["Is this about me?", "5c"]] },
  "5a": { sc: "room", set: { answer: "IN" }, s: [["C", "You'd say that in front of the others, would you?"], ["F", "nods"], ["N", "You say you would. He nods for quite a while."]], to: "AFTERFIVE" },
  "5b": { sc: "room", set: { answer: "OUT", macca: 1 }, s: [["C", "That's my writing, that sign. I made it after Macca."], ["C", "He missed one week, and we won four hundred bucks. I kept his forty."], ["N", "You wish you'd said something else."]], to: "AFTERFIVE" },
  "5c": { sc: "room", set: { aboutMe: 1 }, s: [["C", "Why would it be about you?"], ["N", "You can't think of an answer you'd like to say out loud."], ["C", "In or out, Prof?"]], q: [["He's in. You don't chuck a bloke out over that.", "5a"], ["He's out. No tick, no share.", "5b"], ["Say nothing", "5n"]] },
  "5n": { sc: "room", set: { answer: "NOTHING" }, s: [["C", "No. It's a hard one, isn't it?"]], to: "AFTERFIVE" },

  O0: { sc: "room", set: { TOLD: 1 }, s: [["E", "We've won.", null, 2.8], ["C", "Say that again."]], q: [["We've won.", "SAIDIT"]] },
  "O0-liar": { sc: "room", s: [["C", "You said, \"Not one.\""], ["N", "You did say that."]], to: "O1" },
  O1: { sc: "room", s: [["C", "One point eight million dollars."]], q: [["I never said how much.", "O1a"], ["That's right.", "O1b"]] },
  O1a: { sc: "room", set: { heardInUte: 1 }, s: [["C", "No. You didn't."], ["C", "I heard it in the ute."]], to: "O2" },
  O1b: { sc: "room", s: [["N", "He waits, in case you're going to say something else."], ["C", "That's a lot of fridges."]], to: "O2" },
  O2: { sc: "room", s: [["C", "Who's \"we\", though?"]], to: "AFTERO2" },

  "ACT-quiet": { sc: "room", s: [["C", "I'll go and open up for them. You stay here."], ["F", "todoor"], ["N", "He stops at the door."], ["C", "You'll be right, Prof. You will."], ["F", "leave"], ["N", "He's shut the door behind him. He's down at the front gate, and you've got the room to yourself."]], to: "LOOK" },
  "ACT-watchful": { sc: "room", s: [["C", "I'll go and open up for them. You stay here."], ["F", "leaveOpen"], ["N", "He hasn't shut the door. He's down at the front gate, and he can see you from there."]], to: "LOOK" },
  "ACT-moves": { sc: "room", s: [["C", "Was that the trucks? Go and have a look for me, would you?"], ["N", "You didn't hear any trucks."]], q: [["Go and look for the trucks", "GATE"], ["Shut the door and look through the keyhole", "KEY-moves"]] },
  "ACT-told": { sc: "room", s: [["C", "Go and ring the trucks. Tell them to hurry up. Don't tell them why."]], q: [["Ring the trucks", "RING"], ["Shut the door and look through the keyhole", "KEY-told"]] },
  GATE: { sc: "dark", s: [["F", "gate"], ["N", "No trucks. You look in the ute on your way back. There's a pie wrapper and a hard hat."], ["N", "There's no book.", "ute"]], to: "BACK-moves" },
  RING: { sc: "dark", set: { rang: 1 }, s: [["F", "ring"], ["N", "It rings. It keeps ringing."], ["F", "pickup"], ["D", "If this is about the fridge, it was like that when we got there."], ["N", "You tell Dot to hurry up. She wants to know why. You say goodbye."]], to: "BACK-told" },
  "KEY-moves": { sc: "key", set: { peep: 1 }, do: "Drag to see more of the room.", s: [["F", "keyMoves"]], to: "BACK-moves" },
  "KEY-told": { sc: "key", set: { peep: 1 }, do: "Drag to see more of the room.", s: [["F", "keyTold"]], to: "BACK-told" },
  "BACK-moves": { sc: "nail", s: [["F", "comesout"], ["N", "He comes out as you get back to the door.", "notPeep"], ["N", "You're three steps back from the door when he opens it.", "peep"], ["C", "Nothing? I'll go and wait for them. You get warm."], ["C", "Properly, this time.", "warm"], ["N", "He's down at the front gate, and you've got the room to yourself."]], to: "LOOK" },
  "BACK-told": { sc: "nail", s: [["F", "comesout"], ["N", "He comes out as you get back to the door.", "notPeep"], ["N", "You're three steps back from the door when he opens it.", "peep"], ["C", "The book's in there. I can't say it, Prof. You'll have to look."], ["N", "He's down at the front gate, and you've got the room to yourself."]], to: "LOOK" },

  LOOK: { sc: "look", do: "Look for the red book before the trucks get here. Tap where you want to look.", s: [["F", "look"]], to: "LOOKED" },
  "not-Graham": { sc: "look", s: [["F", "search", "Graham"], ["N", "Under Graham's cushion: forty cents and a pen."]], to: "AFTERLOOK" },
  "not-suitcase": { sc: "look", s: [["F", "search", "suitcase"], ["N", "The suitcase is empty."]], to: "AFTERLOOK" },
  "not-picture": { sc: "look", s: [["F", "search", "picture"], ["N", "Behind the picture there's a wall."]], to: "AFTERLOOK" },
  "not-jug": { sc: "look", s: [["F", "search", "jug"], ["N", "There's a button in the jug."]], to: "AFTERLOOK" },
  "was-here": { sc: "look", set: { foundCrumbs: 1 }, s: [["F", "crumbs"], ["N", "No book. But {where} there's a pencil, and a heap of crumbs off a rubber. Someone's been rubbing something out."], ["F", "crumbsoff"]], to: "LOOK" },
  LATER: { sc: "look", s: [["F", "farTruck"], ["N", "That's a truck, a long way off."]], to: "LOOK" },
  FOUND: { sc: "look", set: { found: 1 }, s: [["F", "found"], ["N", "Under Graham's cushion, behind the seatbelt: the red book.", "Graham"], ["N", "In the suitcase, all by itself: the red book.", "suitcase"], ["N", "Jammed behind the picture: the red book.", "picture"], ["N", "Rolled up in the jug: the red book.", "jug"]], q: [["Open it", "PAGE1"]] },
  CAUGHT: { sc: "look", s: [["F", "comeIn"]], to: "CAUGHTBY" },
  "CAUGHT-quiet": { sc: "room", s: [["C", "You could've just asked me."], ["N", "He isn't angry. It'd be easier if he was."]], to: "HANDS-OVER" },
  "CAUGHT-watchful": { sc: "room", s: [["C", "I can see you from the gate, Prof."]], to: "HANDS-OVER" },
  "CAUGHT-moves": { sc: "room", s: [["C", "It's not there. I moved it."]], to: "HANDS-OVER" },
  "CAUGHT-crumbs": { sc: "room", s: [], q: [["You've been rubbing me out.", "CRUMBS1"], ["What have you been rubbing out?", "CRUMBS2"]] },
  CRUMBS1: { sc: "room", s: [["C", "You?"], ["N", "He looks as if you've trodden on his foot."], ["C", "You?"]], to: "HANDS-OVER" },
  CRUMBS2: { sc: "room", s: [["C", "I wish I could tell you I'd finished."]], to: "HANDS-OVER" },
  "CAUGHT-told": { sc: "room", s: [["C", "Cold. You're freezing, mate."]], to: "HANDS-OVER" },
  "HANDS-OVER": { sc: "room", s: [["F", "handover"], ["N", "He goes straight to the place, takes out the red book, and holds it out to you."]], q: [["Open it", "PAGE1"]] },

  PAGE1: { sc: "page1", s: [["F", "openpage"], ["N", "It falls open at last week. There's PROF, that's you."]], q: [["Turn to this week", "PAGE2"], ["Turn back", "PAGE0"]] },
  PAGE0: { sc: "page0", s: [["F", "flick"], ["N", "It's the same every week, back to February."]], q: [["Turn to this week", "PAGE2"]] },
  PAGE2: { sc: "page2", s: [["F", "thisweek"], ["N", "Rubber crumbs slide out of the fold."]], q: [["Look up", "LOOKUP"], ["Turn back a week", "PAGE1"]] },

  "F0-found": { sc: "last", s: [["F", "walkin"], ["N", "Col's come back in. You didn't hear him."]], to: "F1" },
  "F0-caught": { sc: "last", s: [["F", "lookup"], ["N", "He's still standing there."]], to: "F1" },
  "F1-quiet": { sc: "last", s: [["C", "I was going to put that back on its nail."]], to: "F2" },
  "F1-watchful": { sc: "last", s: [["C", "I left the door open. I think I wanted you to find it."]], to: "F2" },
  "F1-book": { sc: "last", s: [["C", "You said \"the book\", and I thought, he's come to hold me to it. So I moved it. A grown man."]], to: "F2" },
  "F1-place": { sc: "last", s: [["C", "You asked about {thing}, and I thought, that's it, he knows. So I moved it. A grown man."]], to: "F2" },
  "F1-told": { sc: "last", s: [["C", "So now you know who \"we\" is."]], to: "F2" },
  F2: { sc: "last", s: [["C", "I heard it in the ute at half past eight. I had to pull over.", "notHeard"], ["C", "I had to pull over, when I heard.", "heard"], ["C", "You were out at the gate. I came in to put one tick in a book. It takes a second, a tick."], ["C", "I've done it and rubbed it out about ten times."], ["C", "I only had ten dollars on me on Thursday. I was going to put mine in on Friday. And then it was Saturday."], ["C", "The ticket's good. Ninety bucks still covered our six."]], to: "F3" },
  F3: { sc: "last", s: [["C", "And you just came out with it. \"We've won.\" I'd been standing here trying to say that.", "f3_TOLD"], ["C", "You said nothing was missing. You'd just walked past the nail.", "f3_notMissing"], ["C", "You said, \"Not one.\" I knew it was six. I thought, he's giving me a chance to own up.", "f3_notOne"], ["C", "\"Just the first couple.\" I thought, he's seen all six, and he's waiting for me to say it.", "f3_firstCouple"], ["C", "You said you'd only done a couple. I thought, he's seen all six, and he's waiting for me to say it.", "f3_aCouple"], ["C", "You said you hadn't seen the draw. And I said, \"Good.\" What a pair.", "f3_noDraw"], ["C", "You asked if everyone was paid up. I nearly told you then.", "f3_paidUp"], ["C", "I told you it was in the ute. I don't know why I said the ute.", "f3_ute"], ["C", "\"Getting warm,\" you said. You're as bad at this as I am.", "f3_warm"]], to: "F4" },
  F4: { sc: "last", s: [["C", "Say a bloke's been in it for years, and then he doesn't pay."], ["N", "He doesn't finish it this time."], ["C", "You asked if it was about you. I should've told you then.", "aboutMe"], ["C", "You said he's in. You said you don't chuck a bloke out over that.", "IN"], ["C", "You said he's out. \"No tick, no share.\" You sounded like me.", "OUT"], ["C", "You didn't say anything. I thought that was fair enough.", "NOTHING"]], to: "F5" },
  F5: { sc: "last", s: [["C", "Macca used to be in it. He missed one week, and we won four hundred bucks. I kept his forty.", "notMacca"], ["C", "I did it to Macca, for forty dollars.", "macca"], ["C", "Trev's in the first truck. Macca's his brother."]], to: "F6" },
  F6: { sc: "last", s: [], q: [["Have half of mine.", "F6-half", "noHalf"], ["Why didn't you tell me about February?", "F6-feb", "noFeb"], ["What do you want to do?", "F7"]] },
  "F6-half": { sc: "last", set: { half: 1 }, s: [["N", "He thinks about it. He really does."], ["C", "Then it's me saying thank you. Every time I see you, for the rest of my life."], ["C", "No. I'd sooner lift fridges."]], to: "F6" },
  "F6-feb": { sc: "last", set: { feb: 1 }, s: [["C", "You'd have said thank you. Every Thursday. It would've been awful."]], to: "F6" },
  F7: { sc: "last", s: [["F", "trucks"], ["C", "That's them."], ["C", "Nine ticks, it's two hundred thousand each. Ten ticks, it's a hundred and eighty. Nobody'd know but us."], ["C", "You did say you'd keep it quiet.", "keepQuiet"], ["C", "And you don't owe me anything. I never told you, so it doesn't count.", "owe"], ["F", "holdout"], ["N", "He holds out the pencil."], ["C", "I can't do it, Prof."]], q: [["Take the pencil", "PENCIL"]] },
  PENCIL: { sc: "page3", do: "It's up to you.", s: [["F", "pencil"]], q: [["Tick Col", "E-ten-hand"], ["Leave it the way it is", "E-nine-hand"], ["Rub yours out and tick Col", "E-swap-hand"], ["Read the page out to everyone", "E-tell-hand"]] },

  "E-ten-hand": { sc: "page3", set: { end: "ten" }, s: [["F", "drawEnd"]], to: "E-door" },
  "E-nine-hand": { sc: "page3", set: { end: "nine" }, s: [["F", "drawEnd"]], to: "E-door" },
  "E-swap-hand": { sc: "page3", set: { end: "swap" }, s: [["F", "drawEnd"]], to: "E-door" },
  "E-tell-hand": { sc: "page3", set: { end: "tell" }, s: [["F", "drawEnd"]], to: "E-door" },
  "E-door": { sc: "last", s: [["F", "bang"], ["N", "The door bangs open. Eight people, all freezing, all talking."], ["D", "What's going on in here?", "notRang"], ["D", "What was so urgent?", "rang"]], q: [["We've won.", "E-we"]] },
  "E-we": { sc: "last", s: [["F", "hushall"], ["D", "Who's \"we\"?"]], q: [["All ten of us.", "E-ten2", "ten"], ["Nine of us. Not me.", "E-swap2", "swap"], ["I'll read it to you.", "E-tell2", "tell"]], to: "E-nine" },
  "E-ten2": { sc: "last", s: [["F", "cheer"], ["N", "It gets so loud you can't hear yourself. Somebody kisses Graham."], ["N", "Dot's looking at the page."], ["D", "Ten ticks. Ninety dollars."], ["C", "I never could add up."], ["N", "Everybody laughs. Dot laughs last."], ["F", "fade"], ["N", "Col never lifts another fridge. On Monday he gets the movers in, and two big blokes carry him out to the truck in Graham, with the seatbelt done up."], ["N", "Trev buys a boat with his hundred and eighty thousand. He'd wanted the next one up. He takes you and Col out in it, and says he still can't believe his luck."], ["N", "You and Col look at the water."]], to: "END" },
  "E-nine": { sc: "last", s: [["C", "Nine of us. I forgot to pay."], ["N", "Col's said it before you can. They all laugh. Then they see that he isn't laughing."], ["T", "No tick, no share."], ["N", "Trev doesn't sound happy about it."], ["C", "That's right. Same as Macca."], ["N", "Dot's reading the page. She reads your line, and then she reads his. She shuts the book and looks at you. She never says a word about it, not then and not ever."], ["F", "fade"], ["N", "On Monday there's a fridge going up three flights of stairs. You've got two hundred thousand dollars. You could be anywhere. You take the top end."], ["N", "Col's got the bottom end, where the weight is. You offer to swap. He won't."]], to: "END" },
  "E-swap2": { sc: "last", s: [["N", "You tell them you haven't paid since February. It goes quiet."], ["D", "Oh, Prof."], ["N", "Col could say something. You watch him not say it."], ["F", "fade"], ["N", "By Monday he's gone. He doesn't say goodbye to anyone."], ["N", "At Christmas a truck drops an armchair at your place, with its seatbelt done up. There's no note."], ["N", "It's a week before you think to lift the cushion."], ["N", "Ten dollars."]], to: "END" },
  "E-tell2": { sc: "last", s: [["N", "So you do. February. Every week since. Thursday. The line with nothing on it."], ["N", "\"You don't chuck a bloke out over that,\" you say.", "IN"], ["T", "He chucked Macca out.", "IN"], ["T", "No tick, no share. That's what he told Macca.", "OUT"], ["N", "It's what you told Col, too, a few minutes ago.", "OUT"], ["T", "No tick, no share. That's what he told Macca.", "NOTHING"], ["N", "So you all vote. Four for in, and you're one of them. Four for out. Dot says she's not voting on a thing like that."], ["N", "Everyone looks at Col. He puts his hand up for out."], ["N", "Nobody minds about yours. A tick's a tick, Trev says."], ["F", "fade"], ["N", "On Monday nobody will let Col lift a thing. He's never been so insulted in his life."], ["N", "Then the phone rings in the office, and it's for him."], ["N", "It's Macca."]], to: "END" },
  END: { sc: "end", s: [["F", "morning"]], q: [["Play again", "T0"]] }
};
/* Where the story goes when it depends on what has been said. */
const route = (S) => S.TOLD ? "told" : S.BOOK || S.PLACE ? "moves" : S.SEEN ? "watchful" : "quiet";
const LOOKS = { quiet: 1, told: 1, moves: 1, watchful: 0 };
/* he moves it across the room to something not asked about; failing that, the same side; failing that, whatever was asked about first */
function newPlace(S) { const all = Object.keys(THINGS).filter((t) => t !== S.at), far = all.filter((t) => THINGS[t].side !== THINGS[S.at].side && !S.asked.includes(t)), nearby = all.filter((t) => THINGS[t].side === THINGS[S.at].side && !S.asked.includes(t)); const pick = (l) => l[Math.floor(rng() * l.length)]; return far.length ? pick(far) : nearby.length ? pick(nearby) : S.asked.find((t) => t !== S.at); }
const JUMP = {
  AFTER: (S) => ["B3", "B3", "B5", "ACT"][S.turn], THING: (S) => S.thing + (S.thing === S.at ? "-yes" : "-no"),
  AFTERMOVERS: (S) => S.TOLD ? "ACT" : "B4", AFTERFIVE: (S) => !S.TOLD ? "B6" : S.movers ? "ACT" : "MOVERS", SAIDIT: (S) => S.notOne ? "O0-liar" : "O1", AFTERO2: (S) => !S.answer ? "B5b" : S.movers ? "ACT" : "MOVERS",
  ACT: (S) => { S.route = route(S); if (S.route === "moves" && !S.was) { const n = newPlace(S); S.was = S.at; S.at = n; } return "ACT-" + S.route; },
  LOOKED: (S) => S.thing === S.at ? "FOUND" : S.thing === S.was ? "was-here" : "not-" + S.thing,
  AFTERLOOK: (S) => S.wrong > LOOKS[S.route] ? "CAUGHT" : "LATER", CAUGHTBY: (S) => S.route === "moves" && S.foundCrumbs ? "CAUGHT-crumbs" : "CAUGHT-" + S.route,
  LOOKUP: (S) => S.found ? "F0-found" : "F0-caught", F1: (S) => S.route === "moves" ? S.PLACE ? "F1-place" : "F1-book" : "F1-" + S.route
};

/* Part d: the room, the lamp, the man in it and the keyhole. Taken from the room toy: one painted room as real geometry, lit again
   from the bulb; the man is worked out in the round and drawn in the painting's own blocks. His face takes no light at all. */
const Room = await (async()=>{
const T=THREE,W=1024,H=1536,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const R=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,powerPreference:'high-performance'});
R.outputEncoding=T.LinearEncoding;R.setClearColor(0x000000,1);
const pic=n=>new Promise((ok,no)=>{const i=new Image();let k=0;i.onload=()=>ok(i);i.onerror=()=>{if(k++>2)no(Error('picture'));else setTimeout(()=>{i.src=PICS[n]},500)};i.src=PICS[n]});
const D=ROOM_DATA,im={};{const N=['plate.webp','things2.webp','face.png','mask.png'];const g=await Promise.all(N.map(pic));N.forEach((n,i)=>im[n.split('.')[0]]=g[i])}
const tex=(i)=>{const t=new T.Texture(i);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
const X={};for(const k in im)X[k]=tex(im[k]);

const {F,xv,yv,h:EH,zb,L,R:Rr}=D;
const P={chair:{key:[.17,0,.90],z:4.58,zc:4.95,cx:.755,foot:[.755,4.58]},bench:{key:[-.45,0,-.83],z:2.91,zc:3.12,cx:-.283,foot:[-.283,2.91]},pic:{key:[0,0,0],z:5.44,wall:1}};
const SH={lit:{value:1},ob:{value:[0,1,2,3].map(()=>new T.Vector3(0,-50,0))},strip:{value:0},beam:{value:new T.Vector2(0,0)},dim:{value:1}};
const f=v=>(+v).toFixed(5);
const TONE=`uniform float lit,dim;vec3 tone(vec3 c){float w=clamp((c.r-c.b)*1.7,0.,1.);vec3 d=c*mix(vec3(.36,.38,.62),vec3(.07,.065,.12),w);return mix(d,c,lit);}`;
const base=()=>({lit:SH.lit,dim:SH.dim});
const NOISE=`  float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(hs(i),hs(i+vec2(1.,0.)),q.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),q.x),q.y);}
`;
// ---- the lamp. The paint already holds the light that fell on a thing where it was painted, so take that away and put
// back the light that falls on it where it stands now. Shadows are thrown from the bulb past a rounded stand-in for each thing.
const BULB=[-.136,-.47],LIGHT=`uniform vec3 ob[4];
  vec3 falls(vec3 p,vec3 n,vec3 b){vec3 v=b-p;float d=length(v),k=.5+.5*dot(n,v/d);return vec3(.115,.12,.19)+vec3(1.42,1.0,.50)*(.05+1.25*k*k)/(.30+d*d);}
  vec3 lamp(vec3 p,vec3 n,vec3 b,float own){vec3 v=b-p;float d=length(v),k=clamp((dot(n,v/d)+.20)/1.20,0.,1.);
    return vec3(.44,.42,.59)*(.80+.20*n.z+.12*n.y)+vec3(1.0,.66,.34)*.16/(.6+d*d)+vec3(1.50,1.02,.50)*1.55*k*own/(.34+d*d);}
  float blk(vec3 p,vec3 b,vec3 c,vec3 r){vec3 a=(p-c)/r,l=(b-p)/r;float t=clamp(-dot(a,l)/dot(l,l),0.,1.);vec3 q=a+l*t;q*=q;return 1.-smoothstep(.38,1.12,sqrt(dot(q,q)));}
  float shade(vec3 p,vec3 b,vec3 own){vec3 s=vec3(blk(p,b,ob[0]+vec3(0.,.52,0.),vec3(.66,.66,.46)),blk(p,b,ob[1]+vec3(0.,.45,0.),vec3(.58,.40,.30)),blk(p,b,ob[2]+vec3(0.,.18,0.),vec3(.40,.24,.40)))*own;
    vec3 v=b-p;float w=blk(p,b,ob[3]+vec3(0.,.84,0.),vec3(.21,.90,.20));return 1.-(1.-(1.-s.x)*(1.-s.y)*(1.-s.z)*(1.-w))*.94/(1.+.20*dot(v,v));}`,BP=[BULB[0],BULB[1],-5.08],BN=()=>[BULB[0],BULB[1],-5.08+LAMPZ];
const LAMPZ=.36,v3=a=>`vec3(${a.map(f).join()})`;
const S=new T.Scene(),cam=new T.Camera();cam.rotation.order='YXZ';cam.matrixAutoUpdate=true;
// ---- walls, floor, ceiling: each looks itself up in the painting; past the painting's edge the paint folds back and fades
function planeMat(k){return new T.ShaderMaterial({side:T.DoubleSide,depthWrite:false,depthTest:false,transparent:true,uniforms:Object.assign(base(),{A:{value:X.plate},strip:SH.strip,beam:SH.beam,ob:SH.ob}),
  vertexShader:'varying vec3 h;void main(){h=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;varying vec3 h;uniform sampler2D A;uniform float strip;uniform vec2 beam;${TONE}${LIGHT}${NOISE}
  vec2 PP(vec3 v){return vec2(${f(xv)}-${f(F)}*v.x/v.z,${f(yv)}+${f(F)}*v.y/v.z);}
  float tri(float x,float a,float b){float L=b-a,m=mod(x-a,2.*L);return a+(m<L?m:2.*L-m);}
  void main(){vec3 v=h;vec2 p0=PP(v),p=p0;${k.wall?'':`float d=-v.z,dx=v.x>0.?${f(F)}*v.x/(1021.-${f(xv)}):-${f(F)}*v.x/(${f(xv)}-3.),de=min(max(${f(k.dey)},dx),${f(zb)}-.02);
    if(d<de){float nd=tri(d,de,${f(zb)});v+=(nd-d)*vec3(0.,${f(k.slope||0)},-1.);p=PP(v);}`}
    p=vec2(tri(p.x,2.,1022.),tri(p.y,2.,1534.));vec2 o=p0-clamp(p0,vec2(0.),vec2(1024.,1536.));vec2 u=vec2(p.x/1024.,1.-p.y/1536.);
    vec3 c=texture2D(A,u).rgb;
    c*=mix(1.,shade(h,${v3(BN())},vec3(1.)),lit);c=tone(c);
    float al=dot(texture2D(A,u).rgb,vec3(.5,.35,.15));
    ${k.floor?`if(strip>0.){vec2 q=vec2(h.x-.02,-h.z);float wd=.30+.030*q.y,e=(1.-smoothstep(wd-.035,wd+.035,abs(q.x+.012*q.y)))*(1.-smoothstep(4.7,5.35,q.y));vec3 b=vec3(.3,1.4,2.5);
      e*=(1.-blk(h,b,ob[1]+vec3(0.,.45,0.),vec3(.58,.40,.30)))*(1.-blk(h,b,ob[3]+vec3(0.,.84,0.),vec3(.21,.90,.20)));c+=strip*e*vec3(.50,.66,.92)*(.20+2.3*al)*(.8+.4*vn(h.xz*vec2(40.,16.)))*(.75+.25*smoothstep(4.4,2.4,q.y));}`:''}
    ${k.back?'':`if(beam.y>0.){vec2 g=vec2(.044,5.47),q=vec2(h.x,-h.z)-g;float d=length(q),an=atan(q.x,-q.y),w=abs(an-beam.x)*d;float e=(1.-smoothstep(.035+.02*d,.075+.05*d,w))/(1.+.22*d*d);vec3 b=vec3(.044,1.0,-5.6);e*=(1.-blk(h,b,ob[0]+vec3(0.,.52,0.),vec3(.66,.66,.46)))*(1.-blk(h,b,ob[1]+vec3(0.,.45,0.),vec3(.58,.40,.30)))*(1.-blk(h,b,ob[3]+vec3(0.,.84,0.),vec3(.21,.90,.20)));c+=beam.y*e*vec3(1.,.95,.80)*(.10+1.25*al);}`}
    c=mix(vec3(.027,.023,.051),c,exp(-length(o)/170.));gl_FragColor=vec4(c*dim,1.);}`})}
const quad=(pts,mat,o)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));b.setIndex([0,1,2,0,2,3]);const m=new T.Mesh(b,mat);m.renderOrder=o;m.frustumCulled=false;S.add(m);return m};
const zn=.45,yc=(yv-D.cy)/F*zb,zc=F*-L/xv,yc1=(yv-D.cs)/F*zc,sl=(yc1-yc)/(zc-zb),top=yc+sl*(zn-zb),planes=[
  quad([[L,yc,-zb],[Rr,yc,-zb],[Rr,-EH,-zb],[L,-EH,-zb]],planeMat({wall:1,back:1}),1),quad([[L,-EH,-zn],[Rr,-EH,-zn],[Rr,-EH,-zb],[L,-EH,-zb]],planeMat({floor:1,dey:F*EH/(1533-yv)}),1),
  quad([[L,top,-zn],[Rr,top,-zn],[Rr,yc,-zb],[L,yc,-zb]],planeMat({dey:F*(yc-sl*zb)/(yv-3-F*sl),slope:sl}),1),quad([[L,top,-zn],[L,yc,-zb],[L,-EH,-zb],[L,-EH,-zn]],planeMat({dey:0}),1),quad([[Rr,top,-zn],[Rr,yc,-zb],[Rr,-EH,-zb],[Rr,-EH,-zn]],planeMat({dey:0}),1)];
// ---- things: a skin with the thing's own shape, cut by its painted outline
const ALPHA='uniform sampler2D M;uniform vec3 ch;varying vec2 q;float cut(){return smoothstep(.22,.78,dot(texture2D(M,q,-.7).rgb,ch));}';
function thingMat(ch,own,kind){const u=Object.assign(base(),{beam:SH.beam,ob:SH.ob,po:{value:new T.Vector3()},A:{value:X.things2},FA:{value:X.face},M:{value:X.mask},ch:{value:new T.Vector3(...ch)},ho:{value:new T.Matrix4()},gain:{value:1},op:{value:1}});
  return new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:u,vertexShader:'varying vec2 q;varying vec3 h,wn,wp,pp;uniform mat4 ho;uniform vec3 po;void main(){q=uv;h=(ho*vec4(position,1.)).xyz;wn=normal;pp=position+po;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;varying vec3 h,wn,wp,pp;uniform sampler2D A,FA;uniform float gain,op;uniform vec2 beam;${ALPHA}${TONE}${LIGHT}void main(){float a=cut()*op;if(a<.02)discard;vec3 c=texture2D(A,q,-.35).rgb;
    ${kind&&kind!=='win'?`vec3 n=normalize(texture2D(FA,q).rgb*2.-1.),b=${v3(BN())};float s=shade(wp,b,${own});
      ${kind=='chair'?`{vec3 bc=ob[0]+vec3(0.,.80,-.36),br=vec3(.62,.42,.16),pa=(wp-bc)/br,l=(b-wp)/br;float t=clamp(-dot(pa,l)/dot(l,l),0.,1.);vec3 z=pa+l*t;s*=1.-(1.-smoothstep(.55,1.15,length(z)))*smoothstep(.02,.18,t);}`:''}
      vec3 e=lamp(wp,n,b,s)/${{chair:'vec3(.80,.74,.76)',bench:'vec3(.86,.78,.78)'}[kind]};c*=e;c=c/(1.+max(vec3(0.),c-.78)*.9);`
    :own?`vec3 n=normalize(vec3(wn.xy*1.55,wn.z)),e=falls(wp,n,${v3(BN())})/falls(pp,n,${v3(BP)});e=clamp(e,vec3(.26),vec3(2.3))*shade(wp,${v3(BN())},${own});c*=mix(vec3(1.),e,lit);c=c/(1.+max(vec3(0.),c-.82)*.8);`:''}${kind==='win'?`{vec2 g=vec2(q.x*1024.,(1.-q.y)*1536.);float e=(1.-smoothstep(1.6,4.2,abs(g.x-512.)))*step(334.,g.y)*step(g.y,652.);c+=beam.y*(e*vec3(1.6,1.5,1.25)+.10*exp(-abs(g.x-512.)/22.)*vec3(1.,.95,.8));}`:''}gl_FragColor=vec4(tone(c)*gain*dim,a);}`})}
const dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint16Array(u.buffer)};
function skin(l,mat){const{nx,ny,box:[x0,y0,x1,y1],lo,hi}=l,v=dec(l.q),p=[],uv=[],ix=[];
  for(let j=0,k=0;j<ny;j++)for(let i=0;i<nx;i++,k++){const x=x0+(x1-x0)*i/(nx-1),y=y0+(y1-y0)*j/(ny-1),d=1/(lo+(Math.max(1,v[k])-1)/65534*(hi-lo));p.push((x-xv)/F*d,(yv-y)/F*d,-d);uv.push(x/W,1-y/H);if(i<nx-1&&j<ny-1&&v[k]&&v[k+1]&&v[k+nx]&&v[k+nx+1])ix.push(k,k+nx,k+1,k+1,k+nx,k+nx+1)}
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.setIndex(ix);b.computeVertexNormals();const N=b.attributes.normal.array;for(let k=0;k<N.length;k+=3)if(N[k+2]<0){N[k]*=-1;N[k+1]*=-1;N[k+2]*=-1}
  for(let z=0;z<3;z++){const c=N.slice();for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)for(let a=0;a<3;a++){let s=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const J=clamp(j+y,0,ny-1),I=clamp(i+x,0,nx-1),Q=v[J*nx+I]?J*nx+I:j*nx+i;s+=c[Q*3+a]}N[(j*nx+i)*3+a]=s/9}}
  const m=new T.Mesh(b,mat);m.frustumCulled=false;return m}
const shade=(x,z,w,d,pw,op)=>{const b=new T.PlaneGeometry(w,d);b.rotateX(-Math.PI/2);const m=new T.Mesh(b,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{op:{value:op}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision mediump float;varying vec2 q;uniform float op;void main(){vec2 a=pow(abs(q),vec2(${f(pw)}));float r=pow(a.x+a.y,1./${f(pw)});gl_FragColor=vec4(0.,0.,0.,op*(1.-smoothstep(.62,1.,r)));}`}));m.position.set(x,-EH,-z);m.renderOrder=3;m.frustumCulled=false;return m};
const O={},still=[];
for(const[n,l,o]of[['win','a3',5],['lamp','lt',7]]){const m=skin(D.layers[l],thingMat([1,0,0],null,n=='win'?'win':0));m.renderOrder=o;S.add(m);still.push(m);O[n]={m};if(n=='lamp'){m.position.z=LAMPZ;m.material.uniforms.ho.value.makeTranslation(0,0,LAMPZ);const s=shade(-.13,5.26,.62,.52,2.6,.7);s.position.z+=LAMPZ;S.add(s)}}
for(const[n,l]of[['chair','a4'],['bench','a2']]){const g=new T.Group(),m=skin(D.layers[l],thingMat([1,0,0],{chair:'vec3(0.,1.,1.)',bench:'vec3(1.,0.,1.)'}[n],n)),p=P[n];g.add(m);
  g.add(n=='chair'?shade(.755,4.98,1.22,1.12,3.2,.86):shade(-.283,3.10,1.12,.66,3.2,.80));g.matrixAutoUpdate=false;S.add(g);O[n]={g,m}}
{const c=(x,y)=>[(x-xv)/F*5.44,(yv-y)/F*5.44,0],x0=748,x1=897.5,y0=488,y1=614.5,mx=(x0+x1)/2,my=(y0+y1)/2,C=c(mx,my),g=new T.Group(),b=new T.BufferGeometry(),q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  b.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(a=>{const v=c(...a);return[v[0]-C[0],v[1]-C[1],0]}),3));b.setAttribute('uv',new T.Float32BufferAttribute(q.flatMap(a=>[a[0]/W,1-a[1]/H]),2));b.setIndex([0,1,2,0,2,3]);b.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));
  const m=new T.Mesh(b,thingMat([0,0,1],'vec3(1.)'));m.frustumCulled=false;m.material.uniforms.ho.value.makeTranslation(C[0],C[1],-5.44);m.material.uniforms.po.value.set(C[0],C[1],-5.44);const s=new T.Mesh(new T.PlaneGeometry(.66,.57),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'precision mediump float;varying vec2 q;void main(){vec2 a=abs(q);float r=max(a.x,a.y);gl_FragColor=vec4(0.,0.,0.,.62*(1.-smoothstep(.72,1.,r)));}'}));s.position.set(.02,-.03,-.01);s.frustumCulled=false;
  g.add(m,s);m.renderOrder=6;s.renderOrder=5.5;S.add(g);O.pic={g,m,s,C};P.pic.c=C}
const NAMES=['chair','bench','pic'],G={};
function place(n){const o=O[n],s=G[n],p=P[n];if(n=='pic'){o.g.position.set(p.c[0]+s.x,p.c[1]+s.y,-5.44+(s.out||0));o.g.rotation.z=s.r}else{const X=p.cx+s.x,Z=p.zc-s.z,q=.85*X/Z-.85*p.cx/p.zc,k=s.r||0;o.g.matrix.set(1,k,-q,s.x-q*p.zc+k*EH,0,1,0,0,0,0,1,s.z,0,0,0,1);SH.ob.value[n=='chair'?0:1].set(X,-EH,-Z);o.m.renderOrder=20-(p.z-s.z)*2}o.m.material.uniforms.gain.value=s.gain}
for(const n of NAMES){const a=P[n].key;G[n]={x:a[0],y:a[1],z:a[2],r:0,gain:1,out:0};place(n)}
const persp=(m,l,r,b,t,n=.05,fr=40)=>m.set(2/(r-l),0,(r+l)/(r-l),0,0,2/(t-b),(t+b)/(t-b),0,0,0,-(fr+n)/(fr-n),-2*fr*n/(fr-n),0,0,-1,0);
// ---- whoever is in the room: never painted. A real body (bones, a coat hung on them, a hat) worked out in the round, lit by
// the lamp, then drawn in blocks the size of the painting's own, with its dark outlines and its grain
const FG=new T.Group(),BB=[1.7,2.05],FW=440,FH=530,figT=new T.WebGLRenderTarget(FW,FH,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false});
const V=()=>new T.Vector3(),pair=()=>({value:[V(),V()]}),BU={jh:pair(),jk:pair(),ja:pair(),jt:pair(),js:pair(),je:pair(),jw:pair(),jf:pair(),pc:{value:V()},nc:{value:V()},hd:{value:V()},hm:{value:V()},Bp:{value:new T.Matrix3()},Bc:{value:new T.Matrix3()},Bh:{value:new T.Matrix3()},eye:{value:V()},bl:{value:V()}};
const FQ=new T.Scene();{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:BU,vertexShader:`varying vec2 q;void main(){q=vec2(position.x*${f(BB[0]/2)},(position.y*.5+.5)*${f(BB[1])}-.06);gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`precision highp float;varying vec2 q;
  uniform vec3 jh[2],jk[2],ja[2],jt[2],js[2],je[2],jw[2],jf[2],pc,nc,hd,hm,eye,bl;uniform mat3 Bp,Bc,Bh;
  float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 u=p-a,v=b-a;float k=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*k)-mix(r0,r1,k);}
  float sm(float a,float b,float k){float x=max(k-abs(a-b),0.)/k;return min(a,b)-x*x*k*.25;}
  float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
  float coat(vec3 p){vec3 u=Bc*(p-pc);float ch=smoothstep(.05,.40,u.y);u.z=(u.z-.012*ch)*1.34;
    float d=cap(u,vec3(0.,.07,0.),vec3(0.,.365,0.),.150,.166)*.84;d=sm(d,cap(p,js[0],js[1],.060,.060),.12);d=sm(d,min(cap(p,nc,js[0],.066,.052),cap(p,nc,js[1],.066,.052)),.06);
    vec3 a=vec3(0.,.10,0.),h=Bp*(hm-pc),w=Bp*(p-pc);float g=atan(w.x,w.z);w.z*=1.16;h.z*=1.16;float fl=smoothstep(.02,-.42,w.y);
    float s=cap(w,a,h,.146,.196)*.90;
    for(int i=0;i<2;i++){float t=min(cap(p,jh[i],jk[i],.105,.088),cap(p,jk[i],mix(jk[i],ja[i],.30),.088,.092));s=sm(s,t,.12);}
    s+=fl*(.0075*sin(g*8.+1.)+.005*sin(g*13.+p.y*5.));s=max(s,hm.y-.03+.012*sin(g*3.)-p.y);
    d=sm(d,s,.05);d+=.010*exp(-pow((w.y-.115)/.022,2.));return d;}
  vec2 map(vec3 p){vec2 o=vec2(coat(p),1.);float d;{vec3 u=Bc*(p-pc);float vx=abs(u.x);if(u.z>.27)vx=9.;if(u.z>0.&&u.y>.20&&vx<(u.y-.20)*.24)o.y=0.;else if(u.z>0.&&u.y<.215&&u.y>-.80&&vx<.0065)o.y=5.;else if(u.z>0.&&u.y>.16&&vx<(u.y-.18)*.24+.009)o.y=5.;}
    for(int i=0;i<2;i++){d=min(cap(p,js[i],je[i],.064,.053),cap(p,je[i],jw[i],.054,.046));o.x=sm(o.x,d,.022);
      d=length(p-jw[i])-.036;d=min(d,cap(p,mix(jw[i],jf[i],.2),jf[i],.034,.022));if(d<o.x)o=vec2(d,4.);
      d=cap(p,jk[i],ja[i],.066,.050);if(d<o.x)o=vec2(d,2.);d=cap(p,ja[i]-vec3(0.,.030,0.),jt[i],.043,.033);if(d<o.x)o=vec2(d,3.);}
    vec3 h=Bh*(p-hd);if(length(h)<.34){
      vec3 c=Bc*(p-nc);float k=clamp((c.y+.045)/.105,0.,1.);d=max(abs(length(c.xz*vec2(1.,1.08)-vec2(0.,.012))-mix(.098,.080,k))-.011,abs(c.y-.008)-.052-.012*c.z/.08*-1.);if(d<o.x)o=vec2(d*.8,1.);
      d=ell(h-vec3(0.,.012,-.006),vec3(.070,.102,.092));d=sm(d,ell(h-vec3(0.,-.066,.024),vec3(.040,.048,.058)),.05);d=min(d,cap(h,vec3(0.,.010,.084),vec3(0.,-.022,.103),.009,.013));d=min(d,ell(h-vec3(sign(h.x)*.071,-.012,-.010),vec3(.010,.028,.018)));
      d=sm(d,cap(p,nc-vec3(0.,.03,0.),hd+vec3(0.,-.05,0.),.052,.050),.03);
      if(d<o.x)o=vec2(d,(h.z<.012-.02*step(-.02,h.y)&&h.y>-.075+.35*max(0.,h.z+.05))?5.:7.);
      vec3 z=h-vec3(0.,.036,0.);z.yz=mat2(.985,.174,-.174,.985)*z.yz;float top=.112-.018*smoothstep(.040,.0,abs(z.x))-.10*max(0.,-z.z-.02)*0.;
      d=max((length(z.xz/vec2(.083,.099))-1.+.16*smoothstep(.02,.12,z.y))*.083,abs(z.y-top*.5)-top*.5);d=sm(d,ell(z-vec3(0.,.055,0.),vec3(.080,.060,.094)),.02);
      float yb=.004+1.1*z.x*z.x-1.0*max(0.,z.z)*z.z,b=max((length(z.xz/vec2(.128,.152))-1.)*.128,abs(z.y-yb)-.005);d=min(d,b*.75);if(d<o.x)o=vec2(d,6.);}
    return o;}
  void main(){vec3 pl=vec3(q,0.),rd=normalize(pl-eye);float tp=length(pl-eye),t=max(.03,tp-.62),e=tp+.62;vec2 r=vec2(1.);bool ok=false;
    for(int i=0;i<44;i++){r=map(eye+rd*t);if(r.x<.0022){ok=true;break;}t+=max(r.x*.88,.002);if(t>e)break;}
    if(!ok&&r.x>.007){gl_FragColor=vec4(0.);return;}
    vec3 p=eye+rd*t;vec2 k=vec2(1.,-1.)*.0035;vec3 n=normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x);
    vec3 v=bl-p;float d=length(v);v/=d;float df=clamp((dot(n,v)+.10)/1.10,0.,1.),sh=1.,s=.03;
    if(df>.01)for(int i=0;i<9;i++){float m=map(p+n*.012+v*s).x;sh=min(sh,.5+.5*m/(.10*s+.006));s+=clamp(m,.03,.12);if(sh<.02||s>d)break;}sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);
    float ao=clamp(.35+.65*map(p+n*.07).x/.07,0.,1.),am=(.62+.24*n.y+.14*n.z)*ao;
    float W=df*sh/(.34+d*d);gl_FragColor=vec4(sqrt(clamp(W*.5,0.,1.)),clamp(am,0.,1.),clamp((t-tp)/1.3+.5,0.,1.),(r.y+1.)/8.);}`}));m.frustumCulled=false;FQ.add(m)}
const FU={lit:SH.lit,dim:SH.dim,G:{value:figT.texture},sz:{value:new T.Vector2(1,1)},near:{value:0},away:{value:0},eye:BU.eye,ez:{value:0}};
const FM=new T.Mesh(new T.PlaneGeometry(BB[0],BB[1]),new T.ShaderMaterial({transparent:true,uniforms:FU,vertexShader:'varying vec2 q;varying vec3 lp;void main(){q=uv;lp=position+vec3(0.,'+f(BB[1]/2-.06)+',0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;varying vec2 q;varying vec3 lp;uniform sampler2D G;uniform vec2 sz;uniform float near,away;uniform vec3 eye;${TONE}${NOISE}
  vec4 S(vec2 c){return texture2D(G,(clamp(c,vec2(0.),sz-1.)+.5)/vec2(${f(FW)},${f(FH)}));}
  void main(){vec2 g=q*sz,c=floor(g),b=g-.5,i=floor(b),k=b-i;vec4 a=S(c);
    float cv=mix(mix(step(.02,S(i).a),step(.02,S(i+vec2(1.,0.)).a),k.x),mix(step(.02,S(i+vec2(0.,1.)).a),step(.02,S(i+vec2(1.,1.)).a),k.x),k.y),al=smoothstep(.5-.18-near*.3,.5+.18+near*.3,cv);if(al<.02)discard;
    if(a.a<.02){vec4 z=S(c+vec2(1.,0.));if(z.a<.02)z=S(c-vec2(1.,0.));if(z.a<.02)z=S(c+vec2(0.,1.));if(z.a<.02)z=S(c-vec2(0.,1.));if(z.a<.02)z=S(c+vec2(sign(k.x-.5),sign(k.y-.5)));a=z;}
    vec4 l=S(c-vec2(1.,0.)),r=S(c+vec2(1.,0.)),u=S(c+vec2(0.,1.)),d=S(c-vec2(0.,1.));float ink=0.,id=floor(a.a*8.-.5);
    vec4 nb=vec4(l.a,r.a,u.a,d.a);float edge=1.-step(.02,min(min(nb.x,nb.y),min(nb.z,nb.w)));
    vec4 dz=(vec4(l.b,r.b,u.b,d.b)-a.b)*1.3;dz*=step(vec4(.02),nb);float st=max(max(-dz.x,-dz.y),max(-dz.z,-dz.w));ink=max(ink,smoothstep(.028,.07,st)*(id>3.5&&id<5.5?.25:.75));
    vec4 df=abs(floor(nb*8.-.5)-id)*step(vec4(.02),nb);ink=max(ink,step(.5,max(max(df.x,df.y),max(df.z,df.w)))*.45);
    vec3 A=id>6.5?vec3(.115,.075,.085):id>5.5?vec3(.27,.20,.19):id>4.5?vec3(.13,.085,.075):id>3.5?vec3(.56,.36,.27):id>2.5?vec3(.17,.10,.085):id>1.5?vec3(.24,.21,.27):id>.5?vec3(.33,.275,.285):vec3(.50,.41,.39);
    vec2 m=c/sz*vec2(${f(BB[0])},${f(BB[1])});float W=id>6.5?0.:a.r*a.r*2.;
    float gr=hs(c+7.)*.5+vn(m*vec2(95.,70.))*.5,tw=vn(vec2(m.x*150.,m.y*46.));W=W*(.86+.28*gr);
    float q5=floor(sqrt(W)*7.+gr*.9)/7.;W=mix(W,q5*q5,.55)*(1.-.84*away);
    vec3 L=vec3(.58,.52,.80)*(id>6.5?.36:1.)*a.g*(.74+.5*gr)+vec3(1.50,1.0,.50)*W*1.30;c=vec2(0.);vec3 o=A*L*(.80+.34*tw);
    o*=(1.-ink)*mix(1.,.34,near);o*=mix(1.,mix(.34,.85,smoothstep(.25,1.1,W)),edge*(1.-near));o=o/(1.+max(vec3(0.),o-.72)*.9);
    vec3 rd=normalize(lp-eye);float t=length(lp-eye)+(a.b-.5)*1.3,zv=max(.06,-(rd.z*t)*1.);gl_FragDepthEXT=clamp((${f((40+.05)/(40-.05))}*zv-${f(2*40*.05/(40-.05))})/zv*.5+.5,0.,1.);
    gl_FragColor=vec4(tone(o)*dim,al);}`,extensions:{fragDepth:true}}));
FM.frustumCulled=false;FM.position.y=-EH+BB[1]/2-.06;FG.add(FM);FG.visible=false;S.add(FG);
// what he carries: the red book
const bookT=new T.CanvasTexture(ART.book(44,58));bookT.magFilter=T.NearestFilter;bookT.minFilter=T.LinearFilter;bookT.generateMipmaps=false;
const heapT=new T.CanvasTexture(ART.heap());heapT.magFilter=T.NearestFilter;heapT.minFilter=T.LinearFilter;heapT.generateMipmaps=false;
const flat=(X,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{X:{value:X},g:{value:new T.Vector3(1,1,1)},op:{value:1},lit:SH.lit,dim:SH.dim},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;varying vec2 q;uniform sampler2D X;uniform vec3 g;uniform float op;${TONE}void main(){vec4 c=texture2D(X,q);if(c.a<.05)discard;gl_FragColor=vec4(tone(min(c.rgb*g,vec3(1.)))*dim,c.a*op);}`}));m.frustumCulled=false;return m};
const EV=flat(bookT,.155,.204),EG=new T.Group();EG.add(EV);EG.visible=false;S.add(EG);
const HP=flat(heapT,.46,.252);HP.visible=false;HP.material.depthTest=false;HP.renderOrder=59;S.add(HP);const pc=document.createElement('canvas');pc.width=26;pc.height=4;{const x=pc.getContext('2d');x.fillStyle='#1a0f1c';x.fillRect(0,0,26,4);x.fillStyle='#f0b04a';x.fillRect(1,1,19,1);x.fillStyle='#b06c34';x.fillRect(1,2,19,1);x.fillStyle='#e8bd84';x.fillRect(20,1,4,2)}const pT=new T.CanvasTexture(pc);pT.magFilter=T.NearestFilter;pT.minFilter=T.LinearFilter;pT.generateMipmaps=false;const PC=flat(pT,.27,.041);PC.visible=false;S.add(PC);
// the keyhole: a near edge and a far edge, so the hole has depth and closes up as you lean
const KS=new T.Scene(),KU={o:{value:new T.Vector2()},c:{value:new T.Vector2()},r:{value:100},shut:{value:0},warm:{value:1}};
{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:KU,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;uniform vec2 o,c;uniform float r,shut,warm;${NOISE}
  float K(vec2 p){float a=length(p-vec2(0.,.62))-1.;float k=clamp((p.y+2.05)/2.5,0.,1.),w=mix(.86,.50,k);vec2 d=vec2(abs(p.x)-w,abs(p.y+.80)-1.25);float b=min(max(d.x,d.y),0.)+length(max(d,0.))-.05;float x=max(.16-abs(a-b),0.)/.16;return min(a,b)-x*x*.04;}
  void main(){vec2 p=(gl_FragCoord.xy-c)/r;float n=K((p+o*.20)/1.10)*1.10,f=K((p-o*.30)/.93)*.93;float see=(1.-smoothstep(-.050,.030,n))*(1.-smoothstep(-.022,.012,f))*(1.-shut);
    float gr=vn(p*vec2(34.,40.))*.6+vn(p*vec2(90.,84.))*.4;vec3 w=vec3(.30,.19,.13)*(.55+.7*gr);float li=exp(-max(f,0.)*5.5)*.95;vec3 wall=w*li*warm*(1.-shut*.8);
    float inner=1.-smoothstep(-.05,.03,n);vec3 plate=vec3(.020,.017,.030)+vec3(.050,.038,.036)*gr*exp(-max(n,0.)*2.4)*warm;plate+=vec3(.26,.17,.09)*exp(-pow((n-.045)/.030,2.))*(.35+.65*smoothstep(-.6,1.6,p.y))*.42*warm;
    gl_FragColor=vec4(mix(plate,wall,inner),1.-see);}`}));m.frustumCulled=false;KS.add(m)}
// places it could go: where to stand, the way there, and where the hand goes (across, up from the floor, into the room)
const HUB=[.02,3.90],SPOT={jug:{at:[-.55,5.0],via:[[-.27,4.44],[-.58,4.76]],h:[-1.13,1.83,5.36],l:1,s:0},bench:{at:[-.60,4.58],via:[[-.27,4.44]],h:[-.74,.86,4.02],l:1,s:1},chair:{at:[.10,3.92],via:[],h:[.58,.60,4.02],s:1},pic:{at:[.80,5.02],via:[[.14,4.45],[.42,4.80]],h:[.985,1.55,5.38],s:1}};
SPOT.chair.h=[.505,.60,4.02];SPOT.bench.h=[-.67,.86,4.02];SPOT.bench.at=[-.55,4.58];const LAMPSIDE=[.24,4.55],FACE=-.34;
const K={on:0,go:0,fig:{},steps:[],has:0,H:null},fresh=()=>({x:LAMPSIDE[0],z:LAMPSIDE[1],a:FACE,ha:FACE,ph:0,v:0,w:0,b:0,r:0,t:0,T:0,s:1,nod:0,live:1,hv:0});K.fig=fresh();
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),v3s=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len3=a=>Math.hypot(a[0],a[1],a[2]);
// a two-bone limb: from a towards c, bending the way p points
function limb(a,c,l1,l2,p){let d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],L=len3(d)||1e-5;d=d.map(v=>v/L);const M=Math.min(L,(l1+l2)*.998);if(M<L)c=v3s(a,d,M);const q=(l1*l1-l2*l2+M*M)/(2*M),h=Math.sqrt(Math.max(0,l1*l1-q*q)),k=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];let n=[p[0]-d[0]*k,p[1]-d[1]*k,p[2]-d[2]*k];const m=len3(n)||1;n=n.map(v=>v/m);return[v3s(v3s(a,d,q),n,h),c]}
const WALK=.80,STEP=.64;
function drawFig(){const g=K.fig,U=BU,w=g.w,C2=Math.cos(2*g.ph),br=Math.sin(g.T*1.5)*(1-w)*2.1,fx=Math.sin(g.a),fz=Math.cos(g.a),F3=[fx,0,fz],S3=[fz,0,-fx],set=(u,i,a)=>u.value[i].set(...a);
  const basis=(yaw,pit)=>{const s=Math.sin(yaw),c=Math.cos(yaw),sp=Math.sin(pit),cp=Math.cos(pit),x=[c,0,-s],y=[s*sp,cp,c*sp],z=[s*cp,-sp,c*cp];return{x,y,z}},put=(u,b)=>u.value.set(...b.x,...b.y,...b.z);
  // hips: lowest as each heel lands, carried over the standing foot, turning with the stride
  const tw=.12*w*Math.cos(g.ph),hy=.905-w*(.026+.021*C2)-g.b*.13+(br*.002),sway=(.020*w*Math.sin(g.ph)+.030*(1-w)*(Math.sin(g.T*.62)*.7+Math.sin(g.T*.37+1.)*.5))*1.,pc=v3s([S3[0]*sway,hy,S3[2]*sway],F3,-.10*g.b+.012*w);
  const P=basis(g.a+tw,.02),pit=.045*w+.02+g.b*.80+g.r*.10*(1-g.b),B=basis(g.a-tw*1.05+g.r*.20*(1-2*g.s),pit),nk=v3s(pc,B.y,.545),hb=basis(g.a+clamp(wrap(g.ha-g.a),-1.15,1.15)+(1-w)*.10*Math.sin(g.T*.41+2.),pit*.55+.05+.05*g.r+g.nod*.34),hd=v3s(v3s(nk,B.y,.075+.002*br),hb.y,.090);
  U.pc.value.set(...pc);U.nc.value.set(...v3s(nk,B.y,-.012));U.hd.value.set(...v3s(hd,hb.z,.022));put(U.Bp,P);put(U.Bc,B);put(U.Bh,hb);
  const kn=[],sf=.57;for(let i=0;i<2;i++){const sg=i?-1:1,u=((g.ph/(2*Math.PI)+i*.5)%1+1)%1,H=v3s(v3s(pc,P.x,sg*.088),P.y,-.02);let fwd,lift=0,p;
    if(u<sf){const k=u/sf;fwd=mix(.355,-.375,k);p=k<.16?-.30*(1-k/.16):k>.52?.78*Math.pow((k-.52)/.48,1.7):0}else{const k=(u-sf)/(1-sf),e=ease(k);fwd=mix(-.375,.355,mix(k,e,.7));lift=.075*Math.sin(Math.PI*Math.pow(k,.8));p=mix(.78,-.30,Math.min(1,k*1.35))}
    fwd*=w;lift*=w;p*=w;fwd+=(1-w)*(sg*.035);const s=sg*mix(.105,.066,w),base=v3s([S3[0]*s,0,S3[2]*s],F3,fwd-.02);const up=Math.max(0,p),A=v3s([base[0],.082+lift+Math.sin(up)*.125,base[2]],F3,(1-Math.cos(up))*.12),out=v3s(F3,S3,sg*.14);
    const[KN,AN]=limb(H,A,.425,.42,v3s(F3,S3,sg*.10)),q=Math.cos(p)*.150,yy=-.042-Math.sin(p)*.150;set(U.jh,i,H);set(U.jk,i,KN);set(U.ja,i,AN);set(U.jt,i,[AN[0]+out[0]*q,Math.max(.030,AN[1]+yy),AN[2]+out[2]*q]);kn.push(KN)}
  U.hm.value.set(mix(pc[0],(kn[0][0]+kn[1][0])/2,.75)-F3[0]*.02*w,.43-.02*g.b,mix(pc[2],(kn[0][2]+kn[1][2])/2,.75)-F3[2]*.02*w);
  const hands=[];for(let i=0;i<2;i++){const sg=i?-1:1,lead=i?g.s:1-g.s,sh=v3s(v3s(pc,B.y,.462+.003*br),B.x,sg*.163),th=-sg*.34*w*Math.cos(g.ph)+.04,fl=.30+.26*Math.max(0,th)*2+.05*w,dn=[-B.y[0]*.35,-B.y[1]*.35-.65,-B.y[2]*.35],m=len3(dn);
    const dir=(a)=>{const c=Math.cos(a),s=Math.sin(a);return[dn[0]/m*c+F3[0]*s,dn[1]/m*c,dn[2]/m*c+F3[2]*s]};let W=v3s(v3s(v3s(sh,dir(th),.285),dir(th+fl),.255),S3,sg*(.045+.02*(1-w)));
    if(lead>.001){const W0=W;if(K.has){const c=v3s(v3s(v3s(sh,F3,.235),[0,-1,0],.255-.02*w*Math.cos(g.ph*2)),S3,-sg*.045);W=W.map((v,k)=>mix(v,c[k],1-g.r*.0))}if(g.r>0&&K.H){const t=[K.H[0]-g.x,K.H[1],-(K.H[2]-g.z)],d=t.map((v,k)=>v-sh[k]),L=len3(d);const e=v3s(t,d,-.09/L);W=W.map((v,k)=>mix(v,e[k],g.r));W[1]+=.10*Math.sin(Math.PI*g.r)}W=W0.map((v,k)=>mix(v,W[k],ease(lead)))}
    const pole=[-F3[0]*.8+S3[0]*sg*.42,-.55,-F3[2]*.8+S3[2]*sg*.42],[E,Q]=limb(sh,W,.285,.255,pole),fd=v3s(Q,E,-1),fm=len3(fd),dr=[fd[0]/fm+F3[0]*.12,fd[1]/fm-.10*(1-g.r),fd[2]/fm+F3[2]*.12];set(U.js,i,sh);set(U.je,i,E);set(U.jw,i,Q);set(U.jf,i,v3s(Q,dr,.095));hands.push(v3s(Q,dr,.085))}
  K.hand=hands[0].map((v,k)=>mix(v,hands[1][k],ease(g.s)));
  FG.position.set(g.x,0,-g.z);FM.renderOrder=20-g.z*2;SH.ob.value[3].set(g.x,FG.visible?-EH:-60,-g.z);FU.away.value=ease(clamp((-Math.cos(g.a)+.25)/.9,0,1));FU.near.value=ease(clamp((1.7-g.z)/1.1,0,1));BU.bl.value.set(BULB[0]-g.x,BULB[1]+EH,-5.08+LAMPZ+g.z);
  if(K.has){const a=K.hand;EG.position.set(g.x+a[0]+fx*.03,-EH+a[1]+.035,-g.z+a[2]+fz*.03+.012);EG.rotation.y=clamp(wrap(g.a),-1.2,1.2)*.45;EG.rotation.z=-.12*Math.sign(fx||1)+.03*w*Math.sin(g.ph);EV.renderOrder=FM.renderOrder+.1;const d2=(BULB[0]-g.x)**2+(4.72-g.z)**2,q=.34+.95/(.8+d2);EV.material.uniforms.g.value.set(q*1.08,q*.98,q*.86);EG.visible=FG.visible}}
// the body is worked out on its own small sheet first, as coarse as the painting is at that distance
let fine=1,slow=0;
function inkFig(){const g=K.fig,n=clamp(BB[1]*F/Math.max(.5,g.z)/2.5/FH,.3,1)*fine,a=Math.round(FW*n),b=Math.round(FH*n);BU.eye.value.set(cam.position.x-g.x,cam.position.y+EH,cam.position.z+g.z);FU.sz.value.set(a,b);figT.viewport.set(0,0,a,b);R.setRenderTarget(figT);R.render(FQ,cam);R.setRenderTarget(null)}
function stepFig(dt){const g=K.fig,s=K.steps[0];if(!FG.visible)return;g.T+=dt;if(!s){g.v=0;g.w*=Math.exp(-dt*9);g.b*=Math.exp(-dt*5);g.r*=Math.exp(-dt*5);const e=1-Math.exp(-dt*(K.turn||5)),h=K.look==null?g.a0==null?FACE:g.a0:K.look;g.ha+=wrap(h-g.ha)*e;const bt=K.look==null?(g.a0==null?FACE:g.a0):mix(g.a0==null?FACE:g.a0,K.look,.34);g.a+=wrap(bt-g.a)*(1-Math.exp(-dt*(K.turn||5)*.6));return}if(s.do){K.steps.shift();s.do();return}const tw=(k,v,r)=>{g[k]+=(v-g[k])*(1-Math.exp(-dt*r))};const nx=K.steps.find(x=>x.reach);if(nx)tw('s',SPOT[nx.reach].s,3.2);
  const turnTo=(a,r)=>{const d=wrap(a-g.a);g.a+=clamp(d*(1-Math.exp(-dt*r)),-3.4*dt,3.4*dt);return Math.abs(d)},lookTo=(a,r)=>{g.ha=g.a+clamp(wrap(g.ha-g.a),-1.2,1.2);g.ha+=wrap(a-g.ha)*(1-Math.exp(-dt*r))},way=(x,z)=>Math.atan2(x-g.x,-(z-g.z));
  const stride=()=>{const p0=g.ph;g.ph+=dt*Math.max(g.v,g.w*.35)/STEP*Math.PI;if(g.w>.3&&Math.floor(p0/Math.PI)!==Math.floor(g.ph/Math.PI))Sound.play(K.on?'board':'board',clamp(.62/(.6+g.z),.10,.42)*Math.min(1,g.w*1.3),.86+.1*Math.random())};
  if(s.to){const dx=s.to[0]-g.x,dz=s.to[1]-g.z,d=Math.hypot(dx,dz);if(d<(s.stop?.015:.12)){K.steps.shift();g.t=0;return}const a=way(...s.to),far=d>.10,off=far?turnTo(a,6):0;lookTo(far?a:g.a,9);const vt=(s.stop?Math.min(WALK*(K.pace||1),.10+d*2.6):WALK*(K.pace||1))*Math.pow(Math.max(0,Math.cos(Math.min(off,1.5))),1.5);tw('v',vt,7);const k=Math.min(1,g.v*dt/d);g.x+=dx*k;g.z+=dz*k;tw('w',Math.max(Math.min(1.12,g.v/WALK),Math.min(.42,off*.45)),9);tw('b',0,6);tw('r',0,7);stride();return}
  tw('v',0,12);g.t+=dt;
  if(s.w){if(s.bend!=null){tw('b',s.bend,3.4);tw('r',s.hand||0,3.6);K.H=s.H||K.H;const o=turnTo(s.face,5);lookTo(s.face,7);tw('w',Math.min(.42,o*.5),8);if(s.jig&&g.t>.7){const q=Math.sin(g.t*17)*.5+Math.sin(g.t*11.3)*.5;K.H=[s.H[0]+q*.035,s.H[1]+.012*Math.sin(g.t*23),s.H[2]+q*.010]}if(s.tick)s.tick(g.t);if(g.t>s.w){g.t=0;K.steps.shift()}return}let off=0;if('face'in s){off=turnTo(s.face,4.5);lookTo(s.face,7)}else{const n=K.steps.find(x=>x.to);if(n&&!K.steps[0].off&&g.t>s.w*.45)lookTo(way(...(n.stop||!K.steps[2]||!K.steps[2].to?n.to:K.steps[2].to)),4)}tw('w',Math.min(.42,off*.5),8);if(g.w>.03)stride();tw('b',0,6);tw('r',0,6);if(s.off){FG.visible=EG.visible=false;SH.ob.value[3].set(0,-60,0)}if(g.t>s.w){g.t=0;K.steps.shift()}return}
  if(s.reach){const p=SPOT[s.reach],q=p.h;const a=way(q[0],q[2]),off=turnTo(a,6);lookTo(a,8);tw('w',Math.min(.42,off*.5),8);if(g.w>.03)stride();if(off>.30&&!s.on){g.t=0;return}if(!s.on){s.on=1;g.t=0;K.H=q}
    const low=clamp((1.25-q[1])/.6,0,1),H0=s.hold||0,t=g.t,out=t<1.55+H0;tw('b',out?low*.86:0,3.6);tw('r',out&&t>.12?1:0,out?4.2:4.0);
    if(t>(s.at||1.05)&&!s.did){s.did=1;if(s.touch)s.touch()}
    if(t>2.5+H0){g.t=0;K.steps.shift()}return}
  if(s.end){K.steps=[]}}
// ---- where the picture sits. shot: which painted point (x, y) is at which screen point, and how big
let w=390,h=844,look={u:0,v:0},cur={u:0,v:0},shot={x:520,y:760,s:.44,cy:260},kick=0;
function lens(){const q={},e=[0,0,0];cam.rotation.set(0,0,0);
  if(K.on){const rr=Math.min(.36*w,.215*h),z=rr/178,X0=525-cur.u*385,Y0=735-cur.v*190,cy=K.cy||h*.42;q.l=(X0-w/2/z-xv)/F;q.r=(X0+w/2/z-xv)/F;q.t=(yv-Y0+cy/z)/F;q.b=(yv-Y0-(h-cy)/z)/F;e[0]=cur.u*.24;e[1]=-.16-cur.v*.07;e[2]=-.02;const pr=R.getPixelRatio();KU.r.value=rr*pr;KU.c.value.set(w/2,h-cy+rr*.18).multiplyScalar(pr);KU.o.value.set(cur.u,-cur.v)}
  else{const s=shot;q.l=(s.x-w/2/s.s-xv)/F;q.r=(s.x+w/2/s.s-xv)/F;q.t=(yv-(s.y-s.cy/s.s))/F;q.b=(yv-(s.y+(h-s.cy)/s.s))/F}
  cam.position.set(...e);persp(cam.projectionMatrix,q.l,q.r,q.b,q.t);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld()}
const ray=(x,y)=>{const o=cam.position.clone(),d=new T.Vector3(x/w*2-1,1-y/h*2,.5).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).sub(o).normalize();return{o,d}};
const atZ=(r,z)=>{const t=(-z-r.o.z)/r.d.z;return r.o.clone().addScaledVector(r.d,t)};
const scr=v=>{const q=new T.Vector3(...v).project(cam);return[(q.x+1)/2*w,(1-q.y)/2*h]};
let ratio=1;function size(a,b){w=a;h=b;R.setPixelRatio(ratio*Math.min(devicePixelRatio||1,3,Math.sqrt(3.0e6/(w*h))));R.setSize(w,h,false)}
const mk=document.createElement('canvas');mk.width=512;mk.height=768;const mx=mk.getContext('2d',{willReadFrequently:true});mx.drawImage(im.mask,0,0,512,768);const MP=mx.getImageData(0,0,512,768).data;
const solid=(n,px,py)=>{const c=n=='pic'?2:0,b={chair:[545,720,955,1120],bench:[95,1088,612,1400],pic:[738,478,908,625],lamp:[372,684,550,1066]}[n];if(px<b[0]-14||px>b[2]+14||py<b[1]-14||py>b[3]+14)return false;for(let a=0;a<9;a++){const x=(px+(a%3-1)*13)/2|0,y=(py+((a/3|0)-1)*13)/2|0;if(x>=0&&y>=0&&x<512&&y<768&&MP[(y*512+x)*4+c]>90)return true}return false};
function hit(n,r){const p=P[n]||{z:5.05},s=G[n]||{x:0,y:0,z:LAMPZ},zp=n=='pic'?5.44:n=='lamp'?5.08:p.z+.12,a=atZ(r,zp-s.z),x=a.x-s.x,y=a.y-s.y;return solid(n,xv+F*x/zp,yv-F*y/zp)}
/* which of the four things is under the finger */
function thing(x,y){const r=ray(x,y),a=atZ(r,5.47),px=xv+F*a.x/5.47,py=yv-F*a.y/5.47;for(const n of['bench','chair','pic'])if(hit(n,r))return n;return px>92&&px<212&&py>470&&py<606?'jug':null}
/* where on the screen a thing's name goes: just under or over it */
const TAGS={jug:[(152-xv)/F*5.47,(yv-474)/F*5.47,-5.47],pic:[(823-xv)/F*5.44,(yv-652)/F*5.44,-5.44],chair:[.98,-.62,-4.0],bench:[-.80,-.93,-3.75]};
function frame(dt){const k=1-Math.exp(-dt*9);cur.u+=(look.u-cur.u)*k;cur.v+=(look.v-cur.v)*k;
  {const g=K.fig,c=K.on&&FG.visible?ease(clamp((1.9-g.z)/1.2,0,1))*ease(clamp((.75-Math.abs(g.x))/.45,0,1)):0;KU.warm.value+=(1-.78*c-KU.warm.value)*(1-Math.exp(-dt*6))}}
function draw(){lens();if(FG.visible)inkFig();R.render(S,cam);if(K.on){R.autoClear=false;R.render(KS,cam);R.autoClear=true}}
function show(on){FG.visible=!!on;if(!on){EG.visible=false;SH.ob.value[3].set(0,-60,0)}}
/* a slower phone draws a little coarser, rather than stuttering */
function pace(dt){slow=dt>.034?slow+1:Math.max(0,slow-.5);if(slow>30){slow=0;if(fine>.6)fine*=.8;else if(ratio>.6){ratio*=.8;size(w,h)}}}
document.getElementById('c').addEventListener('webglcontextlost',e=>e.preventDefault());
return{T,R,S,cam,SH,K,FG,EG,EV,HP,PC,FACE,KU,SPOT,HUB,LAMPSIDE,G,P,O,TAGS,place,fresh,stepFig,drawFig,frame,draw,show,size,scr,thing,ray,pace,wrap,ease,get look(){return look},set look(v){look=v},get cur(){return cur},set cur(v){cur=v},get shot(){return shot},set shot(v){shot=v},get w(){return w},get h(){return h},EH,F,xv,yv,get ratio(){return R.getPixelRatio()},set coarse(v){fine=v},set lowres(v){R.setPixelRatio(v);R.setSize(w,h,false)}};
})();

/* Part f: the clock, the saved place, the words on the screen, and everything seen or heard while they are read. */
const $ = (id) => document.getElementById(id), TESTING = /(^|[#&])test\b/.test(location.hash), SAVE = "dont-let-on-v1", LASTP = "dont-let-on-last";
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), nice = (t) => t.replace(/(^|[\s(\u201c])"/g, "$1\u201c").replace(/"/g, "\u201d").replace(/'/g, "\u2019");
let seed = 0; function rng() { if (!seed) return Math.random(); seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0; const n = Math.imul(seed ^ seed >>> 13, 3266489917); return ((n ^ n >>> 16) >>> 0) / 4294967296; }

/* ---------- what is remembered ---------- */
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
function fresh() { const all = Object.keys(THINGS), last = store.get(LASTP), l = all.filter((t) => t !== last), at = l[Math.floor(rng() * l.length)]; return { v: 1, b: "A1", i: 0, at, was: null, turn: 0, asked: [], looked: [], wrong: 0, circ: 0, thing: null, open: 0, gone: 0, route: null, end: null }; }
let S = null, soundOn = store.get(SAVE + "-sound") !== "off";
const save = () => { if (S) store.set(SAVE, JSON.stringify(S)); };
function load() { try { const d = JSON.parse(store.get(SAVE) || "null"); return d && d.v === 1 && BLOCKS[d.b] && d.b !== "END" ? d : null; } catch (e) { return null; } }

/* ---------- the clock: stops when the page is hidden or paused ---------- */
const G = { now: 0, gen: 0, on: false, speed: 1, waits: [], tweens: [], frame: 0 };
const wait = (s) => new Promise((res) => G.waits.push({ t: G.now + s, res }));
const until = (fn) => new Promise((res) => { if (fn()) res(); else G.waits.push({ fn, res }); });
const tween = (d, fn, e) => new Promise((res) => { fn(0); G.tweens.push({ t0: G.now, d: Math.max(d, .001), fn, e: e || ease, res }); });
function tick(dt) { G.now += dt; for (const w of G.tweens.slice()) { const k = clamp((G.now - w.t0) / w.d, 0, 1); w.fn(w.e(k)); if (k >= 1) { G.tweens.splice(G.tweens.indexOf(w), 1); w.res(); } } for (const w of G.waits.slice()) if (w.fn ? w.fn() : G.now >= w.t) { G.waits.splice(G.waits.indexOf(w), 1); w.res(); } }

/* ---------- the size of things ---------- */
const L = { w: 390, h: 844, u: 1.5, room: 440, s: .44, top: 60, board: 0, page: 30 };
const inset = (v) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 0;
let probe = null;
function measure() {
  if (!probe) { probe = document.createElement("div"); probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;width:0;padding-top:var(--t);padding-bottom:0"; $("app").appendChild(probe); }
  const r = $("app").getBoundingClientRect(), st = probe.offsetHeight || 0, w = L.w = Math.max(280, Math.round(r.width)), h = L.h = Math.max(420, Math.round(r.height)), tall = clamp((h / w - 1.70) / .46, 0, 1);
  L.u = Math.min(w / 260, h / 400); L.uw = Math.ceil(w / L.u); L.uh = Math.ceil(h / L.u); L.ox = Math.round((L.uw - 260) / 2);
  L.s = Math.min(w / lerp(985, 880, tall), h / lerp(1660, 1880, tall)); L.top = st + lerp(44, 58, tall); L.room = Math.round(L.top + (1205 - 440 + 60 * tall) * L.s);
  L.board = Math.round(st / L.u + tall * 26); L.page = Math.round(st / L.u + lerp(27, 64, tall));
  Room.size(w, h); homeShot(); const c = $("close"); c.width = L.uw; c.height = L.uh; const p = $("phone"); p.width = 132; p.height = 176; p.style.width = 132 * L.u + "px"; p.style.height = 176 * L.u + "px"; p.style.marginLeft = -66 * L.u + "px"; L.phoneTop = h - Math.min(176 * L.u, h * .355); art.drop("desk"); art.drop("wall"); CL.dirty = 1; panelAt();
}
const home = () => ({ x: 512, y: 440, s: L.s, cy: L.top }), homeShot = () => { if (!zoomed) Room.shot = home(); else Room.shot = zoomShot(zoomed); };
let zoomed = null;
const SPOTPX = { jug: [175, 545], picture: [823, 560], Graham: [835, 845], suitcase: [226, 1075] };
const zoomShot = (t) => { const p = SPOTPX[t], s = L.s * 2.1; return { x: clamp(p[0], 20 + L.w / 2 / s, 1010 - L.w / 2 / s), y: p[1], s, cy: L.room * .52 }; };
const glide = (to, d) => { const a = { ...Room.shot }; return tween(d, (k) => { Room.shot = { x: lerp(a.x, to.x, k), y: lerp(a.y, to.y, k), s: lerp(a.s, to.s, k), cy: lerp(a.cy, to.cy, k) }; }); };
function panelAt() { const k = VIEW.kind, sc = VIEW.sc; let y = L.room - 14; if (k === "board") y = (L.board + (sc === "board" ? 180 : 168)) * L.u; else if (k === "page") y = (L.page + 249) * L.u; else if (k === "key") y = L.h * .70; else if (k === "dark") y = L.h * .40; document.documentElement.style.setProperty("--pt", Math.round(y) + "px"); $("say").style.bottom = sc === "board" ? Math.round(L.h - L.phoneTop) + "px" : "0"; $("phone").style.top = L.phoneTop + CL.phoneY + "px"; Room.K.cy = L.h * .40; fit(); }

/* ---------- pictures made once and kept ---------- */
const art = (() => { const m = {}; const f = (k, fn) => m[k] || (m[k] = fn()); f.drop = (k) => { delete m[k]; }; f.has = (k) => !!m[k]; return f; })();
const A = {
  board: () => art("board", () => ART.boardArt(0)), day: () => art("day", () => ART.boardArt(1)), num: (i) => art("n" + i, () => ART.numArt(ART.BD.six[i], i)), ring: (i) => art("r" + i, () => ART.ring(i, 1)), phone: (k, n) => art("p" + k + (n || ""), () => ART.phone(k, n)), hung: () => art("hung", () => ART.book(72, 98)),
  desk: () => art("desk", () => ART.desk(L.uh, L.page)), hand: () => art("hand", () => ART.hand(0)), bare: () => art("bare", () => ART.hand(1)), lay: () => art("lay", () => ART.lying()), crumbs: () => art("crumbs", () => ART.crumbs(34, 1)),
  page: (k) => art("page" + k, () => { const c = PT.cv(260, 272), x = c.getContext("2d"); x.drawImage(k === "1" ? ART.page(0, "SAT 2 AUG") : k === "0" ? ART.page(0, null) : k === "2" ? ART.page(1, "SAT 9 AUG") : ART.page(2, "SAT 9 AUG", { noProf: k === "4" }), 0, 8); if (k > "1") x.drawImage(ART.ticket(), 118, 4); return c; }), date: (s) => art("d" + s, () => ART.date(s))
};
const REST = [208, 205];                                                                           // where the hand waits, at the edge of the page

/* ---------- the close-ups on the screen ---------- */
const CL = { dirty: 1, pan: 0, day: 0, n: 0, going: -1, k: 1, shake: -1, sk: 0, phone: null, phoneY: 0, page: "1", next: null, turn: 0, back: 0, date: null, crumbs: 0, hand: null, bare: 0, lay: 0, tick: 0, rub: 0, lift: 0, dim: 0 };
const ORDER = [27, 4, 42, 11, 33, 19];
function drawClose() {
  const c = $("close"), x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.setTransform(1, 0, 0, 1, 0, 0);
  if (VIEW.kind === "board") {
    const B = ART.BD, oy = L.board, px = Math.round(-CL.pan + L.ox); x.fillStyle = CL.day ? "#4c3a44" : "#1b182e"; x.fillRect(0, 0, L.uw, L.uh); if (oy > 0) x.drawImage(art("wall" + CL.day, () => PT.make(Math.max(520, L.uw), 60, (a, b) => { const g = PT.grit(a, b, 4), l = CL.day ? [.44, .35, .36] : [.20, .21, .32]; return [l[0] * g, l[1] * g, l[2] * g]; })), 0, oy - 60);
    const im = CL.day ? A.day() : A.board(); x.drawImage(im, px, oy); if (L.uw > 260 || px > 0) { x.drawImage(im, 0, 0, 2, 330, 0, oy, Math.max(0, px), 330); }
    if (px > -270) B.six.forEach((n, i) => { const o = CL.shake === i ? Math.round(Math.sin(CL.sk * 30) * 7 * (1 - CL.sk * CL.sk)) : 0; x.drawImage(A.num(i), px + Math.round(B.nx(i)) - 18 + o, oy + B.ny - 4); const at = ORDER.indexOf(n); if (CL.day || at < CL.n) x.drawImage(A.ring(i), px + Math.round(B.nx(i)) - 21, oy + B.ny - 4); else if (at === CL.going) x.drawImage(ART.ring(i, CL.k), px + Math.round(B.nx(i)) - 21, oy + B.ny - 4); });
    if (CL.day) { x.fillStyle = "rgba(20,12,24,.42)"; x.fillRect(px + B.book[0] + 5, oy + B.book[1] + 5, 70, 96); x.drawImage(A.hung(), px + B.book[0], oy + B.book[1]); x.fillStyle = "#1a0f1c"; x.fillRect(px + B.nail[0] - 1, oy + B.nail[1] + 1, 3, 4); x.fillStyle = "#e8e4da"; x.fillRect(px + B.nail[0] - 1, oy + B.nail[1] - 1, 2, 2); }
  } else if (VIEW.kind === "page") {
    const oy = L.page, ox = L.ox; const d = A.desk(); x.drawImage(d, 0, 0, 260, d.height, ox, 0, 260, d.height); if (ox > 0) { x.drawImage(d, 0, 0, 40, d.height, ox - 40, 0, 40, d.height); x.drawImage(d, 220, 0, 40, d.height, ox + 260, 0, 40, d.height); }
    const y = oy - 8 - Math.round(CL.lift * (oy + 290)), put = (k, dt) => { x.drawImage(A.page(k), ox, y); if (dt) x.drawImage(A.date(dt), ox + ART.PG.name - 2, y + 8 + 11); }, part = (k, dt, f) => { const wd = Math.round(236 * f); if (wd < 2) return; const im = A.page(k); x.drawImage(im, 20, 0, 236, 272, ox + 20, y, wd, 272); if (dt) x.drawImage(A.date(dt), 0, 0, 84, 16, ox + 20 + Math.round(6 * f), y + 19, Math.round(84 * f), 16); x.fillStyle = `rgba(24,12,28,${.55 * (1 - f)})`; x.fillRect(ox + 20, y + 11, wd, 241); x.fillStyle = "rgba(24,12,28,.7)"; x.fillRect(ox + 20 + wd, y + 12, 1, 239); };
    if (CL.next) { if (CL.back) { put(CL.page, CL.date); part(CL.next, CL.nextDate, CL.turn); } else { put(CL.next, CL.nextDate); part(CL.page, CL.date, 1 - CL.turn); } } else put(CL.page, CL.date);
    if (CL.rub > 0) { x.save(); x.beginPath(); x.rect(ox + 112, y + 8 + ART.rowY(8) - 3, 132 * CL.rub, 17); x.clip(); x.drawImage(A.page("4"), ox, y); x.restore(); }
    if (CL.crumbs > 0 && !CL.next) { x.globalAlpha = Math.min(1, CL.crumbs * 2); x.drawImage(A.crumbs(), ox - Math.round((1 - CL.crumbs) * 7), y + 8 - Math.round((1 - CL.crumbs) * 9)); x.globalAlpha = 1; }
    if (CL.tick > 0) x.drawImage(ART.tickArt(CL.tick), ox + ART.PG.tick - 5, y + 8 + ART.rowY(9) - 5);
    if (CL.lay) x.drawImage(A.lay(), ox + 15, y + 96);
    if (CL.hand) x.drawImage(CL.bare ? A.bare() : A.hand(), ox + Math.round(CL.hand[0]) - ART.HP[0], y + 8 + Math.round(CL.hand[1]) - ART.HP[1]);
  }
  if (CL.dim > 0) { x.fillStyle = `rgba(10,8,22,${CL.dim})`; x.fillRect(0, 0, L.uw, L.uh); }
}
function drawPhone() { const c = $("phone"), x = c.getContext("2d"); x.clearRect(0, 0, 132, 176); if (CL.phone) x.drawImage(CL.phone, 0, 0); }

/* ---------- what is on the screen: a room, a close-up, the keyhole, or nothing ---------- */
const KIND = { board: "board", nail: "board", end: "board", page0: "page", page1: "page", page2: "page", page3: "page", room: "room", last: "room", look: "room", key: "key", dark: "dark" };
const VIEW = { sc: null, kind: null };
let frozen = false, buzzing = 0, hum = 0;
const K = Room.K, SH = Room.SH;
function setBuzz(v, fast) { buzzing = v; Sound.set({ buzz: v }, fast || .3); }
function beds(sc) { const k = KIND[sc]; hum = k === "board" ? 1 : 0; Sound.set({ hum, buzz: k === "room" ? 1 : k === "key" ? .45 : k === "page" && sc !== "page2" ? 1 : 0, wind: k === "board" ? sc === "end" ? .35 : 1 : k === "room" ? S.open ? .8 : .35 : k === "page" ? sc === "page2" ? 0 : .25 : 0, yard: k === "dark" ? 1 : k === "key" ? .5 : 0, talk: 0 }, .3); buzzing = k === "room" || k === "key" || k === "page" && sc !== "page2" ? 1 : 0; }
/* put everything where this scene finds it, at once */
function settle(sc) {
  const k = KIND[sc]; VIEW.sc = sc; VIEW.kind = k; document.body.dataset.view = k; $("c").style.visibility = k === "room" || k === "key" ? "visible" : "hidden"; $("close").style.visibility = k === "board" || k === "page" ? "visible" : "hidden"; frozen = false; K.steps = []; K.on = 0; K.has = 0; K.look = null; K.pace = 1; Room.EG.visible = Room.HP.visible = Room.PC.visible = false; SH.beam.value.set(0, 0); SH.dim.value = 1; zoomed = null; homeShot(); tags(null); for (const n of ["pic", "chair", "bench"]) { Object.assign(Room.G[n], { r: 0, out: 0, gain: 1 }); Room.place(n); }
  Object.assign(CL, { dirty: 1, shake: -1, going: -1, next: null, turn: 0, hand: null, bare: 0, lay: 0, tick: 0, rub: 0, lift: 0, dim: 0, date: null, crumbs: 0 });
  $("phone").classList.add("off"); if (k === "board") { CL.day = sc === "end" ? 1 : 0; CL.pan = sc === "nail" ? 260 : 0; CL.n = S.circ; CL.phoneY = 0; const up = S.b === "A3" || S.b === "A4"; $("phone").classList.toggle("off", !up); if (up) CL.phone = S.b === "A4" ? A.phone("prize") : A.phone("num", ORDER[Math.min(5, S.circ)]); drawPhone(); }
  if (k === "page") { CL.page = sc[4]; if (sc === "page0") { CL.page = "0"; CL.date = "8 FEB"; } if (sc === "page2" || sc === "page3") CL.crumbs = 1; if (sc === "page3") CL.hand = [...REST]; }
  if (k === "room" || k === "key") { K.fig = Room.fresh(); Room.show(k === "room" && !S.gone); SH.strip.value = S.open && k === "room" ? 1 : 0; Room.look = { u: 0, v: 0 }; Room.cur = { u: 0, v: 0 }; if (k === "key") { K.on = 1; K.fig.x = Room.HUB[0]; } }
  beds(sc); panelAt();
}
const veil = async (fn) => { $("blk").classList.add("on"); await wait(.36); fn(); await wait(.06); $("blk").classList.remove("on"); await wait(.18); };

/* ---------- the words ---------- */
let was = null, now = null, evt = null, shownAt = 0, armAt = 0, touchAt = 0, lastTouch = 0, picks = null, hand = null, hurry = 1;
const NAME = { C: "Col", D: "Dot", T: "Trev" }, fill = (t) => nice(t.replace("{side}", THINGS[S.at].side).replace("{thing}", S.was ? THINGS[S.was].say : "").replace("{where}", S.was ? THINGS[S.was].where : ""));
const next = () => new Promise((r) => { evt = r; }), send = (e) => { if (evt) { const f = evt; evt = null; f(e); return true; } return false; };
function pop(el, c = "in") { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
/* o: { say: [who, words], do, picks, keep }. The line before stays readable above the new one */
function panel(o) {
  const p = $("say"); p.classList.remove("off", "cue", "tight"); if (o.say) { const t = fill(o.say[1]); if (!o.same) was = now; now = [o.say[0], t]; if (TESTING) SEEN.lines.push([S.b, o.say[0], o.say[1], t]); }
  const old = $("old"); old.innerHTML = ""; old.classList.remove("off"); if (was && now) { if (NAME[was[0]]) { const b = document.createElement("b"); b.textContent = NAME[was[0]] + "\u2002"; old.appendChild(b); } old.appendChild(document.createTextNode(was[1])); }
  $("who").textContent = now && NAME[now[0]] || ""; const l = $("line"); l.className = now && now[0] === "N" ? "plain" : ""; l.textContent = now ? now[1] : ""; if (o.say) pop(l);
  const d = $("do"), dt = o.do ? nice(o.do) : ""; if (d.textContent !== dt) { d.textContent = dt; if (dt) pop(d); if (dt && TESTING) SEEN.dos.push([S.b, o.do]); }
  const b = $("replies"); b.innerHTML = ""; picks = o.picks || null; (picks || []).forEach((q, i) => { const e = document.createElement("button"); e.className = "reply in"; e.textContent = nice(q[0]); e.dataset.i = i; e.addEventListener("click", (ev) => { ev.stopPropagation(); pick(i, ev.detail === 0); }); b.appendChild(e); }); if (picks) { if (TESTING) SEEN.picks.push([S.b, picks.map((q) => q[0])]); arm(); }
  if (o.cue) p.classList.add("cue"); shownAt = lastTouch = G.now; fit();
}
function fit() { const p = $("say"); if (p.classList.contains("off")) return; p.classList.remove("tight"); $("old").classList.remove("off"); const over = () => p.scrollHeight > p.clientHeight + 1; if (over()) $("old").classList.add("off"); if (over()) p.classList.add("tight"); }
function quiet() { was = now = null; $("say").classList.add("off"); $("do").textContent = ""; $("replies").innerHTML = ""; picks = null; }
/* a reply can't be taken in its first half second, nor by a touch that began before that */
function arm() { armAt = G.now + .5; const at = armAt, b = $("replies"); b.classList.add("wait"); wait(.5).then(() => { if (armAt === at) b.classList.remove("wait"); }); }
function pick(i, key) { if (G.now < armAt || !key && touchAt < armAt - .5 * 0 && touchAt < armAt) { arm(); return; } Sound.play("tap", .25); send({ k: "pick", i }); }
const nudge = () => { if ($("do").textContent) pop($("do"), "nudge"); else if (picks) for (const e of $("replies").children) pop(e, "nudge"); else if (!$("say").classList.contains("off")) pop($("line"), "nudge"); if (TESTING) SEEN.nudges++; };

/* names on the four things. list: which; fn: what a tap does */
function tags(list, fn) { const t = $("tags"); t.innerHTML = ""; TAGLIST = list || []; for (const n of TAGLIST) { const b = document.createElement("button"); b.className = "tag"; b.dataset.n = n; const s = document.createElement("span"); s.className = "in"; s.textContent = TAG[n]; b.appendChild(s); b.addEventListener("click", (e) => { e.stopPropagation(); if (fn) fn(n); }); t.appendChild(b); } seat(); }
let TAGLIST = [];
function seat() { if (!TAGLIST.length) return; Room.draw(); const pt = $("say").getBoundingClientRect().top; for (const b of $("tags").children) { const n = b.dataset.n, q = Room.scr(Room.TAGS[THINGS[n].sp]), hw = b.offsetWidth / 2 + 4; b.style.left = clamp(q[0], hw, L.w - hw) + "px"; b.style.top = clamp(q[1], 24, pt - 26) + "px"; } }
const byPlace = (sp) => Object.keys(THINGS).find((t) => THINGS[t].sp === sp);

/* Part h: everything the script asks to be seen or heard. Each takes what it is about, and whether to be simply done already (after a reload). */
const SP = Room.SPOT, MID = [.02, 4.28], LAMP = Room.LAMPSIDE, DOOR = [.27, 2.15], OUT = [.64, .72], TABLE = [.02, .74, 4.60];
const WAYS = { Graham: [MID, SP.chair.at], suitcase: [MID, [-.27, 4.44], SP.bench.at], jug: [MID, [-.27, 4.44], [-.58, 4.76], SP.jug.at], picture: [[.42, 4.80], SP.pic.at] };
const HEAPAT = { Graham: [.93, .66, 3.55], suitcase: [-.70, .585, 3.45], picture: [1.17, 1.60, 5.25], jug: [-1.03, 1.735, 5.25] };
const walk = (l) => { l.forEach((p, i) => K.steps.push({ to: p, stop: i === l.length - 1 })); }, back = (t, on) => [...WAYS[t].slice(0, -1).reverse(), ...(on || [LAMP])], idle = () => until(() => !K.steps.length), then = (fn) => K.steps.push({ do: fn });
const stand = (p, a) => { K.steps = []; Object.assign(K.fig, { x: p[0], z: p[1], a, ha: a, v: 0, w: 0, b: 0, r: 0 }); }, feet = (n, gap = .42, g = .5) => { for (let i = 0; i < n; i++) wait(i * gap).then(() => Sound.play("gravel", g * (1 - i / (n + 2)), .95 + .1 * Math.random())); };
const face = (a) => { K.fig.a0 = a; };
const holdBook = (n) => { K.has = 1; Room.EG.rotation.set(0, 0, 0); Room.EV.material.depthTest = true; Room.EV.material.uniforms.op.value = 1; };
const touchThing = { Graham: () => { Sound.play("cloth", .5); shiver("chair", .012); }, suitcase: () => { Sound.play("latch", .4); shiver("bench", .010); }, picture: () => { Sound.play("latch", .22, .8); }, jug: () => { Sound.play("clink", .35); } };
function shiver(n, a) { const g = Room.G[n]; tween(.7, (k) => { g.r = a * Math.sin(k * 26) * (1 - k); Room.place(n); }, (k) => k); }
const tilt = (to, d) => { const g = Room.G.pic, a = g.r; return tween(d, (k) => { g.r = lerp(a, to, k); g.out = .10 * Math.abs(g.r) / .2; Room.place("pic"); }); };
async function unzoom(d = .5) { if (!zoomed) return; zoomed = null; Room.HP.visible = false; if (!K.has) Room.EG.visible = false; await glide(home(), d); }
async function zoomTo(t, d = .55) { zoomed = t; tags(null); await glide(zoomShot(t), d); }
/* he comes in past you, and goes to the lamp */
async function enterRoom() { S.gone = 0; quiet(); tags(null); const u = unzoom(.4); feet(3, .34, .34); await wait(.9); await u; Room.show(true); stand(OUT, Math.PI); K.pace = 1.45; walk([[.30, 2.0], Room.HUB, MID, LAMP]); await idle(); K.pace = 1; face(-.16); save(); }
const FX = {
  /* ---------- the office ---------- */
  async draw(a, inst) {
    if (inst) { CL.n = 6; $("phone").classList.add("off"); return; } const B = ART.BD; $("phone").classList.remove("off"); let line = BLOCKS.A3.after[S.circ]; panel({ say: line ? ["N", line] : null, do: BLOCKS.A3.do });
    while (S.circ < 6) {
      const n = ORDER[S.circ], i = B.six.indexOf(n); CL.phone = A.phone("num", n); drawPhone(); Sound.play("tap", .22, 1.4); if (CL.phoneY > 0) { const y0 = CL.phoneY; await tween(.5, (k) => { CL.phoneY = y0 * (1 - k); $("phone").style.top = L.phoneTop + CL.phoneY + "px"; }); }
      for (;;) { const p = await touch(); const bx = p.x / L.u - L.ox, by = p.y / L.u - L.board; let hit = -1, best = 24; if (by > B.ny - 16 && by < B.ny + B.nh + 18) B.six.forEach((_, j) => { const d = Math.abs(bx - B.nx(j)); if (d < best) { best = d; hit = j; } }); if (hit === i) break; if (hit >= 0 && ORDER.indexOf(B.six[hit]) >= S.circ) { CL.shake = hit; Sound.play("tap", .3, .7); await tween(.9, (k) => { CL.sk = k; }, (k) => k); CL.shake = -1; } else { Sound.play("tap", .16, .6); nudge(); } }
      Sound.play("pencil", .7); CL.going = S.circ; await tween(.38, (k) => { CL.k = Math.max(.03, k); }, (k) => k); CL.going = -1; S.circ++; CL.n = S.circ; save(); const l = BLOCKS.A3.after[S.circ]; if (l) panel({ say: ["N", l], do: BLOCKS.A3.do }); if (S.circ < 6) await wait(l ? .9 : .35);
    }
    await wait(.25);
  },
  async prize(a, inst) { $("phone").classList.remove("off"); CL.phone = A.phone("prize"); CL.phoneY = 0; drawPhone(); panelAt(); if (inst) return; quiet(); Sound.play("tap", .3, 1.7); hum = 0; Sound.set({ hum: 0 }, .02); wait(2).then(() => { hum = 1; Sound.set({ hum: 1 }, .1); }); await wait(1.3); },
  async slide(a, inst) { if (inst) { CL.pan = 260; $("phone").classList.add("off"); return; } quiet(); hum = 1; Sound.set({ hum: 1 }, .1); await tween(1.25, (k) => { CL.pan = 260 * k; CL.phoneY = 300 * Math.min(1, k * 1.8); $("phone").style.top = L.phoneTop + CL.phoneY + "px"; }); $("phone").classList.add("off"); CL.phoneY = 0; panelAt(); await wait(.35); },
  /* ---------- the back room ---------- */
  async goin(a, inst) { if (inst) return; Sound.play("thump", .8); stand(LAMP, Math.PI); K.steps = [{ w: .3 }, { w: .9, face: Room.FACE }]; await wait(.75); },
  async nod(a, inst) { if (!inst) tween(1.5, (k) => { K.fig.nod = Math.sin(k * Math.PI); }, (k) => k); },
  async nods(a, inst) { if (!inst) tween(3.4, (k) => { K.fig.nod = Math.abs(Math.sin(k * Math.PI * 4)) * .75; }, (k) => k); },
  async lookSide(a, inst) { if (inst) return; K.look = THINGS[S.at].side === "left" ? -1.45 : 1.45; K.turn = 7; wait(1.7).then(() => { K.look = null; K.turn = 4; }); },
  async lookDoor(a, inst) { if (inst) return; K.look = .06; K.turn = 6; tween(1.6, (k) => { K.fig.nod = -.35 * Math.sin(k * Math.PI); }, (k) => k); wait(1.8).then(() => { K.look = null; K.turn = 4; }); },
  async askThing() {
    const left = Object.keys(THINGS).filter((t) => !S.asked.includes(t)); let got = null; const take = (t) => { got = t; send({ k: "thing" }); }; was = now = null; panel({ do: BLOCKS.Q5.do }); tags(left, take);
    while (!got) { const p = await touch(); if (p.k === "thing") break; const t = byPlace(Room.thing(p.x, p.y)); if (t && left.includes(t)) got = t; else { Sound.play("tap", .2, .7); nudge(); } }
    Sound.play("tap", .25); S.thing = got; if (!S.asked.includes(got)) S.asked.push(got); tags(null); quiet(); K.look = THINGS[got].side === "left" ? -1.2 : 1.2; await wait(.35); K.look = null;
  },
  async goto(t, inst) { if (inst) { stand(WAYS[t][WAYS[t].length - 1], 0); return; } quiet(); await idle(); K.pace = 1.25; walk(WAYS[t]); await idle(); const h = SP[THINGS[t].sp].h; K.look = null; face(Room.wrap(Math.atan2(h[0] - K.fig.x, -(h[2] - K.fig.z)))); },
  async reach(t, inst) { let ok = 0; K.steps = [{ reach: THINGS[t].sp, hold: 9999, touch: () => { ok = 1; if (!inst) touchThing[t](); if (t === "picture") tilt(-.20, inst ? .01 : .5); } }]; if (inst) { K.fig.r = 1; return; } await until(() => ok); },
  async goback(a, inst) { K.pace = 1.25; if (inst) { stand(LAMP, Room.FACE); face(Room.FACE); return; } const t = S.thing; K.steps = [{ w: .25 }]; if (t === "picture") { tilt(0, .5); Sound.play("latch", .2, .8); } else if (t === "suitcase") Sound.play("latch", .3, .9); face(Room.FACE); walk(back(t)); then(() => { K.pace = 1; }); },
  /* ---------- what he does ---------- */
  async todoor(a, inst) { if (inst) { stand(DOOR, 0); face(0); return; } await idle(); K.pace = 1.35; face(.02); walk([MID, [.10, 3.4], DOOR]); await idle(); },
  async leave(a, inst) { S.gone = 1; if (inst) { Room.show(false); return; } quiet(); K.pace = 1.4; walk([OUT]); await idle(); Room.show(false); Sound.play("door", .75); await wait(.7); feet(5, .42, .34); wait(2.1).then(() => Sound.play("chain", .32)); save(); },
  async leaveOpen(a, inst) { S.gone = 1; S.open = 1; if (inst) { Room.show(false); SH.strip.value = 1; return; } quiet(); await idle(); K.pace = 1.45; walk([MID, [.10, 3.4], DOOR, OUT]); await until(() => K.fig.z < 2.0 || !K.steps.length); Sound.play("creak", .5); Sound.set({ wind: .8 }, .5); tween(.9, (k) => { SH.strip.value = k; }); await idle(); Room.show(false); feet(6, .42, .42); wait(2.4).then(() => Sound.play("chain", .4)); await wait(.3); save(); },
  async gate(a, inst) { if (inst) return; quiet(); feet(5, .40, .55); wait(2.2).then(() => { if (S.b === "GATE") Sound.play("cardoor", .6); }); },
  /* the words are up while it rings; it stops when she answers */
  async ring(a, inst) { if (inst) return; quiet(); ringing = 1; for (let i = 0; i < 3; i++) wait(i * 1.45).then(() => { if (ringing) Sound.play("phone", .42); }); },
  async pickup(a, inst) { ringing = 0; if (inst) return; Sound.play("latch", .4); Sound.play("cab", .5); await wait(.35); },
  keyMoves: () => through(S.was, S.at, 3, 0), keyTold: () => through(S.at, S.at, 5, 1),
  async comesout(a, inst) { S.gone = 1; Room.show(false); if (inst) return; quiet(); Sound.play("door", .5); },
  /* ---------- looking ---------- */
  async look() {
    await unzoom(); const left = Object.keys(THINGS).filter((t) => !S.looked.includes(t)); let got = null; was = now = null; panel({ do: BLOCKS.LOOK.do }); tags(left, (t) => { got = t; send({ k: "thing" }); });
    while (!got) { const p = await touch(); if (p.k === "thing") break; const t = byPlace(Room.thing(p.x, p.y)); if (t && left.includes(t)) got = t; else { Sound.play("tap", .2, .7); nudge(); } }
    S.thing = got; S.looked.push(got); if (got !== S.at && got !== S.was) S.wrong++; quiet();
  },
  async search(t, inst) { if (inst) { zoomed = t; homeShot(); return; } await zoomTo(t); touchThing[t](); if (t === "picture") { await tilt(-.16, .4); wait(.7).then(() => tilt(0, .5)); } else await wait(.45); },
  async crumbs(a, inst) { const t = S.was, p = HEAPAT[t], m = Room.HP; if (inst) { zoomed = t; homeShot(); } else { await zoomTo(t); touchThing[t](); } m.position.set(p[0], p[1] - Room.EH, -p[2]); m.visible = true; m.material.uniforms.g.value.set(1.05, .98, .9); await tween(inst ? .01 : .4, (k) => { m.material.uniforms.op.value = k; }); if (!inst) await wait(.2); },
  async crumbsoff(a, inst) { if (inst) return; await unzoom(.45); },
  async farTruck(a, inst) { if (inst) return; await unzoom(.45); quiet(); Sound.play("far", .75); await wait(.5); },
  async found(a, inst) { const t = S.at, p = SP[THINGS[t].sp].h; if (inst) { zoomed = t; homeShot(); Room.draw(); } else { await zoomTo(t); touchThing[t](); await wait(.25); Sound.play("paper", .5); } const r = Room.ray(L.w / 2, L.room * .54), B = r.o.clone().addScaledVector(r.d, 1.18), F = new Room.T.Vector3(p[0], p[1] - Room.EH, t === "jug" || t === "picture" ? -5.2 : -3.7), E = Room.EV; E.renderOrder = 60; E.material.depthTest = false; Room.EG.visible = true; Room.EG.rotation.set(0, 0, 0); await tween(inst ? .01 : .95, (k) => { Room.EG.position.lerpVectors(F, B, k); Room.EG.position.y += .10 * Math.sin(Math.PI * k); Room.EG.rotation.z = .5 * (1 - k) - .05; const q = lerp(.55, 1.04, k); E.material.uniforms.g.value.set(q, q * .97, q * .92); E.material.uniforms.op.value = Math.min(1, k * 6); }); },
  async comeIn(a, inst) { if (inst) return; await enterRoom(); },
  async handover(a, inst) {
    const give = () => { K.steps = [{ w: 9999, bend: 0, hand: 1, H: [DOOR[0] - .14, 1.22, 1.62], face: -.04 }]; face(-.04); }; if (inst) { stand(DOOR, 0); K.fig.s = SP[THINGS[S.at].sp].s; holdBook(); give(); K.fig.r = 1; return; } quiet(); await idle(); const t = S.at; K.pace = 1.45; walk(WAYS[t]); K.steps.push({ reach: THINGS[t].sp, touch: () => { touchThing[t](); holdBook(); Sound.play("paper", .3); } }); walk([...back(t, [MID]), [.10, 3.4], DOOR]); then(give); await until(() => K.fig.z < 2.5 && K.steps.length === 1); await wait(.35);
  },
  /* ---------- the page ---------- */
  async openpage(a, inst) { if (inst) return; if (CL.page !== "1") await flip("1", null, 1, .5); },
  async flick(a, inst) { if (inst) { CL.page = "0"; CL.date = "8 FEB"; return; } quiet(); CL.crumbs = 0; const l = "26 JUL,19 JUL,12 JUL,5 JUL,28 JUN,21 JUN,14 JUN,7 JUN,31 MAY,24 MAY,17 MAY,10 MAY,3 MAY,26 APR,19 APR,12 APR,5 APR,29 MAR,22 MAR,15 MAR,8 MAR,1 MAR,22 FEB,15 FEB,8 FEB".split(","); for (let i = 0; i < l.length; i++) { const s = i < 3 ? .42 - i * .08 : i > 21 ? .16 + (i - 21) * .09 : .12; await flip("0", l[i], 1, s, i < 3 || i > 21 || i % 2 ? .45 : 0); if (i < 2 || i === l.length - 1) await wait(.25); } },
  async thisweek(a, inst) { Sound.set({ buzz: 0 }, .05); buzzing = 0; CL.crumbs = 1; if (inst) { CL.page = "2"; CL.date = null; return; } if (CL.page !== "2") { quiet(); CL.crumbs = 0; await flip("2", null, 0, .55); } Sound.set({ wind: 0 }, .2); await tween(.9, (k) => { CL.crumbs = Math.max(.01, k); }); },
  async pencil(a, inst) { CL.crumbs = 1; if (inst) { CL.hand = [...REST]; return; } quiet(); Sound.play("paper", .3); await tween(.7, (k) => { CL.hand = [REST[0] + 70 * (1 - k), REST[1] + 90 * (1 - k)]; }); },
  async drawEnd() {
    quiet(); $("say").classList.add("off"); CL.crumbs = 1; const G0 = [...REST], go = (b, d) => { const a = [...CL.hand]; return tween(d, (k) => { CL.hand = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }); }, R = ART.rowY; CL.hand = G0;
    const tickIt = async () => { const T0 = [ART.PG.tick, R(9) + 6]; await go(T0, .7); Sound.play("tick", .8); await tween(.55, (k) => { CL.tick = Math.max(.02, k); const p = k < .3 ? [T0[0] + 10 * k, T0[1] + 14 * k] : [T0[0] + 3 + (k - .3) * 11, T0[1] + 4 - (k - .3) * 17]; CL.hand = p; }, (k) => k); };
    if (S.end === "ten") { await tickIt(); await go([240, 260], .8); await wait(.9); }
    if (S.end === "nine") { await go([30, 128], 1.1); Sound.play("tap", .4, 1.3); CL.lay = 1; CL.bare = 1; await wait(.3); await go([250, 270], .9); await wait(.9); }
    if (S.end === "swap") { await go([ART.PG.ten, R(8) + 8], .7); for (let i = 0; i < 3; i++) { Sound.play("rubber", .8); await tween(.85, (k) => { CL.rub = (i + k) / 3; CL.hand = [ART.PG.ten + 108 * CL.rub + 7 * Math.sin(k * 25), R(8) + 7 + 3 * Math.sin(k * 25 + 1)]; }, (k) => k); } await wait(.25); await tickIt(); await go([240, 260], .8); await wait(.9); }
    if (S.end === "tell") { await go([222, 150], .6); Sound.play("paper", .7); const h = [...CL.hand]; await tween(1.35, (k) => { CL.lift = k; CL.crumbs = Math.max(0, 1 - k * 5); CL.hand = [h[0], h[1] - k * (L.page + 290)]; }); await wait(.35); }
  },
  /* ---------- the last talk ---------- */
  async walkin(a, inst) { if (inst) { S.gone = 0; Room.show(true); return; } if (S.gone) await enterRoom(); setBuzz(1); },
  async lookup(a, inst) { S.gone = 0; Room.show(true); face(-.12); if (!inst) await wait(.5); },
  async trucks(a, inst) { if (inst) return; quiet(); Sound.play("arrive", .7); const sweep = (d) => tween(d, (k) => { SH.beam.value.set(lerp(-.62, .66, k), Math.pow(Math.sin(Math.PI * k), .7) * .95); }, (k) => k); sweep(2.3).then(() => sweep(2.0)).then(() => { SH.beam.value.set(0, 0); Sound.play("doors", .5); }); await wait(1.7); },
  async holdout(a, inst) { K.fig.s = 1; K.steps = [{ w: 9999, bend: .10, hand: 1, H: [LAMP[0] - .05, 1.12, 3.94], face: -.12 }]; K.pencil = 1; Room.PC.visible = true; if (inst) K.fig.r = 1; else await wait(.7); },
  async bang(a, inst) { S.gone = 0; Room.show(true); S.open = 1; SH.strip.value = 1; Sound.set({ wind: .8, talk: 1 }, .25); if (inst) return; SH.strip.value = 0; Sound.play("bang", .8); K.fig.nod = -.5; tween(.7, (k) => { K.fig.nod = -.5 * (1 - k); }); feet(7, .16, .5); await tween(.35, (k) => { SH.strip.value = k; }); await wait(.5); },
  async hushall(a, inst) { Sound.set({ talk: 0 }, inst ? .01 : .06); if (!inst) { quiet(); await wait(1.1); } },
  async cheer(a, inst) { if (inst) return; quiet(); Sound.play("cheer", .75); wait(1.6).then(() => Sound.play("cheer", .5, .92)); Sound.set({ talk: .8 }, .3); tween(2.6, (k) => { K.fig.nod = Math.abs(Math.sin(k * Math.PI * 3)) * .7; }, (k) => k); await wait(.7); },
  async fade(a, inst) { quiet(); Sound.set({ talk: 0, buzz: 0, wind: .3 }, .5); buzzing = 0; await tween(inst ? .01 : 1.2, (k) => { SH.dim.value = 1 - k; }); Room.show(false); },
  async morning(a, inst) { if (inst) { CL.pan = 260; return; } quiet(); CL.pan = 0; await wait(.35); await tween(2.4, (k) => { CL.pan = 260 * k; }); await wait(.6); }
};
/* turn a page: to which picture, with which date; back: towards the start of the book */
async function flip(to, date, back, d, vol = .6) { if (vol) Sound.play(d < .3 ? "flick" : "paper", vol); A.page(to); if (date) A.date(date); CL.next = to; CL.nextDate = date; CL.back = back; await tween(d, (k) => { CL.turn = k; }); CL.page = to; CL.date = date; CL.next = null; CL.turn = 0; }
/* through the keyhole: from one place, by the lamp, to the other */
async function through(a, b, secs, told) {
  const g = K.fig, a0 = Math.atan2(TABLE[0] - LAMP[0], -(TABLE[2] - LAMP[1])), EG = Room.EG; Room.show(true); quiet(); panel({ do: BLOCKS["KEY-moves"].do }); KEYLOOK.on = 1; KEYLOOK.moved = 0; KEYLOOK.t0 = G.now; stand([Room.HUB[0], Room.HUB[1]], -.2); face(-.2); K.has = 0; K.pace = 1.15;
  K.steps = [{ w: 1.5 }]; walk(WAYS[a]); K.steps.push({ reach: THINGS[a].sp, touch: () => { touchThing[a](); holdBook(); } }); walk(back(a));
  then(() => { K.has = 0; EG.visible = true; EG.position.set(TABLE[0], TABLE[1] - Room.EH, -TABLE[2]); EG.rotation.set(-1.05, 0, .12); Room.EV.renderOrder = 20 - TABLE[2] * 2 + .4; Room.EV.material.uniforms.g.value.set(1.15, 1.02, .86); Sound.play("paper", .4); });
  let n = 0; K.steps.push({ w: secs + .8, bend: .62, hand: 1, H: [TABLE[0] + .05, TABLE[1] + .07, TABLE[2] - .02], face: a0, jig: told, tick: told ? (t) => { if (n === 0 && t > .9) { n = 1; Sound.play("tick", .5); } if (n === 1 && t > 2.0) { n = 2; Sound.play("rubber", .6); } if (n === 2 && t > 3.6) { n = 3; Sound.play("tick", .4); } } : (t) => { if (n === 0 && t > 1.6) { n = 1; Sound.play("paper", .3); } } });
  then(() => { holdBook(); }); walk(WAYS[b]); K.steps.push({ reach: THINGS[b].sp, touch: () => { touchThing[b](); K.has = 0; EG.visible = false; } }); walk(back(b, [MID, Room.HUB])); K.steps.push({ w: .4 }); walk([[.04, .62]]); K.steps.push({ w: .9, face: 0, near: 1 }); then(() => { Room.show(false); });
  await idle(); KEYLOOK.on = 0; Room.show(false);
}
const KEYLOOK = { on: 0, moved: 0, t0: 0, drag: null };
let ringing = 0;

/* Part i: reading the script, the frame loop, fingers, the start screen, pausing. */
let mode = "", busy = 0; const SEEN = { lines: [], dos: [], picks: [], echo: [], blocks: [], nudges: 0 };
const touch = () => { mode = "touch"; return next(); }, tapOn = () => { mode = "adv"; return next(); }, answer = () => { mode = "pick"; return next(); };
const resolve = (to) => { for (let i = 0; i < 5 && JUMP[to]; i++) to = JUMP[to](S); if (to !== "T0" && !BLOCKS[to]) throw Error("no block"); return to; };
function newGame() { store.del(SAVE); S = fresh(); store.set(LASTP, S.at); save(); }
/* he says your own words back, under his name, and nothing else is on. The buzz cuts out, he turns his hat to you, and then everything about him stops: the shimmer, his breath. Afterwards the words stay up, small, over what he says next */
async function echo(words, d) {
  quiet(); const e = $("echo"), t = "\u201c" + nice(words) + "\u201d"; e.firstChild.textContent = NAME.C; e.lastChild.textContent = t; e.classList.remove("off"); if (TESTING) SEEN.echo.push([S.b, words]); setBuzz(0, .012); const steps = K.steps; K.steps = []; K.look = STARE; K.turn = 11; tween(.35, (k) => { K.fig.nod = -.45 * k; });
  await wait(.4); frozen = true; await wait(d); e.classList.add("off"); frozen = false; setBuzz(1, .05); K.steps = steps; now = ["C", t]; wait(.9).then(() => tween(.6, (k) => { K.fig.nod = -.45 * (1 - k); })); wait(1.6).then(() => { if (K.look === STARE) { K.look = null; K.turn = 4; } });
}
const STARE = .0601;
async function run(first) {
  G.gen++; const gen = G.gen;
  for (;;) {
    const b = BLOCKS[S.b]; Object.assign(S, b.set); if (b.turn) S.turn = b.turn; if (TESTING) SEEN.blocks.push(S.b); save();
    const steps = b.s.map((s, i) => [s, i]).filter(([s]) => !s[2] || s[0] === "F" || IF[s[2]](S)), qs = b.q ? b.q.filter((q) => !q[2] || IF[q[2]](S)) : null, q = qs && qs.length ? qs : null; let lastPicks = 0;
    if (first) { quiet(); if (["room", "last", "look"].includes(b.sc) && AWAY.includes(S.b)) S.gone = 1; settle(b.sc); face(Room.FACE); for (const [s, i] of steps) if (i < S.i && s[0] === "F") await FX[s[1]](s[2], true); if (q && S.i >= b.s.length) S.i = Math.max(0, ...steps.filter(([s]) => s[0] !== "F").map(([, i]) => i), steps.length ? steps[steps.length - 1][1] : 0); if (S.i > 0) { const before = steps.filter(([s, i]) => i < S.i && s[0] !== "F").pop(); if (before) now = before[0][0] === "E" ? ["C", "\u201c" + nice(before[0][1]) + "\u201d"] : [before[0][0], fill(before[0][1])]; } first = false; await wait(.05); $("blk").classList.remove("on"); }
    else if (KIND[b.sc] !== VIEW.kind) { quiet(); if (b.sc === "key") Sound.play("door", .5); await veil(() => settle(b.sc)); }
    else if (VIEW.sc !== b.sc) { VIEW.sc = b.sc; if (KIND[b.sc] === "page") { K.on = 0; } panelAt(); }
    if (gen !== G.gen) return;
    for (let n = 0; n < steps.length; n++) {
      const [s, i] = steps[n]; if (i < S.i) continue; S.i = i; save();
      if (s[0] === "F") { busy = 1; await FX[s[1]](s[2], false); busy = 0; hurry = 1; if (gen !== G.gen) return; continue; }
      if (s[0] === "E") { await echo(s[1], s[3] || 1.8); if (gen !== G.gen) return; continue; }
      if (q && n === steps.length - 1) { panel({ say: s, do: b.do, picks: q }); lastPicks = 1; } else { panel({ say: s, cue: 1 }); await tapOn(); if (gen !== G.gen) return; }
    }
    let to = b.to; if (q) { if (!lastPicks) panel({ do: b.do, picks: q }); const e = await answer(); if (gen !== G.gen) return; to = q[e.i][1]; picks = null; $("replies").innerHTML = ""; $("do").textContent = ""; }
    to = resolve(to); if (to === "T0") return theEnd(); S.b = to; S.i = 0; save();
  }
}
/* blocks he is out of the room for */
const AWAY = ["LOOK", "not-Graham", "not-suitcase", "not-picture", "not-jug", "was-here", "LATER", "FOUND", "CAUGHT", "F0-found"];
function theEnd() { store.del(SAVE); S = null; G.on = false; live = false; showStart(false); }

/* ---------- the frame ---------- */
let raf = 0, lastT = 0;
function frame(t) {
  raf = requestAnimationFrame(frame); const real = clamp((t - lastT) / 1000 || .016, 0, .05); lastT = Math.max(lastT, t); if (!G.on) return; G.frame++; if (G.frame > 40 && !TESTING && VIEW.kind === "room") Room.pace(real);
  const total = real * G.speed * hurry, n = Math.max(1, Math.ceil(total / .034)); for (let i = 0; i < n; i++) { const dt = total / n; tick(dt); if (!frozen) Room.stepFig(dt); Room.frame(dt); }
  if (G.now - lastTouch > 20 && evt) { lastTouch = G.now; nudge(); }
  const T = G.now, k = VIEW.kind;
  if (k === "room" || k === "key") {
    SH.lit.value = buzzing && !frozen ? 1 - .13 * PT.vn(T * 9, 1, 3) * (.35 + .65 * PT.vn(T * 1.1, 2, 3)) : 1;
    if (KEYLOOK.on && !KEYLOOK.moved) { const a = T - KEYLOOK.t0; Room.look = { u: a < 4.5 ? Math.sin(a * 1.4) * .34 : 0, v: 0 }; }
    if (Room.FG.visible) Room.drawFig(); if (K.pencil) { const h = K.hand; if (Room.PC.visible && h) { Room.PC.position.set(K.fig.x + h[0] + .02, h[1] - Room.EH + .05, -K.fig.z + h[2] + .06); Room.PC.rotation.z = 2.5; Room.PC.renderOrder = Room.FG.children[0].renderOrder + .2; Room.PC.material.uniforms.g.value.set(1.0, .9, .8); } else K.pencil = 0; }
    if (SH.dim.value > .002 || !blank) { Room.draw(); blank = SH.dim.value <= .002; }
  } else if (k === "board" || k === "page") { if (k === "board" && !CL.day) CL.dim = hum ? .02 + .10 * PT.vn(T * 12, 4, 1) * PT.vn(T * 2.1, 5, 1) : 0; drawClose(); }
}
let blank = false;

/* ---------- fingers ---------- */
function onTap(e) {
  if (!G.on) return; if (KEYLOOK.on) { if (!KEYLOOK.far) nudge(); return; }
  if (evt) { if (mode === "touch") { send({ k: "touch", x: e.clientX, y: e.clientY }); return; } if (mode === "adv") { if (G.now - shownAt < .22) return; send({ k: "adv" }); return; } if (mode === "pick" && picks) { Sound.play("tap", .14, .6); nudge(); } return; }
  if (busy) hurry = 2.6;
}
function fingers() {
  const app = $("app"); document.addEventListener("pointerdown", () => { touchAt = lastTouch = G.now; }, true); app.addEventListener("click", onTap);
  app.addEventListener("pointerdown", (e) => { if (!KEYLOOK.on || e.target.closest("button")) return; KEYLOOK.drag = [e.pointerId, e.clientX, e.clientY, Room.look.u, Room.look.v]; KEYLOOK.far = 0; });
  app.addEventListener("pointermove", (e) => { const d = KEYLOOK.drag; if (!d || d[0] !== e.pointerId || !KEYLOOK.on) return; const dx = e.clientX - d[1], dy = e.clientY - d[2]; if (Math.hypot(dx, dy) > 8) { KEYLOOK.moved = 1; KEYLOOK.far = 1; lastTouch = G.now; } if (KEYLOOK.moved) Room.look = { u: clamp(d[3] + dx / L.w * 1.9, -1, 1), v: clamp(d[4] + dy / L.w * 1.9, -1, 1) }; });
  const up = () => { KEYLOOK.drag = null; }; app.addEventListener("pointerup", up); app.addEventListener("pointercancel", up);
  addEventListener("keydown", (e) => { const m = { ArrowLeft: .14, ArrowRight: -.14 }[e.key]; if (m && KEYLOOK.on) { KEYLOOK.moved = 1; Room.look = { u: clamp(Room.look.u + m, -1, 1), v: Room.look.v }; } else if ((e.key === "Enter" || e.key === " ") && evt && mode === "adv" && G.on && e.target === document.body) send({ k: "adv" }); });
}

/* ---------- start, pause, sound ---------- */
let live = false;
function showStart(saved) { G.on = false; Sound.hold(true); $("start").classList.remove("off"); $("tools").classList.add("off"); $("begin").classList.toggle("off", saved); $("continue").classList.toggle("off", !saved); $("restart").classList.toggle("off", !saved); }
function play() { $("start").classList.add("off"); $("tools").classList.remove("off"); Sound.start(); Sound.hold(false); G.on = true; lastT = performance.now(); lastTouch = G.now; }
function begin(state) { G.waits = []; G.tweens = []; evt = null; hurry = 1; busy = 0; frozen = false; KEYLOOK.on = 0; K.pencil = 0; $("echo").classList.add("off"); if (state) S = state; else newGame(); live = true; $("blk").classList.add("on"); play(); run(true).catch((e) => { console.error(TESTING ? e.stack || e : "stopped"); }); }
function tools() { $("sound").classList.toggle("mute", !soundOn); $("sound").setAttribute("aria-pressed", soundOn ? "true" : "false"); }
function boot() {
  const on = (id, fn) => $(id).addEventListener("click", (e) => { e.stopPropagation(); fn(); });
  on("begin", () => begin(null)); on("restart", () => begin(null)); on("continue", () => { if (live) return play(); const d = load(); begin(d); }); on("pause", () => { save(); showStart(true); }); on("sound", () => { soundOn = !soundOn; store.set(SAVE + "-sound", soundOn ? "on" : "off"); Sound.mute(!soundOn); Sound.start(); tools(); });
  Sound.mute(!soundOn); tools(); fingers(); settleSize(); addEventListener("resize", settleSize);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { save(); if (raf) cancelAnimationFrame(raf); raf = 0; } else if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }); addEventListener("pagehide", save);
  rehearse(); showStart(!!load()); raf = requestAnimationFrame(frame);
  /* the first pictures now; the rest between frames while the title is up */
  A.board(); for (let i = 0; i < 6; i++) A.num(i); const l = [...ORDER.map((n) => () => A.phone("num", n)), () => A.phone("prize"), () => A.page("1"), () => A.page("2"), () => A.desk(), () => A.crumbs(), () => A.page("0"), () => A.page("3"), () => A.page("4"), () => A.hand(), () => A.bare(), () => A.lay(), () => A.day(), () => A.hung(), ...[0, 1, 2, 3, 4, 5].map((i) => () => A.ring(i))];
  const go = () => { const f = l.shift(); if (!f) { document.body.classList.add("all"); Sound.prep(); return; } f(); setTimeout(go, TESTING ? 1 : 50); }; setTimeout(go, 60); document.body.classList.add("ready");
}
function settleSize() { measure(); if (TAGLIST.length) seat(); }
/* draw every sort of thing once behind the title, so that nothing has to be got ready while somebody is playing */
function rehearse() { VIEW.kind = "room"; K.fig = Room.fresh(); Room.show(true); for (const m of [Room.HP, Room.PC, Room.EG]) m.visible = true; SH.strip.value = .5; SH.beam.value.set(0, .5); Room.drawFig(); Room.draw(); K.on = 1; Room.draw(); K.on = 0; K.fig.z = 1.2; Room.drawFig(); Room.draw(); for (const m of [Room.HP, Room.PC, Room.EG]) m.visible = false; SH.strip.value = 0; SH.beam.value.set(0, 0); Room.show(false); Room.draw(); const g = Room.R.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); VIEW.kind = null; }
if (TESTING) window.__T = { get S() { return S; }, set seed(v) { seed = v | 0; }, get speed() { return G.speed; }, set speed(v) { G.speed = v; }, G, L, CL, K, Room, VIEW, BLOCKS, JUMP, IF, THINGS, SEEN, Sound, ART, ORDER, KEYLOOK, fresh, tags: () => TAGLIST, get waiting() { return evt ? mode : ""; }, get armed() { return !!picks && G.now >= armAt; }, get busy() { return busy; }, get frozen() { return frozen; }, get buzzing() { return buzzing; }, get lit() { return SH.lit.value; }, get zoomed() { return zoomed; },
  /* go to any block with any state */
  jump(b, st, i) { const s = Object.assign(fresh(), { turn: 1 }, st || {}, { b, i: i || 0 }); G.gen++; begin(s); } };
boot();

})().catch((e) => { console.error('stopped', e && e.stack); const s = document.getElementById('title'); if (s) s.textContent = 'This needs 3D graphics, which this browser has switched off.'; });
