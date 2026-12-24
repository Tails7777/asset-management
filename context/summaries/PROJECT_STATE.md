# Efros AM — состояние проекта и точка продолжения (Handoff)

> Обновлено после выполнения микрозадачи **M3** (счётчики вкладок; см. §4, п. 9).
> Используй этот файл в начале новой сессии Cline/чата, чтобы продолжить работу без чтения длинной истории.

---

## 1. О проекте и стеке
- **Проект:** Efros AM — реестр активов, объектов КИИ, сетей, служб, комплаенса и симулятора.
- **Стек:** чистый статический HTML/CSS/JS (без сборщика, без ES-модулей, классические `<script>`).
- **Дизайн-система:** `context/DESIGN_SYSTEM.md` (v2.2, Professional Dark · Refined).
- **Токены:** `css/tokens.css` (единственный источник HEX/радиусов).
- **Окружение:** Node.js отсутствует; проверки — Python 3.14 + headless Edge (`tools/`).
- **Хранилище состояния:** `localStorage`, ключ `efros-am-ds21` (конверт с `schemaVersion` + legacy-полями).

---

## 2. Актуальная структура файлов
- `css/`: `tokens.css`, `base.css`, `layout.css`, `components.css`, `views.css`
- `js/`:
  - `icons.js`, `constants.js`, `utils.js`
  - `data/`: `seed.js`, `rules.js`, `device-repository.js` (`DeviceRepo`)
  - `schema/`: `device-schema.js` (`DEVICE_FIELDS`, `DEVICE_TABS`, `DEVICE_SECTIONS`, `DEVICE_SCHEMA_VERSION`), `validators.js` (`dNorm`, `validate`), `render.js`
  - `ui/`: `badges.js` (`osbOf`), `primitives.js` (если используется)
  - `views/`: `assets.js`, `card.js`, `card-tabs.js` (тела вкладок карточки, M2), `modals.js`, `events.js`, `shell.js`, `ui.js`, `services.js`, `compliance.js`, `tablelist.js`, `asset-card/*` (в процессе M2+)
  - `state.js`, `app.js`
- `tools/`: `check_js.py`, `smoke_gen.py`, `smoke_run.ps1`, `smoke_show.py`, `smoke.js`, `dom_check.py`
- `context/`:
  - `DESIGN_SYSTEM.md`, `Efros-AM-Concept.md`, `roadmap.md`, `WORKFLOW.md`, `PROMPT_TEMPLATES.md`
  - `summaries/`:
    - `asset-card-blueprint.md` (**687 строк, ~70 КБ** — читать ТОЛЬКО нужные разделы!)
    - `table-audit.md` (если создан)
    - `PROJECT_STATE.md` (этот файл)
- `_legacy/`: старые макеты и черновики — **НЕ читать и не использовать как эталон**.

---

## 3. Git-стратегия и протокол работы
- **Ветки:**
  - `main` — стабильная, **править напрямую запрещено**.
  - `dev` — рабочая ветка для всех задач (текущая).
  - Перенос `dev → main` — **только по явной команде пользователя**.
- **Протокол (`.clinerules` + `context/WORKFLOW.md`):**
  1. Перед задачей проверить ветку (`dev`) и чистоту дерева.
  2. Составить план (до 80 слов), проверить на соответствие DS v2.2 / roadmap / концепции.
  3. Если есть неоднозначности — задать вопросы.
  4. Код — только после явного «ОК».
  5. После правок: `check_js` + `smoke`, затем `git commit` в `dev`, `git push origin dev`, отчёт с hash и командой отката.
- **Экономия токенов:**
  - Одна задача = новая сессия (`Start New Task`).
  - В промте явно писать: «Читай только X; НЕ читай Y».
  - Не читать целиком `Efros-AM-Concept.md`, `roadmap.md`, `asset-card-blueprint.md` (70 КБ) — только конкретные разделы.
  - Не прикладывать скриншоты повторно (один раз → текст в `summaries/`).
  - Новый код — в новые файлы; старые трогать точечно.

