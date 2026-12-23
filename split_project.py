#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Автоматическая реструктуризация проекта Efros AM:
index.html -> index.html + css/* + js/* + .clinerules + _legacy/
"""

import os
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent

LEGACY_FILES = [
    "дизайн система.md",
    "Профиль подключения.html",
    "Таблица отдельно.html",
    "asset management.md",
    "asset.html",
    "Compliance.html",
    "index 2.html",
    "index 2.md",
    "index.md",
    "SSH.html",
]

CLINERULES = """# Efros AM — правила для Cline

## Источники правды
- Дизайн-система: `context/DESIGN_SYSTEM.md` (v2.2, Professional Dark · Refined)
- Токены: `css/tokens.css` — единственное место с HEX/радиусами
- Роли: `skills/*.md`
- Эталон визуала: `index.html` + `css/` + `js/`
- `_legacy/` — НЕ читать и НЕ использовать как эталон (устаревшие макеты и черновики)

## Структура
- `css/tokens.css` — :root
- `css/base.css` — reset, типографика, keyframes, focus, скроллбары
- `css/layout.css` — каркас: shell, head, side, main, page
- `css/components.css` — кнопки, формы, таблицы, модалки, тултипы, тосты, чипсы
- `css/views.css` — графики, легенды, симулятор, feed, tree, toasts-специфика, @media
- `js/icons.js` — P, ic()
- `js/constants.js` — C, CH, ST, AU, SRC
- `js/utils.js` — $, H, uid, lev, dl, cp, даты
- `js/data/rules.js` — SECSVC..UNIX, RULES, CMPS
- `js/data/seed.js` — BPS, OKS, ISS, NETS, DEVS, CRIT, SEV, AST, SWS, SID, mk, seedSvc
- `js/state.js` — DSIM, DF/DAF/DNF/DDF, S, save/load (KEY = efros-am-ds21), геттеры A/SV/BP…
- `js/views.js` — рендер страниц, модалки, таблицы, симулятор
- `js/app.js` — точка входа / инициализация

## Правила правок
- Задачу формулировать точечно: файл + селектор/функция.
- При правке компонента читать только `components.css` (+ `tokens.css` при новых цветах).
- Не дублировать токены: новые цвета — только в `css/tokens.css`.
- Соблюдать запреты DS п.6: без #000/#FFF фона, неона, градиентов на статике, <11px,
  текстовых кнопок действий, подчёркнутых ссылок, иконок в ссылках/ОС-бейджах,
  семантики как заливки графиков.
- Семантика — только ≤400 px²: текст/иконка/контур/подложка 13%.
- IP/MAC/UUID/хеши/порты/счётчики — JetBrains Mono (`.mono` / `var(--mono)`).
- Радиусы: карточки 8px, кнопки 6px, чипсы 4px.
- Не менять `localStorage`-ключ без явной просьбы.
- После изменений проверять, что `index.html` открывается без ошибок в консоли.
"""


def backup_and_move_legacy():
    legacy_dir = ROOT / "_legacy"
    legacy_dir.mkdir(exist_ok=True)

    index_path = ROOT / "index.html"
    if index_path.exists():
        backup = legacy_dir / "index.original.html"
        if not backup.exists():
            shutil.copy2(index_path, backup)
            print(f"[backup] {index_path.name} -> {backup.relative_to(ROOT)}")

    for name in LEGACY_FILES:
        src = ROOT / name
        if src.exists():
            dst = legacy_dir / name
            if not dst.exists():
                shutil.move(str(src), str(dst))
                print(f"[move]   {name} -> _legacy/{name}")
            else:
                print(f"[skip]   _legacy/{name} уже существует")


def split_css_blocks(css_text: str):
    """Разбивает CSS на top-level блоки (selector, текст блока)."""
    blocks = []
    i, n = 0, len(css_text)
    buf = []
    in_str = None
    in_comment = False

    def flush_block():
        nonlocal buf
        text = "".join(buf).strip()
        buf = []
        if not text:
            return
        # Отделяем заголовок (до первой {) от тела
        brace_idx = text.find("{")
        if brace_idx == -1:
            return
        selector = text[:brace_idx].strip()
        blocks.append((selector, text))

    depth = 0
    while i < n:
        ch = css_text[i]
        nxt = css_text[i + 1] if i + 1 < n else ""

        if in_comment:
            buf.append(ch)
            if ch == "*" and nxt == "/":
                buf.append(nxt)
                i += 2
                in_comment = False
                continue
            i += 1
            continue

        if in_str:
            buf.append(ch)
            if ch == "\\" and i + 1 < n:
                buf.append(css_text[i + 1])
                i += 2
                continue
            if ch == in_str:
                in_str = None
            i += 1
            continue

        if ch == "/" and nxt == "*":
            in_comment = True
            buf.append(ch)
            buf.append(nxt)
            i += 2
            continue

        if ch in ("'", '"'):
            in_str = ch
            buf.append(ch)
            i += 1
            continue

        if ch == "{":
            depth += 1
            buf.append(ch)
            i += 1
            continue

        if ch == "}":
            depth -= 1
            buf.append(ch)
            i += 1
            if depth == 0:
                flush_block()
            continue

        buf.append(ch)
        i += 1

    # хвост без }
    if "".join(buf).strip():
        flush_block()

    return blocks


def route_css(selector: str) -> str:
    s = selector.strip()

    if s.startswith(":root"):
        return "tokens.css"

    if s.startswith("@media"):
        return "views.css"

    if s.startswith("@keyframes"):
        return "base.css"

    base_prefixes = (
        "*", "html", "body", "svg", "button", ":focus-visible",
        "::-webkit-scrollbar"
    )
    if s.startswith(base_prefixes):
        return "base.css"

    layout_prefixes = (
        ".shell", ".head", ".mark", ".ht", ".hs", ".sp",
        ".body", ".side", ".brand", ".nav", ".ng", ".ni",
        ".sf", ".main", ".page", ".ph", ".bc"
    )
    if s.startswith(layout_prefixes):
        return "layout.css"

    view_prefixes = (
        ".lg", ".lgi", ".stack", ".bars", ".bar", ".empty",
        ".feed", ".ev", ".sim", ".ctl", ".clb", ".sw", ".swt",
        ".step", ".prog", ".scan", ".job", ".tree", ".tn2",
        ".toasts", ".toast", ".osb", ".st", ".pill", ".mob",
        "input[type=range]"
    )
    if s.startswith(view_prefixes):
        return "views.css"

    # всё остальное (gs, sres, live, dot, pnl, kpi, chip, ib, tip,
    # inp, table, mdl, tabs, desc, lk, code, al, rule, input[type=checkbox] и т.д.)
    return "components.css"


def add_missing_tokens(tokens_css: str) -> str:
    missing = []
    if "--line-calm" not in tokens_css:
        missing.append("    --line-calm: rgba(241,245,249,.10);")
    if "--accent-line" not in tokens_css:
        missing.append("    --accent-line: rgba(99,102,241,.35);")

    if not missing:
        return tokens_css

    # Вставляем перед последней } в :root
    idx = tokens_css.rfind("}")
    if idx == -1:
        return tokens_css
    return tokens_css[:idx] + "\n" + "\n".join(missing) + "\n" + tokens_css[idx:]


def write_css(style_text: str):
    css_dir = ROOT / "css"
    css_dir.mkdir(exist_ok=True)

    blocks = split_css_blocks(style_text)
    buckets = {
        "tokens.css": [],
        "base.css": [],
        "layout.css": [],
        "components.css": [],
        "views.css": [],
    }

    for selector, block in blocks:
        target = route_css(selector)
        buckets[target].append(block)

    headers = {
        "tokens.css": "/* Токены дизайн-системы Efros AM (DS v2.2) */\n",
        "base.css": "/* Базовые стили: reset, типографика, keyframes, focus, скроллбары */\n",
        "layout.css": "/* Каркас: shell, head, side, main, page */\n",
        "components.css": "/* Компоненты: кнопки, формы, таблицы, модалки, тултипы */\n",
        "views.css": "/* Представления: графики, симулятор, feed, toasts, @media */\n",
    }

    for fname, parts in buckets.items():
        content = headers[fname] + "\n\n".join(parts) + "\n"
        if fname == "tokens.css":
            content = add_missing_tokens(content)
        (css_dir / fname).write_text(content, encoding="utf-8")
        print(f"[css]    css/{fname} ({len(content.splitlines())} строк)")


