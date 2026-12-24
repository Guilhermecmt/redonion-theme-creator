// Draws a "liquid glass" theme for RedOnion / Onion (Miyoo Mini, 640x480).
// The same pictures are used for the preview and for the downloaded theme.
// Runs in a worker, or in the page when there is none. No network, no libraries.
//
// An image is {w, h, d}: d is RGBA from 0 to 1, colour not multiplied by alpha.
// A mask is {w, h, d}: d is one number per pixel, 0 to 1.
(function (root) {
'use strict';

const W = 640, H = 480;

const FRAMES = 24;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
const lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
const lum = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
const WHITE = [1, 1, 1], BLACK = [0, 0, 0];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const ratio = (a, b) => { const x = lum(...a), y = lum(...b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const against = (c, ink, r) => { while (ratio(c, ink) < r) c = c.map(v => v * .96); return c; }; // ink is always light
const toHex = c => '#' + c.map(v => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
// letters stay light: the system also writes them over dark boxes of its own
const light = c => { while (lum(...c) < .4) c = mix(c, WHITE, .05); return c; };

// what a look can change; these values give the first Liquid Glass
const DEFAULTS = {
    scene: 'waves', seed: 1, photo: null, blur: 0, photoStyle: 'color', duo: ['#1b0b3a', '#ff9a6b'], vignette: 0, texture: 'none',
    round: 1, frost: 0, bend: 1, tint: '#7a4dff', tintAmount: 0, halo: 1, row: 'glass',
    font: 'Rubik', ink: '#ffffff', symbol: '#ffffff', icons: 'full', word: ''
};
// above and below the line, in parts of the size: the console centres the text with them
const FONTS = { Rubik: [.935, .25], Nunito: [1.011, .353], Exo2: [.999, .201], Oswald: [1.193, .289], Jersey10: [0.804, 0.268, 1.2, 'Regular'] }; // and how much larger it has to be, and its only weight

function makeCanvas(w, h) {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
const context = (w, h) => makeCanvas(w, h).getContext('2d', { willReadFrequently: true });

// ---------- images ----------
const empty = (w, h) => ({ w, h, d: new Float32Array(w * h * 4) });
const copy = im => ({ w: im.w, h: im.h, d: im.d.slice() });

// t over b, at (ox, oy); b is changed
function over(b, t, ox = 0, oy = 0) {
    const x0 = Math.max(0, -ox), y0 = Math.max(0, -oy), x1 = Math.min(t.w, b.w - ox), y1 = Math.min(t.h, b.h - oy);
    const B = b.d, T = t.d;
    for (let y = y0; y < y1; y++) {
        let i = (y * t.w + x0) * 4, j = ((y + oy) * b.w + x0 + ox) * 4;
        for (let x = x0; x < x1; x++, i += 4, j += 4) {
            const a = T[i + 3];
            if (a <= 0) continue;
            const ab = B[j + 3] * (1 - a), o = a + ab;
            B[j] = (T[i] * a + B[j] * ab) / o;
            B[j + 1] = (T[i + 1] * a + B[j + 1] * ab) / o;
            B[j + 2] = (T[i + 2] * a + B[j + 2] * ab) / o;
            B[j + 3] = o;
        }
    }
    return b;
}

// one colour through a mask, over im at (ox, oy)
function paint(im, m, ox, oy, c = WHITE, alpha = 1) {
    const x0 = Math.max(0, -ox), y0 = Math.max(0, -oy), x1 = Math.min(m.w, im.w - ox), y1 = Math.min(m.h, im.h - oy), D = im.d;
    for (let y = y0; y < y1; y++) {
        let i = y * m.w + x0, j = ((y + oy) * im.w + x0 + ox) * 4;
        for (let x = x0; x < x1; x++, i++, j += 4) {
            const a = clamp01(m.d[i] * alpha);
            if (a <= 0) continue;
            const ab = D[j + 3] * (1 - a), o = a + ab;
            D[j] = (c[0] * a + D[j] * ab) / o;
            D[j + 1] = (c[1] * a + D[j + 1] * ab) / o;
            D[j + 2] = (c[2] * a + D[j + 2] * ab) / o;
            D[j + 3] = o;
        }
    }
    return im;
}

// gaussian blur, the edges repeated; n numbers per pixel
function blur(src, w, h, n, s) {
    if (s <= 0) return src;
    const r = Math.max(1, Math.trunc(s * 2.6)), k = new Float32Array(2 * r + 1);
    let sum = 0;
    for (let i = -r; i <= r; i++) sum += k[i + r] = Math.exp(-i * i / (2 * s * s));
    for (let i = 0; i < k.length; i++) k[i] /= sum;
    const mid = new Float32Array(src.length), out = new Float32Array(src.length);
    for (let i = -r; i <= r; i++) {
        const f = k[i + r];
        for (let y = 0; y < h; y++) {
            const a = clamp(y + i, 0, h - 1) * w * n, b = y * w * n;
            for (let x = 0; x < w * n; x++) mid[b + x] += f * src[a + x];
        }
    }
    const line = new Float32Array(w + 2 * r);
    for (let y = 0; y < h; y++)
        for (let c = 0; c < n; c++) {
            const at = y * w * n + c;
            for (let x = 0; x < line.length; x++) line[x] = mid[at + clamp(x - r, 0, w - 1) * n];
            for (let x = 0; x < w; x++) {
                let v = 0;
                for (let i = 0; i < k.length; i++) v += k[i] * line[x + i];
                out[at + x * n] = v;
            }
        }
    return out;
}
const blurMask = (m, s) => ({ w: m.w, h: m.h, d: blur(m.d, m.w, m.h, 1, s) });
function pad(m, p) {
    const o = { w: m.w + 2 * p, h: m.h + 2 * p, d: new Float32Array((m.w + 2 * p) * (m.h + 2 * p)) };
    for (let y = 0; y < m.h; y++) o.d.set(m.d.subarray(y * m.w, (y + 1) * m.w), (y + p) * o.w + p);
    return o;
}

// ---------- glass ----------
// Distance to a rounded box (negative inside) and which way its edge faces.
function shape(w, h, x, y, rw, rh, r) {
    const d = new Float32Array(w * h), nx = new Float32Array(w * h), ny = new Float32Array(w * h);
    for (let j = 0, i = 0; j < h; j++)
        for (let k = 0; k < w; k++, i++) {
            const qx = Math.abs(k + .5 - x - rw / 2) - (rw / 2 - r), qy = Math.abs(j + .5 - y - rh / 2) - (rh / 2 - r);
            d[i] = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
        }
    for (let j = 0, i = 0; j < h; j++)
        for (let k = 0; k < w; k++, i++) {
            const gx = k === 0 ? d[i + 1] - d[i] : k === w - 1 ? d[i] - d[i - 1] : (d[i + 1] - d[i - 1]) / 2;
            const gy = j === 0 ? d[i + w] - d[i] : j === h - 1 ? d[i] - d[i - w] : (d[i + w] - d[i - w]) / 2;
            const l = Math.hypot(gx, gy) + 1e-6;
            nx[i] = gx / l; ny[i] = gy / l;
        }
    return { w, h, d, nx, ny };
}
const inside = (s, i) => clamp01(.5 - s.d[i]);
function rim(s, i) {
    const light = -(s.nx[i] * .55 + s.ny[i] * .83), e = (s.d[i] + 1.1) / .85, ring = Math.exp(-e * e);
    if (ring < 1e-6) return 0;
    return ring * (.18 + .82 * Math.pow(clamp01(light), 1.6) + .5 * Math.pow(clamp01(-light), 2.2));
}

// Glass with the bent, blurred background already painted in it.
// pos: where the picture is on the screen.
function glass(t, w, h, box, r, o) {
    const { band = 18, shine = 1, shadow = .45, halo = false, pos = [0, 0], alpha = 1 } = o, { frost, bend: force, tintAmount: dye, halo: glow } = t.p;
    const shift = (o.shift ?? 20) * force, soft = frost ? Math.min(20, (o.soft ?? 4) * 2 ** (1.3 * frost)) : o.soft ?? 4;
    const haze = (o.haze ?? .10) * (1 + .6 * Math.min(0, frost)) + .12 * Math.max(0, frost), veil = (o.veil ?? 0) * (1 + .6 * Math.min(0, frost));
    const [x, y, rw, rh] = box, s = shape(w, h, x, y, rw, rh, t.corner(r, rw, rh)), n = w * h, im = empty(w, h), D = im.d;
    const body = { w, h, d: new Float32Array(n) };
    for (let i = 0; i < n; i++) body.d[i] = inside(s, i);
    if (shadow) {
        const down = { w, h, d: new Float32Array(n) };
        for (let j = 0; j < h; j++) down.d.set(body.d.subarray(((j - 6 + h) % h) * w, ((j - 6 + h) % h) * w + w), j * w);
        const m = blurMask(down, 8);
        for (let i = 0; i < n; i++) m.d[i] *= shadow * (1 - body.d[i]);
        paint(im, m, 0, 0, BLACK);
    }
    if (halo && glow) {
        const m = blurMask(body, 6);
        for (let j = 0, i = 0; j < h; j++)
            for (let k = 0; k < w; k++, i++) {
                let e = clamp01(Math.min(k + .5, w - k - .5, j + .5, h - j - .5) / 9); e = e * e * (3 - 2 * e);
                m.d[i] = clamp01(m.d[i] * 1.25 * glow) * (1 - body.d[i]) * e;
            }
        paint(im, m, 0, 0, t.accent);
    }
    const F = t.soft(soft), g = [0, 0, 0];
    for (let j = 0, i = 0; j < h; j++)
        for (let k = 0; k < w; k++, i++) {
            const a = body.d[i] * alpha;
            if (a <= 0) continue;
            const d = s.d[i], nx = s.nx[i], ny = s.ny[i], q = 1 - clamp01(-d / band), bend = shift * q * q;
            for (let c = 0; c < 3; c++) {
                const f = bend * (1 + (c - 1) * .10);
                const u = clamp(k + pos[0] - nx * f, 0, W - 1.001), v = clamp(j + pos[1] - ny * f, 0, H - 1.001);
                const u0 = u | 0, v0 = v | 0, fu = u - u0, fv = v - v0, p = (v0 * W + u0) * 3 + c;
                g[c] = F[p] * (1 - fu) * (1 - fv) + F[p + 3] * fu * (1 - fv) + F[p + W * 3] * (1 - fu) * fv + F[p + W * 3 + 3] * fu * fv;
            }
            const grey = (g[0] + g[1] + g[2]) / 3, down = clamp01((j + .5 - y) / rh);
            const add = .10 * shine * Math.exp(-down * 5)
                + .16 * shine * Math.exp(-clamp(-d, 0, 99) / 5) * clamp01(.35 + .65 * Math.abs(nx * .6 + ny * .8))
                + rim(s, i) * .85 * shine;
            const p = i * 4, ab = D[p + 3] * (1 - a), out = a + ab;
            for (let c = 0; c < 3; c++) {
                let v = clamp01(grey + (g[c] - grey) * 1.35) * (1 - veil) * (1 - haze) + haze;
                if (dye) v += (t.tint[c] - v) * dye;
                v = clamp01(v + add);
                D[p + c] = (v * a + D[p + c] * ab) / out;
            }
            D[p + 3] = out;
        }
    return im;
}

// Glass made only of transparency, for what moves over the background.
function clear(t, w, h, box, r, o = {}) {
    const { top = .10, edge = .10, border = 1, tint = BLACK } = o, { frost, tintAmount: dye } = t.p;
    const body = (o.body ?? .07) + .12 * Math.max(0, frost), veil = (o.veil ?? .22) * (o.tint ? 1 : 1 + .6 * Math.min(0, frost));
    const [x, y, rw, rh] = box, s = shape(w, h, x, y, rw, rh, t.corner(r, rw, rh)), im = empty(w, h);
    const a = { w, h, d: new Float32Array(w * h) }, b = { w, h, d: new Float32Array(w * h) };
    for (let j = 0, i = 0; j < h; j++)
        for (let k = 0; k < w; k++, i++) {
            const m = inside(s, i);
            if (!m) continue;
            a.d[i] = m * veil;
            b.d[i] = m * clamp01(body + top * Math.exp(-clamp01((j + .5 - y) / rh) * 5) + edge * Math.exp(-clamp(-s.d[i], 0, 99) / 5) + rim(s, i) * .85 * border);
        }
    paint(im, a, 0, 0, tint);
    if (dye && !o.tint) paint(im, fillMask(s, dye), 0, 0, t.tint);
    return paint(im, b, 0, 0, WHITE);
}
// What marks the selected line or tile, in the style the person picked.
function chosen(t, w, h, box, r, o) {
    const style = t.p.row, [x, y, rw, rh] = box;
    if (style === 'glass') return clear(t, w, h, box, r, o);
    const im = empty(w, h), s = shape(w, h, x, y, rw, rh, t.corner(r, rw, rh));
    if (style === 'solid') return paint(paint(im, fillMask(s, .96), 0, 0, t.fill), rimMask(s, .55), 0, 0);
    paint(im, fillMask(s, .22), 0, 0, BLACK); paint(im, fillMask(s, .06), 0, 0, WHITE);
    if (style === 'outline') {
        const m = { w, h, d: new Float32Array(w * h) };
        for (let i = 0; i < m.d.length; i++) m.d[i] = inside(s, i) * clamp01(s.d[i] + 3);
        return paint(im, m, 0, 0, t.accent);
    }
    const wide = rw > rh * 2, long = (wide ? rh : rw) * .62, at = ((wide ? rh : rw) - long) / 2;
    return paint(im, mask(w, h, c => (wide ? boxOf(c, x + 5, y + at, 5, long) : boxOf(c, x + at, y + rh - 10, long, 5))), 0, 0, t.accent);
}
const boxOf = (c, x, y, w, h) => { c.beginPath(); c.roundRect(x, y, w, h, 2.5); c.fill(); };
function rimMask(s, f) {
    const m = { w: s.w, h: s.h, d: new Float32Array(s.w * s.h) };
    for (let i = 0; i < m.d.length; i++) m.d[i] = rim(s, i) * f * inside(s, i);
    return m;
}
function fillMask(s, f = 1) {
    const m = { w: s.w, h: s.h, d: new Float32Array(s.w * s.h) };
    for (let i = 0; i < m.d.length; i++) m.d[i] = inside(s, i) * f;
    return m;
}

// ---------- drawings ----------
function mask(w, h, draw) {
    const c = context(w, h); c.fillStyle = c.strokeStyle = '#fff'; c.lineJoin = c.lineCap = 'round'; draw(c);
    const p = c.getImageData(0, 0, w, h).data, m = { w, h, d: new Float32Array(w * h) };
    for (let i = 0; i < m.d.length; i++) m.d[i] = p[i * 4 + 3] / 255;
    return m;
}
const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const box = (c, x0, y0, x1, y1, r) => { c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, r); c.fill(); };
const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
const stroke = (c, w, pts) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
const cut = (c, f) => { c.globalCompositeOperation = 'destination-out'; f(); c.globalCompositeOperation = 'source-over'; };

const GLYPHS = {
    star(c) {
        const p = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 20 : 44; return [50 + r * Math.sin(i * Math.PI / 5), 53 - r * Math.cos(i * Math.PI / 5)]; });
        poly(c, p); c.lineWidth = 7; c.stroke();
    },
    game(c) { box(c, 4, 26, 96, 78, 25); cut(c, () => { box(c, 20, 48, 42, 55, 2); box(c, 27.5, 40.5, 34.5, 62.5, 2); disc(c, 74, 44, 5.2); disc(c, 63, 54, 5.2); }); },
    grid(c) { for (const a of [10, 54]) for (const b of [10, 54]) box(c, a, b, a + 36, b + 36, 10); },
    gear(c) {
        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4, k = Math.cos(a), s = Math.sin(a);
            poly(c, [[28, -9], [46, -7], [46, 7], [28, 9]].map(([x, y]) => [50 + x * k - y * s, 50 + x * s + y * k]));
        }
        disc(c, 50, 50, 34); cut(c, () => disc(c, 50, 50, 14));
    },
    clock(c) { disc(c, 50, 50, 44); cut(c, () => stroke(c, 8, [[50, 24], [50, 51], [67, 62]])); },
    arcade(c) { disc(c, 50, 20, 17); box(c, 45, 30, 55, 66, 4); box(c, 10, 62, 90, 90, 13); cut(c, () => { disc(c, 74, 76, 6); disc(c, 58, 76, 6); }); },
    power(c) { c.lineCap = 'butt'; c.lineWidth = 9; c.beginPath(); c.arc(50, 52, 29.5, 306 * Math.PI / 180, 234 * Math.PI / 180); c.stroke(); c.lineCap = 'round'; stroke(c, 9, [[50, 12], [50, 48]]); },
    disk(c) {
        box(c, 12, 12, 88, 88, 12); cut(c, () => box(c, 30, 12, 68, 38, 4)); box(c, 54, 17, 62, 33, 2);
        cut(c, () => box(c, 26, 52, 74, 88, 5)); box(c, 34, 60, 66, 66, 2); box(c, 34, 72, 66, 78, 2);
    },
    photo(c) { box(c, 8, 16, 92, 84, 13); cut(c, () => box(c, 16, 24, 84, 76, 7)); disc(c, 34, 41, 8); poly(c, [[20, 72], [42, 50], [54, 61], [66, 46], [81, 72]]); },
    sun(c) { disc(c, 50, 50, 20); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a), y = Math.sin(a); stroke(c, 8, [[50 + 31 * x, 50 + 31 * y], [50 + 41 * x, 50 + 41 * y]]); } },
    bolt(c) { poly(c, [[58, 4], [20, 56], [46, 56], [40, 96], [80, 42], [54, 42]]); }
};
const glyph = (name, size) => mask(size, size, c => { c.scale(size / 100, size / 100); GLYPHS[name](c); });
// only the outline: the drawing, less what is left of it when it is pushed to every side
const LINES = { // [what has an outline, what stays full]
    game: [c => box(c, 4, 24, 96, 80, 27), c => { box(c, 19, 48.5, 43, 55.5, 3); box(c, 27.5, 40, 34.5, 64, 3); disc(c, 75, 44, 5.5); disc(c, 63, 58, 5.5); }],
    clock: [c => disc(c, 50, 50, 44), c => stroke(c, 7, [[50, 26], [50, 51], [66, 61]])],
    arcade: [c => { disc(c, 50, 22, 18); box(c, 10, 58, 90, 92, 13); }, c => { box(c, 46.5, 38, 53.5, 60, 2); disc(c, 74, 75, 5); disc(c, 58, 75, 5); }],
    gear: [c => GLYPHS.gear(c), () => {}]
};
function lineGlyph(name, size) {
    const k = 3, n = size * k, full = context(n, n), rest = context(n, n), r = size * .062 * k;
    full.fillStyle = full.strokeStyle = '#fff'; full.lineJoin = full.lineCap = 'round'; full.scale(n / 100, n / 100);
    const [around, inner] = LINES[name] || [GLYPHS[name], () => {}]; around(full);
    rest.drawImage(full.canvas, 0, 0); rest.globalCompositeOperation = 'destination-in';
    for (let i = 0; i < 32; i++) rest.drawImage(full.canvas, r * Math.cos(i * Math.PI / 16), r * Math.sin(i * Math.PI / 16));
    full.setTransform(1, 0, 0, 1, 0, 0); full.globalCompositeOperation = 'destination-out'; full.drawImage(rest.canvas, 0, 0);
    full.globalCompositeOperation = 'source-over'; full.scale(n / 100, n / 100); inner(full);
    const small = context(size, size); small.imageSmoothingQuality = 'high'; small.drawImage(full.canvas, 0, 0, size, size);
    const p = small.getImageData(0, 0, size, size).data, m = { w: size, h: size, d: new Float32Array(size * size) };
    for (let i = 0; i < m.d.length; i++) m.d[i] = p[i * 4 + 3] / 255;
    return m;
}
const PIXELS = {
    star: ['......##......', '......##......', '.....####.....', '.....####.....', '##############', '.############.', '..##########..', '...########...', '...########...', '..##########..', '..####..####..', '.####....####.', '.##........##.', '..............'],
    game: ['..............', '..............', '..............', '.############.', '##############', '###.######..##', '##...#####..##', '###.####..####', '########..####', '##############', '####......####', '.##........##.', '..............', '..............'],
    grid: ['..............', '.#####..#####.', '.#####..#####.', '.#####..#####.', '.#####..#####.', '.#####..#####.', '..............', '..............', '.#####..#####.', '.#####..#####.', '.#####..#####.', '.#####..#####.', '.#####..#####.', '..............'],
    gear: ['.....####.....', '.....####.....', '.##.######.##.', '.############.', '..####..####..', '#####....#####', '####......####', '####......####', '#####....#####', '..####..####..', '.############.', '.##.######.##.', '.....####.....', '.....####.....'],
    clock: ['....######....', '..##########..', '.####..######.', '.####..######.', '#####..#######', '#####..#######', '#####..#######', '#####.....####', '#####.....####', '##############', '.############.', '.############.', '..##########..', '....######....'],
    arcade: ['.....####.....', '....######....', '....######....', '....######....', '.....####.....', '......##......', '......##......', '......##......', '......##......', '.############.', '#######..#..##', '#######..#..##', '##############', '##############']
};
function pixelGlyph(name, size) {
    const q = Math.floor(size / 14), at = (size - 14 * q) >> 1;
    return mask(size, size, c => PIXELS[name].forEach((l, y) => [...l].forEach((v, x) => { if (v === '#') c.fillRect(at + x * q, at + y * q, q, q); })));
}