---

## 4. Выполненные этапы (журнал)
1. **Реструктуризация монолита** (`index.html` + `js/views.js`) на модули `css/*`, `js/*`, `js/views/*`; старые файлы в `_legacy/`.
2. **Настройка Git** (`main` / `dev`), `.gitignore`, `.gitattributes`/LF.
3. **Унификация модели устройства v1** (коммит `96193a7`):
   - `js/schema/device-schema.js`, `validators.js`, `render.js`, `js/data/device-repository.js`;
   - миграция и обратная совместимость `efros-am-ds21`;
   - smoke-набор в `tools/` (34 проверки в headless Edge).
4. **Тех-долг** (коммит `f924b7f`):
   - `osbOf` вынесен в `js/ui/badges.js`;
   - безопасные фолбэки `(X[k]||{}).l/.c || ...` в `assets.js`;
   - комментарий о критичном порядке `<script>` в `index.html`.
5. **Blueprint карточки v2** (коммит `957c26d`):
   - `context/summaries/asset-card-blueprint.md` (687 строк): as-is + to-be, 9 вкладок, 10 подтипов, 15 примитивов, риски, вопросы, **14 микрозадач M1–M14 + DoD**.
6. **M1 — схема вкладок и секций** (коммит `bdc3ec5`, запушен в `origin/dev`):
   - `DEVICE_TABS`: 9 вкладок `ov → cfg → net → svc → vuln → aud → rel → dup → attrs`;
   - у `net` снято ограничение `sub: ['network_device']`;
   - `svc` → «Службы и порты», `vuln` → «Уязвимости и ПО»;
   - добавлены `dup` (`copy`) и `attrs` (`tag`);
   - секция `collect` (14 полей) перенесена на `tab: 'cfg'`;
   - поле `attrs` перенесено на `tab: 'attrs'`;
   - в `tools/smoke.js` 1 проверка обновлена на `kvCell(a, dField('attrs'))`.
   - **Проверки:** `check_js.py` → `bad: 0`; `smoke_show.py` → **34 ok, 0 FAIL/ERR/ONERROR**.
7. **Docs: правило handoff** (коммит `5b0575d`, запушен в `origin/dev`):
   - в `.clinerules` и `context/WORKFLOW.md` закреплено точечное обновление `PROJECT_STATE.md`
     после каждой микрозадачи (§4 журнал, §5, §6, §9).
