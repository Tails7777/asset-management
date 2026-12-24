# -*- coding: utf-8 -*-
"""Проверка выгруженного DOM index.html: приложение отрисовалось без исключений.
Запуск из корня репозитория после tools/smoke_run.ps1 -Page index.html: python tools/dom_check.py"""
import io
import re

d = io.open('.tmp_dom.html', encoding='utf-8', errors='replace').read()
print('console errors:', 'Uncaught' in d)
m = re.search(r'<div id="page"[^>]*>(.*?)</div>\s*<div id="lyr"', d, re.S) or re.search(r'id="page"[^>]*>(.{0,200000})', d, re.S)
body = m.group(1) if m else ''
print('dom len      :', len(d))
print('page len     :', len(body))
print('has sidebar  :', 'class="side"' in d)
print('has nav items:', d.count('data-act="go"'))
print('has table    :', 'class="tbl"' in d or 'tl' in body)
print('empty page   :', body.strip() == '')