function shadowed(im, m, x, y, c = WHITE, alpha = 1, s = 3, strength = .45) {
    paint(im, blurMask(pad(m, 12), s), x - 12, y - 10, BLACK, strength * alpha);
    return paint(im, m, x, y, c, alpha);
}

function reduced(m) {
    const o = { w: m.w / 4, h: m.h / 4, d: new Float32Array(m.w * m.h / 16) };
    for (let y = 0, i = 0; y < m.h; y++) for (let x = 0; x < m.w; x++, i++) o.d[(y >> 2) * o.w + (x >> 2)] += m.d[i] / 16;
    return o;
}
const ruler = () => ruler.c || (ruler.c = context(8, 8));
const font = (size, weight, family) => weight + ' ' + size + 'px ' + family;
function textWidth(t, size, weight, family) { const c = ruler(); c.font = font(size * (FONTS[family][2] || 1), weight, family); return c.measureText(t).width; }
// anchor: 'l', 'm' or 'r'; y is the middle of the line
function text(im, x, y, t, points, weight, o = {}) {
    const { color = WHITE, anchor = 'l', alpha = 1, slant = false, shadow = true, family = 'Rubik' } = o, [up, below, larger = 1] = FONTS[family];
    const size = points * larger, wide = textWidth(t, points, weight, family), left = anchor === 'm' ? x - wide / 2 : anchor === 'r' ? x - wide : x;
    const x0 = Math.floor(left - size), y0 = Math.floor(y - size), w = Math.ceil(wide + 2 * size) + 1, h = Math.ceil(2 * size) + 1;
    // drawn 4 times larger, then reduced: browsers thicken small white letters
    const m = reduced(mask(w * 4, h * 4, c => {
        c.scale(4, 4);
        if (slant) c.transform(1, 0, -.19, 1, .19 * (y - y0), 0);
        c.font = font(size, weight, family); c.textBaseline = 'alphabetic';
        c.fillText(t, left - x0, y - y0 + (up - below) / 2 * size);
    }));
    if (shadow) paint(im, m, x0, y0 + 1, BLACK, .35 * alpha);
    return paint(im, m, x0, y0, color, alpha);
}