def find_statement_end(js: str, start_idx: int) -> int:
    """
    Находит индекс после ';', завершающего top-level statement,
    начиная с start_idx (учитывает (), [], {}, строки, комментарии).
    """
    i = start_idx
    n = len(js)
    depth = 0
    in_str = None
    in_line_comment = False
    in_block_comment = False

    while i < n:
        ch = js[i]
        nxt = js[i + 1] if i + 1 < n else ""

        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
            i += 1
            continue

        if in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 2
                continue
            i += 1
            continue

        if in_str:
            if ch == "\\" and i + 1 < n:
                i += 2
                continue
            if ch == in_str:
                in_str = None
            i += 1
            continue

        if ch == "/" and nxt == "/":
            in_line_comment = True
            i += 2
            continue
        if ch == "/" and nxt == "*":
            in_block_comment = True
            i += 2
            continue

        if ch in ("'", '"', "`"):
            in_str = ch
            i += 1
            continue

        if ch in "([{":
            depth += 1
            i += 1
            continue
        if ch in ")]}":
            depth -= 1
            i += 1
            continue

        if ch == ";" and depth == 0:
            return i + 1

        i += 1

    return n


def extract_range(js: str, start_marker: str, end_marker: str):
    """Возвращает (chunk, js_without_chunk, found_start, found_end)."""
    s_idx = js.find(start_marker)
    if s_idx == -1:
        return "", js, False, False
    e_idx = js.find(end_marker, s_idx + len(start_marker))
    if e_idx == -1:
        return "", js, False, False
    chunk = js[s_idx:e_idx]
    new_js = js[:s_idx] + js[e_idx:]
    return chunk, new_js, True, True


