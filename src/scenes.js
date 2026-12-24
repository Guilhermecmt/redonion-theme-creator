// The other backgrounds use the same colours: the base and the four of the waves.
function ramp(stops, k) {
    const at = clamp01(k) * (stops.length - 1), i = Math.min(stops.length - 2, at | 0);
    return mix(stops[i], stops[i + 1], at - i);
}
function wash(f) { // f(u, v): the colour of each point
    const im = empty(W, H);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const c = f((x + .5) / W, (y + .5) / H); im.d[i] = c[0]; im.d[i + 1] = c[1]; im.d[i + 2] = c[2]; im.d[i + 3] = 1; }
    return im;
}
function lit(p, im) { // the soft lights that are also behind the waves
    const glows = p.glows.map(g => ({ g, c: hex(g[4]) }));
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) for (const { g, c } of glows) {
        const e = Math.exp(-((((x + .5) / W - g[0]) / g[2]) ** 2 + (((y + .5) / H - g[1]) / g[3]) ** 2)) * g[5];
        for (let k = 0; k < 3; k++) im.d[i + k] = clamp01(im.d[i + k] + c[k] * e);
    }
    return im;
}
const layer = (im, draw, c, alpha = 1, s = 0) => { const m = mask(W, H, draw); return paint(im, s ? blurMask(m, s) : m, 0, 0, c, alpha); };
function skyline(rnd, rough) { // the height of a mountain range, 0 to 1
    let pts = [rnd(), rnd()], f = rough;
    for (let n = 0; n < 8; n++, f *= .52) { const next = []; for (let i = 0; i < pts.length - 1; i++) next.push(pts[i], (pts[i] + pts[i + 1]) / 2 + (rnd() - .5) * f); next.push(pts[pts.length - 1]); pts = next; }
    return x => { const a = x / W * (pts.length - 1), i = Math.min(pts.length - 2, a | 0); return pts[i] + (pts[i + 1] - pts[i]) * (a - i); };
}

const SCENERY = {
    gradient(p, base, [a, b, c], rnd) {
        const turn = (.15 + rnd() * .7) * Math.PI, dx = Math.cos(turn), dy = Math.sin(turn), far = (Math.abs(dx) + Math.abs(dy)) / 2;
        return wash((u, v) => ramp([base, a, b, c], ((u - .5) * dx + (v - .5) * dy) / far / 2 + .5));
    },
    stars(p, base, [, b, c, e], rnd) {
        const im = lit(p, wash((u, v) => base.map(q => q * (1.2 - .5 * v)))), some = [...Array(300)].map(() => [rnd() * W, rnd() * H, .5 + 1.2 * rnd() ** 3, .25 + .75 * rnd()]);
        layer(im, k => some.forEach(([x, y, r, o]) => { k.globalAlpha = o; disc(k, x, y, r); }), WHITE);
        const big = [...Array(9)].map(() => [rnd() * W, rnd() * H, 5 + 7 * rnd()]);
        layer(im, k => big.forEach(([x, y, r]) => disc(k, x, y, r * .7)), e, .8, 4);
        layer(im, k => big.forEach(([x, y, r]) => { stroke(k, 1.2, [[x - r, y], [x + r, y]]); stroke(k, 1.2, [[x, y - r], [x, y + r]]); disc(k, x, y, 2); }), WHITE, .95);
        const x = W * (.62 + .25 * rnd()), y = H * (.3 + .4 * rnd()), r = 46 + 26 * rnd(), tilt = -.5 + rnd() * .9;
        const ring = (k, from, to) => { k.lineWidth = r * .13; k.lineCap = 'butt'; k.beginPath(); k.ellipse(x, y, r * 1.75, r * .42, tilt, from, to); k.stroke(); };
        layer(im, k => ring(k, Math.PI, 2 * Math.PI), c, .75);
        layer(im, k => disc(k, x, y, r), b);
        layer(im, k => { disc(k, x, y, r); k.globalCompositeOperation = 'destination-out'; k.filter = 'none'; disc(k, x - r * .35, y - r * .35, r * 1.02); }, base, .72);
        return layer(im, k => ring(k, 0, Math.PI), c, .95);
    },
    mountains(p, base, [a, b, c, e], rnd) {
        const im = wash((u, v) => ramp([mix(base, a, .25), a, b, c], v / .72)), x = W * (.2 + .6 * rnd()), y = H * (.24 + .16 * rnd());
        layer(im, k => disc(k, x, y, 58), e, .55, 18); layer(im, k => disc(k, x, y, 40), mix(e, WHITE, .55), .95);
        for (let i = 0; i < 4; i++) {
            const h = skyline(rnd, 1.1 - .12 * i), top = .42 + .14 * i;
            layer(im, k => { const pts = [[0, H]]; for (let q = 0; q <= W; q += 2) pts.push([q, H * (top + .24 * (1 - h(q)) - .06)]); pts.push([W, H]); poly(k, pts); }, mix(mix(b, a, .35 + .2 * i), base, .30 + .2 * i));
        }
        return im;
    },
    retro(p, base, [a, b, c, e], rnd) {
        const line = Math.round(H * (.56 + .06 * rnd())), x = W * (.36 + .28 * rnd()), r = 128, im = wash((u, v) => (v * H < line ? ramp([base, mix(base, a, .75), b], v * H / line) : mix(base, a, .18 * (1 - (v * H - line) / (H - line)))));
        const dots = [...Array(70)].map(() => [rnd() * W, rnd() * line * .6, .5 + rnd() * .8]);
        layer(im, k => dots.forEach(d => disc(k, ...d)), WHITE, .7);
        const sun = k => { k.save(); k.beginPath(); k.rect(0, 0, W, line); k.clip(); disc(k, x, line - 34, r); cut(k, () => { for (let i = 0; i < 7; i++) k.fillRect(0, line - 12 - 19 * i, W, 9 - 1.2 * i); }); k.restore(); };
        layer(im, k => { k.beginPath(); k.rect(0, 0, W, line); k.clip(); disc(k, x, line - 34, r); }, b, .5, 20);
        const m = mask(W, H, sun), low = { w: W, h: H, d: m.d.slice() };
        for (let i = 0; i < low.d.length; i++) low.d[i] *= clamp01(((i / W | 0) - (line - 34 - r)) / (r + 34));
        paint(paint(im, m, 0, 0, mix(c, WHITE, .15)), low, 0, 0, b);
        const grid = k => {
            k.beginPath(); k.rect(0, line, W, H - line); k.clip();
            for (let i = -22; i <= 22; i++) stroke(k, 1.6, [[x + i * 13, line], [x + i * 110, H + 20]]);
            for (let i = 0; i < 13; i++) stroke(k, 1.1 + i * .12, [[0, line + (H - line) * (i / 12) ** 2.1], [W, line + (H - line) * (i / 12) ** 2.1]]);
        };
        layer(im, grid, e, .7, 4); return layer(im, grid, mix(e, WHITE, .2), .85);
    },
    shapes(p, base, colours, rnd) {
        const nx = 9, ny = 7, all = [base, ...colours], at = [], turn = rnd() * 6.28, k = context(W, H);
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) at.push([(i - .5 + (rnd() - .5) * .75) * W / (nx - 1), (j - .5 + (rnd() - .5) * .75) * H / (ny - 1)]);
        k.lineWidth = 1; k.lineJoin = 'round';
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            const q = j * (nx + 1) + i, four = [at[q], at[q + 1], at[q + nx + 2], at[q + nx + 1]], flip = rnd() < .5;
            for (const t of flip ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) {
                const pts = t.map(n => four[n]), x = (pts[0][0] + pts[1][0] + pts[2][0]) / 3 / W - .5, y = (pts[0][1] + pts[1][1] + pts[2][1]) / 3 / H - .5;
                k.fillStyle = k.strokeStyle = toHex(ramp(all, .5 + .62 * (x * Math.cos(turn) + y * Math.sin(turn)) + (rnd() - .5) * .22).map(v => v * (.72 + .36 * rnd()))); poly(k, pts); k.stroke();
            }
        }
        return fromPixels(k.getImageData(0, 0, W, H));
    },
    bokeh(p, base, colours, rnd) {
        const im = lit(p, wash((u, v) => base.map(q => q * (1.2 - .5 * v))));
        for (const [n, small, large, s, o] of [[5, 46, 92, 9, .34], [5, 24, 52, 2.4, .42], [6, 8, 22, 1, .55]]) for (const c of colours) {
            const some = [...Array(n)].map(() => [rnd() * W, rnd() * H, small + (large - small) * rnd(), .4 + .6 * rnd()]);
            layer(im, k => some.forEach(([x, y, r, f]) => { k.globalAlpha = f * .75; disc(k, x, y, r); k.globalAlpha = f; k.lineWidth = 1.5; k.beginPath(); k.arc(x, y, r - 1, 0, 7); k.stroke(); }), c, o, s);
        }
        return im;
    },
    buttons(p, base, colours, rnd) {
        const im = wash((u, v) => ramp([base, mix(base, colours[0], .45), mix(base, colours[1], .35)], (u + v) / 2)), turn = -.35 + rnd() * .7, dx = rnd() * 80, dy = rnd() * 80, start = rnd() * 6 | 0;
        const draw = {
            letter(k, l) { k.lineWidth = 4; k.beginPath(); k.arc(0, 0, 22, 0, 7); k.stroke(); k.font = font(27, 700, 'Rubik'); k.textAlign = 'center'; k.textBaseline = 'alphabetic'; k.fillText(l, 0, 9.6); },
            pad(k) { box(k, -8, -25, 8, 25, 4); box(k, -25, -8, 25, 8, 4); cut(k, () => disc(k, 0, 0, 4)); },
            pills(k) { box(k, -24, -5, -3, 5, 5); box(k, 3, -5, 24, 5, 5); }
        };
        const kinds = [['letter', 'A'], ['pad'], ['letter', 'B'], ['letter', 'X'], ['pills'], ['letter', 'Y']];
        colours.forEach((c, n) => layer(im, k => {
            k.translate(W / 2, H / 2); k.rotate(turn);
            for (let j = -6; j <= 6; j++) for (let i = -7; i <= 7; i++) {
                const q = ((i * 5 + j * 7 + start) % 24 + 24) % 24; if (q % 4 !== n) continue;
                k.save(); k.translate(i * 82 + (j & 1) * 41 + dx - 40, j * 74 + dy - 40); k.rotate(-turn * .4); draw[kinds[q % 6][0]](k, kinds[q % 6][1]); k.restore();
            }
        }, c, .5));
        return im;
    }
};