// ---------- background ----------
function noise(seed) { // the same speckle every time: it keeps the gradients from banding
    let a = seed;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function waves(p) {
    const out = new Float32Array(W * H * 3), base = hex(p.base), rnd = noise(7), px = [0, 0, 0];
    const glows = p.glows.map(g => ({ g, c: hex(g[4]) }));
    const ribbons = p.ribbons.map(q => {
        const [y0, amp, fr, ph, wide, col, f] = q, c = hex(col), yc = new Float64Array(W);
        for (let x = 0; x < W; x++) { const u = (x + .5) / W; yc[x] = y0 + amp * Math.sin(2 * Math.PI * fr * u + ph) + .035 * Math.sin(2 * Math.PI * 2.3 * fr * u + ph * 1.7); }
        return { wide, c, f, yc };
    });
    for (let y = 0, i = 0; y < H; y++) {
        const v = (y + .5) / H;
        for (let x = 0; x < W; x++, i += 3) {
            const u = (x + .5) / W;
            for (let c = 0; c < 3; c++) px[c] = base[c] * (1.15 - .5 * v);
            for (const { g, c: k } of glows) {
                const e = Math.exp(-(((u - g[0]) / g[2]) ** 2 + ((v - g[1]) / g[3]) ** 2)) * g[5];
                for (let c = 0; c < 3; c++) px[c] += k[c] * e;
            }
            for (const r of ribbons) {
                const t = (v - r.yc[x]) / r.wide, l = (v - r.yc[x]) * H / 1.1;
                const fill = t > 0 ? Math.exp(-t * 2.4) * clamp01(t * r.wide * H) * r.f : 0, line = l > -6 && l < 6 ? Math.exp(-l * l) * r.f * .8 : 0;
                for (let c = 0; c < 3; c++) px[c] += r.c[c] * fill + (r.c[c] * .6 + .4) * line;
            }
            // a little calmer on the left and on the right, where the text is
            const f = (p.light - .16 * clamp01(1 - u / .6) * clamp01(1.2 - Math.abs(v - .5))) * (1 - .30 * clamp01((u - .45) / .4) * clamp01((v - .15) / .5));
            const n = rnd() - .5;
            for (let c = 0; c < 3; c++) out[i + c] = clamp(Math.round(clamp01((1 - Math.exp(-px[c] * 1.25)) * f) * 255 + n), 0, 255) / 255;
        }
    }
    return out;
}
function picture(p) { // p.photo: 640x480 RGBA bytes, already cropped
    let d = new Float32Array(W * H * 3);
    for (let i = 0, j = 0; i < W * H * 4; i += 4) for (let c = 0; c < 3; c++) d[j++] = p.photo[i + c] / 255;
    if (p.photoStyle !== 'color') {
        const [dark, bright] = p.photoStyle === 'duo' ? p.duo.map(hex) : [BLACK, WHITE];
        for (let i = 0; i < d.length; i += 3) { const g = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; for (let c = 0; c < 3; c++) d[i + c] = dark[c] + (bright[c] - dark[c]) * g; }
    }
    d = blur(d, W, H, 3, p.blur || 0);
    for (let i = 0; i < d.length; i++) d[i] = Math.round(clamp01(d[i] * p.light) * 255) / 255;
    return d;
}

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
function scenery(p) {
    const key = JSON.stringify([p.scene, p.seed, p.base, p.glows, p.ribbons.map(r => r[5])]);
    if (scenery.key !== key) { scenery.im = SCENERY[p.scene](p, hex(p.base), p.ribbons.map(r => hex(r[5])), noise(p.seed * 7919 + 13)); scenery.key = key; }
    const im = scenery.im, out = new Float32Array(W * H * 3), rnd = noise(7);
    for (let y = 0, i = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3, j += 4) {
        const u = (x + .5) / W, v = (y + .5) / H, f = p.light * (1 - .18 * clamp01(1 - u / .6) * clamp01(1.2 - Math.abs(v - .5))), n = rnd() - .5;
        for (let c = 0; c < 3; c++) out[i + c] = clamp(Math.round(clamp01(im.d[j + c] * f) * 255 + n), 0, 255) / 255;
    }
    return out;
}
const ground = p => (p.photo ? picture(p) : p.scene === 'waves' ? waves(p) : scenery(p));

function shaded(d, p) { // darker borders
    if (!p.vignette) return d;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3) {
        let e = clamp01((Math.hypot((x + .5) / W * 2 - 1, (y + .5) / H * 2 - 1) - .45) / .85); e = 1 - p.vignette * .9 * e * e * (3 - 2 * e);
        for (let c = 0; c < 3; c++) d[i + c] = Math.round(d[i + c] * e * 255) / 255;
    }
    return d;
}
function textured(d, p) {
    if (p.texture === 'none') return d;
    const o = d.slice(), rnd = noise(99), row = new Float32Array(W / 2);
    for (let y = 0, i = 0; y < H; y++) {
        if (p.texture === 'grain' && !(y & 1)) for (let x = 0; x < row.length; x++) row[x] = (Math.floor(rnd() * 3) - 1) * 8 / 255;
        for (let x = 0; x < W; x++, i += 3) for (let c = 0; c < 3; c++) o[i + c] = p.texture === 'lines' ? (y & 2 ? Math.round(d[i + c] * .74 * 255) / 255 : d[i + c]) : clamp01(d[i + c] + row[x >> 1]);
    }
    return o;
}