def split_js(script_text: str):
    js = script_text.strip()

    # Снимаем внешнюю IIFE-обёртку, если она есть
    m_start = re.match(r"^\(function\(\)\s*\{\s*['\"]use strict['\"];?\s*", js)
    if m_start:
        js = js[m_start.end():]
        # Снимаем закрывающий })();
        js = re.sub(r"\}\)\(\);?\s*$", "", js, count=1).strip()

    chunks = {
        "icons": "",
        "constants_1": "",
        "utils": "",
        "seed_1": "",
        "rules_1": "",
        "seed_2": "",
        "rules_2": "",
        "constants_2": "",
        "state": "",
        "rest": "",
    }

    # 1. icons: начало .. const C = {
    c_idx = js.find("const C = {")
    if c_idx == -1:
        raise RuntimeError("Не найден маркер 'const C = {'")
    chunks["icons"] = js[:c_idx]
    js = js[c_idx:]

    # 2. constants_1: const C = { .. const $ = s => document.querySelector(s);
    dollar_idx = js.find("const $ = s =>")
    if dollar_idx == -1:
        raise RuntimeError("Не найден маркер 'const $ = s =>'")
    chunks["constants_1"] = js[:dollar_idx]
    js = js[dollar_idx:]

    # 3. utils: const $ = .. /* ===== SEED ===== */
    seed_marker = "/* ===== SEED ===== */"
    seed_idx = js.find(seed_marker)
    if seed_idx == -1:
        raise RuntimeError("Не найден маркер '/* ===== SEED ===== */'")
    chunks["utils"] = js[:seed_idx]
    js = js[seed_idx:]

    # 4. seed_1: BPS..SWS (до const SECSVC = {)
    secsvc_idx = js.find("const SECSVC = {")
    if secsvc_idx == -1:
        raise RuntimeError("Не найден маркер 'const SECSVC = {'")
    chunks["seed_1"] = js[:secsvc_idx]
    js = js[secsvc_idx:]

    # 5. rules_1: const SECSVC = { .. let SID = 0;
    sid_idx = js.find("let SID = 0;")
    if sid_idx == -1:
        raise RuntimeError("Не найден маркер 'let SID = 0;'")
    chunks["rules_1"] = js[:sid_idx]
    js = js[sid_idx:]

    # 6. seed_2: let SID = 0; .. const RULES = [
    rules_idx = js.find("const RULES = [")
    if rules_idx == -1:
        raise RuntimeError("Не найден маркер 'const RULES = ['")
    chunks["seed_2"] = js[:rules_idx]
    js = js[rules_idx:]

    # 7. rules_2: const RULES = [ .. const ST = {
    st_idx = js.find("const ST = {")
    if st_idx == -1:
        raise RuntimeError("Не найден маркер 'const ST = {'")
    chunks["rules_2"] = js[:st_idx]
    js = js[st_idx:]

    # 8. constants_2: const ST = { .. const DSIM = {
    dsim_idx = js.find("const DSIM = {")
    if dsim_idx == -1:
        raise RuntimeError("Не найден маркер 'const DSIM = {'")
    chunks["constants_2"] = js[:dsim_idx]
    js = js[dsim_idx:]

    # 9. state: const DSIM = { .. конец объявления const hOfNet = ...
    hofnet_idx = js.find("const hOfNet =")
    if hofnet_idx == -1:
        raise RuntimeError("Не найден маркер 'const hOfNet ='")
    end_idx = find_statement_end(js, hofnet_idx)
    chunks["state"] = js[:end_idx]
    chunks["rest"] = js[end_idx:].strip()

    # Записываем файлы
    js_dir = ROOT / "js"
    data_dir = js_dir / "data"
    data_dir.mkdir(parents=True, exist_ok=True)

    files = {
        js_dir / "icons.js": "/* Иконки: P, ic() */\n" + chunks["icons"].strip() + "\n",
        js_dir / "constants.js": (
            "/* Константы цветов и статусов */\n"
            + chunks["constants_1"].strip() + "\n\n"
            + chunks["constants_2"].strip() + "\n"
        ),
        js_dir / "utils.js": "/* Утилиты: $, H, uid, lev, dl, cp, даты */\n" + chunks["utils"].strip() + "\n",
        data_dir / "rules.js": (
            "/* Правила проверки, комплаенс, списки служб */\n"
            + chunks["rules_1"].strip() + "\n\n"
            + chunks["rules_2"].strip() + "\n"
        ),
        data_dir / "seed.js": (
            "/* Демо-данные: BPS..SWS, CRIT/SEV, SID, mk, seedSvc */\n"
            + chunks["seed_1"].strip() + "\n\n"
            + chunks["seed_2"].strip() + "\n"
        ),
        js_dir / "state.js": "/* Состояние, localStorage, геттеры */\n" + chunks["state"].strip() + "\n",
        js_dir / "views.js": (
            "/* Рендер страниц, модалки, таблицы, симулятор */\n"
            + chunks["rest"].strip() + "\n"
        ),
        js_dir / "app.js": (
            "/* Точка входа.\n"
            "   Логика инициализации и обработчики находятся в views.js (остаток исходного скрипта).\n"
            "   При необходимости вынести init/события сюда. */\n"
        ),
    }

    for path, content in files.items():
        path.write_text(content, encoding="utf-8")
        print(f"[js]     {path.relative_to(ROOT)} ({len(content.splitlines())} строк)")


