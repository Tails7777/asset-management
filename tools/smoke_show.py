# -*- coding: utf-8 -*-
"""Печать блока SMOKE из .tmp_dom.html в .tmp_smoke_out.txt.
Запуск из корня репозитория: python tools/smoke_show.py"""
import io
import re
import html as H

d = io.open('.tmp_dom.html', encoding='utf-8', errors='replace').read()
m = re.search(r'<pre id="smoke"[^>]*>(.*?)</pre>', d, re.S)
if not m:
    print('NO SMOKE BLOCK; len=%d' % len(d))
else:
    txt = H.unescape(m.group(1)).strip()
    io.open('.tmp_smoke_out.txt', 'w', encoding='utf-8', newline='').write(txt + '\n')
    print('SMOKE BLOCK len=%d (см. .tmp_smoke_out.txt)' % len(txt))