// ---------- the theme ----------
function Theme(p, assets) {
    const t = this, made = new Map(), softened = new Map();
    t.p = p = { ...DEFAULTS, ...p };
    t.plain = shaded(ground(p), p);
    t.bg = textured(t.plain, p);
    t.tint = hex(p.tint);
    t.ink = light(hex(p.ink));
    t.symbol = light(hex(p.symbol));
    const white = lum(...t.ink) > .99;
    t.pale = white ? hex('#ECE8F5') : t.ink; // names under the symbols that are not selected
    t.value = white ? hex('#E4DFF0') : t.ink;
    t.accent = hex(p.accent);
    // white symbols sit on this one: a light accent is made darker for them
    t.solid = t.accent.slice();
    while (1.05 / (lum(...t.solid) + .05) < 2.5) t.solid = t.solid.map(v => v * .96);
    t.fill = against(t.solid, t.ink, 4.5); // a line of text goes on this one
    t.soft = s => { if (!softened.has(s)) softened.set(s, blur(t.plain, W, H, 3, s)); return softened.get(s); };
    t.corner = (r, w, h) => (p.round === 1 ? r : Math.min(r * p.round, w / 2, h / 2));
    t.text = (im, x, y, v, size, weight, o) => text(im, x, y, v, size, weight, { color: t.ink, family: p.font, ...o });
    t.width = (v, size, weight) => textWidth(v, size, weight, p.font);
    t.glyph = (name, size) => (p.icons === 'line' ? lineGlyph : p.icons === 'pixel' ? pixelGlyph : glyph)(name, size);
    // a white symbol of the menu in the colour of the symbols; the ones of the header sit on the highlight colour and stay white
    t.recoloured = name => !name.startsWith('header/') && lum(...t.symbol) < .99;
    t.sign = name => {
        if (!t.recoloured(name)) return assets.symbols[name];
        if (!made.has('sign ' + name)) { const im = copy(assets.symbols[name]); for (let i = 0; i < im.d.length; i++) if (i % 4 !== 3) im.d[i] *= t.symbol[i % 4]; made.set('sign ' + name, im); }
        return made.get('sign ' + name);
    };
    t.img = name => { if (!made.has(name)) made.set(name, PICTURES[name](t, assets)); return made.get(name); };
    t.once = name => made.get(name) || PICTURES[name](t, assets); // not kept: for the whole theme
}
Theme.prototype.part = function (y0, y1, x0 = 0, x1 = W, f = 1) {
    const im = empty(x1 - x0, y1 - y0), bg = f !== 1 && this.p.texture === 'grain' ? this.plain : this.bg; // grain makes big files
    for (let y = y0, i = 0; y < y1; y++) for (let x = x0; x < x1; x++, i += 4) {
        const p = (y * W + x) * 3; for (let c = 0; c < 3; c++) im.d[i + c] = bg[p + c] * f; im.d[i + 3] = 1;
    }
    return im;
};

function wordmark(t, im, x, y, size) {
    const word = t.p.word || 'RedOnion';
    while (size > 9 && t.width(word, size, 700) > 144) size -= .5;
    y += .6; if (t.p.word) return t.text(im, x, y, word, size, 700);
    t.text(im, x, y, 'Red', size, 700, { color: t.accent });
    return t.text(im, x + t.width('Red', size, 700), y, 'Onion', size, 700);
}
function button(t, letter, main, size = 18, side = 32) {
    const im = paint(empty(side, side), mask(side, side, c => disc(c, side / 2, side / 2, side / 2 - 1)), 0, 0, main ? t.solid : WHITE, main ? 1 : .26);
    paint(im, rimMask(shape(side, side, 1, 1, side - 2, side - 2, side / 2 - 1), .7), 0, 0);
    return t.text(im, side / 2, side / 2 - .1, letter, size, 700, { anchor: 'm', shadow: false, color: main ? WHITE : t.ink });
}

const PICTURES = {};
const add = (name, f) => { PICTURES[name] = f; };

// kept upside down: the menu wants it so
add('background', t => { const o = empty(W, H), n = W * H; for (let i = 0; i < n; i++) { const p = (n - 1 - i) * 3; for (let c = 0; c < 3; c++) o.d[i * 4 + c] = t.bg[p + c]; o.d[i * 4 + 3] = 1; } return o; });
add('bg-title', t => over(t.part(0, 60), glass(t, W, 60, [490, 9, 142, 42], 21, { band: 13, shift: 14, soft: 4, haze: .09, veil: .18, shadow: .25 })));
add('tips-bar-bg', t => glass(t, W, 60, [8, 6, 624, 48], 24, { band: 15, shift: 17, soft: 5, haze: .08, veil: .28, shadow: .25, pos: [0, 420] }));
add('miyoo-topbar', t => wordmark(t, empty(148, 42), 1, 21, 25));

