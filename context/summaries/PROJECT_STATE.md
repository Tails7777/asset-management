# Efros AM — состояние проекта и точка продолжения (Handoff)

> Обновлено после выполнения микрозадачи **M1** (коммит `bdc3ec5`).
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
  - `views/`: `assets.js`, `card.js`, `modals.js`, `events.js`, `shell.js`, `ui.js`, `services.js`, `compliance.js`, `tablelist.js`, `asset-card/*` (в процессе M2+)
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

---

## 5. Текущее промежуточное состояние после M1 (важно!)
- Вкладки в схеме уже 9, но тела новых/изменённых вкладок в UI ещё не реализованы:
  - поля секции `collect` и `attrs` временно не выводятся (тела `cfg`/`attrs` — в M2/M4/M7);
  - вкладки `dup` и `attrs` до M6/M7 попадают в `else`-ветку рендера «Связи» — это ожидаемо;
  - счётчики `cfg` и `svc` будут уточнены в M3/M4;
  - 9 вкладок в узкой панели — проверить перенос строки при визуальной проверке.
- **Визуально проверить:** открыть `index.html`, F12 Console (0 ошибок), переключить вкладки, убедиться, что старые разделы (активы, сети, службы, комплаенс, симулятор) работают, `efros-am-ds21` не сломан.

---

## 6. Что дальше: микрозадачи M1–M14 (по blueprint)
Ближайшие шаги (каждая — новая сессия Cline, ветка `dev`, читать ТОЛЬКО нужный раздел §4/§9 blueprint):
- **M2 (следующая):** вынести тела вкладок в `js/views/card-tabs.js` без изменения разметки (чистый рефакторинг; smoke должен остаться 34 ok).
- **M3:** счётчики на вкладках/шапке.
- **M4:** вкладка `cfg` (перенесённые 14 полей `collect` + системные/технические параметры).
- **M5:** вкладка `net` (интерфейсы, маршруты, порты, ARP).
- **M6:** `svc` / `vuln` / `aud` (службы и порты, уязвимости/ПО, аудит).
- **M7:** `dup` и `attrs` (дубликаты и key-value атрибуты).
- **M8–M14:** связи/шапка/полировка/DoD — по списку в §9 blueprint.

После M14 (когда всё готово и проверено):
- визуальная проверка → merge `dev → main` по явной команде.

---

## 7. Проверки перед каждым коммитом
```powershell
python tools/check_js.py
python tools/smoke_gen.py
powershell -File tools/smoke_run.ps1
python tools/smoke_show.py