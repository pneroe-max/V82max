import sys, time
from Xlib import X, display
from Xlib.ext import xtest
d = display.Display(); r = d.screen().root
def tutte(w, out, x=0, y=0):
    for c in w.query_tree().children:
        try:
            g = c.get_geometry(); n = c.get_wm_name() or ''; at = c.get_attributes()
        except Exception: continue
        out.append((c, x + g.x, y + g.y, g.width, g.height, n if isinstance(n, str) else n.decode('utf8', 'ignore'), at.map_state)); tutte(c, out, x + g.x, y + g.y)
cmd = sys.argv[1]
if cmd == 'finestra':
    o = []; tutte(r, o); q = sorted([w for w in o if w[6] == 2 and w[3] > 100 and w[4] > 60], key=lambda w: w[3] * w[4])
    if not q: print('\n'.join(str(w[1:]) for w in o if w[6] == 2)); sys.exit(1)
    print(q[0][1], q[0][2], q[0][3], q[0][4])
elif cmd in ('muovi', 'clic'):
    x, y = int(float(sys.argv[2])), int(float(sys.argv[3])); xtest.fake_input(d, X.MotionNotify, x=x - 2, y=y - 2); d.sync(); time.sleep(.05); xtest.fake_input(d, X.MotionNotify, x=x, y=y); d.sync()
    if cmd == 'clic': time.sleep(.25); xtest.fake_input(d, X.ButtonPress, 1); d.sync(); time.sleep(.06); xtest.fake_input(d, X.ButtonRelease, 1); d.sync()
elif cmd == 'foto':
    g = r.get_geometry(); im = r.get_image(0, 0, g.width, g.height, X.ZPixmap, 0xffffffff)
    from PIL import Image
    Image.frombytes('RGB', (g.width, g.height), im.data, 'raw', 'BGRX').save(sys.argv[2])
