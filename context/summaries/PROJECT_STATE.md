# Efros AM — состояние проекта и точка продолжения (Handoff)

> Обновлено после выполнения микрозадачи **M7.3** (вкладка `attrs`: одна кнопка копирования «key: value», удаление — `trash` + `dgr`; см. §4, п. 16).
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
10. **M4 — вкладка `svc`: порты сверху, службы ниже** (коммит `38e42cc` в `dev`, запушен в `origin/dev`):
    - `js/views/card-tabs.js` → `svcTab`: секция «Сетевые порты» (таблица Порт · Протокол ·
      Предоставляется службой · Бинарник · Достоверность, данные из `c.keys` / `c.ports`,
      пусто → `empty('Открытых портов нет')`) **сверху**, ниже секция «Службы ОС» (прежняя
      таблица служб) + `empty('Службы не обнаружены', 'Запустите сбор данных узла')` (blueprint §4.4);
    - `cfgTab`: блок портов удалён, остались `.al` и «Установленное ПО» (до M5); `c.keys` / `c.ports`
      в `cfgTab` больше не используются;
    - `CNT` (`assets.js`) не менялся: `svc = c.sv.length + c.keys.length` — теперь совпадает с телом
      (строки портов + строки служб); `DEVICE_TABS` / `DEVICE_FIELDS` не менялись;
    - протокол порта в данных не хранится — зашит `TCP` (blueprint, Приложение Б1), без выдумки;
    - **Проверки:** `check_js.py` → `bad: 0`; smoke → **34 ok, 0 FAIL/ERR/ONERROR**;
      `dom_check.py` → `console errors: False`; временный probe по всем 11 устройствам (не в коммите):
      порты выше служб, строки = данным, счётчик = сумме строк, на `cfg` портов нет, дублей `id`
      в теле `svc` нет — **11/11 ok**. Примеры: `srv-db-01` — 3 порта + 6 служб = 9;
      `srv-app-01` — 5 + 6 = 11; `esxi-05` / `san-01` / `sw-access-07` — 0 + 0 = 0 (два `empty`).
11. **M5 — вкладка `vuln`: CVE + установленное ПО** (коммит `a42ab5b` в `dev`, запушен в `origin/dev`):
    - `js/views/card-tabs.js` → `vulnTab` (blueprint §4.5): порядок `.al` (критические CVSS ≥ 9.0: N из M) →
      секция «Уязвимости (CVE)» (`tbl`: Уязвимость · CVSS · EPSS · Пакет · Версия · Служба, сортировка по CVSS ↓;
      пусто → `empty('Уязвимостей не найдено', 'Для установленного ПО CVE не сопоставлены')`) →
      секция «Установленное ПО» (таблица перенесена из `cfgTab`: Пакет · Версия · Издатель · CVE · CVSS ·
      Служба, данные из `c.sw`; пусто → `empty('ПО не сопоставлено')`);
    - `cfgTab`: таблица ПО удалена, остался только `.al` (убрана неиспользуемая `sw`); `c.sw` / `S.svc`
      используются только в `vulnTab`;
    - `CNT` (`assets.js`) не менялся: `vuln = c.vuln.length` — счётчик равен числу строк секции «Уязвимости (CVE)»
      (только CVE, ПО в счётчик не входит — blueprint §4.5); `DEVICE_TABS` / `DEVICE_FIELDS` не менялись;
    - **Проверки:** `check_js.py` → `bad: 0`; smoke → **34 ok, 0 FAIL/ERR/ONERROR**; `dom_check.py` →
      `console errors: False`; временный probe по всем 11 устройствам (не в коммите): счётчик = строки CVE,
      строки ПО = `c.sw.length`, порядок секций `.al → CVE → ПО`, пустые состояния (`ca-01` / `ws-042` — CVE
      `empty`, ПО есть; `esxi-05` / `san-01` / `sw-access-07` — оба `empty`), дублей `id` нет
      (`data-act="open-svc"` повторяется по дизайну — несколько CVE/пакетов ссылаются на одну службу),
      на `cfg` таблиц нет — **11/11 ok**, Console без ошибок.