8. **M2 — каркас вкладок** (коммит M2 в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
   - `js/views/card-tabs.js` (новый): `cardCtx(a)` + тела вкладок `ovTab / cfgTab / netTab /
     svcTab / vulnTab / audTab / relTab` + диспетчер `cardTabs(T, tab, a, c)`;
   - `pAsset()` в `js/views/assets.js`: остались шапка, `CNT` / `T` / `tab`, `tabs(T, tab)`;
     тело вкладки берётся из `cardTabs(T, tab, a, c)` (контекст считается один раз);
   - `index.html`: `<script src="js/views/card-tabs.js">` подключён сразу после `js/views/card.js`;
   - разметка не менялась: снапшот HTML карточки (11 устройств × 9 вкладок = 99 блоков,
     2 978 683 байта) до/после — **побайтово идентичен**;
   - **Проверки:** `check_js.py` → `bad: 0`; smoke → **34 ok, 0 FAIL/ERR/ONERROR**;
     `dom_check.py` → `console errors: False`.
9. **M3 — счётчики вкладок** (коммит M3 в `dev`; hash — `git log -1 --format=%h -- js/views/assets.js`):
   - `pAsset()` (`js/views/assets.js`), блок `CNT` — единственное место расчёта, по blueprint §4:
     `net` = `c.d.if.length` (0 → счётчик скрыт, `null`), `svc` = `c.sv.length + c.keys.length`
     (службы + уникальные порты), `vuln` = `c.vuln.length`, `aud` = `c.fail.length`,
     `dup` = `dFindDuplicates(a).length` (один вызов), `attrs` = `Object.keys(a.attrs || {}).length`;
   - у `ov` / `cfg` / `rel` счётчика нет (у `cfg` убрано «ПО + порты»); `DEVICE_TABS` и `ui.js` не менялись
     (`tabs()` выводит `<u>` только при `t.c != null`, поэтому «скрыт» = не задавать `c`);
   - счётчиков шапки blueprint §9 (M3) не предусматривает (KPI-плитки — M9, уже в `ovTab`) — шапка не менялась;
   - разметка вкладок изменилась: появились `<u>` у `svc` / `dup` / `attrs`, убран у `cfg` — снапшот M2
     побайтово устарел (ожидаемо);
   - **Проверки:** `check_js.py` → `bad: 0`; smoke → **34 ok, 0 FAIL/ERR/ONERROR**;
     `dom_check.py` → `console errors: False`; выборочный probe по всем 11 устройствам (временный,
     не в коммите): счётчики = пересчёт по данным, строки вкладок совпадают (svc = службы, vuln = CVE,
     cfg = порты + ПО), `attrs` при 2 парах → 2, `net` при 0 интерфейсов скрыт — **0 расхождений**.
     Примеры: `srv-db-01` — net 2, svc 9 (6 служб + 3 порта), vuln 3, aud 5, dup 2;
     `sw-access-07` (`network_device`) — net 1, svc/vuln/aud 0, dup 1.

---

## 5. Текущее промежуточное состояние после M3 (важно!)
- Каркас: `pAsset()` = шапка + `CNT` / `T` / `tab` + `tabs(T, tab)` + `cardTabs(T, tab, a, c)`;
  тела вкладок — в `js/views/card-tabs.js` (`cardCtx`, `ovTab … relTab`), счётчики — в `CNT` внутри `pAsset()`
  (единственное место расчёта).
- Счётчики вкладок (blueprint §4): `net` = интерфейсы привязанного оборудования (0 → скрыт),
  `svc` = службы + уникальные порты, `vuln` = число CVE, `aud` = проваленные проверки,
  `dup` = группы совпадений в реестре, `attrs` = пары «ключ — значение»; у `ov` / `cfg` / `rel` — нет.
  Счётчиков в шапке нет (blueprint §9 M3 их не задаёт; KPI-плитки — M9, уже в `ovTab`).
- Что ещё НЕ реализовано (ожидаемо до M4–M7):
  - тела `cfg` / `svc` / `vuln` пока в as-is-виде: таблицы портов и ПО ещё на `cfg`;
    счётчик `svc` уже считает «службы + порты» (тело `svc` показывает только службы — разница ожидаема до M4);
  - поля секции `collect` и `attrs` временно не выводятся (тела `cfg` / `attrs` — в M4/M7);
  - вкладки `dup` и `attrs` рендерятся телом `relTab` (ветка по умолчанию в `cardTabs`) — это ожидаемо;
    счётчики `dup` / `attrs` уже выводятся, хотя своих тел вкладок ещё нет.
- **Визуально проверить:** открыть `index.html`, F12 Console (0 ошибок), переключить вкладки, убедиться, что счётчики совпадают с содержимым, старые разделы (активы, сети, службы, комплаенс, симулятор) работают, `efros-am-ds21` не сломан.

---

## 6. Что дальше: микрозадачи M1–M14 (по blueprint)
Ближайшие шаги (каждая — новая сессия Cline, ветка `dev`, читать ТОЛЬКО нужный раздел §4/§9 blueprint):
- **M2 (выполнено):** тела вкладок вынесены в `js/views/card-tabs.js` (чистый рефакторинг,
  снапшот HTML побайтово совпал, smoke 34 ok).
- **M3 (выполнено):** счётчики вкладок по blueprint §4 — в `CNT` (`pAsset()`), smoke 34 ok.
- **M4 (следующая):** вкладка `svc` — порты сверху (перенос из `cfg`), службы ниже (blueprint §9, M4).
- **M5:** вкладка `vuln` — CVE + установленное ПО (перенос из `cfg`).
- **M6:** вкладка `dup` — таблица совпадений + `empty`; в `rel` — строка-ссылка на `dup`.
- **M7:** вкладка `attrs` — `kvCell` + `empty`.
- **M8:** вкладка `net` для всех подтипов (блок «Сеть и шлюз» + интерфейсы + обслуживаемые сети).
- **M9:** плитки KPI и `.al`-подсказки по §4.
- **M10:** раскладка классов из инлайна в `css/views.css`.
- **M11:** `subs` — фильтр полей в модальном окне.
- **M12:** planned-поля §3.3 (после утверждения).
- **M13:** правила — пункт про исключение из DS 4.10 (§2.4).
- **M14:** smoke — проверки `dup`, `attrs`, `svc`, `vuln`, счётчиков.

  *Нумерация M4–M14 приведена по blueprint §9 (источник правды); в предыдущей редакции §6 разбивка
  была иной (M4 = `cfg`, M5 = `net`, M6 = `svc/vuln/aud`, M7 = `dup/attrs`).*

После M14 (когда всё готово и проверено):
- визуальная проверка → merge `dev → main` по явной команде.

---

## 7. Проверки перед каждым коммитом
```powershell
python tools/check_js.py
python tools/smoke_gen.py
powershell -File tools/smoke_run.ps1
python tools/smoke_show.py
```

---

## 8. Тех-долг и риски
- Параметр `T` в `cardTabs(T, tab, a, c)` пока не используется — оставлен под M3 (счётчики/порядок вкладок).
- `relVal` и `hostTbl` остаются в `js/views/assets.js`, `findList` — в `js/views/services.js`;
  `card-tabs.js` вызывает их по имени, поэтому порядок `<script>` в `index.html` менять нельзя без smoke.
- Вкладки `dup` / `attrs` до M6/M7 рендерят тело `relTab` (ветка по умолчанию) — при добавлении
  `dupTab` / `attrsTab` заменить ветку по умолчанию на явные проверки.
- Инлайн-стили `style="grid-template-columns:…"` в `ovTab` / `relTab` — вынос в `css/views.css` (M10).
- `pAsset()` передаёт готовый `cardCtx(a)` в `cardTabs`, поэтому коллекции считаются один раз
  на рендер; новые тела вкладок должны брать данные только из контекста.

---

## 9. Шаблон промта для следующей задачи (M4)

    Новая задача. Ветка dev. Протокол: context/WORKFLOW.md, .clinerules.
    Сначала план (до 80 слов), затем код после моего «ОК».

    Контекст: M3 выполнен (счётчики вкладок). Текущее состояние — context/summaries/PROJECT_STATE.md.
    Задача: M4 по blueprint — вкладка `svc`: порты сверху (перенос из `cfg`), службы ниже.

    Читай только:
    - context/summaries/asset-card-blueprint.md — ТОЛЬКО §4.4 (`svc`) и §9 (строка M4);
    - js/views/card-tabs.js (cfgTab, svcTab, cardCtx);
    - js/views/assets.js → только pAsset() (CNT) и relVal().
    НЕ читай: весь blueprint, js/data/*, css/*, Concept, roadmap, _legacy/*.

    Сделай M4: таблица портов переезжает из cfgTab в svcTab (порты сверху, службы ниже),
    cfgTab остаётся без портов; счётчик svc = службы + порты уже в CNT. Разметку без нужды не менять.
    Проверка: check_js.py + smoke (34 ok, 0 FAIL/ERR/ONERROR) + dom_check + сверка карточки сервера.
    Коммит в dev + push + отчёт с hash и откатом. main не трогать.

    После проверки и перед финальным коммитом точечно обнови context/summaries/PROJECT_STATE.md (§4, §5, §6, §9).
