# -*- coding: utf-8 -*-
"""Efros AM: применение дизайн-системы Clean Cold v2.0 к index.html"""
import re, shutil, sys, io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
SRC = 'index.html'

NEW_CSS = r'''
<ВСТАВЬ СЮДА НОВЫЙ БЛОК <style>...</style> ЦЕЛИКОМ>
'''

REPS = [
 ("const C={blue:'#3D7BFF',violet:'#8B5CF6',cyan:'#22D3EE',green:'#3DDC97',acid:'#A3E635',amber:'#FFB020',orange:'#FF8A3D',red:'#FF4D6D',magenta:'#FF3DCB',dim:'#6C7599'};",
  "const C={blue:'#6366F1',violet:'#8B5CF6',cyan:'#22D3EE',green:'#10B981',acid:'#10B981',amber:'#F59E0B',orange:'#FB923C',red:'#F43F5E',magenta:'#EC4899',dim:'#64748B'};"),
 ('stroke="rgba(126,142,204,.16)"', 'stroke="rgba(148,163,184,.18)"'),
 ('stroke="rgba(126,142,204,.12)"', 'stroke="rgba(148,163,184,.14)"'),
 ('fill="#E9EDFC"', 'fill="#F1F5F9"'),
 ('fill="#6C7599"', 'fill="#64748B"'),
 ("'linear-gradient(90deg,'+C.green+','+C.acid+')'", "C.green"),
 ("'linear-gradient(90deg,'+C.amber+','+C.orange+')'", "C.amber"),
 ("'linear-gradient(90deg,'+C.red+','+C.magenta+')'", "C.red"),
 ('background:rgba(255,61,203,.22)', 'background:var(--line)'),
 ('border-bottom:1px solid rgba(126,142,204,.09)', 'border-bottom:1px solid rgba(241,245,249,.05)'),
]

src = open(SRC, encoding='utf-8').read()
shutil.copy(SRC, 'index.backup.html')
print('Бэкап: index.backup.html')

if '<ВСТАВЬ' in NEW_CSS:
    print('ОШИБКА: вставь новый CSS в NEW_CSS'); sys.exit(1)

m = re.search(r'<style>.*?</style>', src, flags=re.S)
if not m:
    print('ОШИБКА: блок <style> не найден'); sys.exit(1)
out = src[:m.start()] + NEW_CSS.strip() + src[m.end():]
print('CSS заменён')

for old, new in REPS:
    n = out.count(old)
    if n == 0:
        print('  ПРОПУСК (не найдено):', old[:50]); continue
    out = out.replace(old, new)
    print(f'  {n}x {old[:50]}')

bad = [p for p in ['#3D7BFF','#3DDC97','#A3E635','#FFB020','#FF8A3D','#FF4D6D','#FF3DCB',
                  '#E9EDFC','#A7AFCE','#6C7599','255,61,203','126,142,204'] if p in out]
print('Остатки неона:', bad if bad else 'нет')

open(SRC, 'w', encoding='utf-8').write(out)
print(f'Готово: {SRC} ({len(out)} символов)')