// main menu: each card has the piece of background that is behind it
for (const [name, g, i] of [['favorite', 'star', 0], ['game', 'game', 1], ['app', 'grid', 2], ['setting', 'gear', 3], ['recent', 'clock', 0], ['retroarch', 'arcade', 2]]) {
    const pos = [10 + 155 * i, 66];
    add('ic-' + name + '-f', t => shadowed(glass(t, 156, 328, [5, 14, 146, 262], 32, { band: 24, shift: 27, soft: 1.6, haze: .15, shine: 1.25, shadow: .55, halo: true, pos }), t.glyph(g, 92), 32, 64, t.symbol));
    add('ic-' + name + '-n', t => shadowed(glass(t, 156, 328, [11, 28, 134, 238], 28, { band: 20, shift: 21, soft: 5, haze: .06, veil: .26, shine: .75, shadow: .35, pos }), t.glyph(g, 78), 39, 75, t.symbol, .74));
}
add('dot-a', t => paint(empty(24, 14), mask(24, 14, c => disc(c, 12, 7, 5)), 0, 0, t.symbol));
add('dot-n', t => paint(empty(24, 14), mask(24, 14, c => disc(c, 12, 7, 3.5)), 0, 0, t.symbol, .42));
add('progress-dot', t => paint(empty(8, 8), mask(8, 8, c => disc(c, 4, 4, 4)), 0, 0, t.accent));

// lists
const ROW = { body: .10, edge: .14, veil: .24, border: 1.25 };
add('bg-list-s', t => chosen(t, W, 60, [8, 4, 624, 52], 20, ROW));
add('bg-list-l', t => chosen(t, W, 90, [8, 4, 624, 82], 24, ROW));
for (let n = 7; n <= 20; n++) { const h = Math.floor(360 / n); add('bg-list-s_' + n, t => chosen(t, W, h, [8, 1, 624, h - 2], Math.min(20, (h - 2) / 2 - .5), ROW)); }
add('preview-bg', t => over(t.part(60, 420, 384), glass(t, 256, 360, [0, 6, 250, 348], 26, { band: 20, shift: 22, soft: 5, haze: .08, veil: .16, shadow: .45, pos: [384, 60] })));
add('div-line-h', t => empty(W, 4));
add('div-line-v-01', t => empty(4, 360));
add('thumb-default', t => shadowed(clear(t, 212, 304, [4, 4, 204, 296], 24, { veil: .30 }), glyph('photo', 92), 60, 106, t.symbol, .70));
add('Empty', t => t.text(empty(208, 62), 104, 31, 'Empty', 34, 500, { anchor: 'm', alpha: .75 }));
add('ic-favorite-mark', t => {
    const s = glyph('star', 24), o = blurMask(pad(s, 4), 1.1);
    for (let i = 0; i < o.d.length; i++) o.d[i] = clamp01(o.d[i] * 3);
    return paint(paint(empty(34, 39), o, 1, 3), s, 5, 7, t.accent);
});
add('num-bg', t => paint(empty(44, 24), mask(44, 24, c => box(c, 0, 0, 44, 24, 12)), 0, 0, WHITE, .95));
add('list-num', t => { const a = empty(90, 14); for (let i = 0; i < 10; i++) t.text(a, 9 * i + 4.5, 7, String(i), 13, 700, { color: hex('#2a1650'), anchor: 'm', shadow: false }); return a; });

// console and app grids
add('bg-game-item-n', t => empty(154, 170));
add('bg-game-item-f', t => chosen(t, 154, 170, [4, 4, 146, 160], 26, { body: .12, veil: .20 }));
add('bg-ra-list-item', t => chosen(t, 214, 120, [4, 4, 204, 110], 24, { body: .12, veil: .20 }));
add('bg-button-f', t => chosen(t, 232, 68, [4, 6, 224, 56], 28, { body: .14, veil: .10 }));

// over the screen: almost opaque, so that the text behind does not show
for (let n = 1; n <= 6; n++)
    add('bg-pop-menu-' + n, t => glass(t, 385, 60 * n + 10, [6, 1, 372, 60 * n + 2], 26, { band: 18, shift: 22, soft: 14, haze: .07, veil: .30, shine: .9, shadow: .5, alpha: .97 }));
add('bg-list-popup-s', t => chosen(t, 385, 60, [13, 6, 358, 49], 20, { body: .12, veil: 0 }));
add('pop-bg', t => glass(t, W, 330, [24, 1, 592, 300], 34, { band: 24, shift: 28, soft: 14, haze: .07, veil: .34, shine: .9, shadow: .5, pos: [0, 75], alpha: .97 }));

// Tweaks: its tiles, and the box of the dialogs (a third of it is a corner, the middle is repeated)
add('extra/tweaks-tile-n', t => clear(t, 196, 160, [1, 1, 194, 158], 24, { body: .09, veil: .24 }));
add('extra/tweaks-tile-f', t => clear(t, 196, 160, [1, 1, 194, 158], 24, { body: .10, top: .14, edge: .16, veil: .62, border: 1.3, tint: t.solid.map(v => v * .8) }));
add('extra/dialog-panel', t => {
    const s = shape(72, 72, .5, .5, 71, 71, Math.min(23, t.corner(22, 71, 71))), im = empty(72, 72); let mean = [0, 0, 0];
    for (let i = 0; i < t.bg.length; i++) mean[i % 3] += t.bg[i];
    mean = mean.map(v => v / (W * H) * .62 + .035);
    while (1.05 / (lum(...mean) + .05) < 7) mean = mean.map(v => v * .95);
    for (let i = 0; i < 72 * 72; i++) {
        const a = inside(s, i); if (!a) continue;
        const v = (s.d[i] > -20 ? .10 * Math.exp(-clamp(-s.d[i], 0, 99) / 4) : 0) + rim(s, i) * .75;
        for (let c = 0; c < 3; c++) im.d[i * 4 + c] = clamp01(mean[c] + v); im.d[i * 4 + 3] = a;
    }
    return im;
});

// search keyboard (what is behind the keys is black, painted by the menu)
for (const [n, wide] of [['01', 52], ['02', 112]]) {
    const key = t => glass(t, wide, 52, [1, 1, wide - 2, 50], 14, { band: 10, shift: 10, soft: 14, haze: .10, veil: .35, shine: .8, shadow: 0, pos: [300, 215] });
    add('bg-btn-' + n + '-n', key);
    add('bg-btn-' + n + '-f', t => {
        const s = shape(wide, 52, 1, 1, wide - 2, 50, t.corner(14, wide - 2, 50)), l = { w: wide, h: 52, d: new Float32Array(wide * 52) };
        for (let i = 0; i < l.d.length; i++) l.d[i] = (rim(s, i) * .9 + .16 * Math.exp(-(Math.floor(i / wide) + .5) / 14)) * inside(s, i);
        return paint(paint(key(t), fillMask(s, .88), 0, 0, against(t.solid, t.ink, 2.5)), l, 0, 0);
    });
}
add('input', t => glass(t, 592, 52, [0, 1, 592, 50], 18, { band: 12, shift: 14, soft: 8, haze: .08, veil: .45, shadow: 0, pos: [24, 64] }));

// buttons
add('icon-A-54', t => button(t, 'A', true));
add('icon-B-54', t => button(t, 'B', false));
add('icon-SELECT-54', t => button(t, 'SEL', false, 12));
add('extra/icon-X-54', t => button(t, 'X', false));
add('header-badge', t => { const s = shape(32, 32, 0, 0, 32, 32, t.corner(10, 32, 32)), l = { w: 32, h: 32, d: new Float32Array(1024) }; for (let i = 0; i < 1024; i++) l.d[i] = rim(s, i) * .8; return paint(paint(empty(32, 32), fillMask(s), 0, 0, t.solid), l, 0, 0); });

