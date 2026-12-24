# Compara o zip feito pela pagina com um tema feito pelo gerador original. python -I comparar.py <zip> <pasta do tema>
import sys, os, io, zipfile, numpy as np
from PIL import Image
z = zipfile.ZipFile(sys.argv[1]); T = sys.argv[2]; assert z.testzip() is None
a = {n.split('/', 1)[1]: n for n in z.namelist()}; b = {os.path.relpath(os.path.join(r, f), T).replace('\\', '/') for r, _, fs in os.walk(T) for f in fs}
print('arquivos', len(a), len(b), 'so no zip', set(a) - b, 'so no tema', b - set(a)); r = []
for n in sorted(set(a) & b):
    d1 = z.read(a[n]); d2 = open(os.path.join(T, n), 'rb').read()
    if d1 == d2: continue
    if not n.endswith('.png'): print('difere', n); continue
    i1, i2 = Image.open(io.BytesIO(d1)), Image.open(io.BytesIO(d2))
    if i1.size != i2.size or i1.mode != i2.mode: print('TAMANHO/MODO', n, i1.size, i1.mode, i2.size, i2.mode); 
    if i1.size != i2.size: continue
    p, q = [np.asarray(i.convert('RGBA')).astype(float) for i in (i1, i2)]
    d = np.abs(np.concatenate([p[..., :3] * p[..., 3:] / 255 - q[..., :3] * q[..., 3:] / 255, p[..., 3:] - q[..., 3:]], -1)).max(-1); r.append((d.mean(), d.max(), (d > 24).mean() * 100, n))
r.sort(reverse=True); print('comparadas', len(r)); [print('media %.2f max %.0f acima de 24: %.2f%% %s' % x) for x in r[:14]]
