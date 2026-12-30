# -*- coding: utf-8 -*-
"""Единая команда проверки проекта (вместо пяти отдельных скриптов):
check_js -> smoke_gen -> smoke_run -> smoke_show -> smoke_run -Page index.html -> dom_check.
Запуск из корня репозитория: python tools/verify.py
Итог: 3 строки (js / smoke / dom), exit code 0 (всё ok) или 1."""
import glob
import io
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PY = sys.executable or 'python'
PS = ['powershell', '-ExecutionPolicy', 'Bypass', '-File', 'tools/smoke_run.ps1']


def run(args):
    """Запуск шага с перехватом вывода; логи не печатаются, только разбираются."""
    env = dict(os.environ, PYTHONIOENCODING='utf-8')
    try:
        p = subprocess.Popen(args, cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                             env=env)
        raw = p.communicate()[0] or b''
        rc = p.returncode
    except OSError as e:
        return 127, str(e)
    return rc, raw.decode('utf-8', 'replace')


def last_line(out):
    lines = [l.strip() for l in (out or '').splitlines() if l.strip()]
    return lines[-1] if lines else 'нет вывода'


def rd(name):
    path = os.path.join(ROOT, name)
    if not os.path.isfile(path):
        return ''
    return io.open(path, encoding='utf-8', errors='replace').read()


errors = []


def bad(step, msg):
    errors.append('%s: %s' % (step, msg))


# 1) check_js: баланс скобок/строк/регэкспов во всех js/**/*.js
js_files = sorted(os.path.relpath(p, ROOT).replace('\\', '/')
                  for p in glob.glob(os.path.join(ROOT, 'js', '**', '*.js'), recursive=True))
js_bad = 0
if not js_files:
    js_bad = 1
    bad('js', 'файлы js/**/*.js не найдены')
else:
    rc, out = run([PY, 'tools/check_js.py'] + js_files)
    m = re.search(r'bad:\s*(\d+)', out)
    if m:
        js_bad = int(m.group(1))
    else:
        js_bad = 1
    if rc != 0 or js_bad:
        bad('js', last_line(out))

# 2) smoke_gen: .tmp_smoke.html = index.html + tools/smoke.js
rc, out = run([PY, 'tools/smoke_gen.py'])
if rc != 0:
    bad('smoke_gen', last_line(out))

# 3) smoke_run: headless Edge по .tmp_smoke.html -> .tmp_dom.html
rc, out = run(PS)
if rc != 0:
    bad('smoke_run', last_line(out))

# 4) smoke_show: блок SMOKE -> .tmp_smoke_out.txt
rc, out = run([PY, 'tools/smoke_show.py'])
if rc != 0 or 'NO SMOKE BLOCK' in out:
    bad('smoke_show', last_line(out))

smoke_txt = rd('.tmp_smoke_out.txt')
smoke_ok = smoke_fail = 0
for ln in smoke_txt.splitlines():
    if re.match(r'^\s*ok\b', ln):
        smoke_ok += 1
    elif re.match(r'^\s*(FAIL|ERR|ONERROR)\b', ln):
        smoke_fail += 1
if not smoke_txt.strip():
    smoke_fail = max(smoke_fail, 1)
    bad('smoke', 'SMOKE-блок пуст или не найден')
elif 'SMOKE-END' not in smoke_txt:
    smoke_fail = max(smoke_fail, 1)
    bad('smoke', 'SMOKE-END не найден (проверка прервана)')

# 5) smoke_run -Page index.html -> .tmp_dom.html (для dom_check)
rc, out = run(PS + ['-Page', 'index.html'])
if rc != 0:
    bad('dom_run', last_line(out))

# 6) dom_check: отрисовка index.html без исключений
rc, out = run([PY, 'tools/dom_check.py'])


def flag(out, key):
    m = re.search(r'^' + key + r'\s*:\s*(\S+)', out, re.M)
    return m.group(1) if m else ''


# Критерий "dom ok": нет Uncaught-исключений, каркас отрисован, страница не пустая.
# (счётчик 'has nav items' не проверяется: data-act="go" в текущей вёрстке отсутствует)
dom_ok = (flag(out, 'console errors') == 'False'
          and flag(out, 'empty page') == 'False'
          and flag(out, 'has sidebar') == 'True'
          and flag(out, 'dom len').isdigit() and int(flag(out, 'dom len') or 0) > 0
          and flag(out, 'page len').isdigit() and int(flag(out, 'page len') or 0) > 0)
if rc != 0 or not dom_ok:
    bad('dom', last_line(out) or 'dom_check не выполнен')

# Итог: 3 строки (при падении — плюс строки с ошибками)
print('js: bad %d' % js_bad)
print('smoke: %d ok, %d FAIL' % (smoke_ok, smoke_fail))
print('dom: %s' % ('ok' if dom_ok else 'ERRORS'))
for e in errors:
    print('! ' + e)
sys.exit(0 if (js_bad == 0 and smoke_fail == 0 and dom_ok and not errors) else 1)