// battery and Wi-Fi
function battery(level, color = WHITE, charging = false) {
    const im = paint(empty(88, 48), mask(88, 48, c => {
        c.lineWidth = 1.7; c.beginPath(); c.roundRect(1.85, 16.85, 24.3, 14.3, 4.15); c.stroke(); box(c, 28.2, 21, 30.4, 27, 1);
        if (level) box(c, 4, 19, 4 + 20 * level, 29, 2.4);
    }), 0, 0, color);
    if (charging) { paint(im, blurMask(pad(glyph('bolt', 20), 4), .9), 0, 10, hex('#1a1030')); paint(im, glyph('bolt', 18), 5, 15, hex('#ffe27a')); }
    return im;
}
for (const [n, v, low] of [['0%', 0, 1], ['20%', .18, 1], ['50%', .45, 0], ['80%', .72, 0], ['full', 1, 0]]) add('power-' + n + '-icon', t => battery(v, low ? t.accent : t.symbol));
add('ic-power-charge-100%', t => battery(1, hex('#7ef0a0'), true));
for (let n = 1; n <= 4; n++)
    add('icon-wifi-signal-0' + n, t => {
        const part = on => mask(46, 46, c => {
            c.lineCap = 'butt'; c.lineWidth = 3.3;
            [6.5, 13, 19.5].forEach((r, i) => { if ((i < n - 1) === on) { c.beginPath(); c.arc(23, 34, r - 1.65, 226 * Math.PI / 180, 314 * Math.PI / 180); c.stroke(); } });
            if (on) disc(c, 23, 33.5, 3);
        });
        return paint(paint(empty(46, 46), part(false), 0, 0, t.symbol, .25), part(true), 0, 0, t.symbol);
    });

// switches, brightness
for (const on of [false, true])
    add('extra/toggle-' + (on ? 'on' : 'off'), t => shadowed(clear(t, 68, 48, [3, 8, 62, 32], 16, { body: .10, veil: on ? .95 : .35, tint: on ? hex('#2fc46a') : BLACK }), mask(26, 26, c => disc(c, 13, 13, 13)), on ? 36 : 6, 11, WHITE, on ? 1 : .8, 2));
for (let i = 0; i <= 10; i++)
    add('extra/lum' + i, t => {
        const a = clear(t, 40, 369, [6, 4, 28, 316], 14, { body: .16, veil: .55 }), tall = 30 * i;
        if (i) paint(a, mask(40, 369, c => box(c, 12, 312 - tall, 28, 312, 8)), 0, 0, t.accent);
        shadowed(a, mask(22, 22, c => disc(c, 11, 11, 11)), 9, clamp(312 - tall - 11, 6, 296), WHITE, 1, 2);
        paint(a, mask(40, 40, c => disc(c, 20, 19, 15)), 0, 328, BLACK, .5);
        return paint(a, glyph('sun', 24), 8, 335, t.symbol);
    });

// GameSwitcher
add('extra/gs-top-bar', t => wordmark(t, over(t.part(0, 40), glass(t, W, 40, [6, 3, 628, 34], 17, { band: 12, shift: 13, soft: 4, haze: .09, veil: .22, shadow: 0 })), 20, 20, 21));
for (const alt of [false, true])
    add('extra/gs-bottom-bar' + (alt ? '-alt' : ''), (t, as) => {
        const a = over(t.part(440, 480), glass(t, W, 40, [6, 3, 628, 34], 17, { band: 12, shift: 13, soft: 5, haze: .08, veil: .26, shadow: 0, pos: [0, 440] }));
        const pill = (x, s, w) => { paint(a, mask(w, 20, c => box(c, 0, 0, w, 20, 10)), x, 10, WHITE, .26); t.text(a, x + w / 2, 20.5, s, 11, 700, { anchor: 'm', shadow: false }); return x + w + 5; };
        const round = (x, l, main) => { over(a, button(t, l, main, 14, 24), x, 8); return x + 29; };
        const word = (x, s) => t.text(a, x, 20, s, 17, 500, { slant: true });
        const right = x => { x = pill(x, 'SELECT', 56); paint(a, as.gs.time, x, 0, t.symbol); x = pill(x + 36, 'START', 50); paint(a, as.gs.home, x, 0, t.symbol); };
        const middle = x => { x = round(x, 'Y', false); paint(a, as.gs.screen, x, 0, t.symbol); x = round(x + 36, 'X', false); paint(a, as.gs.bin, x, 0, t.symbol); };
        if (!alt) { let x = round(16, 'A', true); word(x, 'Resume'); x = round(x + 78, 'B', false); word(x, 'Exit'); middle(322); right(448); }
        else { right(18); middle(262); word(round(448, 'B', false), 'Exit'); word(round(526, 'A', true), 'Resume'); }
        return a;
    });

// full screens
function lens(t, im, cx, cy, g, r = 62) {
    over(im, glass(t, W, H, [cx - r, cy - r, 2 * r, 2 * r], r, { band: 22, shift: 26, soft: 2.5, haze: .12, veil: .10, shine: 1.15, shadow: .5 }));
    return shadowed(im, glyph(g, 60), cx - 30, cy - 30, t.symbol);
}
for (const [name, label, gs] of [['Screen_Off', 'Shutting down...', ['power']], ['Screen_Off_Save', 'Saving progress...', ['disk', 'power']], ['splash-saving', 'Saving progress...', ['disk']]])
    add('extra/' + name, t => { const a = t.part(0, H, 0, W, .8); gs.forEach((g, i) => lens(t, a, gs.length === 1 ? 320 : 235 + 170 * i, 215, g)); return t.text(a, 320, 335, label, 26, 500, { anchor: 'm' }); });
add('extra/bootScreen', (t, as) => {
    const a = over(t.part(0, H, 0, W, .8), glass(t, W, H, [170, 82, 300, 300], 58, { band: 34, shift: 40, soft: 2.5, haze: .10, veil: .30, shine: 1.2, shadow: .5 }));
    const l = empty(260, 260);
    for (let i = 0; i < 260 * 260; i++) { const w = as.logo.d[i * 4]; for (let c = 0; c < 3; c++) l.d[i * 4 + c] = t.accent[c] * (1 - w) + w; l.d[i * 4 + 3] = as.logo.d[i * 4 + 1]; }
    return over(a, l, 190, 102);
});
const chargeBase = t => t.charge || (t.charge = over(over(t.part(0, H, 0, W, .55), glass(t, W, H, [200, 175, 226, 124], 38, { band: 26, shift: 32, soft: 2.5, haze: .10, veil: .35, shine: 1.2, shadow: .5 })),
    glass(t, W, H, [434, 213, 16, 48], 8, { band: 6, shift: 8, soft: 2.5, haze: .25, shine: 1.1, shadow: 0 })));
for (let n = 0; n < FRAMES; n++)
    add('extra/chargingState' + n, t => {
        const wide = 30 + 168 * (n / 23), q = n / 23 * 2, honey = hex('#ffb43d'), green = hex('#39d17c');
        const c = [0, 1, 2].map(i => (q < 1 ? t.accent[i] * (1 - q) + honey[i] * q : honey[i] * (2 - q) + green[i] * (q - 1)));
        const a = copy(chargeBase(t)), w = Math.ceil(wide) + 4, s = shape(w, 100, 2, 2, wide, 96, wide > 52 ? 26 : wide / 2), f = empty(w, 100);
        for (let i = 0; i < w * 100; i++) {
            const m = inside(s, i); if (!m) continue;
            const k = .78 + .30 * Math.exp(-clamp01((Math.floor(i / w) + .5 - 2) / 96) * 3);
            for (let j = 0; j < 3; j++) f.d[i * 4 + j] = clamp01(c[j] * k); f.d[i * 4 + 3] = m * .92;
        }
        over(a, f, 212, 187); paint(a, rimMask(s, .6), 212, 187);
        return shadowed(a, glyph('bolt', 58), 284, 208);
    });

// ---------- readability: white text on this theme ----------
function contrast(t, enough = 0) { // enough: below it the rest is not measured
    const worst = (im, x0, y0, x1, y1, col) => {
        const L = lum(...col), v = [];
        for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const i = (y * im.w + x) * 4, a = im.d[i + 3], l = lum(im.d[i] * a, im.d[i + 1] * a, im.d[i + 2] * a); v.push((Math.max(l, L) + .05) / (Math.min(l, L) + .05)); }
        v.sort((a, b) => a - b); return v[Math.floor(v.length * .02)];
    };
    const bg = t.part(0, H), sel = copy(bg), r = [];
    for (let i = 0; i < 6; i++) over(sel, t.img('bg-list-s'), 0, 60 + 60 * i);
    for (let i = 0; i < 6; i++) { r.push(worst(bg, 24, 70 + 60 * i, 380, 112 + 60 * i, t.ink), worst(sel, 24, 70 + 60 * i, 380, 112 + 60 * i, t.ink), worst(bg, 400, 70 + 60 * i, 600, 112 + 60 * i, t.value), 1.5 * worst(bg, 18, 70 + 60 * i, 56, 112 + 60 * i, t.symbol)); }
    if (Math.min(...r) < enough) return Math.min(...r);
    const foot = over(copy(bg), t.img('tips-bar-bg'), 0, 420);
    r.push(worst(foot, 60, 438, 600, 464, t.ink), worst(t.img('pop-bg'), 56, 15, 536, 225, t.ink));
    for (const n of ['favorite', 'game', 'app', 'setting']) if (Math.min(...r) >= enough) r.push(1.1 * worst(t.img('ic-' + n + '-n'), 30, 206, 126, 230, t.pale), 1.1 * worst(t.img('ic-' + n + '-f'), 30, 206, 126, 230, t.ink));
    return Math.min(...r);
}