// ---------- tools for the landscapes ----------
const fade = (k, y0, a0, y1, a1) => { const g = k.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,255,255,${a0})`); g.addColorStop(1, `rgba(255,255,255,${a1})`); return g; };
const shine = (im, x, y, r, c, o = 1) => layer(im, k => { const g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, W, H); }, c, o);
const mist = (im, y0, y1, c, o) => layer(im, k => { k.fillStyle = fade(k, y0, 0, y1, 1); k.fillRect(0, y0, W, y1 - y0); k.fillStyle = '#fff'; k.fillRect(0, y1, W, H - y1); }, c, o);
const sky = (stops, end = 1) => wash((u, v) => ramp(stops, v / end));
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
function starry(im, rnd, n, end, o = .8) { const all = many(n, () => [rnd() * W, rnd() * H * end, .4 + 1.1 * rnd() ** 3, .3 + .7 * rnd()]); return layer(im, k => all.forEach(([x, y, r, a]) => { k.globalAlpha = a; disc(k, x, y, r); }), WHITE, o); }
function land(im, c, rnd, top, tall, rough) { const h = skyline(rnd, rough); layer(im, k => { const p = [[0, H]]; for (let x = 0; x <= W; x += 3) p.push([x, H * top - tall * (h(x) - .5)]); p.push([W, H]); poly(k, p); }, c); return x => H * top - tall * (h(x) - .5); }
function pine(k, x, y, h) {
    const n = 6 + (h / 60 | 0), side = s => many(n, i => { const yy = y - h + h * .94 * (i + 1) / n, w = h * .2 * ((i + 1) / n) ** .9; return [[x + s * w, yy + h * .012], [x + s * w * .5, yy - h * .015]]; }).flat();
    poly(k, [[x, y - h], ...side(1), ...side(-1).reverse()]); k.fillRect(x - h * .018, y - h * .08, h * .036, h * .1);
}
function palm(k, x, y, h, lean) {
    const tx = x + lean, ty = y - h; k.lineCap = 'round';
    for (let i = 0; i < 24; i++) { const a = i / 24, b = (i + 1) / 24, q = t => [x + lean * t * t, y - h * t]; stroke(k, h * (.052 - .026 * a), [q(a), q(b)]); }
    for (const [a, l] of [[-2.9, .42], [-2.45, .46], [-1.95, .4], [-1.3, .4], [-.75, .46], [-.25, .44], [.2, .34], [2.95, .33]]) {
        const ex = tx + Math.cos(a) * h * l, ey = ty + Math.sin(a) * h * l * .55 + h * .13, mx = tx + Math.cos(a) * h * l * .55, my = ty + Math.sin(a) * h * l * .95 - h * .03;
        k.beginPath(); k.moveTo(tx, ty); k.quadraticCurveTo(mx, my - h * .02, ex, ey); k.quadraticCurveTo(mx, my + h * .085, tx, ty + h * .012); k.fill();
    }
    disc(k, tx - h * .02, ty + h * .03, h * .02); disc(k, tx + h * .022, ty + h * .032, h * .02);
}
function cactus(k, x, y, h) { k.lineCap = 'round'; const w = h * .15; stroke(k, w, [[x, y + 4], [x, y - h + w / 2]]); for (const [s, a, b] of [[-1, .42, .74], [1, .3, .62]]) { stroke(k, w * .72, [[x, y - h * a], [x + s * h * .24, y - h * a]]); stroke(k, w * .72, [[x + s * h * .24, y - h * a], [x + s * h * .24, y - h * b]]); } }
const bird = (k, x, y, s) => { k.lineWidth = s * .16; k.beginPath(); k.moveTo(x - s, y - s * .2); k.quadraticCurveTo(x - s * .5, y - s * .6, x, y); k.quadraticCurveTo(x + s * .5, y - s * .6, x + s, y - s * .2); k.stroke(); };
function mirror(im, line, f, wave = .05, c = null, o = 0) { // still water, or a wet street
    for (let y = line; y < H; y++) { const from = Math.max(0, Math.round(line - 1 - (y - line) * 1.25)), push = Math.sin(y * 1.1) * (y - line) * wave; for (let x = 0; x < W; x++) { const a = (y * W + x) * 4, b = (from * W + clamp(Math.round(x + push), 0, W - 1)) * 4; for (let q = 0; q < 3; q++) { const v = im.d[b + q] * f; im.d[a + q] = c ? v + (c[q] - v) * o : v; } } }
    return im;
}
function cloudy(rnd) { // soft noise, 0 to 1
    const n = 64, g = many(n * n, () => rnd()), at = (x, y) => g[(y & 63) * n + (x & 63)], one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); return (at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q; };
    return (x, y) => one(x, y) * .55 + one(x * 2.1 + 9, y * 2.1 + 4) * .28 + one(x * 4.3 + 3, y * 4.3 + 7) * .17;
}
const lamp = (im, draw, c, s = 5, o = .9) => { layer(im, draw, c, o, s); return layer(im, draw, mix(c, WHITE, .35)); }; // neon

Object.assign(SCENERY, {
    forest(p, base, [a, b, c, e], rnd) {
        const im = sky([a, mix(a, b, .55), b], .85), x = W * (.45 + .4 * rnd());
        shine(im, x, 40, 330, e, .75);
        layer(im, k => { for (let i = 0; i < 7; i++) { const t = -260 + 85 * i + rnd() * 40, w = 14 + 26 * rnd(); k.fillStyle = fade(k, 0, .55, H * .85, 0); poly(k, [[x - 4, -10], [x + 4, -10], [x + t + w, H], [x + t - w, H]]); } }, e, .38, 5);
        for (let i = 0; i < 5; i++) {
            const y = H * (.6 + .11 * i), h = 90 + 48 * i, gap = 22 + 13 * i, trees = []; for (let q = -20; q < W + 30; q += gap * (.6 + .8 * rnd())) trees.push([q, y + 14 * rnd(), h * (.65 + .55 * rnd())]);
            layer(im, k => { trees.forEach(t => pine(k, ...t)); k.fillRect(0, y + 4, W, H); }, i < 4 ? mix(mix(b, c, .3 + .2 * i), base, .12 * i) : base);
            if (i < 4) mist(im, y - h * .35, y + 40, mix(b, a, .25), .34 - .05 * i);
        }
        const flies = many(16, () => [rnd() * W, H * (.5 + .45 * rnd()), 1 + rnd()]); layer(im, k => flies.forEach(([q, y, r]) => disc(k, q, y, r * 3)), e, .7, 3); return layer(im, k => flies.forEach(f => disc(k, ...f)), mix(e, WHITE, .4));
    },
    northern(p, base, [a, b, c, e], rnd) {
        const im = starry(sky([base, mix(base, a, .7), a], .9), rnd, 220, .75), n = cloudy(rnd), f = many(3, i => [rnd() * 6, .5 + rnd() * .5, .42 + .1 * i - .04 * rnd(), .07 + .05 * rnd(), [b, e, c][i], [c, b, c][i]]);
        for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j += 4) { const u = x / W, v = y / H;
            for (const [ph, q, at, amp, low, high] of f) {
                const edge = at + amp * Math.sin(6.28 * q * u + ph) + amp * .45 * Math.sin(6.28 * q * 2.7 * u + ph * 2), d = edge - v; if (d < -.03) continue;
                const rays = .35 + 1.1 * n(u * 26 + ph * 5, v * .9 + ph), s = (d < 0 ? 1 + d / .03 : Math.exp(-d * 5.2)) * rays * .62, hue = clamp01(d * 3.2);
                for (let z = 0; z < 3; z++) im.d[j + z] = clamp01(im.d[j + z] + (low[z] + (high[z] - low[z]) * hue) * s);
            } }
        land(im, mix(mix(base, a, .7), e, .12), rnd, .76, 90, .8); const top = land(im, mix(base, a, .35), rnd, .86, 50, .6), trees = many(34, () => { const x = rnd() * W; return [x, top(x) + 6, 26 + 58 * rnd() ** 1.6]; });
        return layer(im, k => trees.forEach(t => pine(k, ...t)), mix(base, BLACK, .35));
    },
    underwater(p, base, [a, b, c, e], rnd) {
        const im = sky([mix(e, a, .35), a, b, base]), x = W * (.3 + .4 * rnd()); shine(im, x, -30, 340, e, .8);
        layer(im, k => { for (let i = 0; i < 9; i++) { const t = -420 + 100 * i + 50 * rnd(), w = 12 + 30 * rnd(); k.fillStyle = fade(k, 0, .7, H * .8, 0); poly(k, [[x + t * .3 - 8, -10], [x + t * .3 + 8, -10], [x + t + w, H], [x + t - w, H]]); } }, e, .3, 6);
        const fish = (k, q, y, s, d) => { k.beginPath(); k.ellipse(q, y, s, s * .42, 0, 0, 7); k.fill(); poly(k, [[q - d * s * .8, y], [q - d * s * 1.5, y - s * .45], [q - d * s * 1.5, y + s * .45]]); };
        const cx = W * (.55 + .3 * rnd()), cy = H * (.3 + .15 * rnd()), dir = rnd() < .5 ? -1 : 1, school = many(22, () => [cx + (rnd() - .5) * 230, cy + (rnd() - .5) * 110, 5 + 6 * rnd()]); layer(im, k => school.forEach(([q, y, s]) => fish(k, q, y, s, dir)), mix(b, base, .55), .85);
        for (const [q, y, s] of many(3, i => [W * (.12 + .3 * i + .1 * rnd()), H * (.3 + .3 * rnd()), 20 + 16 * rnd()])) {
            const body = k => { k.beginPath(); k.arc(q, y, s, Math.PI, 0); k.quadraticCurveTo(q + s * .6, y + s * .32, q, y + s * .12); k.quadraticCurveTo(q - s * .6, y + s * .32, q - s, y); k.fill(); }, arms = k => { for (let i = -3; i <= 3; i++) { k.lineWidth = s * .07; k.beginPath(); k.moveTo(q + i * s * .24, y + s * .1); k.bezierCurveTo(q + i * s * .24 + 10, y + s, q + i * s * .3 - 12, y + s * 1.5, q + i * s * .26, y + s * (2.2 + (i & 1) * .4)); k.stroke(); } };
            layer(im, body, c, .55, 7); layer(im, body, mix(c, WHITE, .25), .72); layer(im, arms, mix(c, WHITE, .3), .5);
        }
        land(im, mix(b, base, .6), rnd, .9, 60, .7); const weed = many(20, () => [rnd() * W, 50 + 110 * rnd(), 5 + 6 * rnd(), rnd() * 6]);
        layer(im, k => weed.forEach(([q, h, w, s]) => many(16, i => { const t = i / 16; stroke(k, w * (1 - t * .8), [[q + Math.sin(t * 5 + s) * 12 * t, H - h * t], [q + Math.sin((t + .07) * 5 + s) * 12 * (t + .07), H - h * (t + .07)]]); })), mix(base, BLACK, .2));
        const reef = many(5, () => [rnd() * W, 18 + 22 * rnd()]), grow = (k, q, y, l, t, w) => { if (l < 5) return; const x2 = q + Math.cos(t) * l, y2 = y + Math.sin(t) * l; stroke(k, w, [[q, y], [x2, y2]]); grow(k, x2, y2, l * .76, t - .45, w * .78); grow(k, x2, y2, l * .72, t + .42, w * .78); }; layer(im, k => reef.forEach(([q, l]) => grow(k, q, H + 4, l, -1.57, 6)), mix(c, base, .42));
        const air = many(34, () => [rnd() * W, rnd() * H, 1.5 + 6 * rnd() ** 2]); return layer(im, k => air.forEach(([q, y, r]) => { k.lineWidth = 1.2; k.beginPath(); k.arc(q, y, r, 0, 7); k.stroke(); disc(k, q - r * .35, y - r * .35, r * .22); }), mix(e, WHITE, .5), .55);
    },
    beach(p, base, [a, b, c, e], rnd) {
        const line = Math.round(H * .63), im = sky([a, mix(a, b, .5), b, c], line / H), x = W * (.4 + .25 * rnd()); shine(im, x, line - 10, 300, e, .7); layer(im, k => { k.rect(0, 0, W, line); k.clip(); disc(k, x, line - 26, 62); }, e);
        const bars = many(9, () => [rnd() * W, line * (.12 + .6 * rnd()), 60 + 120 * rnd(), 3 + 6 * rnd()]); layer(im, k => bars.forEach(([q, y, w, h]) => box(k, q - w, y, q + w, y + h, h / 2)), mix(b, e, .3), .3, 3);
        layer(im, k => { k.beginPath(); k.moveTo(W * .7, line); k.quadraticCurveTo(W * .84, line - 46, W + 10, line - 30); k.lineTo(W + 10, line); k.fill(); }, mix(a, b, .35));
        for (let y = line; y < H; y++) for (let q = 0; q < W; q++) { const s = ramp([mix(b, a, .35), mix(a, base, .35), mix(a, base, .75)], (y - line) / (H - line)); for (let z = 0; z < 3; z++) im.d[(y * W + q) * 4 + z] = s[z]; }
        const glint = many(70, i => { const t = (i + rnd()) / 70; return [x + (rnd() - .5) * (90 + 190 * t), line + 3 + (H - line) * t * .8, (8 + 40 * rnd()) * (.4 + t), 1.4 + 2 * t]; }); layer(im, k => glint.forEach(([q, y, w, h]) => box(k, q - w / 2, y, q + w / 2, y + h, 1)), mix(e, c, .3), .8);
        layer(im, k => { k.beginPath(); k.moveTo(-5, H * .93); k.bezierCurveTo(W * .25, H * .85, W * .5, H * .99, W + 5, H * .9); k.lineTo(W + 5, H + 5); k.lineTo(-5, H + 5); k.fill(); }, mix(base, BLACK, .1));
        const flip = rnd() < .5; layer(im, k => { if (flip) { k.translate(W, 0); k.scale(-1, 1); } palm(k, 560, H * .95, 330, -70); palm(k, 610, H * .97, 240, 24); palm(k, 30, H * .96, 210, 44); }, base); const flock = many(5, () => [W * .3 + rnd() * 200, 70 + 90 * rnd(), 6 + 5 * rnd()]); return layer(im, k => flock.forEach(q => bird(k, ...q)), base, .8);
    },
    peaks(p, base, [a, b, c, e], rnd) {
        const line = Math.round(H * .77), im = starry(sky([a, mix(a, b, .5), b], .7), rnd, 90, .35, .6), mx = W * (.15 + .7 * rnd()); shine(im, mx, 74, 150, e, .5); layer(im, k => disc(k, mx, 74, 24), e);
        const mount = (x, y, w, h, far) => {
            const jag = many(7, i => [x - w * .5 + w * i / 6, 0]), rock = mix(c, b, far), dark = mix(mix(c, base, .55), b, far), snow = mix(e, b, far * .7), shade = mix(mix(e, c, .5), b, far * .7), side = (s, n, top) => many(n, i => { const t = (i + 1) / n * top; return [x + s * w * .5 * t * (1 + .1 * (rnd() - .5)), y - h + h * t + (rnd() - .5) * h * .03]; });
            const l = [...side(-1, 9, .92), [x - w * .5, y]], r = [...side(1, 9, .92), [x + w * .5, y]], spine = many(6, i => [x + (i & 1 ? 1 : -1) * w * .03 * (i / 3) + w * .02 * i, y - h + h * (i + 1) / 6]);
            layer(im, k => poly(k, [[x, y - h], ...l, ...spine.slice().reverse()]), rock); layer(im, k => poly(k, [[x, y - h], ...r, ...spine.slice().reverse()]), dark);
            const cap = (s, edge) => k => { const pts = [[x, y - h], ...edge.slice(0, 4)], end = edge[3], z = 5; for (let i = 1; i < z; i++) pts.push([end[0] + (x + w * .04 - end[0]) * i / z, end[1] + (i & 1 ? -h * .1 : h * .05) + h * .02 * i]); pts.push([x + w * .04, y - h * .58], ...spine.slice(0, 2).reverse()); poly(k, pts); };
            layer(im, cap(-1, l), snow); layer(im, cap(1, r), shade); return jag;
        };
        for (const i of [0, 1, 2, 3]) mount(W * (.05 + .3 * i + .08 * rnd()), line, 330, 170 + 70 * rnd(), .55); mist(im, line - 120, line, mix(b, a, .15), .4);
        mount(W * (.2 + .1 * rnd()), line, 400, 250, 0); mount(W * (.74 + .1 * rnd()), line, 460, 215 + 60 * rnd(), .08); mist(im, line - 60, line + 10, b, .35);
        const trees = many(70, () => [rnd() * W, line + 2, 16 + 30 * rnd()]); layer(im, k => trees.forEach(t => pine(k, ...t)), mix(base, c, .15));
        mirror(im, line, .72, .06, a, .25); return layer(im, k => { for (let i = 0; i < 9; i++) box(k, rnd() * W - 80, line + 6 + 11 * i, rnd() * W + 60, line + 7 + 11 * i, .5); }, e, .16);
    },
    sakura(p, base, [a, b, c, e], rnd) {
        const im = sky([a, mix(a, b, .6), mix(b, e, .3)], .85), x = W * (.36 + .16 * rnd()); layer(im, k => disc(k, x, 210, 104), c, .9); layer(im, k => disc(k, x, 210, 104), c, .4, 16);
        layer(im, k => poly(k, [[W * .3, H * .74], [W * .53, H * .4], [W * .555, H * .41], [W * .58, H * .395], [W * .61, H * .4], [W * .86, H * .74]]), mix(a, b, .28)); layer(im, k => poly(k, [[W * .53, H * .4], [W * .555, H * .41], [W * .58, H * .395], [W * .61, H * .4], [W * .672, H * .485], [W * .64, H * .47], [W * .615, H * .505], [W * .58, H * .465], [W * .55, H * .51], [W * .52, H * .47], [W * .476, H * .48]]), mix(e, WHITE, .4), .9);
        mist(im, H * .5, H * .76, mix(b, e, .4), .45); land(im, mix(a, base, .35), rnd, .8, 46, .7); land(im, mix(a, base, .72), rnd, .9, 36, .6);
        const gx = W * .2, gy = H * .92; layer(im, k => { k.lineCap = 'butt'; stroke(k, 11, [[gx - 48, gy], [gx - 42, gy - 118]]); stroke(k, 11, [[gx + 48, gy], [gx + 42, gy - 118]]); stroke(k, 8, [[gx - 56, gy - 90], [gx + 56, gy - 90]]); k.lineWidth = 13; k.beginPath(); k.moveTo(gx - 76, gy - 128); k.quadraticCurveTo(gx, gy - 114, gx + 76, gy - 128); k.stroke(); k.fillRect(gx - 5, gy - 118, 10, 30); }, mix(c, base, .5));
        const tips = [], branch = (k, q, y, l, t, w) => { if (w < 1.2) { tips.push([q, y]); return; } const x2 = q + Math.cos(t) * l, y2 = y + Math.sin(t) * l; stroke(k, w, [[q, y], [x2, y2]]); if (w < 6) tips.push([x2, y2]); branch(k, x2, y2, l * (.8 + .12 * rnd()), t + (rnd() - .5) * .5, w * .76); if (rnd() < .85) branch(k, x2, y2, l * .72, t + (rnd() < .5 ? -1 : 1) * (.45 + .4 * rnd()), w * .6); };
        layer(im, k => { branch(k, W + 10, 40, 74, 2.95, 15); branch(k, W + 10, 200, 56, 3.35, 10); }, base);
        const bloom = tips.flatMap(([q, y]) => many(4, () => [q + (rnd() - .5) * 34, y + (rnd() - .5) * 28, 4 + 7 * rnd()])), flower = (k, q, y, r, t) => { for (let i = 0; i < 5; i++) disc(k, q + Math.cos(t + i * 1.257) * r * .6, y + Math.sin(t + i * 1.257) * r * .6, r * .48); };
        layer(im, k => bloom.forEach(([q, y, r], i) => i % 2 || flower(k, q, y + 2, r, i)), mix(e, c, .45)); layer(im, k => bloom.forEach(([q, y, r], i) => i % 2 && flower(k, q, y, r, i)), mix(e, WHITE, .2));
        const petals = many(46, () => [rnd() * W, rnd() * H, 2.4 + 3.4 * rnd(), rnd() * 6]); return layer(im, k => petals.forEach(([q, y, r, t]) => { k.beginPath(); k.ellipse(q, y, r, r * .5, t, 0, 7); k.fill(); }), mix(e, WHITE, .15), .85);
    },
    volcano(p, base, [a, b, c, e], rnd) {
        const im = starry(sky([base, a, mix(a, b, .8)], .8), rnd, 60, .3, .4), x = W * (.52 + .2 * rnd()), top = H * .36; shine(im, x, top, 270, c, .85);
        const ash = many(26, i => { const t = i / 26; return [x + (rnd() - .35) * 190 * t - 60 * t, top - 170 * t, 18 + 46 * t]; }); layer(im, k => ash.forEach(q => disc(k, ...q)), mix(a, base, .3), .85, 7); layer(im, k => ash.slice(0, 12).forEach(([q, y, r]) => disc(k, q + r * .2, y + r * .45, r * .6)), c, .5, 9);
        const h = skyline(rnd, .5); layer(im, k => { const l = [], r = []; for (let i = 0; i <= 40; i++) { const t = i / 40, w = 34 + 300 * t ** 1.45, y = top + (H * .84 - top) * t; l.push([x - w + 8 * (h(i * 15) - .5), y]); r.push([x + w + 8 * (h(W - i * 15) - .5), y]); } poly(k, [[x - 14, top + 9], [x + 12, top + 7], ...r, ...l.reverse()]); }, mix(base, a, .28));
        const flow = many(5, i => { let q = x + (i - 2) * 11, d = (i - 2) * 1.5, pts = [[q, top + 6]]; for (let y = top + 6; y < H * (.6 + .25 * rnd()); y += 9) { d += (rnd() - .5) * 5; d *= .9; q += d + (i - 2) * 1.2; pts.push([q, y]); } return pts; }), lava = k => flow.forEach((f, i) => stroke(k, i === 2 ? 7 : 4, f)); layer(im, lava, c, .95, 8); layer(im, lava, c); layer(im, k => flow.forEach(f => stroke(k, 1.8, f)), e);
        const spray = many(60, () => { const t = -1.57 + (rnd() - .5) * 1.5, d = 20 + 120 * rnd() ** 1.4; return [x + Math.cos(t) * d, top + Math.sin(t) * d, .8 + 2 * rnd()]; }); layer(im, k => spray.forEach(([q, y, r]) => disc(k, q, y, r * 2.4)), c, .8, 3); layer(im, k => spray.forEach(q => disc(k, ...q)), e);
        land(im, mix(base, a, .5), rnd, .82, 60, 1); const river = k => { k.beginPath(); k.moveTo(x - 40, H * .84); k.bezierCurveTo(x - 160, H * .9, x + 60, H * .92, x - 120, H + 5); k.lineTo(x + 20, H + 5); k.bezierCurveTo(x + 130, H * .92, x - 60, H * .9, x - 16, H * .84); k.fill(); }; layer(im, river, c, .9, 10); layer(im, river, mix(c, e, .35)); land(im, mix(base, BLACK, .2), rnd, .97, 60, 1.2);
        const ember = many(40, () => [rnd() * W, rnd() * H, .7 + 1.3 * rnd()]); return layer(im, k => ember.forEach(q => disc(k, ...q)), e, .7);
    },
    western(p, base, [a, b, c, e], rnd) {
        const im = sky([a, mix(a, b, .55), b, c], .72), x = W * (.4 + .28 * rnd()), line = H * .72; shine(im, x, line - 70, 330, e, .7); layer(im, k => disc(k, x, line - 74, 66), e);
        const cloud = many(10, () => [rnd() * W, line * (.1 + .6 * rnd()), 50 + 110 * rnd(), 3 + 5 * rnd()]); layer(im, k => cloud.forEach(([q, y, w, h]) => box(k, q - w, y, q + w, y + h, h / 2)), mix(b, e, .4), .3, 2);
        const mesa = (k, q, w, h, y) => { const s = many(5, () => rnd() * 8); poly(k, [[q - w * .72, y], [q - w * .56, y - h * .42], [q - w * .5, y - h * .46], [q - w * .46, y - h + s[0]], [q - w * .2, y - h - s[1] * .4], [q + w * .08, y - h + s[2] * .5], [q + w * .44, y - h + s[3]], [q + w * .5, y - h * .5], [q + w * .56, y - h * .44], [q + w * .74, y]]); };
        layer(im, k => { for (let i = 0; i < 5; i++) mesa(k, W * (.02 + .24 * i + .06 * rnd()), 70 + 70 * rnd(), 60 + 60 * rnd(), line + 4); }, mix(b, a, .35)); mist(im, line - 70, line, mix(c, b, .4), .35);
        const near = [[W * (.1 + .08 * rnd()), 150, 170], [W * .9, 130, 200], [W * (.74 + .04 * rnd()), 44, 140]]; layer(im, k => near.forEach(([q, w, h]) => mesa(k, q, w, h, line + 16)), mix(b, base, .55)); layer(im, k => near.forEach(([q, w, h]) => { for (let i = 0; i < 4; i++) k.fillRect(q - w * .42, line + 16 - h * (.9 - .13 * i), w * .84, 3); }), base, .35);
        layer(im, k => { k.fillStyle = '#fff'; k.fillRect(0, line + 6, W, H); }, mix(b, base, .45)); mist(im, line + 6, H, base, .75); const road = many(40, () => [rnd() * W, line + 14 + rnd() * 120, 4 + 22 * rnd()]); layer(im, k => road.forEach(([q, y, w]) => box(k, q, y, q + w, y + 1.6, .8)), c, .35);
        const wx = W * (.3 + .1 * rnd()), wy = line + 26; layer(im, k => { k.lineCap = 'butt'; stroke(k, 2.4, [[wx - 16, wy], [wx - 4, wy - 96]]); stroke(k, 2.4, [[wx + 16, wy], [wx + 4, wy - 96]]); for (let i = 0; i < 4; i++) { const t = i / 4, w = 16 - 12 * t; stroke(k, 1.6, [[wx - w, wy - 96 * t], [wx + w - 3, wy - 96 * (t + .25)]]); stroke(k, 1.6, [[wx + w, wy - 96 * t], [wx - w + 3, wy - 96 * (t + .25)]]); } for (let i = 0; i < 12; i++) { const t = i * .5236, q = [Math.cos(t), Math.sin(t)]; poly(k, [[wx + q[0] * 6, wy - 100 + q[1] * 6], [wx + q[0] * 24 - q[1] * 4, wy - 100 + q[1] * 24 + q[0] * 4], [wx + q[0] * 24 + q[1] * 3, wy - 100 + q[1] * 24 - q[0] * 3]]); } poly(k, [[wx + 4, wy - 101], [wx + 34, wy - 110], [wx + 34, wy - 92]]); }, base);
        const plants = [[W * .06, H * .97, 150], [W * .93, H * .99, 190], [W * (.66 + .06 * rnd()), H * .86, 64], [W * (.48 + .05 * rnd()), H * .8, 34], [W * .8, H * .82, 44]]; layer(im, k => { plants.forEach(q => cactus(k, ...q)); k.fillRect(0, H * .985, W, 20); for (let i = 0; i < 26; i++) { const q = rnd() * W; for (let j = -2; j <= 2; j++) stroke(k, 1.4, [[q, H], [q + j * 5, H - 12 - 8 * rnd()]]); } }, mix(base, BLACK, .15));
        const sky2 = many(3, () => [x + (rnd() - .5) * 260, 60 + 80 * rnd(), 9 + 5 * rnd()]); return layer(im, k => sky2.forEach(q => bird(k, ...q)), base);
    },
    pyramids(p, base, [a, b, c, e], rnd) {
        const line = H * .74, im = starry(sky([a, mix(a, b, .5), b], .8), rnd, 150, .5, .8), x = W * (.2 + .14 * rnd()); shine(im, x, 116, 190, e, .5); layer(im, k => disc(k, x, 116, 36), e);
        const one = (q, w, h, far) => { const top = [q, line - h], in_ = q + w * .16; layer(im, k => poly(k, [top, [q - w / 2, line + 8], [in_, line + 14]]), mix(c, b, far)); layer(im, k => poly(k, [top, [in_, line + 14], [q + w / 2, line + 8]]), mix(mix(c, base, .62), b, far)); layer(im, k => { k.beginPath(); k.moveTo(...top); k.lineTo(q - w / 2, line + 8); k.lineTo(q + w / 2, line + 8); k.clip(); for (let y = line - h; y < line + 12; y += 8) k.fillRect(q - w / 2, y, w, 1.6); }, base, .22 * (1 - far)); };
        one(W * .93, 210, 120, .5); one(W * (.38 + .05 * rnd()), 250, 150, .35); one(W * (.68 + .04 * rnd()), 400, 250, 0); mist(im, line - 60, line + 12, mix(b, c, .5), .4);
        for (const [t, k2, m] of [[.79, .25, 50], [.87, .5, 60], [.97, .8, 50]]) { const ph = rnd() * 6, f = y => q => H * y + m * .5 * Math.sin(q / 130 + ph) + m * .2 * Math.sin(q / 57 + ph * 2), top = f(t); layer(im, k => { const l = [[0, H]]; for (let q = 0; q <= W; q += 4) l.push([q, top(q)]); poly(k, [...l, [W, H]]); }, mix(c, base, k2)); layer(im, k => { const l = []; for (let q = 0; q <= W; q += 4) l.push([q, top(q) + 1]); stroke(k, 1.6, l); }, e, .35); }
        const camel = (k, q, y, s) => { k.beginPath(); k.ellipse(q, y - s * .62, s * .42, s * .2, 0, 0, 7); k.fill(); k.beginPath(); k.ellipse(q, y - s * .84, s * .17, s * .17, 0, 0, 7); k.fill(); for (const l of [-.32, -.22, .22, .32]) stroke(k, s * .07, [[q + l * s, y - s * .55], [q + l * s, y]]); k.lineWidth = s * .11; k.beginPath(); k.moveTo(q + s * .36, y - s * .62); k.quadraticCurveTo(q + s * .56, y - s * .5, q + s * .6, y - s * .98); k.stroke(); k.beginPath(); k.ellipse(q + s * .69, y - s * 1, s * .13, s * .07, .2, 0, 7); k.fill(); stroke(k, s * .03, [[q - s * .4, y - s * .62], [q - s * .48, y - s * .36]]); };
        const cx = W * (.12 + .1 * rnd()); return layer(im, k => { for (let i = 0; i < 4; i++) camel(k, cx + 52 * i, H * .845 + 3 * Math.sin(i * 2), 34); }, mix(base, BLACK, .2));
    },
    cyberpunk(p, base, [a, b, c, e], rnd) {
        const line = Math.round(H * .8), im = sky([base, a, mix(a, b, .75)], line / H), hx = W * (.35 + .35 * rnd()); shine(im, hx, line - 120, 360, b, .7);
        layer(im, k => { k.lineWidth = 3; for (const r of [64, 74]) { k.beginPath(); k.arc(hx, 150, r, 0, 7); k.stroke(); } disc(k, hx, 150, 50); cut(k, () => { for (let i = 0; i < 8; i++) k.fillRect(0, 108 + 12 * i, W, 4); }); }, c, .55, 1);
        for (let i = 0; i < 3; i++) {
            const all = []; for (let q = -30; q < W; ) { const w = 34 + 52 * rnd() + 10 * i, h = (250 - 46 * i) * (.45 + .75 * rnd()) + (rnd() < .15 ? 70 : 0); all.push([q, w, h, rnd()]); q += w + (i === 2 ? 26 * rnd() : 2); }
            const body = [mix(a, b, .38), mix(a, base, .45), mix(base, BLACK, .2)][i];
            layer(im, k => all.forEach(([q, w, h, s]) => { k.fillRect(q, line - h, w, h); if (s < .5) k.fillRect(q + w * .2, line - h - 14, w * .5, 15); if (s > .35) k.fillRect(q + w * .45, line - h - 46 * s, 2.4, 48); if (s > .8) poly(k, [[q, line - h + 1], [q + w, line - h - 30], [q + w, line - h + 1]]); }), body);
            if (i) for (const [col, odds] of [[e, .13], [c, .1], [mix(e, WHITE, .6), .06]]) layer(im, k => all.forEach(([q, w, h]) => { for (let y = line - h + 9; y < line - 6; y += 9) for (let z = q + 5; z < q + w - 6; z += 8) if (rnd() < odds) k.fillRect(z, y, 4, 4.5); }), col, i === 1 ? .6 : .85);
            layer(im, k => all.forEach(([q, w, h, s]) => { if (s > .35) disc(k, q + w * .45 + 1, line - h - 46 * s, 2.2); }), c); mist(im, line - 130, line, mix(b, a, .4), .3 - .1 * i);
            if (i) many(4, n => { const [q, w, h] = all[Math.floor(rnd() * all.length)], x = q + (rnd() < .5 ? 2 : w - 18), y = line - h * (.55 + .35 * rnd()), t = 44 + 40 * rnd(); lamp(im, k => { k.lineWidth = 2; k.beginPath(); k.roundRect(x, y, 16, t, 2); k.stroke(); for (let v = y + 7; v < y + t - 8; v += 12) { const f = rnd(); stroke(k, 1.8, [[x + 4, v], [x + 12, v]]); if (f < .7) stroke(k, 1.8, [[x + 8, v], [x + 8, v + 6]]); if (f > .3) stroke(k, 1.8, [[x + 4, v + 6], [x + 12, v + 6]]); } }, n & 1 ? c : e, 5); });
        }
        const cars = many(5, () => [rnd() * W, 70 + 170 * rnd(), 40 + 70 * rnd()]); cars.forEach(([q, y, l], i) => lamp(im, k => { k.lineCap = 'round'; stroke(k, 2, [[q, y], [q + l, y - l * .06]]); disc(k, q, y, 2.6); }, i & 1 ? e : c, 3, .8));
        mirror(im, line, .75, .16, base, .3); layer(im, k => k.fillRect(0, line - 1, W, 2.5), e, .5, 1); const rain = many(120, () => [rnd() * W, rnd() * H, 8 + 16 * rnd()]); return layer(im, k => rain.forEach(([q, y, l]) => stroke(k, .9, [[q, y], [q - l * .16, y + l]])), mix(e, WHITE, .5), .28);
    },
    code(p, base, [a, b, c, e], rnd) {
        const im = sky([base, mix(base, a, .3), base]), cols = many(45, i => ({ x: i * 14.4, y: rnd() * H * 1.3, n: 10 + (rnd() * 26 | 0), s: rnd() }));
        const sign = (k, x, y) => { for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) if (rnd() < .52) k.fillRect(x + i * 2.3, y + j * 2.3, 2.1, 2.1); };
        [[a, 0, 1], [b, .3, .75], [c, .62, .4]].forEach(([col, from], n) => layer(im, k => cols.forEach(q => { if (q.s < from) return; for (let i = 1; i < q.n; i++) { k.globalAlpha = (1 - i / q.n) ** 1.3; sign(k, q.x + 5 * n % 7, q.y - i * 17 + n * 60); } }), col, .85));
        const heads = k => cols.forEach((q, i) => { if (i % 2) sign(k, q.x, q.y); }); const m = mask(W, H, heads); paint(im, blurMask(m, 5), 0, 0, c, 1); return paint(im, m, 0, 0, e);
    },
    circuit(p, base, [a, b, c, e], rnd) {
        const im = wash((u, v) => mix(mix(base, a, .45), base, clamp01(Math.hypot(u - .5, v - .5) * 1.5))), paths = [], used = new Set(), free = (x, y) => x > 0 && y > 0 && x < 46 && y < 35 && !used.has(x + ',' + y), D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
        const cx = 16 + (rnd() * 12 | 0), cy = 12 + (rnd() * 8 | 0); for (let x = cx - 1; x < cx + 9; x++) for (let y = cy - 1; y < cy + 9; y++) used.add(x + ',' + y);
        const walk = (x, y, d) => { const pts = [[x, y]]; for (let i = 0; i < 26; i++) { if (rnd() < .22) d = (d + (rnd() < .5 ? 1 : 7)) % 8; const nx = x + D[d][0], ny = y + D[d][1]; if (!free(nx, ny)) break; x = nx; y = ny; used.add(x + ',' + y); pts.push([x, y]); } if (pts.length > 3) paths.push(pts.map(q => [q[0] * 14, q[1] * 14])); };
        for (let i = 0; i < 8; i++) { walk(cx + i, cy - 1, 6); walk(cx + i, cy + 8, 2); walk(cx - 1, cy + i, 4); walk(cx + 8, cy + i, 0); } for (let i = 0; i < 90; i++) { const x = rnd() * 46 | 0, y = rnd() * 35 | 0; if (free(x, y)) { used.add(x + ',' + y); walk(x, y, rnd() * 8 | 0); } }
        layer(im, k => paths.forEach(q => stroke(k, 2.6, q)), b, .8); const hot = paths.filter((_, i) => i % 6 === 1); lamp(im, k => hot.forEach(q => stroke(k, 2.4, q)), e, 5, .8);
        layer(im, k => paths.forEach(q => { disc(k, ...q[q.length - 1], 5); }), c); layer(im, k => paths.forEach(q => disc(k, ...q[q.length - 1], 2.2)), base);
        const x = cx * 14, y = cy * 14, s = 98; layer(im, k => { for (let i = 0; i < 8; i++) { k.fillRect(x + i * 14 - 3, y - 12, 6, s + 24); k.fillRect(x - 12, y + i * 14 - 3, s + 24, 6); } }, c); layer(im, k => box(k, x - 6, y - 6, x + s + 6, y + s + 6, 6), mix(base, BLACK, .3)); lamp(im, k => { k.lineWidth = 1.6; k.beginPath(); k.roundRect(x + 8, y + 8, s - 16, s - 16, 4); k.stroke(); }, e, 6, .7); return layer(im, k => { k.translate(x + 26, y + 26); k.scale(.46, .46); GLYPHS.game(k); }, e);
    },
    castle(p, base, [a, b, c, e], rnd) {
        const im = starry(sky([base, a, b], .85), rnd, 170, .6), x = W * (.62 + .12 * rnd()), mx = x - 40 + 60 * rnd(); shine(im, mx, 150, 260, e, .55); layer(im, k => disc(k, mx, 150, 74), e, .95); layer(im, k => { disc(k, mx - 24, 130, 13); disc(k, mx + 22, 168, 18); disc(k, mx + 8, 118, 8); }, mix(e, b, .5), .45, 1.5);
        const cloud = many(12, () => [rnd() * W, 110 + 170 * rnd(), 50 + 90 * rnd(), 5 + 8 * rnd()]); layer(im, k => cloud.forEach(([q, y, w, h]) => box(k, q - w, y, q + w, y + h, h / 2)), mix(b, a, .3), .45, 5);
        land(im, mix(b, a, .45), rnd, .7, 110, .9); mist(im, H * .55, H * .75, b, .35); const dark = mix(base, a, .22), y = H * .66;
        const tower = (k, q, w, h, roof) => { k.fillRect(q - w / 2, y - h, w, h + 60); if (roof) { poly(k, [[q - w * .72, y - h + 2], [q, y - h - roof], [q + w * .72, y - h + 2]]); stroke(k, 1.6, [[q, y - h - roof + 3], [q, y - h - roof - 14]]); poly(k, [[q, y - h - roof - 14], [q + 13, y - h - roof - 10], [q, y - h - roof - 6]]); } else for (let i = 0; i < 4; i++) k.fillRect(q - w * .6 + i * w * .33, y - h - 8, w * .2, 10); };
        const parts = [[-84, 26, 74, 40], [-52, 40, 52, 0], [-20, 28, 122, 54], [14, 46, 84, 0], [40, 24, 158, 62], [70, 36, 66, 0], [102, 28, 92, 46]];
        layer(im, k => { k.beginPath(); k.moveTo(x - 240, H); k.bezierCurveTo(x - 150, y + 60, x - 130, y + 6, x - 100, y); k.lineTo(x + 122, y); k.bezierCurveTo(x + 150, y + 20, x + 170, y + 80, x + 280, H); k.fill(); parts.forEach(([q, w, h, r]) => tower(k, x + q, w, h, r)); }, dark);
        const lights = parts.flatMap(([q, w, h]) => many(h / 26 | 0, i => [x + q + (rnd() - .5) * w * .4, y - h + 14 + i * 24])); lamp(im, k => lights.forEach(([q, v]) => { box(k, q - 2.4, v, q + 2.4, v + 8, 2.4); }), c, 4, .9); lamp(im, k => box(k, x + 6, y - 22, x + 22, y + 2, 8), c, 5, .8);
        const top = land(im, mix(base, BLACK, .1), rnd, .9, 60, .8), trees = many(40, () => { const q = rnd() * W; return [q, top(q) + 6, 24 + 50 * rnd()]; }); layer(im, k => trees.forEach(t => pine(k, ...t)), mix(base, BLACK, .25)); const path = [[x + 14, y + 2], [x - 10, y + 36], [x + 22, y + 66], [x - 30, y + 104]]; return layer(im, k => { k.lineWidth = 5; k.beginPath(); k.moveTo(...path[0]); k.quadraticCurveTo(...path[1], ...path[2]); k.stroke(); }, c, .25, 1.5);
    },
    ship(p, base, [a, b, c, e], rnd) {
        const line = H * .68, im = starry(sky([base, a, b], .75), rnd, 200, .55), x = W * (.6 + .1 * rnd()), mx = x + 30 - 70 * rnd(); shine(im, mx, line - 120, 290, e, .55); layer(im, k => disc(k, mx, line - 122, 88), e, .95); layer(im, k => { disc(k, mx - 30, line - 150, 15); disc(k, mx + 32, line - 96, 20); }, mix(e, b, .4), .4, 2);
        const cloud = many(12, () => [rnd() * W, line * (.35 + .55 * rnd()), 50 + 100 * rnd(), 5 + 9 * rnd()]); layer(im, k => cloud.forEach(([q, y, w, h]) => box(k, q - w, y, q + w, y + h, h / 2)), mix(b, a, .35), .5, 5);
        const wave = (y, tall, long, ph) => k => { const l = [[0, H]]; for (let q = 0; q <= W; q += 3) l.push([q, y - tall * Math.abs(Math.sin(q / long + ph)) ** .8 - tall * .3 * Math.sin(q / long * .37 + ph)]); poly(k, [...l, [W, H]]); }; layer(im, wave(line + 6, 5, 40, rnd() * 6), mix(b, base, .35));
        const dark = mix(base, BLACK, .25), y = line + 26, sail = (k, q, t, w, h) => { k.beginPath(); k.moveTo(q - w, t); k.lineTo(q + w, t); k.quadraticCurveTo(q + w * 1.22, t + h * .55, q + w * 1.05, t + h); k.quadraticCurveTo(q, t + h * .8, q - w * 1.05, t + h); k.quadraticCurveTo(q - w * .72, t + h * .5, q - w, t); k.fill(); };
        layer(im, k => { k.translate(x, y); k.rotate(-.035); k.beginPath(); k.moveTo(-118, -44); k.lineTo(-104, -18); k.quadraticCurveTo(-90, 22, -56, 26); k.lineTo(72, 26); k.quadraticCurveTo(104, 10, 124, -34); k.lineTo(84, -26); k.lineTo(78, -16); k.lineTo(-60, -16); k.lineTo(-66, -44); k.fill(); stroke(k, 4, [[118, -30], [176, -62]]); for (const [q, h] of [[-62, 150], [4, 190], [66, 146]]) { stroke(k, 4.6, [[q, -14], [q, -h]]); poly(k, [[q, -h - 2], [q + 26, -h - 9], [q, -h - 17]]); } for (const [q, h] of [[-62, 150], [4, 190], [66, 146]]) for (const [t, d] of [[4, 190], [-62, 150], [66, 146]]) if (q !== t) stroke(k, 1, [[q, -h], [t, -20]]); }, dark);
        layer(im, k => { k.translate(x, y); k.rotate(-.035); for (const [q, h, w] of [[-62, 150, 27], [4, 190, 36], [66, 146, 26]]) { sail(k, q, -h + 10, w * .72, h * .26); sail(k, q, -h * .62, w, h * .4); } poly(k, [[72, -128], [168, -60], [78, -38]]); }, mix(dark, b, .35)); lamp(im, k => { k.translate(x, y); k.rotate(-.035); disc(k, -110, -50, 3.4); for (let i = 0; i < 6; i++) k.fillRect(-52 + 20 * i, -2, 6, 5); }, mix(c, e, .7), 4, .9);
        for (let i = 0; i < 4; i++) { const f = wave(line + 34 + 28 * i, 9 + 4 * i, 42 + 16 * i, rnd() * 6); layer(im, f, mix(mix(c, b, .4), base, .35 + .17 * i)); } const glint = many(50, () => { const t = rnd(); return [mx + (rnd() - .5) * (60 + 260 * t), line + 8 + 150 * t, 5 + 22 * rnd()]; }); return layer(im, k => glint.forEach(([q, v, w]) => box(k, q, v, q + w, v + 1.8, .9)), e, .5);
    },
    blocks(p, base, colours, rnd) {
        const s = 32, nx = 20, ny = 15, im = sky([mix(base, colours[0], .12), base]), g = many(ny, () => Array(nx).fill(-1)), P = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
        layer(im, k => { for (let i = 0; i <= nx; i++) k.fillRect(i * s - .5, 0, 1, H); for (let i = 0; i <= ny; i++) k.fillRect(0, i * s - .5, W, 1); }, WHITE, .07);
        const turn = (q, n) => { for (let i = 0; i < n; i++) q = q.map(([x, y]) => [-y, x]); const x0 = Math.min(...q.map(v => v[0])), y0 = Math.min(...q.map(v => v[1])); return q.map(([x, y]) => [x - x0, y - y0]); }, fits = (q, x, y) => q.every(([i, j]) => x + i >= 0 && x + i < nx && y + j < ny && (y + j < 0 || g[y + j][x + i] < 0));
        for (let n = 0; n < 34; n++) { let best = null; const kind = rnd() * 7 | 0; for (let t = 0; t < 14; t++) { const q = turn(P[kind], rnd() * 4 | 0), x = rnd() * nx | 0; let y = -3; if (!fits(q, x, y)) continue; while (fits(q, x, y + 1)) y++; if (!best || y > best.y) best = { q, x, y }; } if (best && best.y > 6) best.q.forEach(([i, j]) => { g[best.y + j][best.x + i] = kind; }); }
        const falling = many(5, i => { const kind = rnd() * 7 | 0; return [turn(P[kind], rnd() * 4 | 0), 1 + i * 4 + (rnd() * 2 | 0), rnd() * 6 | 0, kind]; }), cells = many(4, () => []); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (g[y][x] >= 0) cells[g[y][x] % 4].push([x, y]); falling.forEach(([q, x, y, n]) => q.forEach(([i, j]) => { if (y + j < ny && g[y + j][x + i] === -1) cells[n % 4].push([x + i, y + j]); }));
        layer(im, k => falling.forEach(([q, x, y]) => { k.fillStyle = fade(k, y * s - 90, 0, y * s + 20, 1); [...new Set(q.map(v => v[0]))].forEach(i => k.fillRect((x + i) * s + 3, y * s - 90, s - 6, 110)); }), WHITE, .09);
        cells.forEach((l, n) => { const t = colours[n], f = (x0, y0, x1, y1) => k => l.forEach(([x, y]) => k.fillRect(x * s + x0, y * s + y0, x1 - x0, y1 - y0)); layer(im, f(1, 1, 31, 31), mix(t, base, .5)); layer(im, f(1, 1, 31, 6), mix(t, WHITE, .35)); layer(im, f(1, 1, 6, 31), mix(t, WHITE, .12)); layer(im, f(6, 6, 26, 26), mix(t, base, .14)); }); return im;
    },
    maze(p, base, [a, b, c, e], rnd) {
        const s = 40, nx = 16, ny = 12, im = wash((u, v) => mix(base, mix(a, b, u), .1 + .1 * v)), open = new Set(), seen = new Set(['0,0']), stack = [[0, 0]], id = (x, y, i, j) => x < i || y < j ? `${x},${y},${i},${j}` : `${i},${j},${x},${y}`;
        while (stack.length) { const [x, y] = stack[stack.length - 1], all = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([i, j]) => i >= 0 && j >= 0 && i < nx && j < ny && !seen.has(i + ',' + j)); if (!all.length) { stack.pop(); continue; } const q = all[rnd() * all.length | 0]; seen.add(q + ''); open.add(id(x, y, ...q)); stack.push(q); } many(40, () => { const x = rnd() * (nx - 1) | 0, y = rnd() * (ny - 1) | 0; open.add(rnd() < .5 ? id(x, y, x + 1, y) : id(x, y, x, y + 1)); });
        const walls = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { if (x < nx - 1 && !open.has(id(x, y, x + 1, y))) walls.push([[(x + 1) * s, y * s], [(x + 1) * s, (y + 1) * s]]); if (y < ny - 1 && !open.has(id(x, y, x, y + 1))) walls.push([[x * s, (y + 1) * s], [(x + 1) * s, (y + 1) * s]]); }
        const thick = k => { k.lineCap = 'round'; walls.forEach(w => stroke(k, 11, w)); k.lineWidth = 9; k.strokeRect(0, 0, W, H); }, half = (k, w0) => { k.lineCap = 'round'; walls.forEach(w => stroke(k, w0, w)); }; layer(im, thick, a, .8, 6); layer(im, thick, mix(a, WHITE, .15)); const right = mask(W, H, thick); for (let i = 0; i < right.d.length; i++) right.d[i] *= (i % W) / W; paint(im, right, 0, 0, b); layer(im, k => { half(k, 6.4); k.lineWidth = 4; k.strokeRect(0, 0, W, H); }, mix(base, BLACK, .25));
        const dots = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) dots.push([x, y, rnd()]); layer(im, k => dots.forEach(([x, y, r]) => { if (r < .9) disc(k, (x + .5) * s, (y + .5) * s, 2.6); }), mix(c, WHITE, .3), .85); lamp(im, k => dots.forEach(([x, y, r]) => { if (r >= .93) disc(k, (x + .5) * s, (y + .5) * s, 7.5); }), c, 5, .8);
        const ends = many(5, () => [(rnd() * nx | 0) + .5, (rnd() * ny | 0) + .5]); return lamp(im, k => ends.forEach(([x, y]) => { k.save(); k.translate(x * s - 9, y * s - 9); k.scale(.18, .18); k.beginPath(); k.moveTo(50, 90); k.bezierCurveTo(-20, 45, 10, 0, 50, 28); k.bezierCurveTo(90, 0, 120, 45, 50, 90); k.fill(); k.restore(); }), e, 4, .8);
    },
    marble(p, base, [a, b, c, e], rnd) {
        const n = cloudy(rnd); return wash((u, v) => { const x = u * 3.2, y = v * 2.4, q = n(x + 5, y), r = n(x + 4 * q, y + 4 * q + 8), t = n(x + 3.4 * r, y + 3.4 * q), vein = Math.exp(-(((t - .5) / .013) ** 2)), thin = Math.exp(-(((r - .47) / .008) ** 2)); return mix(mix(ramp([base, a, b, a, base], (t - .2) / .6), c, .85 * vein), e, .7 * thin + .35 * vein); });
    },
    topo(p, base, [a, b, c, e], rnd) {
        const n = cloudy(rnd), im = empty(W, H), f = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f[y * W + x] = n(x / 150, y / 150);
        for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const v = f[i], gx = f[i + (x < W - 1 ? 1 : -1)] - v, gy = f[y < H - 1 ? i + W : i - W] - v, g = Math.hypot(gx, gy) + 1e-5, l = v * 22, d = Math.abs(l - Math.round(l)) / 22 / g, main = Math.round(l) % 5 === 0, on = clamp01((main ? 1.7 : 1.05) - d), step = ramp([base, a, b], (Math.floor(l + .5) / 22 - .2) / .6), q = mix(step, main ? c : e, on * (main ? .85 : .42)); for (let z = 0; z < 3; z++) im.d[i * 4 + z] = q[z]; im.d[i * 4 + 3] = 1; } return im;
    },
    hexagons(p, base, [a, b, c, e], rnd) {
        const r = 34, h = r * Math.sqrt(3), im = wash(() => base), all = [], hex6 = (k, x, y, s) => poly(k, many(6, i => [x + s * Math.cos(i * 1.0472), y + s * Math.sin(i * 1.0472)])), n = cloudy(rnd); for (let i = -1; i < 14; i++) for (let j = -1; j < 10; j++) { const x = i * r * 1.5, y = j * h + (i & 1) * h / 2; all.push([x, y, clamp01((n(x / 170, y / 170) - .28) * 2.2 + (rnd() - .5) * .16)]); }
        const k = context(W, H); all.forEach(([x, y, v]) => { k.fillStyle = toHex(ramp([mix(base, a, .35), a, mix(a, b, .7), b], v)); hex6(k, x, y, r - 2.5); k.fillStyle = toHex(ramp([mix(base, a, .6), mix(a, b, .3), b, mix(b, c, .5)], v)); hex6(k, x, y - 2, r - 7); }); over(im, fromPixels(k.getImageData(0, 0, W, H)));
        const hot = all.filter(([, , v]) => v > .74 && rnd() < .55), ring = l => k2 => l.forEach(([x, y]) => { k2.lineWidth = 2.6; k2.beginPath(); for (let i = 0; i <= 6; i++) k2.lineTo(x + (r - 2) * Math.cos(i * 1.0472), y + (r - 2) * Math.sin(i * 1.0472)); k2.stroke(); }); layer(im, k2 => hot.forEach(([x, y]) => hex6(k2, x, y, r - 3)), c, .55); return lamp(im, ring(hot), e, 6, .7);
    }
});
