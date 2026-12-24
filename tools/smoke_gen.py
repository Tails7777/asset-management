# -*- coding: utf-8 -*-
"""Генератор .tmp_smoke.html: полная копия index.html плюс tools/smoke.js,
подключаемый после инициализации приложения (событие load).
Запуск из корня репозитория: python tools/smoke_gen.py"""
import io

src = io.open('index.html', encoding='utf-8').read()
add = ('<pre id="smoke" style="position:fixed;left:0;top:0;z-index:9999;background:#fff;color:#000;'
       'font:11px monospace;white-space:pre-wrap;max-width:100vw;max-height:100vh;overflow:auto;padding:8px;margin:0"></pre>\n'
       '        <script>\n'
       '            window.addEventListener("load", function () {\n'
       '                var s = document.createElement("script");\n'
       '                s.src = "tools/smoke.js";\n'
       '                document.body.appendChild(s)\n'
       '            });\n'
       '        </script>\n    ')
out = src.replace('    </body>', '    ' + add + '</body>')
io.open('.tmp_smoke.html', 'w', encoding='utf-8', newline='').write(out)
print('smoke html ok: .tmp_smoke.html')
