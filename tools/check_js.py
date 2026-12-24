# -*- coding: utf-8 -*-
"""Статическая проверка JS: баланс скобок, строк, комментариев и регулярных выражений.
Запуск из корня репозитория: python tools/check_js.py js/**/*.js (или список файлов)."""
import sys, io

PREV_OK = set('(,=:[!&|?{};+-*%~^<>\n')
KW = ('return', 'typeof', 'in', 'of', 'new', 'delete', 'void', 'case', 'do',
      'else', 'yield', 'await', 'instanceof')


def check(path):
    src = io.open(path, encoding='utf-8').read()
    i, n, line = 0, len(src), 1
    stack = []
    prev_sig = '\n'
    prev_word = ''
    while i < n:
        c = src[i]
        if c == '\n':
            line += 1
            i += 1
            prev_sig = '\n'
            continue
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i)
            i = n if j < 0 else j
            continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i)
            if j < 0:
                return (path, line, 'unterminated comment')
            line += src.count('\n', i, j)
            i = j + 2
            continue
        if c in '"\'':
            q = c
            i += 1
            while i < n:
                if src[i] == '\\':
                    i += 2
                    continue
                if src[i] == '\n':
                    line += 1
                if src[i] == q:
                    break
                i += 1
            if i >= n:
                return (path, line, 'unterminated string')
            i += 1
            prev_sig = 'x'
            prev_word = ''
            continue
        if c == '`':
            i += 1
            depth = 0
            while i < n:
                if src[i] == '\\':
                    i += 2
                    continue
                if src[i] == '\n':
                    line += 1
                if src[i] == '`' and depth == 0:
                    break
                i += 1
            i += 1
            prev_sig = 'x'
            prev_word = ''
            continue
        if c == '/':
            is_re = prev_sig in PREV_OK or prev_word in KW
            if is_re:
                i += 1
                in_cls = False
                while i < n:
                    ch = src[i]
                    if ch == '\\':
                        i += 2
                        continue
                    if ch == '[':
                        in_cls = True
                    elif ch == ']':
                        in_cls = False
                    elif ch == '/' and not in_cls:
                        break
                    elif ch == '\n':
                        return (path, line, 'unterminated regex')
                    i += 1
                i += 1
                prev_sig = 'x'
                prev_word = ''
                continue
        if c.isalpha() or c == '_' or c == '$':
            j = i
            while j < n and (src[j].isalnum() or src[j] in '_$'):
                j += 1
            prev_word = src[i:j]
            prev_sig = 'x'
            i = j
            continue
        if c == '(' or c == '[' or c == '{':
            stack.append((c, line))
        elif c == ')' or c == ']' or c == '}':
            want = {')': '(', ']': '[', '}': '{'}[c]
            if not stack or stack[-1][0] != want:
                top = stack[-1] if stack else None
                return (path, line, 'unexpected ' + c + ' (open: %s)' % (top,))
            stack.pop()
        if c != ' ' and c != '\t':
            prev_sig = c
            if c not in ')]}':
                prev_word = ''
        i += 1
    if stack:
        return (path, 'open ' + str(stack[-3:]), 'unclosed bracket')
    return (path, 0, 'ok')


bad = 0
for p in sys.argv[1:]:
    r = check(p)
    if r[2] != 'ok':
        bad += 1
        print('FAIL', r[0], r[1], r[2])
    else:
        print('ok  ', p)
print('bad:', bad)