// ---------- preview: the menu, laid out as Open MainUI does ----------
const TITLES = ['Paper Planes', 'Crystal Caves', 'Deep Ocean', 'Iron Valley', 'Lantern Bay', 'Moon Garden'];
const SETTINGS = [['icon-Shutdown', 'Shutdown', ''], ['icon-brightness-48', 'Brightness', '07/10'], ['icon-setting-wifi', 'Wi-Fi', 'Home'], ['sound-icon', 'Menu sound', '00/20'], ['icon-sleep-48', 'Sleep timer', '5 min'], ['icon-device-info-48', 'About', '']];
const TILES = [['look', 'Look', 'Colors, style, icons'], ['home', 'Home', 'Consoles, apps'], ['play', 'Games', 'Lists, covers, saves'], ['buttons', 'Buttons', 'MENU, X, Y'], ['screen', 'Screen', 'Blue light, bar'], ['system', 'System', 'Network, battery']];
const COVERS = [['#ff8a3d', '#6a1b9a'], ['#23d5ab', '#1b3a8a'], ['#b8f07c', '#0b6e4f'], ['#ffd76a', '#c2183f'], ['#ff6a88', '#3a1c71'], ['#7ad7ff', '#26348b']];

function frame(t, title, badge, hints, count, as) {
    const im = t.part(0, H); over(im, t.img('bg-title'));
    if (title === null) over(im, t.img('miyoo-topbar'), 20, 9);
    else {
        if (badge) { over(im, t.img('header-badge'), 16, 14); const s = as.symbols['header/' + badge]; over(im, s, Math.round(32 - s.w / 2), Math.round(30 - s.h / 2)); }
        t.text(im, badge ? 60 : 20, 29.5, title, 25, 700);
    }
    over(im, t.img('icon-wifi-signal-03'), 505, 7); over(im, t.img('power-50%-icon'), 552, 6); t.text(im, 588, 30, '56%', 16, 500);
    over(im, t.img('tips-bar-bg'), 0, 420);
    hints.forEach(([b, s], i) => { over(im, t.img('icon-' + b + '-54'), 20 + 156 * i, 434); t.text(im, 57 + 157 * i, 450, s, 22, 500, { slant: true }); });
    if (count) t.text(im, 615, 450, count, 22, 500, { anchor: 'r', slant: true });
    return im;
}
function cover(i) {
    const c = context(250, 250), [a, b] = COVERS[i], g = c.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(0, 0, 250, 250); c.fillStyle = '#ffecb4'; disc(c, 90 + 14 * i, 105, 46); c.fillStyle = 'rgba(0,0,0,.72)';
    c.beginPath(); c.moveTo(0, 250); for (let x = 0; x <= 250; x += 5) c.lineTo(x, 190 + 16 * Math.sin(x / (18 + 4 * i) + i)); c.lineTo(250, 250); c.fill();
    return fromPixels(c.getImageData(0, 0, 250, 250));
}
function fromPixels(p) { const o = empty(p.width, p.height); for (let i = 0; i < o.d.length; i++) o.d[i] = p.data[i] / 255; return o; }

const SCREENS = {
    home(t, as, sel) {
        const im = frame(t, null, null, [['A', 'SELECT']], '', as);
        ['favorite', 'game', 'app', 'setting'].forEach((n, i) => {
            over(im, t.img('ic-' + n + (i === sel ? '-f' : '-n')), 10 + 155 * i, 66);
            t.text(im, 87 + 155 * i, 284, ['Favorites', 'Games', 'Apps', 'Settings'][i], 20, 500, { anchor: 'm', color: i === sel ? t.ink : t.pale });
            over(im, t.img(i === sel ? 'dot-a' : 'dot-n'), 262 + 29 * i, 390);
        });
        return im;
    },
    list(t, as, sel) {
        const im = frame(t, 'Game Boy', null, [['A', 'SELECT'], ['B', 'BACK']], (sel + 1) + '/12', as);
        over(im, t.img('bg-list-s'), 0, 60 + 60 * sel); over(im, t.img('preview-bg'), 384, 60); over(im, cover(sel), 384, 115);
        TITLES.forEach((n, i) => t.text(im, 34, 90 + 60 * i, n, 24, 700));
        return im;
    },
    settings(t, as, sel) {
        const im = frame(t, 'Settings', 'settings', [['A', 'SELECT'], ['B', 'BACK']], (sel + 1) + '/10', as);
        over(im, t.img('bg-list-s'), 0, 60 + 60 * sel);
        SETTINGS.forEach(([ic, n, v], i) => { const s = t.sign(ic); over(im, s, Math.round(37 - s.w / 2), Math.round(90 + 60 * i - s.h / 2)); t.text(im, 65, 90 + 60 * i, n, 24, 700); if (v) t.text(im, 475, 90 + 60 * i, v, 24, 700, { anchor: 'm', color: t.value }); });
        return im;
    },
    tweaks(t, as, sel) {
        const im = frame(t, 'Tweaks', 'settings', [['A', 'SELECT'], ['B', 'BACK']], '', as);
        TILES.forEach(([ic, n, d], i) => {
            const x = 14 + 208 * (i % 3), y = 76 + 172 * Math.floor(i / 3), s = as.tiles[ic];
            over(im, t.img('extra/tweaks-tile-' + (i === sel ? 'f' : 'n')), x, y); over(im, s, x + Math.round((196 - s.w) / 2), y + 22);
            t.text(im, x + 98, y + 104, n, 24, 700, { anchor: 'm' }); t.text(im, x + 98, y + 134, d, 18, 400, { anchor: 'm' });
        });
        return im;
    },
    dialog(t, as, sel) {
        const im = SCREENS.list(t, as, sel);
        for (let i = 0; i < 640 * 420 * 4; i++) if (i % 4 !== 3) im.d[i] *= .34;
        over(im, t.img('pop-bg'), 0, 75);
        t.text(im, 320, 100, 'Delete game from SD card?', 25, 700, { anchor: 'm' });
        t.text(im, 320, 160, 'Confirm that you want to delete', 24, 500, { anchor: 'm' }); t.text(im, 320, 192, 'this game from your SD card.', 24, 500, { anchor: 'm' });
        [['A', 'OK'], ['B', 'CANCEL']].forEach(([b, s], i) => { over(im, t.img('icon-' + b + '-54'), 252, 235 + 42 * i); t.text(im, 294, 251 + 42 * i, s, 22, 500, { slant: true }); });
        return im;
    },
    on: t => t.img('extra/bootScreen'),
    off: t => t.img('extra/Screen_Off'),
    charging: (t, as, sel) => t.once('extra/chargingState' + clamp(sel, 0, FRAMES - 1))
};