12. **M6 — вкладка `dup`: совпадения по идентификаторам** (коммит `4bd7173` в `dev`, запушен в `origin/dev`):
    - `js/views/card-tabs.js` → новый `dupTab(c)` (blueprint §4.8): `.al w` (возможен дубль) → секция
      «Совпадения» → `tbl` (Основание · Значение (`mono`) · Записи), основание по `DUPK`
      (`host` / `fqdn` / `ip` / `invno` / `mac`); пусто → `empty('Дубликатов не найдено', 'Совпадений
      по имени узла, адресам и инвентарному номеру нет')`;
    - колонка «Записи» по DS 4.8: 0 → «—», 1 → `LK('asset')` (строка кликабельна — `open-asset`),
      2+ → счётчик `.cntb` (`relVal` → панель `#rel`, тип `RELK.asset` уже существовал);
    - `relTab`: список дублей убран (`dupIds` / `.lf` / ссылки на устройства), строка
      «Дубликаты в реестре» — ссылка `<span class="lk" data-act="tab" data-id="dup">Совпадения: N</span>`
      при N > 0, иначе «—»; переключение — существующим обработчиком `case 'tab'` (`js/views/events.js`),
      новых `data-act` / обработчиков не добавлено;
    - `cardTabs`: явные ветки `rel` и `dup`; ветка по умолчанию (`relTab`) осталась для `attrs` до M7;
    - `cardCtx(a)` считает `dup = dFindDuplicates(a)` один раз на рендер (blueprint R7); `CNT.dup`
      (`js/views/assets.js`) = `c.dup.length` — значение то же (число групп совпадений), `dupTab` /
      `relTab` берут `c.dup`, поэтому вызов `dFindDuplicates` на рендер карточки остался один;
    - `DEVICE_TABS` / `DEVICE_FIELDS` / `DeviceRepo` не менялись;
    - **Проверки:** `check_js.py` → `bad: 0`; smoke → **34 ok, 0 FAIL/ERR/ONERROR**; `dom_check.py` →
      `console errors: False`; временный probe по всем 11 устройствам (не в коммите): `dupTab`
      рендерится, счётчик вкладки = строки = группам совпадений (`srv-db-01` 2, `srv-app-01` 1,
      `plc-gw-01` 0 → `empty`), 1 → `LK`, 2+ → `.cntb`, `.cntb` открывает `#rel` (8 строк),
      клик по ссылке в `rel` переключает вкладку (`S.tab = 'dup'`, `aria-selected="true"`),
      дублей `id` нет, в `rel` ссылок `data-nav="asset:"` нет — **11/11 ok** + синтетика
      (1 клон → `LK`, 2 клона → `.cntb`, панель 2 строки) ok, Console чистый.