def rebuild_index(html_text: str) -> str:
    # Убираем inline <style>...</style>
    html_text = re.sub(
        r"<style>.*?</style>",
        '    <link rel="stylesheet" href="css/tokens.css"/>\n'
        '    <link rel="stylesheet" href="css/base.css"/>\n'
        '    <link rel="stylesheet" href="css/layout.css"/>\n'
        '    <link rel="stylesheet" href="css/components.css"/>\n'
        '    <link rel="stylesheet" href="css/views.css"/>',
        html_text,
        count=1,
        flags=re.S,
    )

    # Убираем inline <script>...</script>
    script_tags = (
        '        <script src="js/icons.js"></script>\n'
        '        <script src="js/constants.js"></script>\n'
        '        <script src="js/utils.js"></script>\n'
        '        <script src="js/data/rules.js"></script>\n'
        '        <script src="js/data/seed.js"></script>\n'
        '        <script src="js/state.js"></script>\n'
        '        <script src="js/views.js"></script>\n'
        '        <script src="js/app.js"></script>'
    )
    html_text = re.sub(r"<script>.*?</script>", script_tags, html_text, count=1, flags=re.S)

    # Версия в title
    html_text = html_text.replace("DS v2.1", "DS v2.2")

    return html_text


def main():
    os.chdir(ROOT)

    index_path = ROOT / "index.html"
    if not index_path.exists():
        print("ОШИБКА: index.html не найден в", ROOT)
        sys.exit(1)

    backup_and_move_legacy()

    html_text = index_path.read_text(encoding="utf-8")

    style_match = re.search(r"<style>(.*?)</style>", html_text, re.S)
    script_match = re.search(r"<script>(.*?)</script>", html_text, re.S)

    if not style_match:
        print("ОШИБКА: не найден блок <style> в index.html")
        sys.exit(1)
    if not script_match:
        print("ОШИБКА: не найден блок <script> в index.html")
        sys.exit(1)

    print("\n[1/4] Разбор CSS...")
    write_css(style_match.group(1))

    print("\n[2/4] Разбор JS...")
    split_js(script_match.group(1))

    print("\n[3/4] Пересборка index.html...")
    new_html = rebuild_index(html_text)
    index_path.write_text(new_html, encoding="utf-8")
    print("[html]   index.html пересобран (DS v2.2)")

    print("\n[4/4] Создание .clinerules...")
    (ROOT / ".clinerules").write_text(CLINERULES, encoding="utf-8")
    print("[rules]  .clinerules создан")

    print("\nГотово. Откройте index.html в браузере и проверьте консоль.")
    print("Оригинал сохранён в _legacy/index.original.html")


if __name__ == "__main__":
    main()