// ---------- files ----------
function bytes(im) {
    const o = new Uint8ClampedArray(im.w * im.h * 4);
    for (let i = 0; i < o.length; i++) o[i] = Math.floor(clamp01(im.d[i]) * 255 + .5);
    return o;
}
const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function crc32(...parts) { let c = 0xFFFFFFFF; for (const b of parts) for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
async function deflate(data) {
    const s = new Blob([data]).stream().pipeThrough(new CompressionStream('deflate'));
    return new Uint8Array(await new Response(s).arrayBuffer());
}
async function png(im) {
    const px = bytes(im); let solid = true;
    for (let i = 3; i < px.length; i += 4) if (px[i] !== 255) { solid = false; break; }
    const n = solid ? 3 : 4, row = im.w * n, raw = new Uint8Array(row * im.h);
    for (let i = 0, j = 0; i < px.length; i += 4) { raw[j++] = px[i]; raw[j++] = px[i + 1]; raw[j++] = px[i + 2]; if (!solid) raw[j++] = px[i + 3]; }
    const out = new Uint8Array((row + 1) * im.h), tries = [0, 1, 2, 3, 4].map(() => new Uint8Array(row));
    for (let y = 0; y < im.h; y++) {
        const sums = [0, 0, 0, 0, 0];
        for (let x = 0; x < row; x++) {
            const v = raw[y * row + x], a = x >= n ? raw[y * row + x - n] : 0, b = y ? raw[(y - 1) * row + x] : 0, c = x >= n && y ? raw[(y - 1) * row + x - n] : 0;
            const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c), pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
            const f = [v, v - a, v - b, v - ((a + b) >> 1), v - pr];
            for (let k = 0; k < 5; k++) { const q = f[k] & 255; tries[k][x] = q; sums[k] += q < 128 ? q : 256 - q; }
        }
        const best = sums.indexOf(Math.min(...sums)); out[y * (row + 1)] = best; out.set(tries[best], y * (row + 1) + 1);
    }
    const head = new Uint8Array(13), v = new DataView(head.buffer); v.setUint32(0, im.w); v.setUint32(4, im.h); head[8] = 8; head[9] = solid ? 2 : 6;
    const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])];
    for (const [type, data] of [['IHDR', head], ['IDAT', await deflate(out)], ['IEND', new Uint8Array(0)]]) {
        const l = new Uint8Array(4), c = new Uint8Array(4), n4 = new TextEncoder().encode(type);
        new DataView(l.buffer).setUint32(0, data.length); new DataView(c.buffer).setUint32(0, crc32(n4, data)); parts.push(l, n4, data, c);
    }
    return new Uint8Array(await new Blob(parts).arrayBuffer());
}
function zip(files) { // [name, bytes]; not compressed again: PNGs already are
    const parts = [], index = [], now = new Date(), enc = new TextEncoder(); let at = 0;
    const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, date = Math.max(0, now.getFullYear() - 1980) << 9 | now.getMonth() + 1 << 5 | now.getDate();
    for (const [name, data] of files) {
        const n = enc.encode(name), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), crc = crc32(data);
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(10, time, true); h.setUint16(12, date, true);
        h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true);
        c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(12, time, true); c.setUint16(14, date, true);
        c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true);
        parts.push(new Uint8Array(h.buffer), n, data); index.push(new Uint8Array(c.buffer), n); at += 30 + n.length + data.length;
    }
    const size = index.reduce((s, b) => s + b.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
    return new Blob([...parts, ...index, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
function config(t) {
    const p = t.p, [, , larger = 1, only] = FONTS[p.font], n = size => Math.round(size * larger), f = w => p.font + '-' + (only || w) + '.ttf', ink = toHex(t.ink), pale = toHex(t.pale), value = toHex(t.value), face = p.font === 'Exo2' ? 'Exo 2' : p.font === 'Jersey10' ? 'Jersey 10' : p.font;
    return JSON.stringify({
        name: p.name, author: p.author || 'Unknown',
        description: 'Liquid glass look by Guilhermecmt, made with the RedOnion theme creator. White symbols from Silky RedOnion by DiMo + fireball33x. Font: ' + face + '.',
        batteryPercentage: { visible: true, font: f(500), color: ink, size: n(16), offsetX: 36, fixed: true },
        title: { font: f(700), size: n(25), color: ink, align: 'left' },
        hint: { font: f(500), size: n(22), color: ink },
        currentpage: { color: ink }, total: { color: ink },
        grid: { font: f(500), grid1x4: n(20), grid3x4: n(18), color: pale, selectedcolor: ink },
        list: { font: f(400), size: n(24), color: ink, valuecolor: value, arrows: 'selected', settingsicons: 'compact' },
        keyboard: { color: ink },
        gamelist: { bold: true, iconleftmargin: 18, searchcolor: '#FFD76A' }
    }, null, 4) + '\n';
}

// ---------- what the page calls ----------
async function pixels(data) {
    const b = await createImageBitmap(new Blob([data], { type: 'image/png' })), c = context(b.width, b.height); c.drawImage(b, 0, 0);
    return fromPixels(c.getImageData(0, 0, b.width, b.height));
}
// files: {fonts: {Rubik: {400: bytes..}..}, licences: {Rubik: bytes..}, symbols: {name: bytes}, tiles: {name: bytes}, logo, gs}
async function createEngine(files, setFont) {
    for (const f in files.fonts) for (const w in files.fonts[f]) await setFont(f, w, files.fonts[f][w]);
    const as = { symbols: {}, tiles: {}, logo: await pixels(files.logo), gs: {} };
    for (const n in files.symbols) as.symbols[n] = await pixels(files.symbols[n]);
    for (const n in files.tiles) as.tiles[n] = await pixels(files.tiles[n]);
    const g = await pixels(files.gs); let x0 = 0;
    for (const [n, w] of [['screen', 28], ['bin', 25], ['time', 25], ['home', 26]]) {
        const m = as.gs[n] = { w, h: 40, d: new Float32Array(w * 40) };
        for (let y = 0; y < 40; y++) for (let x = 0; x < w; x++) m.d[y * w + x] = g.d[(y * g.w + x0 + x) * 4];
        x0 += w;
    }
    let theme = null;
    return {
        names: Object.keys(PICTURES),
        set(p) { theme = new Theme(p, as); },
        contrast: () => contrast(theme),
        // the look with the most light with which the text can still be read
        readable(p) {
            p = { ...DEFAULTS, ...p };
            const dim = k => ({ ...p, light: p.light * k, tint: p.tintAmount ? toHex(hex(p.tint).map(v => v * k)) : p.tint });
            const good = q => { theme = new Theme(q, as); return contrast(theme, 4.5) >= 4.5; };
            let best = p, low = .3, high = 1;
            if (!good(p)) {
                for (let i = 0; i < 3 && !good(dim(low)); i++) { // darker is not enough: lighter letters, clearer glass
                    p.ink = toHex(mix(hex(p.ink), WHITE, .6)); p.symbol = toHex(mix(hex(p.symbol), WHITE, .6)); p.frost *= .3; low *= .8;
                }
                for (let i = 0; i < 4; i++) { const k = Math.sqrt(low * high); if (good(dim(k))) low = k; else high = k; }
                best = dim(low);
            }
            return { light: best.light, tint: best.tint, ink: best.ink, symbol: best.symbol, frost: best.frost };
        },
        // a small drawing of a background, for its button
        thumb(p, scene) {
            const bg = ground({ ...DEFAULTS, ...p, photo: null, scene }), o = new Uint8ClampedArray(160 * 66 * 4);
            for (let y = 0, i = 0; y < 66; y++) for (let x = 0; x < 160; x++, i += 4) {
                for (let c = 0; c < 3; c++) { let v = 0; for (let k = 0; k < 16; k++) v += bg[((130 + y * 4 + (k >> 2)) * W + x * 4 + (k & 3)) * 3 + c]; o[i + c] = v / 16 * 255; }
                o[i + 3] = 255;
            }
            return o;
        },
        screen: (name, sel) => bytes(SCREENS[name](theme, as, sel)),
        picture: name => { const im = theme.img(name); return { w: im.w, h: im.h, data: bytes(im) }; },
        async build(progress) {
            const p = theme.p, dir = p.name + '/', out = [], names = Object.keys(PICTURES), enc = new TextEncoder();
            for (let i = 0; i < names.length; i++) { out.push([dir + 'skin/' + names[i] + '.png', await png(theme.once(names[i]))]); progress((i + 1) / (names.length + 1)); }
            for (const n in files.symbols) out.push([dir + 'skin/' + n + '.png', theme.recoloured(n) ? await png(theme.sign(n)) : files.symbols[n]]);
            for (const w in files.fonts[p.font]) out.push([dir + p.font + '-' + w + '.ttf', files.fonts[p.font][w]]);
            const big = context(W, H); big.putImageData(new ImageData(bytes(SCREENS.home(theme, as, 1)), W, H), 0, 0);
            const small = context(480, 360); small.imageSmoothingQuality = 'high'; small.drawImage(big.canvas, 0, 0, 480, 360);
            out.push([dir + 'preview.png', await png(fromPixels(small.getImageData(0, 0, 480, 360)))], [dir + 'config.json', enc.encode(config(theme))],
                [dir + 'skin/extra/chargingState.json', enc.encode('{\n    "frame_delay": 80\n}\n')], [dir + 'OFL-' + p.font + '.txt', files.licences[p.font]]);
            out.sort((a, b) => (a[0] < b[0] ? -1 : 1)); progress(1);
            return zip(out);
        }
    };
}
root.createEngine = createEngine;
})(typeof self !== 'undefined' ? self : globalThis);