13. **M7 — вкладка `attrs`: key-value атрибуты** (коммит M7 в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
    - `js/views/card-tabs.js` → новый `attrsTab(c)` (blueprint §4.9): секция «Атрибуты» =
      `kvCell(a, dField('attrs'))` — существующий kv-редактор (`data-kv="attrs"`,
      `ed-kv-add` / `ed-kv-del` / `ed-kv` / `ed-kv-commit`, `focusKv`), новых `data-act` и
      обработчиков не добавлено;
    - пусто (0 пар) → `empty('Атрибутов нет', 'Добавьте пару: например, «Договор» — «№ 42-2026»')`
      + `kvCell` с флагом `noEmpty` (кнопка «Добавить» остаётся);
    - `js/views/card.js` → `kvt(a, f)`: флаг `f.noEmpty` подавляет `.mv-e` «Атрибуты не заданы»
      (одно сообщение вместо двух); без флага разметка прежняя (другие вызовы `kvCell` не меняются);
    - `cardTabs`: явная ветка `if (tab === 'attrs') return attrsTab(x);`; ветка по умолчанию
      (`relTab`) оставлена страховкой; `attrs` через `relTab` больше не рендерится;
    - `CNT.attrs` (`assets.js`) не менялся: `Object.keys(a.attrs || {}).length` = `kvRows(a).length`
      (число пар = числу ключей редактора);
    - `DEVICE_TABS` / `DEVICE_FIELDS` / `DeviceRepo` / `localStorage`-ключ не менялись;
    - комментарии обновлены: шапка `card-tabs.js`, `relTab`, `assets.js:489`;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 34 ok, 0 FAIL`, `dom: ok`.
14. **M7.1 — `attrs`: плоские строки с источником** (коммит M7.1 в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
    - `js/views/card.js`: `kvRows(a)` читает массив `[{k, v, s}]` или legacy-объект `{k: v}`
      (→ `s: 'manual'`); `kvt` — плоские строки `.lf > .mv-c`: ключ · значение (оба `input.inp`
      mono) · `select.inp.mv-src` (источник из `ATTR_SRC`) · удалить (`ib gh sm`, `data-tip` +
      `aria-label`); «Добавить» — `mv-add`; левой колонки «Атрибут N» больше нет, `S.mvi.attrs`
      и `edKvSel` удалены; `edKvAdd / edKvDel / edKvCommit` работают с массивом, новый
      `edKvSrc(el)` (смена источника), `focusKv(kvf, i)` — фокус по номеру строки;
      `kvCell` без `.fc-h` (заголовок «Атрибуты» даёт секция вкладки);
    - `js/views/events.js`: ветка `data-kvsrc` → `edKvSrc(el)` перед `data-kv`; `case 'ed-kv'`
      удалён (левой колонки вкладок нет);
    - `js/schema/validators.js`: `dKv(v)` → массив `[{k, v, s}]` (пустое/`undefined` → `[]`,
      дубли ключей отбрасываются, неизвестный `s` → `manual`) — как мультизначные поля `[{v, s}]`;
    - `js/constants.js`: новый реестр `ATTR_SRC` (manual «Ручной ввод», ssh, snmp, agent,
      collector, scanner); `SRC` устройств не менялся (фильтр «Источник данных» / CSV / легенды
      не затронуты); `js/schema/device-schema.js`: `dDefVal` для `comp: 'kv'` → `[]`;
    - `js/views/card-tabs.js` → `attrsTab`: одна секция `.sect` «Атрибуты» + `kvCell(noEmpty)`;
      0 строк → `empty('Атрибутов нет', …)` + кнопка «Добавить» (одно сообщение, без `.mv-e`);
    - `js/views/assets.js`: `CNT.attrs = kvRows(a).length` (kvRows — `js/views/card.js`,
      подключён раньше `assets.js` в `index.html`);
    - `js/data/device-repository.js`: миграция — `!Array.isArray(a.attrs)` → `changed`
      (legacy-объект перезаписывается в массив при сохранении);
    - `tools/smoke.js`: 2 kv-теста переведены на массив (проверяют и legacy-чтение, и `edKvSrc`,
      и `dKv(undefined) → []`), число тестов — 34;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 34 ok, 0 FAIL`, `dom: ok`.
15. **M7.1 → M7.2 — вкладка `attrs` по образцу runZero Attributes** (коммит `feat(asset-card): M7.2 — attrs tab per runZero (source groups + dense kv table)` в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
    - `js/views/card-tabs.js`: `attrsTab` = две колонки `.att`: слева `#attG` — группы источника
      (`att-gb`, «Все (N)» + только непустые `ATTR_SRC`, активная `.on`), справа `#attR` — плотная
      `tbl` «Ключ · Значение · Источник · действия» (сортировка по ключу на выводе); новые
      `attrsView(a)` (модель вида: `g` — фильтр, `ed` — строка в правке, `groups`, `body`) и
      `attrsRedraw(all)` — точечная перерисовка правой колонки (и `.on` у групп) без `main()`;
    - `js/state.js`: `S.atg = 'ALL'` (группа-фильтр) и `S.ate = null` (строка в правке) — состояние
      сессии, в `localStorage` не пишется (`save()` перечисляет поля явно);
    - `js/views/events.js`: `case 'atg'` (выбор группы), `case 'at-ed'` (инлайн-правка строки,
      закрытие — повторный клик/`check`), `case 'cp-kv'` (`cp()` + `toast()`); правка/удаление идут
      по каноническому `data-i` (индекс в `kvRows(a)`), а не по позиции отфильтрованной/сортированной
      строки; `case 'ed-kv-del'`/`data-kv`/`data-kvsrc` — существующие обработчики без изменений;
    - `js/views/card.js`: `edKvAdd` ставит `S.atg='ALL'` и `S.ate` = индекс новой строки (фокус
      `focusKv`); `edKvDel`/`edKvSrc` сбрасывают `S.ate` и перерисовывают вкладку через
      `attrsRedraw(true)`; `edKvCommit` не зовёт `main()`, если поле внутри `#attR` (фокус остаётся);
      `kvRows`/`kvCell`/`kvt` и модель `[{k, v, s}]` не менялись;
    - `js/views/ui.js`: `tr(act, id, cells, sel, at)` — необязательные атрибуты строки (`data-i`);
    - `css/components.css` — блок `.att*` (только токены `tokens.css`, без новых цветов);
      `css/views.css` — `.att` в одну колонку на `@media(max-width: 900px)` (тот же брейкпоинт, что
      у бокового меню);
    - `tools/smoke.js`: число тестов 34 сохранено; тест «render: полный проход всех разделов и
      вкладок» расширен на все 9 вкладок карточки (включая `attrs`) — проверяет отрисовку `attrsTab`
      на всех устройствах; новых тестов не добавлялось (фильтр по источнику отдельным тестом
      не покрыт — проверить вручную в браузере);
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 34 ok, 0 FAIL`, `dom: ok`.
16. **M7.3 — `attrs`: одна кнопка копирования и trash для удаления** (коммит `feat(asset-card): M7.3 — attrs row: single copy (key+value), trash icon for delete` в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
    - `js/views/card-tabs.js` → `attrsView`: вместо двух `cp-kv` (val `k` / `v`) — одна кнопка
      `cp-kv` с `val: 'kv'`, `i: 'copy'`, tip/aria-label «Скопировать ключ и значение»;
      удаление (`ed-kv-del`, и в строке, и в инлайн-правке) — иконка `trash`, класс `dgr`
      (DS-паттерн удаления как у кнопки удаления актива в `js/views/assets.js`;
      `.ib.del` в актуальном `css/components.css` нет — только `.ib.gh` / `.ib.dgr`);
    - `js/views/events.js` → `case 'cp-kv'`: `v` не задан или `'kv'` → `key: value`
      (пустое значение → только `key`), `cp()` + `toast('Скопировано', 'Атрибут: …')`;
      прежние ветки `k` / `v` сохранены;
    - модель `[{k, v, s}]`, канонический `data-i`, `edKv*`, `CNT.attrs`, ключ `efros-am-ds21`
      не менялись; новых `data-act` нет;
    - `tools/smoke.js` не менялся (кнопки строки `attrs` smoke не проверяет, тестов 34);
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 34 ok, 0 FAIL`, `dom: ok`.
17. **M8 — вкладка `net` для всех подтипов** (коммит `feat(asset-card): M8 — net tab per M_TASKS (network/gw, device, interfaces, peers) + handoff update` в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
    - `js/views/card-tabs.js` → `netTab(c)`: `.al` (для `network_device` — прежний текст про явную привязку,
      для остальных — «Сеть и шлюз узла») → блок «Сеть и шлюз» (только не-`network_device`: Сеть · CIDR ·
      VLAN · Зона безопасности · Сегмент · Шлюз / устройство; нет сети → `empty('Сеть не указана', …)`) →
      «Сетевое оборудование» (`desc`; нет оборудования → `empty('Устройство не привязано', …)`) →
      «Интерфейсы устройства» (`tbl`; `d.if` пуст → `empty('Интерфейсы не обнаружены')`) →
      «Другие устройства в обслуживаемых сетях» (`hostTbl`; `c.dh` пуст → `empty('Других устройств в сети нет')`);
    - данные — только из `cardCtx` (`c.n`, `c.d`, `c.dnIds`, `c.dh`), повторных `NT/DV/netsOfDev/hOfNet` нет;
    - `cardTabs`: все 9 вкладок — явные ветки, fallback `return relTab(x)` заменён на `return ''`
      (допустимость `tab` проверяет `pAsset()`: `T.some(x => x.k === S.tab) ? S.tab : 'ov'`);
    - `CNT.net` (`js/views/assets.js`), схема / `DEVICE_FIELDS`, `DeviceRepo`, ключ `efros-am-ds21`,
      `tools/smoke.js` (34) — без изменений; новых `data-act` / классов / токенов нет;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 34 ok, 0 FAIL`, `dom: ok`.

---

## 5. Текущее промежуточное состояние после M8 (важно!)
- Каркас: `pAsset()` = шапка + `CNT` / `T` / `tab` + `tabs(T, tab)` + `cardTabs(T, tab, a, c)`;
  тела вкладок — в `js/views/card-tabs.js` (`cardCtx`, `ovTab … attrsTab`), счётчики — в `CNT` внутри `pAsset()`
  (единственное место расчёта).
- Вкладка `svc` (M4): секция «Сетевые порты» (таблица портов, протокол зашит `TCP`) **сверху** →
  секция «Службы ОС» (таблица служб) ниже; пусто → `empty('Открытых портов нет')` /
  `empty('Службы не обнаружены', 'Запустите сбор данных узла')`.
- Вкладка `vuln` (M5, blueprint §4.5): `.al` (критические CVSS ≥ 9.0: N из M) → «Уязвимости (CVE)»
  (`tbl`: Уязвимость · CVSS · EPSS · Пакет · Версия · Служба, сортировка по CVSS ↓) → «Установленное ПО»
  (`tbl`: Пакет · Версия · Издатель · CVE · CVSS · Служба, данные из `c.sw`); пусто →
  `empty('Уязвимостей не найдено', 'Для установленного ПО CVE не сопоставлены')` и `empty('ПО не сопоставлено')`.
- Вкладка `dup` (M6, blueprint §4.8): `.al w` → «Совпадения» (`tbl`: Основание · Значение · Записи) →
  `empty('Дубликатов не найдено', …)` при 0; «Записи» по DS 4.8 (1 → `LK('asset')`, 2+ → `.cntb` → `#rel`);
  в `rel` список дублей не выводится — строка «Дубликаты в реестре» ссылается на вкладку `dup`.
  Кнопок «объединить» / «игнорировать» нет: `DeviceRepo.merge` / `ignore` отсутствуют.
- Вкладка `attrs` (M7.2, blueprint §4.9, образец runZero Attributes): `.att` — две колонки.
  Слева `#attG` (`att-gb`, `role="tab"`): «Все (N)» + источники `ATTR_SRC` с количеством
  (нулевые скрыты, кроме активного фильтра), активная — `.on`; клик → `data-act="atg"`
  (`S.atg`, по умолчанию `'ALL'`, в `localStorage` не пишется). Справа `#attR`: «Добавить»
  (`mv-add`) + плотная `tbl` «Ключ · Значение · Источник · действия» (ключ и значение —
  `.mono`, сортировка по ключу только на выводе). Действия строки (M7.3): ОДНА кнопка копирования
  `cp-kv` с `val='kv'` — копирует «key: value» (пустое значение → «key»), tip «Скопировать ключ и
  значение»; для `s === 'manual'` — изменить (`at-ed`, инлайн-правка: два `input.inp.att-inp`
  `data-kv="attrs"` + `select.inp.att-sel` `data-kvsrc`) и удалить (`ed-kv-del`, иконка `trash`,
  класс `dgr` — красная на hover, как у кнопки удаления актива); внешние источники
  (ssh/snmp/agent/collector/scanner) — только копирование.
  Все действия адресуются каноническим `data-i` = индекс в `kvRows(a)`; фильтр и сортировка
  применяются только на выводе. `a.attrs` пуст целиком → `empty('Атрибутов нет', 'Добавьте пару:
  например, «Договор» — «№ 42-2026»')` + «Добавить» (групп нет); пуст отфильтрованный список →
  `empty('Атрибутов источника нет', …)` только в правой колонке, группы остаются.
  `S.ate` — строка в правке (сессия); `attrsRedraw(all)` перерисовывает правую колонку без
  `main()`, фокус в инпутах не теряется.
- Вкладка `net` (M8, blueprint §4.3) — для **всех** подтипов: `.al` → [«Сеть и шлюз» — только
  не-`network_device`: Сеть · CIDR · VLAN · Зона безопасности · Сегмент · Шлюз / устройство] →
  «Сетевое оборудование» (`desc` по привязанному оборудованию) → «Интерфейсы устройства» (`tbl`:
  Интерфейс · IP · CIDR · VLAN · Зона · Статус · Хостов, строка → `open-net`) → «Другие устройства
  в обслуживаемых сетях» (`hostTbl`). Пустые состояния: `empty('Сеть не указана', …)`,
  `empty('Устройство не привязано', 'Укажите сетевое оборудование в карточке устройства…')`,
  `empty('Интерфейсы не обнаружены')`, `empty('Других устройств в сети нет')`. Данные — из `cardCtx`.
- Вкладка `cfg`: временно только `.al` (текст ещё упоминает порты — снять в M15); таблицы ПО нет
  (ушла на `vuln` в M5). Профиль сбора (секция `collect`) — M15.
- Счётчики вкладок (blueprint §4): `net` = интерфейсы привязанного оборудования (0 → скрыт;
  совпадает с числом строк таблицы «Интерфейсы устройства», M8),
  `svc` = службы + уникальные порты (совпадает с телом: строки портов + строки служб),
  `vuln` = число CVE (= строки секции «Уязвимости (CVE)»; **ПО в счётчик не входит**),
  `aud` = проваленные проверки, `dup` = группы совпадений в реестре,
  `attrs` = пары «ключ — значение»; у `ov` / `cfg` / `rel` — нет.
  Счётчиков в шапке нет (blueprint §9 M3 их не задаёт; KPI-плитки — M9, уже в `ovTab`).
- Что ещё НЕ реализовано (ожидаемо до M15; следующая — M9):
  - 14 полей секции `collect` не выводятся ни на одной вкладке (M1 перенёс их на `tab: 'cfg'`) —
    закрывается M15 (`dForm` по `sec: 'collect'` + сводка «Сетевые интерфейсы узла», blueprint §4.2);
  - `KPI`/`.al`-подсказки (M9), инлайновые
    `grid-template-columns` → CSS (M10), `subs` в модалке (M11), planned-поля (M12), правило
    DS 4.10 (M13), smoke по вкладкам (M14) — по порядку `M_TASKS.md` (см. §6);
  - в `dup` нет действий «объединить» / «игнорировать» — в `DeviceRepo` нет `merge` / `ignore`
    (только просмотр и переход к записям);
  - `attrsTab` (M7.2): группировка по источнику и копирование сделаны; поиск по ключу/значению
    не сделан (отложен, §8).
- **Визуально проверить:** открыть `index.html`, F12 Console (0 ошибок), переключить вкладки, убедиться, что счётчики совпадают с содержимым (у `svc` — порты + службы, у `vuln` — секции «Уязвимости (CVE)» и «Установленное ПО», счётчик = число CVE), старые разделы (активы, сети, службы, комплаенс, симулятор) работают, `efros-am-ds21` не сломан.

---

## 6. Что дальше: активный план M9–M15 (M_TASKS.md); следующая — M9
**Активный план — `context/summaries/M_TASKS.md` (M9–M15).**
Следующая задача — **M9** — плитки KPI и `.al`-подсказки (blueprint §4.1, §4.7): `ov` — 4 плитки
(«Критических CVE» CVSS ≥ 9, «Провалено проверок», «Служб запущено» `running / всего`, «Нарушений»);
`rel` — 3 KPI (нарушений в БП / в ОКИИ / устройств в ИС); тексты `.al` в `cfg` / `net` / `vuln` /
`rel` / `dup` (см. §9).

- **Трек M16–M23 — ОТЛОЖЕНО** (`context/summaries/field-components-audit.md`): вернуться после
  M15 или по отдельной команде. Не выполнять в рамках серии M8–M15.
- История серии M1–M7.1: M1 (`bdc3ec5`), M2 (`b16875b`), M3 (`f1a5f07`), M4 (`38e42cc`),
  M5 (`a42ab5b`), M6 (`4bd7173`), M7 (`1364201`), M7.1 (плоские строки `attrs` с источником
  `ATTR_SRC`, `a.attrs = [{k, v, s}]`, см. §4 п. 14), **M7.2 (выполнено: `attrs` по образцу
  runZero Attributes — группы источников слева + плотная таблица kv справа, `S.atg`/`S.ate`,
  `atg`/`at-ed`/`cp-kv`, `attrsRedraw`, см. §4 п. 15)**, **M7.3 (выполнено: в строке `attrs` —
  одна кнопка копирования «key: value» (`cp-kv`, `val='kv'`) и удаление `trash` + `dgr`, см. §4 п. 16)**,
  **M8 (выполнено: `netTab` для всех подтипов — «Сеть и шлюз» / «Сетевое оборудование» / «Интерфейсы
  устройства» / «Другие устройства», empty-states, fallback `cardTabs` снят, см. §4 п. 17)**.
- Оставшиеся задачи плана (для памяти): **M9** — плитки KPI и `.al`-подсказки; **M10** —
  инлайновые `grid-template-columns` → `css/views.css`; **M11** — `subs` в модалке; **M12** —
  planned-поля; **M13** — правило DS 4.10; **M14** — smoke по `dup`/`attrs`/`svc`/`vuln`/
  счётчикам; **M15** — `cfg` (профиль сбора, секция `collect`, blueprint §4.2).

После M15 (когда всё готово и проверено):
- визуальная проверка → merge `dev → main` по явной команде.

---

## 7. Проверки перед каждым коммитом
```powershell
python tools/verify.py
```
Одна команда: `check_js` + `smoke` + `dom` (ожидается `js: bad 0`, `smoke: 34 ok, 0 FAIL`, `dom: ok`).
Запускать `check_js.py` / `smoke_gen.py` / `smoke_run.ps1` / `smoke_show.py` / `dom_check.py`
по отдельности — ЗАПРЕЩЕНО (`.clinerules`).

---

## 8. Тех-долг и риски
- **Пробел blueprint (закрывается M15):** 14 полей секции `collect` (M1 перенёс их на `tab: 'cfg'`)
  сейчас не выводятся ни на одной вкладке — в §9 blueprint отдельной микрозадачи на профиль сбора нет.
- **`.al` в `cfgTab`** ещё упоминает порты («Порт — сетевой эндпоинт…») — снять при M15 вместе
  с переводом `cfg` на профиль сбора (blueprint §4.2).
- **`cfgTab` до M15 — только `.al`** (таблицы ушли: порты — на `svc` в M4, установленное ПО — на `vuln` в M5);
  вкладка `cfg` временно пустая по данным, наполнение — M15.
- **Счётчик `vuln` — только CVE:** `CNT.vuln = c.vuln.length` отражает число строк секции «Уязвимости (CVE)»,
  а не сумму строк секций CVE + ПО (blueprint §4.5). Не «исправлять» на общее число строк.
- **`data-act="open-svc"` повторяется в теле `vuln`** (несколько CVE/пакетов ссылаются на одну службу) — это
  по дизайну; HTML-`id` в теле вкладок не используются, кроме двух якорей вкладки `attrs`
  (`#attG` — группы, `#attR` — правая колонка, M7.2): они рендерятся один раз на страницу, дублей нет.
- **EPSS** выводится из `w.epss` (`Number(w.epss).toFixed(2)`); поля EPSS в схеме Device нет — значение
  берётся из коллекции `software` как есть (если в данных `epss` отсутствует → `0.00`; при необходимости
  уточнить формат в M14/позже).
- **Протокол портов — ограничение данных (blueprint, Приложение Б1):** в `s.ports` только номера,
  поэтому колонка «Протокол» в таблице портов `svc` зашита `TCP` (как в as-is); для UDP нужна
  структура `{p, proto}` — модель не менялась, данные не выдумываются.
- Параметр `T` в `cardTabs(T, tab, a, c)` пока не используется — оставлен под M3 (счётчики/порядок вкладок).
- `relVal` и `hostTbl` остаются в `js/views/assets.js`, `findList` — в `js/views/services.js`;
  `card-tabs.js` вызывает их по имени, поэтому порядок `<script>` в `index.html` менять нельзя без smoke.
- **`dup` (M6) — только просмотр (пробел данных):** `DeviceRepo.merge` / `ignore` отсутствуют
  (blueprint, Приложение Б3), поэтому в `dupTab` нет кнопок «объединить» / «игнорировать»: доступны
  ссылки на записи (1 → `LK('asset')`, 2+ → `.cntb` → панель `#rel`) и переход по строке
  (`open-asset`) при единственном совпадении. При появлении `merge` / `ignore` в репозитории —
  добавить действия в `dupTab` (счётчик `CNT.dup` не менять).
- **`relTab` больше не рендерит список дублей:** строка «Дубликаты в реестре» — ссылка
  `<span class="lk" data-act="tab" data-id="dup">Совпадения: N</span>` (N = 0 → «—»).
  Новых `data-act` / обработчиков в M6 не добавлялось — использован существующий `case 'tab'`
  (`js/views/events.js`): `S.tab = id; main()`.
- **R7 (нагрузка `dFindDuplicates`) — закрыт в M6:** вызов один на рендер карточки, результат в
  `cardCtx(a).dup` (`js/views/card-tabs.js`); `CNT.dup` и `dupTab` / `relTab` берут готовое значение.
  Новые тела вкладок не должны вызывать `dFindDuplicates` напрямую.
- **`attrs` (M7.1) — модель и ограничения:** `a.attrs` — массив `[{k, v, s}]` (`dKv`,
  `js/schema/validators.js`); источник `s` — ключ `ATTR_SRC` (`js/constants.js`: manual «Ручной
  ввод», ssh, snmp, agent, collector, scanner), неизвестный/пустой → `manual`. `SRC` устройств
  НЕ трогать: за ним фильтр «Источник данных», CSV и легенды. Legacy-объект `{k: v}` читается
  как `s: 'manual'` и перезаписывается массивом при сохранении (миграция в
  `js/data/device-repository.js`: `!Array.isArray(a.attrs)` → `changed`). `Object.keys(a.attrs)`
  больше неприменим — только `kvRows(a)` (`js/views/card.js`) или `dKv`. Строки адресуются
  индексом `rows[i]` (`data-i`), поэтому в M7.2 фильтр (`S.atg`) и сортировка по ключу применены
  ТОЛЬКО на выводе: в разметке каждой строки есть `data-i` = канонический индекс, и `at-ed` /
  `ed-kv-del` / `data-kv` / `data-kvsrc` / `cp-kv` работают по нему, а не по позиции в
  отфильтрованном списке. `S.mvi.attrs`, `edKvSel` и `data-act="ed-kv"` удалены (левой колонки
  вкладок-ключей нет). Пустой список: `empty(...)` + кнопка «Добавить», `.mv-e` подавляется
  флагом `f.noEmpty` в `kvt`; без флага (модальное окно, другие вызовы) разметка прежняя (в M7.2
  `attrsTab` больше не использует `kvt`/`kvCell` — они остались в схемном движке `dSpecial.kv`).
- **`attrs` (M7.2) — состояние сессии и перерисовка:** `S.atg` (группа-фильтр) и `S.ate` (строка
  в правке) в `localStorage` не сохраняются (`save()` пишет поля явно); при смене устройства
  фильтр сохраняется. `attrsRedraw(all)` возвращает `false`, если вкладка не в DOM (`#attR` нет)
  или строк не осталось — тогда вызывающий делает `main()` (модальное окно, пустой список,
  удаление последней строки). `edKvCommit` не вызывает `main()`, когда поле внутри `#attR`
  (фокус остаётся), но полный рендер идёт, если сместились индексы (`saved.length !== rows.length`).
  `edKvSrc` всегда закрывает правку (`S.ate = null`): внешние источники read-only. Поиск по
  ключу/значению в `attrs` не сделан (отложен).
- **`net` (M8) — состав блока «Сеть и шлюз»:** поля (Сеть, CIDR, VLAN, Зона безопасности, Сегмент,
  Шлюз / устройство) — интерпретация `M_TASKS.md` M8 (blueprint не читался по инструкции задачи);
  при расхождении с blueprint — скорректировать в M8.1. Тексты `empty('Интерфейсы не обнаружены')` и
  `empty('Других устройств в сети нет')` — нейтральные (в M_TASKS M8 дословно не заданы).
- **`cardTabs` без fallback (M8):** ветка по умолчанию `return relTab(x)` заменена на `return ''` — все 9
  вкладок (`ov` / `cfg` / `net` / `svc` / `vuln` / `aud` / `rel` / `dup` / `attrs`) имеют явные ветки.
  Guard допустимости `tab` остался в `pAsset()` (`js/views/assets.js`: `const tab = T.some(x => x.k === S.tab)
  ? S.tab : 'ov'`), поэтому неизвестный `S.tab` даёт вкладку `ov`, а не пустую карточку. Если guard
  когда-либо уберут — вернуть fallback `relTab`.
- Инлайн-стили `style="grid-template-columns:…"` в `ovTab` / `relTab` — вынос в `css/views.css` (M10).
- `pAsset()` передаёт готовый `cardCtx(a)` в `cardTabs`, поэтому коллекции считаются один раз
  на рендер; новые тела вкладок должны брать данные только из контекста.

---

## 9. Шаблон промта для следующей задачи (M9)

    Новая задача. Ветка dev. Протокол: context/WORKFLOW.md, .clinerules.
    Сначала план (до 60 слов), затем код после моего «ОК».

    Контекст: серия M1–M8 завершена (M8 — вкладка net для всех подтипов: «Сеть и шлюз» / «Сетевое оборудование» /
    «Интерфейсы устройства» / «Другие устройства», empty-states, fallback cardTabs снят; см. PROJECT_STATE §4 п. 17).
    Активный план — context/summaries/M_TASKS.md (M9–M15); трек M16–M23 (field-components-audit.md) отложен.
    Текущее состояние — context/summaries/PROJECT_STATE.md (§4–§6, §8).
    Задача: M9 — плитки KPI и `.al`-подсказки (blueprint §4.1, §4.7): `ov` — 4 плитки («Критических CVE»
    CVSS ≥ 9, «Провалено проверок», «Служб запущено» running / всего, «Нарушений»); `rel` — 3 KPI
    (нарушений в БП / в ОКИИ / устройств в ИС); тексты `.al` в cfg / net / vuln / rel / dup.

    Читай только:
    - context/summaries/M_TASKS.md → только раздел M9;
    - js/views/card-tabs.js → только ovTab / relTab / cfgTab / netTab / vulnTab / dupTab (блоки .al и плиток);
    - js/views/assets.js → только CNT и хелперы плиток / `.al`;
    - js/state.js → только геттеры hOfBp / hOfOk / hOfIs, findList / openF;
    - css/views.css → только классы плиток / `.al` (при необходимости).
    НЕ читай: blueprint целиком, context/summaries/field-components-audit.md, Concept, roadmap, _legacy/*.

    Сделай M9: ov — 4 плитки KPI по c.vuln / c.fail / c.sv / findings(openF()); rel — 3 KPI по hOfBp / hOfOk / hOfIs;
    тексты `.al`-подсказок в cfg / net / vuln / rel / dup; счётчики CNT не менять; ключ efros-am-ds21 не менять;
    при изменении разметки — обновить ожидания smoke (число тестов 34).
    Проверка: ТОЛЬКО `python tools/verify.py` (js: bad 0, smoke: 34 ok 0 FAIL, dom: ok).
    Коммит в dev + push + отчёт с hash и откатом. main не трогать.

    После проверки и перед финальным коммитом точечно обнови context/summaries/PROJECT_STATE.md (§4, §5, §6, §8, §9).
