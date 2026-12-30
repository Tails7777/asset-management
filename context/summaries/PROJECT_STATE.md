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
  - `views/`: `assets.js`, `card.js`, `card-tabs.js` (тела вкладок карточки, M2), `device-page.js` (страница устройства, M12.1), `route.js` (hash-маршруты, M12.1), `modals.js`, `events.js`, `shell.js`, `ui.js`, `services.js`, `compliance.js`, `tablelist.js`, `asset-card/*` (в процессе M2+)
  - `state.js`, `app.js`
- `tools/`: `check_js.py`, `smoke_gen.py`, `smoke_run.ps1`, `smoke_show.py`, `smoke.js`, `dom_check.py`
- `context/`:
  - `DESIGN_SYSTEM.md`, `Efros-AM-Concept.md`, `roadmap.md`, `WORKFLOW.md`, `PROMPT_TEMPLATES.md`
  - `summaries/`:
    - `blueprint/` (бывший `asset-card-blueprint.md`, 687 строк — разделён на `common.md` + 9 файлов вкладок; читать точечно: `common.md` + `<вкладка>.md`)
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
  - Не читать целиком `Efros-AM-Concept.md`, `roadmap.md`, `asset-card-blueprint.md` (устарел) — только конкретные файлы `blueprint/common.md` + `blueprint/<вкладка>.md`.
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
   - `context/summaries/asset-card-blueprint.md` (687 строк): as-is + to-be, 9 вкладок, 10 подтипов, 15 примитивов, риски, вопросы, **14 микрозадач M1–M14 + DoD**. (M12.18: разделён на `context/summaries/blueprint/`.)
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
   - `pAsset()` (`js/views/assets.js`), блок `CNT` — единственное место расчёта, по `blueprint/common.md` (§4):
     `net` = `c.d.if.length` (0 → счётчик скрыт, `null`), `svc` = `c.sv.length + c.keys.length`
     (службы + уникальные порты), `vuln` = `c.vuln.length`, `aud` = `c.fail.length`,
     `dup` = `dFindDuplicates(a).length` (один вызов), `attrs` = `Object.keys(a.attrs || {}).length`;
   - у `ov` / `cfg` / `rel` счётчика нет (у `cfg` убрано «ПО + порты»); `DEVICE_TABS` и `ui.js` не менялись
     (`tabs()` выводит `<u>` только при `t.c != null`, поэтому «скрыт» = не задавать `c`);
   - счётчиков шапки `blueprint/common.md` (§9, M3) не предусматривает (KPI-плитки — M9, уже в `ovTab`) — шапка не менялась;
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
      таблица служб) + `empty('Службы не обнаружены', 'Запустите сбор данных узла')` (`blueprint/svc.md`);
    - `cfgTab`: блок портов удалён, остались `.al` и «Установленное ПО» (до M5); `c.keys` / `c.ports`
      в `cfgTab` больше не используются;
    - `CNT` (`assets.js`) не менялся: `svc = c.sv.length + c.keys.length` — теперь совпадает с телом
      (строки портов + строки служб); `DEVICE_TABS` / `DEVICE_FIELDS` не менялись;
    - протокол порта в данных не хранится — зашит `TCP` (`blueprint/common.md`, Приложение Б1), без выдумки;
    - **Проверки:** `check_js.py` → `bad: 0`; smoke → **34 ok, 0 FAIL/ERR/ONERROR**;
      `dom_check.py` → `console errors: False`; временный probe по всем 11 устройствам (не в коммите):
      порты выше служб, строки = данным, счётчик = сумме строк, на `cfg` портов нет, дублей `id`
      в теле `svc` нет — **11/11 ok**. Примеры: `srv-db-01` — 3 порта + 6 служб = 9;
      `srv-app-01` — 5 + 6 = 11; `esxi-05` / `san-01` / `sw-access-07` — 0 + 0 = 0 (два `empty`).
11. **M5 — вкладка `vuln`: CVE + установленное ПО** (коммит `a42ab5b` в `dev`, запушен в `origin/dev`):
    - `js/views/card-tabs.js` → `vulnTab` (`blueprint/vuln.md`): порядок `.al` (критические CVSS ≥ 9.0: N из M) →
      секция «Уязвимости (CVE)» (`tbl`: Уязвимость · CVSS · EPSS · Пакет · Версия · Служба, сортировка по CVSS ↓;
      пусто → `empty('Уязвимостей не найдено', 'Для установленного ПО CVE не сопоставлены')`) →
      секция «Установленное ПО» (таблица перенесена из `cfgTab`: Пакет · Версия · Издатель · CVE · CVSS ·
      Служба, данные из `c.sw`; пусто → `empty('ПО не сопоставлено')`);
    - `cfgTab`: таблица ПО удалена, остался только `.al` (убрана неиспользуемая `sw`); `c.sw` / `S.svc`
      используются только в `vulnTab`;
    - `CNT` (`assets.js`) не менялся: `vuln = c.vuln.length` — счётчик равен числу строк секции «Уязвимости (CVE)»
      (только CVE, ПО в счётчик не входит — `blueprint/vuln.md`); `DEVICE_TABS` / `DEVICE_FIELDS` не менялись;
    - **Проверки:** `check_js.py` → `bad: 0`; smoke → **34 ok, 0 FAIL/ERR/ONERROR**; `dom_check.py` →
      `console errors: False`; временный probe по всем 11 устройствам (не в коммите): счётчик = строки CVE,
      строки ПО = `c.sw.length`, порядок секций `.al → CVE → ПО`, пустые состояния (`ca-01` / `ws-042` — CVE
      `empty`, ПО есть; `esxi-05` / `san-01` / `sw-access-07` — оба `empty`), дублей `id` нет
      (`data-act="open-svc"` повторяется по дизайну — несколько CVE/пакетов ссылаются на одну службу),
      на `cfg` таблиц нет — **11/11 ok**, Console без ошибок.
12. **M6 — вкладка `dup`: совпадения по идентификаторам** (коммит `4bd7173` в `dev`, запушен в `origin/dev`):
    - `js/views/card-tabs.js` → новый `dupTab(c)` (`blueprint/dup.md`): `.al w` (возможен дубль) → секция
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
    - `cardCtx(a)` считает `dup = dFindDuplicates(a)` один раз на рендер (`blueprint/common.md`, R7); `CNT.dup`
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
    - `js/views/card-tabs.js` → новый `attrsTab(c)` (`blueprint/attrs.md`): секция «Атрибуты» =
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
18. **M8.1 — `net`: все сети/сегменты/зоны узла + справочники** (коммит `feat(asset-card): M8.1 — net tab: all networks/segments/zones + serving equipment + dictionaries` в `dev`; hash — `git log -1 --format=%h -- js/constants.js`):
    - `js/constants.js`: справочники `ZONES` (untrust · quarantine · industrial · trust — id, l, s, c из `C`)
      и `SEGMENTS` (dmz · perimeter · internal · core · office · legacy · ot — id, l, z); индексы разбора
      `dictKey/zoneOf/segOf` (регистр, пробелы, `_`/`-` не важны; неизвестное → `null`), `segLabel(v)`
      (fallback на исходную строку), `netZone(n)` → `{id, l, s, c, derived, conflict, expected}`
      (зона: явная `n.z`, иначе из сегмента; `conflict` — `n.z` расходится с зоной сегмента);
    - `js/data/seed.js`: `NETS.forEach` — `n.sid` (сегмент), `n.zid` (зона), `n.zx` (конфликт);
      исходные строки `n.seg` / `n.z` сохранены (совместимость с `js/views/networks.js`);
    - `js/schema/validators.js` → `dNorm`: `a.nets` = `[a.net]` ∪ существующий массив без дублей
      (объекты `{id}` → `id`; нет `a.net` — массив сохраняется); `a.net` остаётся первичной сетью;
    - `js/schema/device-schema.js`: поле `nets` (`comp: 'mv'`, `kind: 'net'`, `view: 'mv'`, `tab: null`,
      `api: 'networkIds'`) — объявлено в схеме, но не выводится ни в одной вкладке (редактор набора — M16–M23);
    - `js/state.js`: `hOfNet(n)` учитывает `a.nets`; новый `netDevsOf(n)` — устройства сети
      (шлюз `n.gw` → `n.devices` → оборудование с интерфейсом в подсети, без дублей, шлюз первым);
    - `js/views/core.js`: `zc(z)` берёт цвет из `ZONES` (неизвестная зона → `C.dim`);
      `js/views/ui.js`: `zoneChip(n)` — чип зоны + при `conflict` второй чип `≠ <ожидаемая зона>`;
    - `js/views/card-tabs.js`: `netOfIf(i)` (CIDR, иначе VLAN → `NETS`), `devNets(a)` (объединение
      `a.nets/[a.net]` ∪ сети интерфейсов ∪ сети, где узел `gw`/`devices`; для `network_device` — по `a.dev`),
      `cardCtx.nets`; `netTab`: «Сети и сегменты устройства» (Сеть · Сегмент · Зона · VLAN · CIDR · Шлюз ·
      Сетевое оборудование (0 → «—», 1 → `LK('dev')`, 2+ → `.cntb` → `#rel`, DS 4.8) · Хостов) →
      «Собственное сетевое оборудование» (`network_device`; self не дублируется) / «Сетевое оборудование
      обслуживаемых сетей» (primary описанием + остальные ссылками; «Обслуживаемые сети», «Границы зон») →
      «Интерфейсы устройства» (добавлены Сеть · Сегмент · Зона · Шлюз) → «Другие устройства…» (без изменений);
    - `js/views/networks.js`: точечно `segLabel` / `zoneChip` / `netZone` в списке и карточке сети,
      подпись зоны в фильтре `#nfz` (id значения фильтра не менялись); `CNT.net` не менялся;
    - `tools/smoke.js` не менялся (разметка `netTab` в селекторы smoke не входит, тестов 34);
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 34 ok, 0 FAIL`, `dom: ok`.
19. **M8.2 — `net` → «Сети»: таблица сетей устройства + CRUD реестра `NETS` в сессии** (коммит `feat(asset-card): M8.2 — net tab renamed to Networks: device networks table + CRUD, drop other blocks` в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
    - `js/schema/device-schema.js`: подпись вкладки `net` — `'Сеть'` → `'Сети'`;
    - `js/data/seed.js`: нормализация сети вынесена в `function netNorm(n)` (`sid/zid/zx`), `NETS.forEach(netNorm)` — переиспользуется при создании/правке записи в сессии;
    - `js/schema/validators.js`: новый `vCidr(v)` — IPv4 + префикс 0…32 (локальная проверка CIDR реестра, `vRx` не менялся);
    - `js/views/card-tabs.js`: `netTab` переписан — `.net-f` («Добавить сеть» `net-add`; «Привязать существующую» `net-link`, если есть свободные сети реестра) → таблица «Сети устройства» (Сеть + чип «первичная» · Сегмент · Зона · VLAN · CIDR · Шлюз · Оборудование · Хостов · Действия: `net-edit` / `nt-unlink` / `net-del`), пусто → `empty('Сеть не указана', …)`; три прежних блока (оборудование, «Интерфейсы устройства», «Другие устройства в обслуживаемых сетях») и поля `cardCtx.dnIds` / `cardCtx.dh` удалены (зависимость `hostTbl` из `cardTabs` снята); `nt-unlink` недоступен (`dis`), если сеть выведена из интерфейса/шлюза (`linked`), `net-del` недоступен при `hOfNet(id).length > 0`;
    - `js/views/assets.js`: `CNT.net = c.nets.length ? c.nets.length : null` (0 → вкладка скрыта) — счётчик совпадает с числом строк таблицы;
    - `js/views/modals.js`: `modal()` — ветки `net` (→ `mNet`), `netlink` (выбор свободной сети реестра), `netdel` (подтверждение удаления записи); новый `mNet(m)` — наименование, CIDR, VLAN 0…4094, сегмент (`SEGMENTS`), зона (`ZONES`, «по сегменту»), шлюз (`DEVS`), `.al w` о сессионности реестра;
    - `js/views/events.js`: `net-add` / `net-edit` / `net-link` / `net-save` / `net-link-ok` / `nt-unlink` / `net-del` / `net-del-ok` — реестр `NETS` живёт только в сессии (`save()` его не пишет), карточка — через `DeviceRepo.update` (`nets`, `net`); новая сеть сразу привязывается к устройству, отвязка сохраняет запись реестра, удаление — только при `hOfNet === 0`; первичная сеть не может стать пустой (тост-предупреждение);
    - `css/views.css`: `.net-f` (панель действий вкладки: flex, gap 6, margin-bottom 6);
    - `tools/smoke.js`: 2 новых теста (вкладка «Сети» — таблица/действия/снятые блоки; события реестра сетей — создание/отвязка/удаление), тестов 36;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 36 ok, 0 FAIL`, `dom: ok`.
    - **Уточнение M8.2 (тем же сообщением коммита):** снят заголовок секции «Сети устройства» (таблица без `.sect`); кнопки `.net-f` — иконочные `B()` с подсказками «Создать сеть» / «Привязать сеть из реестра»; колонка «Шлюз» `w: 140 → 200` (под наименование оборудования); в демо-данных `js/data/seed.js` устройству `a1` добавлено `nets: ['n2']` — пример двух сетей в таблице; smoke-тест вкладки проверяет `data-tip="Создать сеть"`, наличие `VLAN` и отсутствие «Сети устройства».
20. **M8.3 — вкладка «Сети»: поиск/фильтры сессии, объединённое «Сетевое оборудование», счётчик хостов** (коммит `4e8023f` в `dev`):
    - `js/views/card-tabs.js`: `netSegId(x)` (ключ сегмента для фильтра), `netTab` — заголовка секции нет; `.net-f` (кнопки `net-add` / `net-link`) → `.fb` (панель `.srch` + `#netq` «Поиск: сеть, CIDR, VLAN…», `#netseg` «Все сегменты», `#netz` «Все зоны», счётчик «найдено / всего»); фильтрация `c.nets` по `S.netq` / `S.netf` (значения списков — только сегменты/зоны сетей устройства); нет совпадений → `empty('Ничего не найдено', …)`;
    - колонки: Сеть (ссылка `LK('net', …, plain)` + CIDR второй строкой `.ts mono`, чип «первичная» рядом) · Сегмент · Зона · VLAN · **Сетевое оборудование** (объединены «Шлюз» + «Оборудование», `relVal('dev', netDevsOf(x))`) · Хостов (`relVal('asset', hOfNet(x).map(y => y.id))`) · Действия; колонка и ячейка `CIDR` удалены (CIDR в ячейке сети);
    - `js/state.js`: `S.netq = ''`, `S.netf = { seg: 'ALL', z: 'ALL' }` — состояние сессии (в `localStorage` не пишется, `save()` перечисляет поля явно); `netDevsOf(n)` дополнительно матчит интерфейсы оборудования по `vlan` (`i.vlan === n.vlan`), дубли по-прежнему убираются, шлюз первым;
    - `js/views/events.js`: `input` → `#netq` → `S.netq` + `main()`; `change` → `#netseg` / `#netz` → `S.netf` + `main()` (по образцу `nfq` / `nfz` / `nfv` реестра);
    - `css/` не менялся (использованы `.fb`, `.srch`, `.inp`, `.lf`, `.ts`, `.lf`-ячейка; отступ панели — инлайновый `padding:0 0 10px`);
    - `tools/smoke.js`: тест вкладки «Сети» расширен (наличие `#netq` / `#netseg` / `#netz`, счётчик «N / N», «Сетевое оборудование», отсутствие колонок «Шлюз» / «Оборудование» и заголовка «СЕТЬ», empty-state при запросе без совпадений), тестов 36;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 36 ok, 0 FAIL`, `dom: ok`.
21. **M8.4 — вкладка «Сети»: фильтры как в реестре активов, «Сетевое оборудование» в две строки, плотные колонки** (коммит `feat(net-tab)` в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
    - `js/views/card-tabs.js` `netTab`: вместо `select`-ов — поиск `tlSearch(cfg, …, true)` (`#tlq`, `data-list="netcard"`, счётчик «N / M») + полоса тегов `tlTags(cfg)` («Сегмент: …» / «Зона: …», правка/удаление/сброс) + кнопка «Добавить фильтр» (`tl-filter-open`) в `.net-f`; `TLC.netcard` регистрируется на каждом рендере, поля фильтра — `seg` (`netSegId`) и `z` (`netZone`), значения `vals()` — только по сетям устройства; фильтрация — `tlFilt('netcard', nets, fields, qpred)`;
    - ячейка «Сеть»: чип «первичная» убран; «Сетевое оборудование»: 0 → «—», 1 → наименование `LK('dev', …, plain)` сверху + IP второй строкой `.ts mono`, 2+ → `.cntb` (`relVal`);
    - колонки и `tbl(head, rows, cls)`: новый третий аргумент `cls` (`js/views/ui.js`), класс `fx` (`css/views.css`: `table-layout: fixed`) — ширины Сеть 212 · Сегмент 92 · Зона 108 · VLAN 56 · Сетевое оборудование 248 · Хостов 132 · действия без `w` (остаток, кнопки прижаты вправо `.att-a`) — «Сеть» и «Сегмент» стоят рядом;
    - `js/views/tablelist.js`: `tlSearch(cfg, n, total, bare)` — `bare` = без внешней `.pnl` (для вкладки карточки);
    - `js/state.js`: `S.netq` / `S.netf` удалены (состояние фильтров — `S.tl.netcard`, как у реестров); `js/views/events.js`: обработчики `#netq` / `#netseg` / `#netz` удалены (работают общие `#tlq` / `tl-*`);
    - `tools/smoke.js`: тест вкладки «Сети» обновлён (`#tlq`, `data-tip="Добавить фильтр"`, `class="fx"`, `class="ts mono"`, отсутствие «первичная» / `#netq` / `#netseg` / `#netz`, тег «Сегмент:», модалка «Новый фильтр» с полем «Зона»), тестов 36;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 36 ok, 0 FAIL`, `dom: ok`.
22. **M9 — плитки KPI (`ov` — 4, `rel` — 3), хелпер `kpiGrid`, тексты `.al` в `cfg` / `net` / `vuln` / `rel` / `dup`** (коммит `feat(asset-card): M9` в `dev`; hash — `git log -1 --format=%h -- js/views/card-tabs.js`):
    - `js/views/card-tabs.js`: `cardCtx` считает `kpi` один раз (`crit` / `fail` / `run` / `fnd` / `bp` / `ok` / `is`) и отдаёт `c.kpi`; `kpiGrid(cols, list)` — `.grid.kpig.c<N>` + `.kpi` (`.kl`, `.kv mono` с цветом `CH`, `.kd`); `ovTab` — 4 плитки `blueprint/ov.md` из `c.kpi`, `relTab` — 3 KPI из `c.kpi` (инлайновые `repeat(3/4,1fr)` и `font-size:22px` убраны);
    - `.al`-тексты (M9): `cfg` — профиль сбора, **без портов и CVE**; `net` — новая подсказка `hint` над панелью кнопок (во всех состояниях вкладки, включая empty-states); `vuln` — «одна и та же служба может быть уязвима в одной версии и безопасна в другой»; `rel` — состав связей (БП → ОКИИ → ИС, сеть и оборудование, ПО, службы, нарушения); `dup` — переход к записям (ссылка / счётчик);
    - `css/views.css`: блок `.kpig` (`.c4` / `.c3`, `.kv` 22px, `@media` 900 / 560) — новых цветов и токенов нет;
    - `CNT` (`js/views/assets.js`), ключ `efros-am-ds21`, `tools/smoke.js` — не менялись;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 36 ok, 0 FAIL`, `dom: ok`.
23. **M10 — инлайновые `grid-template-columns` → классы CSS (модалка устройства)** (коммит `feat(asset-card): M10` в `dev`; hash — `git log -1 --format=%h -- js/schema/render.js`):
    - `js/schema/render.js`: `dModalForm` — `<div class="grid mgrid">` (вместо `style="grid-template-columns:1fr 1fr"`); `dModalField` (textarea) — `class="mg-full"`; `dModalSwitch` — `class="sw mg-full mg-top[ on]"`; `dModalGroups` — `<div class="mg-full mg-top">`; метка группы — `class="kl mg-full mg-label"`; инлайновых `style="…grid…"` в `render.js` больше нет (`style="width:100%"` у полей модалки оставлены — это не сетка); `data-f` / `data-act` / gap (`grid`) / порядок полей не менялись;
    - `css/views.css`: блок после `.kpig` — `.mgrid{grid-template-columns:1fr 1fr}`, `.mg-full{grid-column:1/-1}`, `.mg-top{margin-top:12px}`, `.mg-label{margin-top:4px}`, `@media(max-width:760px){.mgrid{grid-template-columns:1fr}}` (узкий экран — одна колонка; `.mg-full` в одну колонку остаётся полноширинным); значения прежние, новых цветов/токенов нет; `views.css` подключается последним — `.mg-*` перекрывает одноимённые свойства `.sw` / `.kl`;
    - `js/views/card-tabs.js` — не менялся: инлайновых `grid-template-columns` там уже нет (сняты в M9 — `kpiGrid`, `.kpig.c4/c3`); инлайновые `style="color:CH…"` оставлены — мелкая семантика ≤400 px², `CH` — JS-константа (решение — §8);
    - `CNT` / KPI / `cardCtx` / ключ `efros-am-ds21` / `tools/smoke.js` — не менялись (тесты модалки проверяют только `data-f` / `data-act`), тестов 36;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 36 ok, 0 FAIL`, `dom: ok`.
24. **M10.1/M11 — большая карточка создания/правки устройства, вкладки формы, read-only по источнику** (коммит `08633a1`, `feat(asset-card): M10.1/M11`, запушен в `origin/dev`):
    - `js/schema/device-schema.js`: `DEVICE_FORM` — группы с `tab` / `k` / `l` / `i` / `f`: `ov` → `info` («Информация об активе», левая колонка), `sys` («Системные настройки») и `collect` («Сбор данных») — правая; `form` добавлен полям `fqdn, domain, hostOwn, role, desc, invno, loc, room, contract, suppEnd, agent, cport`; флаг `auto: true` — поля сбора (`host, fqdn, domain, os, osn, ip, ips, macs, dns, agent, cport`); `invAt` и `agentAt` помечены `sys: true, ro: true`;
    - `js/schema/render.js`: `dModalValue` (draft по `data-f` приоритетнее записи), `dModalSrcOf`, `dRoReason`, `isEditableField(f, v, edit)`, `dRoText`, `dModalRO` (`.mo-ro`, не `disabled`), `dModalList` (ips/macs/dns — список только для чтения), `dModalCell`, `dModalFieldOk` (фильтр `f.subs` — M11), `dModalGroupHTML`, `dModalTabFields`, `dModalTabs`, `dModalTabHTML`, `dModalForm(v, {edit, tab})`: `ov` — сплит `.mform` / `.mform-c` (2 колонки → 1 на узких), создание — без таб-бара, под сплитом поля вкладок `cfg` / `rel` (паритет `bp/ok/is/net/dev`);
    - `js/views/modals.js`: `mw(..., cls)` — класс модалки; `mAsset` → `mlg`, передаёт `{edit, tab}`;
    - `js/views/events.js`: `case 'mtab'` (перерисовка только тела через `layers()`, `S.modal.v` не трогается), `m-strategic` / `m-internet`, `new-asset` / `edit-asset` ставят `tab: 'ov'`, `asset-save` — +13 ключей (`desc, role, hostOwn, fqdn, domain, invno, loc, room, contract, suppEnd, agent, cport, strategic, internet`), `conn.acc` — введённое значение приоритетнее записи;
    - `js/views/ui.js`: `tabs(l, cur, act)` — третий аргумент действия (по умолчанию `tab`, для формы — `mtab`);
    - `css/views.css`: `.mdl.mlg` (`min(1100px,100%)`), `.mform` / `.mform-c`, `.mform-g .sect`, `.mo-ro` / `.mo-v` / `.mo-s`, `@media(max-width:900px)` → 1 колонка; только токены DS;
    - `tools/smoke.js`: тесты `dModalForm` и `mAsset: модальное окно` переведены на `data-f="sub"` / `data-f="own"` + `mlg`, добавлены 2 теста (вкладки формы + draft; read-only по источнику + создание без вкладок) — **тестов 38**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 38 ok, 0 FAIL`, `dom: ok`.
25. **M11.1 — read-only политика в модель (validators/DeviceRepo) + «Изменить вручную» + гарды инлайн-правки** (коммит `feat(schema): M11.1 — read-only policy in validators/DeviceRepo + manual unlock + inline guards` в `dev`; hash — `git log -1 --format=%h`):
    - `js/schema/validators.js`: read-only политика перенесена из `render.js` — `DRO_SYS` («Системное поле · только просмотр»), `DRO_AUTO` («Заполнено автоматически: »), `isSysField`, `dRoBlank`, `dModalSrcOf`, `dRoReason(f, v, edit)`, `isEditableField`, `dRoTip` (тултип; полям сбора — « · Изменить вручную»), `dCmpVal` / `dSameVal` (сравнение по нормализованным значениям: пусто и «—» — одно), `dPathDrop`, `dRoGuard(prev, rec)` → `{clean, warn}`; `validateDevice(rec, {prev})` добавляет warn гарда `{k, lvl: 'w', ro: 1, msg}`;
    - семантика гарда: изменение read-only поля (sys/ro, либо `auto` при источнике ≠ `manual`) **игнорируется** (остаётся значение `prev`), очистка/«—»/null изменением не считаются (тихо), по значимой правке — warn; ручной ввод в auto-поле (было пусто или `src` = `manual`) ставит `clean.src = 'manual'` (если вызывающий не передал иной `src`);
    - `js/data/device-repository.js`: `deviceUpdate` → `dRoGuard(a, rec)` до `dNorm`, warn дописывается в `errors`; `DeviceRepo.validate(rec, {prev})` пробрасывает `prev`;
    - `js/schema/render.js`: локальные `dModalSrcOf` / `dRoReason` / `isEditableField` удалены (делегирование в validators); `dCell` передаёт в `fcell` `ro / roWhy / roSys`; `dModalRO` — кнопка «Изменить вручную» (`data-act="ro-m"`) у полей сбора, у системных только тултип;
    - `js/views/card.js`: `roToast`, `roUnlock` (подтверждение `S.modal.t = 'rounlock'`), гарды `edStart` / `edCommit` / `edMvDel` / `edMvCommit`; `edCommit` при ручном вводе в auto-поле ставит `a.src = 'manual'`; `fcell` — read-only тултип + скрытый edit, кнопка «Изменить вручную»; `mvt` — элементы `ips/macs/dns` с `s !== 'manual'` только для чтения (без удаления и селекта источника), хелперы `mvLock` / `mvRoToast`;
    - `js/views/modals.js`: модалка подтверждения `rounlock`; `js/views/events.js`: `case 'ro-m'`, `case 'ro-unlock-ok'` (из формы — возврат с сохранённым draft и `src: 'manual'`; из карточки — `src = 'manual'` + `save()` + `edStart`), тост `asset-save` различает `ro` («Поле заполнено автоматически») и «Замечание по связям»;
    - `tools/smoke.js`: тест `события: asset-save обновляет устройство` дополнен `src: 'manual'` (смена `host` разрешена при ручном источнике); +2 теста (read-only изменение игнорируется + warn в `update` / `validate` + UI-подсказки карточки; ручной ввод в `osn` → `src='manual'`, затем `host` правится, `roUnlock` открывает подтверждение) — **тестов 40**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 40 ok, 0 FAIL`, `dom: ok`.
26. **M12.1 — страница устройства + hash-маршрутизация, удаление большой модалки `mAsset`** (коммит `feat(asset-card): M12.1 — device page with hash routing, remove large modal` в `dev`; hash — `git log -1 --format=%h`):
    - `js/views/route.js` (новый): `RTP` (список страниц), `hashOf()`, `hashParse(h)`, `hashSync(push)`, `hashApply()` + слушатели `hashchange` / `popstate`. Адреса: `#/devices`, `#/device/new`, `#/device/<id>`, `#/device/<id>/edit`, `#/<page>`; `pushState` на `file://` может бросать — запасной путь `location.hash`;
    - `js/views/device-page.js` (новый): `pDevPage()` (диспетчер по `S.amode`: форма или `pAsset()`), `devFormInit()` (черновик `S.form` — создание по `def` из `DEVICE_FIELDS`, правка — копия записи), `pDevForm()` (шапка `.ph` + `bc()` + чип подтипа + `asset-save` / `dclose`, тело — `dModalForm(v, {edit, tab: S.tab})` в `.pnl-b`), `devClose()`;
    - `js/state.js`: сессионные `S.amode` (`'' | view | edit | new`) и `S.form` (`{id, isNew, v}`) — в `save()` не входят;
    - `js/views/nav.js`: `go(p, id, amode)` ставит режим, сбрасывает черновик вне правки/создания, пишет адрес (`hashSync(true)`); `back()` из правки ведёт к карточке;
    - `js/views/events.js`: `mtab` → `S.tab` + `main()`; `new-asset` / `edit-asset` → `go('asset-detail', …, 'new' | 'edit')`; `dclose` → `devClose()`; `m-edr` / `m-strategic` / `m-internet` / `m-app` / `m-grp`, `input`/`change` по `data-f` и `asset-save` работают с черновиком через `devDraft()` (`S.form.v` или `S.modal.v`); `ro-unlock-ok` восстанавливает черновик в `S.form` + `S.tab`; Esc на форме — `devClose()`; `reset-ok` сбрасывает `S.form`;
    - `js/views/card.js`: `roUnlock` — ветка формы по `S.form` (ветка `m.t === 'asset'` удалена);
    - `js/views/modals.js`: `mAsset` и ветка `m.t === 'asset'` удалены (малые модалки не тронуты); `js/views/shell.js`: `case 'asset-detail'` → `pDevPage()`, заголовок каркаса зависит от `S.amode`; `js/app.js`: `hashApply()` до первой отрисовки; `index.html`: подключены `route.js` и `device-page.js`;
    - `tools/smoke.js`: 2 теста `mAsset` → `pDevForm` (страница правки / создание), тесты `asset-save`, M10.1, M11, M11.1 переведены на `S.form` + `page()`; +1 тест `M12.1: hash-маршрутизация устройства` (hashOf / hashParse / go / devClose) — **тестов 41**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 41 ok, 0 FAIL`, `dom: ok`.
27. **M12.2 — Overview страницы устройства в 3 колонки + сворачиваемые секции** (коммит `feat(asset-card): M12.2 — 3-column Overview + collapsible side sections (view & edit)` в `dev`; hash — `8804f35`):
    - `js/views/card-tabs.js`: `ovKpi(c)` (4 плитки KPI — один расчёт для просмотра и правки), `ovGroups(a, keys)` (группы `DEVICE_FORM` → ячейки `dCell`, фильтр `dModalFieldOk`), `ovBlock(g)` (`.sect` + `.fgrid`), `ovSec(k, i, l, body, cnt)` (сворачиваемая секция; заголовок — `button` с `data-act="dcol"`, `aria-expanded`, `data-tip` / `aria-label`), `ovSide(a, c, o)` (7 секций: жизненный цикл, связи, дубликаты, данные по безопасности, данные по сети, агент, результаты действий), `ovTab(c)` — `.grid.ovg` из 3 `.ovc` (актив + унаследованное `unit` | `sys` + `collect` | `ovSide`) + `ovKpi`; `dForm('ov', …)` в карточке больше не используется;
    - `js/schema/render.js`: `dModalTabHTML('ov', v, edit)` при `edit` — `.mform.c3` + третья колонка `ovSide(v, cardCtx(v), {link: false})` + `ovKpi(c)`; создание (`edit: false`, `#/device/new`) — прежние 2 колонки без боковой колонки и плиток;
    - `js/state.js`: сессионное `S.dcol = {}` (свёрнутые секции; в `save()` не пишется); `js/views/events.js`: `case 'dcol'` → toggle `S.dcol[id]` + `main()` (черновик `S.form.v` сохраняется);
    - `js/icons.js`: иконка `chev`; `css/views.css`: `.ovg / .ovc / .ovb / .ovs / .ovs-h / .ovs-t / .ovs-c / .ovs-b` + `.ovs.off` (поворот `chev`), адаптив 3 → 2 (`1100px`) → 1 (`760px`), только токены DS;
    - `tools/smoke.js`: +3 теста (`pAsset: overview 3 columns + side sections`, `… collapse via S.dcol`, `dModalForm ov: edit 3 columns, create compact`) — **тестов 44**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 44 ok, 0 FAIL`, `dom: ok`.
28. **M12.3 — Overview карточки: чистая левая колонка, чипсы «Группы»/«Теги», компактный КЦД, списки FQDN/домен/IP/MAC/DNS** (коммит `feat(asset-card): M12.3 …` в `dev`; hash — `004ee42`):
    - `js/schema/device-schema.js`: `DEVICE_FORM.info.f` без `role, hostOwn, strategic, suppEnd` (в модели поля остались, `tab: null`); `sys.f` = `seen, host, os, osn, fqdns, domains, ips, macs, dns`; новые поля-списки `fqdns` (`fmts: 'fqdn'`) и `domains` (`fmts: 'domain'`) — `comp: 'mv', kind: 'val', auto: true`; скаляры `fqdn`/`domain` остались производными (`tab: null`);
    - `js/schema/validators.js`: `dNorm` канонизирует `fqdns`/`domains` как `[{v, s}]`, переносит legacy-скаляры (источник — `src` записи, иначе `manual`), затем обратно выводит скаляры из первой строки (`fqdn` → `host`, `domain` → `''`); `dCheckMv` понимает `fqdn` / `domain` (через `vRx.dns`);
    - `js/views/card.js`: `kcdUI` компактный (строка на требование, короткие подписи CR/IR/AR, кнопки `X/L/M/H`, полные подписи — в `data-tip`), `kcdCell` — заголовок «КЦД»; `mvt` переписан: `group`/`tag` → чипсы `.mvc` + `×` + контрол добавления, `val` → строки `.mvl/.mv-c` (значение + источник / чип-замок), `+ Добавить`; `mvSync(a, k)` — синхронизация скаляров `ip` / `fqdn` / `domain`; `edMvTag(el)` (`data-mvnew`);
    - `js/views/events.js`: `input`/`change` по `data-mvnew` → `edMvTag`; `js/views/card-tabs.js`: `ovTab` больше не подмешивает унаследованное `unit` в левую колонку; `css/components.css`: `.kcd-r` / `.kcd-l`, `.mvl`, `.mvc`, `.mv-new` (блоки `.mv-t` / `.mv-b` удалены);
    - `tools/smoke.js`: +6 тестов M12.3 (`dNorm` переносит legacy fqdn/domain, левая колонка без скрытых полей, чипсы групп/тегов, компактный КЦД, системные списки в обзоре, синхронизация скаляров) — **тестов 50**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 50 ok, 0 FAIL`, `dom: ok`.
29. **M12.4 — паритет формы правки с карточкой** (коммит `feat(asset-card): M12.4 …` в `dev`; hash — `4186196`):
    - `js/schema/render.js`: `fmList`, `dModalList` (строки «значение + источник», `data-fm` / `data-fms`, `fm-mv-del`, `fm-mv-add`; значение внешнего сбора — `readonly` + чип источника), `dModalTags` (чипсы + `data-fmnew`), `dModalGroups` (чипсы-переключатели `.tag.mv-tog`, `data-act="m-grp"` вместо switch-строк), `fKcdVal` + КЦД в форме — компактные сегменты `.kcd` (`data-act="fm-kcd"`, вместо 3 `<select>`); `dModalCell` — ветка `kind: 'tag'`;
    - `js/views/events.js`: `fmMvArr` (копия списка: черновик правки — поверхностная копия записи, мутировать массивы реестра нельзя), `fmFocus`, `fmMvAdd`, `fmMvDel`, `fmMvCommit` (проверка `mvCheck`, `mvLock`, `mvSync`), `fmMvSrc`, `fmMvTag`, `fmKcd`; маршрутизация `case 'fm-kcd' / 'fm-mv-add' / 'fm-mv-del'` и `change` по `data-fmnew` / `data-fms` / `data-fm`; `case 'm-grp'` обновляет `aria-pressed`;
    - `js/views/events.js` (`asset-save`): `rec` собирается со списками `fqdns, domains, ips, macs, dns` (`ml()` отбрасывает пустые строки), скаляры `ip` / `fqdn` / `domain` — от первых строк списков (fallback — `v.ip`, `v.fqdn`, `host`);
    - `css/components.css`: `.mvc .tag.mv-tog` (+ `:hover`, `.on`) — чипсы-переключатели групп;
    - `tools/smoke.js`: +5 тестов M12.4 (форма: чипсы групп/теги/списки; КЦД-сегменты в черновике; правка списков не мутирует запись; `asset-save` со списками и производными скалярами; страница правки — разметка) — **тестов 55**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 55 ok, 0 FAIL`, `dom: ok`.
30. **M12.10 — состав Overview: чистая левая колонка, 3 секции `ovSide`** (коммит `feat(asset-card): M12.10 — Overview left cleanup, groups/tags chips, ovSide 3 sections` в `dev`; hash — `07ad58a`):
    - `js/schema/device-schema.js`: группа `DEVICE_FORM.info` — ровно 11 полей обзора (`sub, crit, desc, org, ou, own, groups, tags, internet, invno, kcd`); `lifecycle, loc, room, contract` вынесены в новую ov-группу `legacy` («Размещение и поддержка», иконка `hist`). В обзоре её нет (`ovTab` берёт только `info` / `sys` / `collect`), в форме правки выводится (`dModalTabHTML` рендерит все ov-группы кроме `info`); в модели (`DEVICE_FIELDS`), миграции и нормализации поля не тронуты — только скрыты в обзоре;
    - `js/views/card-tabs.js`: `ovSide(a, c)` — 3 сворачиваемые секции (`sec` «Данные по безопасности», `net` «Данные по сети», `agent` «Агент»); убраны секции «Жизненный цикл», «Связи», «Дубликаты», «Результаты действий» и параметр `o.link`; неиспользуемые `relN` / `jobs` / `tasks` / `acc` / `JST` удалены; вкладки `rel` / `dup` и плитки `ovKpi` (4, внизу) не тронуты;
    - `js/schema/render.js`: вызов `ovSide(v, c)` без третьего аргумента;
    - `tools/smoke.js`: тест сворачивания секций переведён на `net` / `agent`; +4 теста M12.10 (левая колонка — 11 полей без скрытых; `legacy` в модели и форме правки; `ovSide` — 3 секции; страница устройства без скрытых полей и убранных секций) — **тестов 59**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 59 ok, 0 FAIL`, `dom: ok`.
31. **M12.13 — группы/теги мультиселект-списком, «Владелец» скрыт, «Последнее обновление» в шапке** (коммит `feat(asset-card): M12.13 — groups/tags multi-select list, hide owner, last-updated in header` в `dev`; hash — `9ea9386`):
    - `js/views/ui.js`: новый примитив `msel(o)` + `msChips(arr)` — выпадающий список значений `<details class="msel">` с чекбоксами (`input data-ms="<k>"`), в summary подпись (`o.sl`) и счётчик `.msel-n`, под списком чипсы выбранных (`.msel-v`), поле добавления значения (`data-msnew`) — опционально;
    - `js/schema/render.js`: `dModalGroups` и `dModalTags` переведены на `msel` (группы — справочник `S.grps`, значение — `v.groups`; теги — значениями списка служат текущие теги черновика, снятая галочка удаляет тег); старая разметка `data-act="m-grp"` / `data-fmnew` / `fm-mv-del` для групп и тегов больше не выводится;
    - `js/views/card.js` (`mvt`): «Группы» и «Теги» в просмотре — компактные read-only чипсы (`.mvc` + `.tag`), без «×», селекта и полей ввода; правка набора — только в форме устройства;
    - `js/schema/device-schema.js`: `own` («Владелец») убран из `DEVICE_FORM.info.f` — в обзоре и форме 10 полей; поле осталось в `DEVICE_FIELDS`, валидации и нормализации (legacy-данные сохраняются);
    - `js/views/assets.js` (`pAsset`): в шапку добавлена строка «Последнее обновление: дата · чип источника» (`invAt`, fallback `seen`; источник — `SRC[a.src]`), подзаголовок больше не подставляет `a.own` (только подразделение); в `ovTab`/`ovSide` время не дублируется;
    - `js/views/events.js`: `fmMsToggle(el)` — change по чекбоксу `data-ms` правит черновик `S.form.v` без перерисовки (обновляются `.msel-n` и `.msel-v`), список остаётся раскрытым; `fmMvTag` принимает `data-msnew`; в обработчике `change` добавлены ветки `data-ms` / `data-msnew`;
    - `css/components.css`: блок `.msel*` (`.msel-w`, `.msel-s`, `.msel-p`, `.msel-i`, `.msel-n`, `.msel-e`) на существующих токенах (`--overlay`, `--line2`, `--r-card`, `--shadow`, `--indigo-hi`), поворот chev в `.msel[open]`;
    - `tools/smoke.js`: обновлены 6 тестов под новую разметку (M12.3 чипсы, M12.4 форма, M12.10 обзор — 10 полей, `dModalForm`, `pDevForm`, черновик — на `invno` вместо `own`), +4 теста M12.13 (мультиселект в форме; правка черновика; «Владелец» скрыт, поле в модели; «Последнее обновление» в шапке) — **тестов 63**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 63 ok, 0 FAIL`, `dom: ok`.
32. **M12.14a — правка на месте (in-place), чистый Overview, перечень средств безопасности** (коммит `feat(asset-card): M12.14a — in-place edit, hide rel tab, Overview cleanup, security tools list` в `dev`; hash — см. `git log`):
    - `js/views/route.js`: `hashOf()` больше не добавляет `/edit` — правка идёт в адресе просмотра `#/device/<id>`; `hashParse` по-прежнему принимает `#/device/<id>/edit` (легаси-ссылки). Решение: F5 в правке → просмотр (черновик не сохраняется, как и раньше);
    - `js/views/events.js` (`edit-asset`): вместо `go(..., 'edit')` — переключение режима на месте (`S.amode = 'edit'`, `S.form`, `S.tab = 'ov'`, сброс `S.ed` / `S.gq` / `S.sel`, `closeRel()`, `render()`, `hashSync(false)`) — шаг истории не создаётся;
    - `js/schema/render.js`: `dModalTabs(v)` исключает вкладку `rel` (в форме правки таб-бар не выводится); `dModalTabHTML('ov', v, edit)` выводит поля связей (`bp/ok/is/net/dev`) группой «Связи и положение в модели КИИ» под сплитом — и в правке, и при создании (функциональность M12.1 сохранена);
    - `js/views/card-tabs.js`: `ovSide(a, c)` — 2 сворачиваемые секции: «Средства безопасности» (перечень: EDR, Агент, Антивирус, SIEM, Сканер уязвимостей; EDR — чип «Активен»/«Не покрыт», агент — версия `.mono`, отсутствующие в модели — «нет данных», `ovNd`) и «Агент»; секция «Данные по сети» и счётчики «Провалено проверок» / «Открытых нарушений» из секции убраны (счётчики — в плитках `ovKpi`);
    - `js/views/card.js` не менялся: инлайн-правка просмотра (M12.3–M12.13) сохранена — решение по п. H: новых контролов в просмотре не добавляем;
    - `tools/smoke.js`: обновлены 4 теста (адрес правки = адрес просмотра; форма правки без таб-бара; `ovSide` — 2 секции; заголовок «Средства безопасности»), +5 тестов M12.14a («Изменить» на месте, адрес не меняется; вкладка «Связи» скрыта, поля связей на месте; перечень СЗИ — 5 строк; Overview без «Данных по сети» и счётчиков; просмотр без `disabled`-инпутов) — **тестов 68**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 68 ok, 0 FAIL`, `dom: ok`.
33. **M12.14b — вкладка «Сбор данных», 5 плиток KPI (оценка риска), ЖЦ в шапке** (коммит `feat(asset-card): M12.14b — collect tab, 5 KPI tiles, lifecycle in header` в `dev`; hash — см. `git log`):
    - `js/schema/device-schema.js`: в `DEVICE_TABS` добавлена вкладка `collect` («Сбор данных», иконка `radar`) после `cfg` — 10 вкладок; полей формы у неё нет, поэтому `dModalTabs` её не выводит и счётчика в `CNT` нет;
    - `js/views/card-tabs.js`: новый `colTab(c)` (константа `COL_SRC = [ssh, snmp, agent, collector, manual]`) — `.al` → `tbl` «Источник · Доступность · Последний сбор · Собрано · действие»: доступность из модели (`conn.p`, `edr`, `agent`, `col`/`COLN`), последний сбор (`seen` для агента, иначе `invAt || seen` при `a.src === k`), счётчики собранного (`s.src` служб + источник атрибутов `kvRows`), кнопка `data-act="collect-run"` (иконка `play`; для ручного ввода `dis` с подсказкой); ветка `collect` в `cardTabs`; `kpiGrid` принимает 5-й элемент (класс плитки) и 6-й (доп. разметка), новый `kDots([цвет, подсказка])` → `.kdots/.kdot`; `ovKpi` → `kpiGrid(5, …)`: «Оценка риска» (число во всю плитку, `krisk`, цвет `rc(c.kpi.risk)`, круги уровней критичности `CRIT` с активным `a.crit`), «Критических CVE», «Провалено проверок», «Нарушений», «Средства защиты» (`k.szi + ' / 5'`, круги EDR / Агент / Антивирус / SIEM / Сканер — известные из модели, остальные «нет данных»); плитка «Служб запущено» снята; `ovTab` плитки больше не выводит; `cardCtx.kpi` + `risk` (максимальный `s.risk` служб) и `szi` (`edr` + `agent`);
    - `js/views/assets.js` (`pAsset`): плитки — над таб-баром (`<div class="ovk">` + `ovKpi(c)` только при `tab === 'ov'`); в шапке — тег ЖЦ `chip(LIFE[a.lifecycle].c, …)` (иконка `hist`), «· Обнаружено: дата» (`discoveredAt`, `dt`), в группе кнопок — `lc-set` (`active` «Подтвердить актив», `maintenance` «В ремонт», `retired` «Списать»; текущая стадия скрыта);
    - `js/views/device-page.js` (`pDevForm`) + `js/schema/render.js` (`dModalTabHTML(tab, v, edit, cx)`, `dModalForm(…, {c})`): плитки в правке — над формой, `cardCtx` черновика считается один раз в `pDevForm` и передаётся в `o.c`; из тела `dModalTabHTML` `ovKpi` убран;
    - `js/views/simulator.js`: `startJob(one, src)` — транспорт задания из источника (`src && SRC[src]`), иначе прежняя логика;
    - `js/views/events.js` + `js/views/modals.js`: `collect-run` (запуск сбора из вкладки: `startJob(a.id, id)` + тост, ручной ввод игнорируется, без prompt/confirm), `lc-set` (модалка `t: 'life'`), `lc-ok` (`snap()` → `DeviceRepo.update(id, {lifecycle})` → `save()` / `main()` / `layers()` + тост); в `modals.js` — `mw('hist', C.info, …)` с кнопкой `lc-ok`;
    - `css/views.css`: блок `.kpig` — `.c5` (`repeat(5,…)`, медиа 900 → 2, 560 → 1 вместе с `c4`/`c3`), `.kpig .krisk .kv` 34px, `.kdots` / `.kdots .kdot` (8px, радиус 4px), `.ovk` (`margin-bottom: 12px`); новых токенов и цветов нет;
    - `tools/smoke.js`: обновлён тест `dModalForm` (в теле формы `kpig` больше нет), +6 тестов M12.14b (вкладка «Сбор данных» — 5 источников, `collect-run`, `dis` у ручного ввода; 5 плиток, `krisk`, цвет `rc`, 9 кругов; плитки над таб-баром и над формой правки; шапка — ЖЦ-тег, «Обнаружено», три `lc-set`; смена ЖЦ через модалку и `DeviceRepo`; «Запустить сбор» → задание с выбранным транспортом) — **тестов 74**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 74 ok, 0 FAIL`, `dom: ok`.
34. **M12.15 — «Общая информация»: все секции — сворачиваемые панели, раскладка по макету** (коммит `feat(asset-card): M12.15 — Overview panels, OS section, 3-column layout` в `dev`; hash — см. `git log`):
    - образец — `e:/AM/Кодинг/Общая инфорация.md` (прототип «Общая информация»: 3 колонки, каждая секция — сворачиваемая панель, состояние открытости — сессионное, по умолчанию всё раскрыто);
    - `js/schema/device-schema.js`: в `DEVICE_FORM` добавлена ov-группа `os` («Операционная система», иконка `term`, поля `os`/`osn`) — перенесены из `sys`; `sys` = `seen, host, fqdns, domains, ips, macs, dns`. Новых полей модели нет (список ОС, техпараметры, источники сбора, перечень СЗИ — M12.16);
    - `js/views/card-tabs.js`: `ovBlock(g)` рендерит группу через `ovSec(g.k, …)` — панель с заголовком-кнопкой `data-act="dcol"`, `data-id` = ключ группы (`info` / `os` / `sys` / `collect`), `aria-expanded`, состояние — `S.dcol` (сессия); `ovTab(c)` — колонки как в макете: лево `info` + `os`, центр `sys`, право `ovSide` + `collect`; `ovSec` — общий компонент панели для всех секций обзора (в т.ч. `sec` / `agent`); `.ovb` / `.sect` в обзоре больше не выводятся;
    - `js/schema/render.js`: `dModalGroupHTML` → тот же `ovSec` (группы формы сворачиваются, состояние общее с просмотром, тело — `.grid.mgrid`); `dModalTabHTML('ov')` — колонки как в `ovTab`: лево `info + os`; центр `legacy + sys` (правка) / `sys + collect` (создание); право `ovSide + collect` (правка);
    - `css/views.css`: правило `.ovb .sect` удалено (не используется), комментарий блока Overview обновлён; новых токенов и цветов нет;
    - `js/views/events.js`, `js/state.js`: только комментарии к `case 'dcol'` / `S.dcol` (обработчик не менялся);
    - `tools/smoke.js`: тест сворачивания переведён на реальные ключи (`info/os/sys/collect/agent` — тела секций не рендерятся), +3 теста M12.15 (6 панелей обзора в порядке колонок; «Операционная система» — отдельная секция, `os`/`osn` ушли из `sys`; правка — 7 панелей, создание — 5, сворачивание общее с просмотром) — **тестов 77**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 77 ok, 0 FAIL`, `dom: ok`.
35. **M12.16 — новые поля модели Device под макет «Общая информация»** (коммит `feat(schema): M12.16 — Device model fields for Overview (oses, hostnames, tech, SZI, inheritCrit)` в `dev`; hash — см. `git log`):
    - `js/schema/device-schema.js`: +10 полей `DEVICE_FIELDS` (аддитивно, `DEVICE_SCHEMA_VERSION` не менялся): `oses` (`comp: 'mv', kind: 'os', view: 'mv', tab: 'ov'` — список ОС `{platform, version}` с источниками), `hostnames` (`comp: 'mv', fmts: 'dns'`), `cpus` (`mv`), `ramGb` (`num`), `hdds` (`mv`), `diskGb` (`num`), `av` / `siem` / `scanner` (`comp: 'switch'`, `auto: true` — три состояния: да / нет / не задано), `inheritCrit` (`switch` — наследование критичности). `DEVICE_FORM`: `info` += `inheritCrit` (11 полей), `os` += `oses`, `sys` += `hostnames`, новая ov-группа `tech` («Технические параметры», иконка `cpu`: `cpus, ramGb, hdds, diskGb`), новая ov-группа `sec` («Средства безопасности», `shield`: `av, siem, scanner` — в правке рендерится переключателями `ovSide`, при создании — панелью);
    - `js/schema/validators.js`: `dNorm` переносит legacy-скаляры `os`/`osn` в `oses` (одна строка, источник — `src` записи иначе `manual`) и обратно синхронизирует `os`/`osn` из первой строки; `dCheckMv('oses', …)` — платформа из `OS_LIST`; три состояния `av/siem/scanner/inheritCrit` (`true`/`false`/`undefined`) допускаются валидацией;
    - `js/schema/render.js`: `dModalOsList` — строка списка ОС в форме (селект платформы `data-fmf="platform"`, поле версии `data-fmf="version"`, селект источника `data-fms`, `fm-mv-del`); значение внешнего источника — только просмотр (`osLabel` + чип-замок); `dModalTabHTML('ov')` — `tech` в центре, `sec` при создании панелью во второй колонке (в правке — без дубля, только `ovSide`);
    - `js/views/card-tabs.js`: `ovSide` — секция `sec` строится из модели (`av/siem/scanner` → «Обнаружен / Не обнаружен / нет данных», в правке — переключатели);
    - `js/views/card.js`, `js/views/events.js`: `osLabel`, правка списка ОС в черновике (`data-fmf`), `m-av` / `m-siem` / `m-scanner` / `m-inheritCrit` — переключение три-состояния в черновике, `asset-save` пишет новые ключи (в т.ч. объектные значения `oses`), `cardCtx.kpi.szi` = сумма пяти флагов (EDR, агент, `av`, `siem`, `scanner`);
    - `js/icons.js`: иконка `cpu`;
    - `tools/smoke.js`: обновлены устаревшие ожидания M12.3/M12.4/M12.10/M12.13/M12.15 (панели обзора 7 ключей, количество полей/панелей, семантика перечня СЗИ) +10 тестов M12.16 (поля схемы, `osLabel`, миграция `dNorm`, `dCheckMv oses`, строка списка ОС, `tech` в обзоре и формах, СЗИ в просмотре/правке, переключатели, `asset-save`, плитка «Средства защиты») — **тестов 87**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 87 ok, 0 FAIL`, `dom: ok`.
    - **Не входит в M12.16:** «Параметры подключения» (тип SSH/RDP/SMB/WinRM) — уже покрыты `conn.p / conn.port / conn.acc` (группа `collect`); «Источники сбора» с датой — вкладка `collect` (M12.14b).
36. **M12.17 — форма «Общая информация» по макету «Общая инфорация.html»** (ветка `dev`, hash — см. `git log`):
    - `js/schema/device-schema.js`: у групп `DEVICE_FORM` появилось поле `ff` — состав полей в ФОРМЕ, если он отличается от `f` (состав обзора): `info.ff` — без `kcd` / `inheritCrit` (они выводятся внутри строки критичности), `os.ff = ['oses']` (скаляры `os`/`osn` — производные, синхронизирует `dNorm`), `collect.ff` — 14 полей (добавлено «Обнаружено впервые», `discoveredAt`). Группа `legacy` («Размещение и поддержка») осталась в `DEVICE_FORM` — в центре формы, первой над `sys`; в обзоре её нет;
    - `js/schema/render.js`: `dKcdSeg(v)` (КЦД-сегменты вынесены из `dModalField`), `dModalSw(f, v, cls)` (переключатель вынесен из `dModalSwitch`), `dModalCritRow(f, v, edit)` — одна ячейка `.mg-full.mg-crit`: селект критичности + КЦД + переключатель `inheritCrit`; `dModalCell` — ветка `f.k === 'crit'`; `dModalGroupHTML` — поля из `g.ff || g.f`. Раскладка `dModalTabHTML('ov')`: лево `info + os`, центр `legacy + sys + tech`, право `ovSide` (sec + agent, только правка) + `collect`; создание — 2 колонки без боковой;
    - `css/views.css`: `.mg-crit` (flex-строка: селект `flex: 1 1 140px`, КЦД и `.sw` по содержимому, `.sw` без `margin-bottom`) — только токены DS;
    - `tools/smoke.js`: +6 тестов M12.17 (legacy в форме / нет в обзоре, «Агент» в `ovSide` правки, `collect` — 14 полей формой с `conn.*`, `tech` без conn-полей, строка `.mg-crit`, `os` в форме — только `oses` + `internet` переключателем) — **тестов 93**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 93 ok, 0 FAIL`, `dom: ok`.
    - **Не входит в M12.17:** `conn.p / conn.port / conn.acc` остаются в `collect` (один `data-f` на поле); `tech` — только железо; плитки KPI (`ovKpi`, 5 плиток) уже соответствовали скрину — не менялись.
37. **M12.18 — просмотр «Общей информации» = зеркало формы (только чтение)** (ветка `dev`, hash — см. `git log`):
    - `js/schema/device-schema.js`: группа `legacy` («Размещение и поддержка») из `DEVICE_FORM` убрана — поля `lifecycle/loc/room/contract` остаются в `DEVICE_FIELDS` (модель, миграция, валидация), в UI не выводятся; добавлена ov-группа `rel` («Связи и положение в модели КИИ», иконка `link`, поля `bp, ok, is, net, dev`) — панель левой колонки под «Операционной системой» (вместо блока `.sect` под сплитом формы). Состав обзора = состав формы (`ff || f`);
    - `js/schema/render.js`: `dViewCell(a, f)` — ячейка обзора в просмотре (только чтение: `fcell` с `ro/roSys`, без `data-act="ed"`, «Добавить», «Изменить вручную», КЦД); `dModalCtl(f, v)` — контрол поля без подписи (вынесен из `dModalField`, разметка идентична) для построчных панелей; `dModalCritRow` — КЦД раскрывается кнопкой `data-act="fm-kcd-tog"` (состояние сессии `S.kcdOpen`, по умолчанию свёрнут), сегменты — в `.mg-kcd`; `dModalTabHTML('ov')` — лево `info + os + rel`, центр `sys + tech`, право `ovSide` («Средства безопасности») + `ovCollect` («Сбор данных»); создание — `info/os/rel` + `sys/tech + ovCollect + sec`; блок `extra` для вкладки `rel` снят;
    - `js/views/card.js`: `boolRO(a, f)` (чип «Да» / «Нет» вместо переключателя) и `mvRO(a, f)` (чипсы групп/тегов, строки «значение + чип источника» без `data-mv`, «Добавить», «Удалить»); `mvt` / `boolCell` / `fcell`-правка / `kcdCell` сохранены для `dCell`/`dForm` (legacy-рендер, используется смоук-тестами);
    - `js/views/card-tabs.js`: `ovGroups` — состав `g.ff || g.f` и `dViewCell`; `ovSide` — только «Средства безопасности» (секция «Агент» снята); новые `ovCtl(a, k, ed)` (просмотр — значение, правка — контрол `dModalCtl` либо read-only с «Изменить вручную»), `ovLine(a, ks, ed)`, `ovCollect(a, o)` — панель «Сбор данных» построчной сводкой («Активный сбор», источник, узел сбора, обнаружено/инвентаризация, параметры подключения, привилегии, агент, порт агента, установлен, окно сканирования, EDR) — строки и порядок одинаковы в просмотре и правке; `ovTab` — лево `info + os + rel`, центр `sys + tech`, право `ovSide + ovCollect`;
    - `js/views/events.js` + `js/state.js`: `case 'fm-kcd-tog'` (переключает `S.kcdOpen`, `main()`), `kcdOpen: false` в состоянии сессии;
    - `css/views.css`: `.mg-kcd` (раскрытый КЦД — своя строка во всю ширину `.mg-crit`), `.ovr-f` / `.ovr-f > *` (ряд контролов строки «Сбора данных», равные доли); новых токенов и цветов нет;
    - `tools/smoke.js`: обновлены ожидания M10/M12.3/M12.4/M12.10/M12.15/M12.17 (legacy нет, «Агент» внутри «Сбора данных», панели `info,os,rel,sys,tech,sec,collect`, 7/7 панелей, `info` — 9 полей, os в просмотре — только `oses`, КЦД по кнопке) +7 тестов M12.18 (обзор только чтение; порядок панелей; состав = форма; «Сбор данных» в просмотре/правке; страница в просмотре без инлайн-правки; клик по кнопке КЦД) — **тестов 100**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 100 ok, 0 FAIL`, `dom: ok`.
    - **Не входит в M12.18:** инлайн-редактирование карточки (`edStart`/`fEdit`/`mvt`-инпуты) из UI стало недостижимо, код оставлен (используется `dForm`/смоуком) — кандидат на удаление отдельной задачей; вкладка «Связи» карточки не менялась.
38. **M12.19 — Overview по макету «Общая инфорация.html»: 5 плиток KPI, версии СЗИ, «Сбор данных» и `conn.*`** (ветка `dev`, hash — см. `git log`):
    - `js/schema/device-schema.js`: `info.ff = [sub, crit, inheritCrit, desc, org, ou, groups, tags, internet, invno]` — `inheritCrit` стал обычным полем формы (переключатель `m-inheritCrit`, 10 полей в обзоре и форме); группа `collect` переведена на `tab: 'collect'` — профиль сбора и `conn.p / conn.port / conn.acc` правятся на вкладке «Сбор данных» (14 полей, состав не менялся). `DEVICE_SCHEMA_VERSION` не менялся;
    - `js/schema/render.js`: `dModalCritRow` — без переключателя наследования (только селект критичности + кнопка КЦД); `dModalTabs` — вкладка попадает в таб-бар, если у неё есть поля формы ИЛИ группа `DEVICE_FORM` (так появилась вкладка `collect`); `dModalTabHTML('ov')` — право `ovSide` + `ovCollect` (список источников, чтение), создание — `gHTML(SX)`; вкладки вне `ov` — группы `DEVICE_FORM` этой вкладки (`dModalGroupHTML`) + её поля `dModalTabFields`;
    - `js/views/card-tabs.js`: `cardCtx.kpi` + `vulns` (бэнды CVSS ≥9 / ≥7 / ≥4 / иначе), `fndLv` (находки по `sev`), `aud {failed, total}`; `kpiGrid` — плитка без `.kv`, если значение пустое; новые `kLvDots(o, cs)` (круги уровней), `kChips(l)` (`.kch`), `COL_SRC`, `colAvail`, `colOk`, `colLast`; `ovKpi` — 5 плиток: «Оценка риска» (`toFixed(1)`, пороги ≥80 bad / ≥60 warn / ≥40 info + круги критичности), «Уязвимости» (всего + 4 круга), «Аудит» («failed из total» + круги), «СЗИ» (`N / 5` + чипсы EDR/Агент/Антивирус/SIEM/Сканер), «Сбор данных» (дата последнего сбора + чипсы источников); `ovSide` — версии СЗИ из аддитивных ключей записи `edrVer / avVer / siemVer / scannerVer` («EDR · 7.2»); `ovCtl` / `ovLine` удалены, `ovCollect(a)` — чтение: «Активный сбор» + 5 источников (`colAvail` / `colLast`); `colTab` — переиспользует `colAvail` / `colLast` и добавляет read-only панель «Параметры подключения» (`conn.*` через `dViewCell` + `fgrid`);
    - `css/views.css`: `.kpig .k18 .kv`, `.kpig .ksm .kv`, `.kpig .kv .kvs`, `.kpi .kch`; удалены `.mg-crit .sw` и `.ovr-f`; новых токенов нет;
    - `js/views/assets.js`: TODO у `CNT.aud` (счётчик вкладки = проваленные проверки, плитка показывает «failed из total»);
    - `tools/smoke.js`: обновлены ожидания (таб-бар формы с вкладкой `collect`, `dModalForm` — переключатель `m-inheritCrit` вместо `m-edr`, состав обзора `info` 10, строка критичности без наследования) + тесты M12.19 (состав обзора/формы, «Сбор данных» в просмотре — 6 строк без контролов, вкладка формы `collect` — 14 полей с `conn.*` и `mtab`, версии СЗИ, панель «Параметры подключения» на вкладке карточки, плитка «Сбор данных») — **тестов 102**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 102 ok, 0 FAIL`, `dom: ok`.
    - **Не входит в M12.19:** модель не расширялась — версии СЗИ читаются из необязательных ключей записи (в `DEVICE_FIELDS` их нет, `dNorm` лишние ключи сохраняет); таблица вкладки `collect` по-прежнему на `tbl` (исключение DS 4.10 — M13).

39. **DS v2.3 — приглушённая палитра + иерархия границ + единые плитки KPI** (коммит `4f52e6d`, ветка `dev`):
    - `css/tokens.css` (единственное место цветов): токены палитры (`--font-kpi` 18px и др.) + `css/components.css` — унифицированные плитки: `.kpi-val`, `.kpi-val.sm`, `.kpi-tools`, `.tool` (`.on/.off/.warn`), панели `.panel/.panel-hd` (`.panel-hd` — `--txt`, 12px/600).
40. **label'ы Overview — sentence case + `--txt2`** (коммит `a8ccd09`, ветка `dev`): правка цветов/размеров label'ов плиток и заголовков секций (`.fk`/`.kl`/`.ovs-h`); ошибочно добавил `text-transform: uppercase` — откатывается в M12.21.
41. **M12.21 — плитки KPI по прототипу `renderKpiTiles` + откат uppercase** (ветка `dev`, hash — см. `git log`):
    - `css/components.css`: `.fk`/`.kl` — убран `text-transform: uppercase` (sentence case, `--txt2`); `.kpi-val` — 22px (риск) + `.kpi-val.risk-*` (цвета), `.kpi.risk[.warn/.ok]` (границы); добавлены `.kpi-hd`, `.kpi-hd .n`, `.kpi-circles` + круги `.c.cr/ch/cm/cl` (точки 7px, `ch-bad/warn/info/ok`);
    - `css/views.css`: `.ovs-h` — убран uppercase + цвет `--txt`; `.kpig .krisk .kv` — 22px;
    - `js/views/card-tabs.js`: `ovKpi` переписан строго по прототипу (5 плиток, `data-act="tab"` → vuln/aud/svc/collect): «Оценка риска» (число `.toFixed(1)`, класс `risk-*`, без кругов), «Уязвимости» (всего + круги `.kpi-circles`), «Аудит соответствия» (`fail` + «нарушений из `chk`» + круги по `sev`), «СЗИ» (без числа — 4 чипа `.tool` EDR/AV/SIEM/Сканер), «Сбор данных» (`.n` = доступные источники, значение `invAt||seen`, чипы `COL_SRC`); новые `kCircles`, `secTool`, `srcTool`;
    - `tools/smoke.js`: обновлены проверки ovKpi (5 плиток, `.kpi-circles` ×2, отсутствие `.kdot`/`krisk`/«/ 5»/«Антивирус»/«Средства защиты», `data-act="tab"` ×5) и плитки «Сбор данных» (`.n`); `CNT.aud` TODO сохранён; **тестов 102**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 102 ok, 0 FAIL`, `dom: ok`.
42. **«Общая информация» к обновлённому прототипу** (ветка `dev`, hash — см. `git log`):
    - `js/views/card-tabs.js`: `ovSide` — секция sec переименована «Средства безопасности» → «Данные по безопасности», строка «Агент» из секции убрана (EDR/AV/SIEM/Сканер с версиями); `ovCollect` — переписан как read-only дашборд ключ-значение («Активный сбор», SSH, SNMP, Агент, Коллектор, Вручную), без таблицы/формы/контролов;
    - `js/views/assets.js`: `CNT.collect` = `(a.sources||[]).length`; в шапке `pAsset` чип критичности (`CRIT[a.crit]`) между чипом подтипа и тегом ЖЦ;
    - `css/views.css`: `.mo-ro` фон `var(--surface2)` → `transparent` (как в просмотре);
    - `tools/smoke.js`: подписи «Средства безопасности»→«Данные по безопасности», перечень СЗИ 4 строки (без «Агент»), секция ovSide без «Агент»; тестов 102;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 102 ok, 0 FAIL`, `dom: ok`.

43. **M12.24 — единый дашборд правой колонки, шкала риска 0-10, движок оценки риска + админка весов** (ветка `dev`):
    - `js/schema/risk.js` (новый): `calcAssetRisk(a, c)` → `{score, v, a, e, c, ctrl, kev, band, override?}`; формула `Risk = clamp(0.45·V + 0.30·A + 0.15·E + 0.10·C, 0, 10) × M_ctrl`, KEV-пол `max(Risk, 6)`; факторы: V (насыщение CVE по CVSS+EPSS/KEV с затуханием), A (критичность + подтип + КЦД H), E (интернет + running + порты + зона DMZ/untrust), C (комплаенс по fail/находкам), M_ctrl (EDR/AV/SIEM/Сканер, min 0.55); `a.riskOverride != null` → ручной score; `getRiskWeights()` / `getRiskThresholds()` (localStorage `efros-am-ds21.riskWeights` / `.riskThresholds`, валидация, иначе дефолт + `console.warn`); `riskBand`;
    - `js/constants.js`: `RISK_WEIGHTS_DEFAULT`, `RISK_THRESHOLDS_DEFAULT`, `RISK_LABELS`;
    - `js/views/admin.js` (новый): `pAdmin()` (#/admin) — 4 слайдера весов (0.00–1.00) + сумма, 3 порога, кнопки «Сохранить»/«Сброс»/«Экспорт JSON»/«Импорт JSON»; `adminSave/adminReset/adminExport/adminImportText/adminImportFile`;
    - `js/schema/device-schema.js`: `DEVICE_FORM.collect.f/ff` += `av/siem/scanner` (переключатели — вкладка формы «Сбор данных»); удалена ov-группа `sec`; `DEVICE_FIELDS` += `riskOverride` (`comp: 'num'`, `tab: null`); `DEVICE_SCHEMA_VERSION=1` не менялся;
    - `js/schema/render.js`: убрана ветка `SX = G(['sec'])` в `dModalTabHTML('ov')`;
    - `js/views/card-tabs.js`: `ovSide` — read-only дашборд «Данные по безопасности» (EDR/AV/SIEM/Сканер с версиями) одинаковый в view/edit (edit-ветка убрана); `cardCtx.kpi.risk = calcAssetRisk(...).score`; `ovKpi` «Оценка риска» — шкала 0-10, цвет `risk-<band>`, тултип «Факторы риска V/A/E/C/меры»;
    - `js/views/assets.js`: `CNT.collect = COL_SRC.filter(s => colOk(a, s)).length`;
    - `js/views/route.js`: `admin` в `RTP`; `js/views/shell.js`: страница `admin`, иконка `settings` в шапке; `js/views/events.js`: case `settings`/`admin-save`/`admin-reset`/`admin-export`;
    - `js/data/seed.js`: `kev: true` у CVE-2022-0543 и CVE-2021-41773 (демо KEV);
    - `css/views.css`: `.admin-page` / `.weight-row` / `.weight-slider`;
    - `index.html`: `js/schema/risk.js` (после card-tabs.js), `js/views/admin.js` (после shell.js);
    - `tools/smoke.js`: обновлены M12.16/M12.17 (ovSide read-only в edit, переключатели на табе collect), M12.21 (шкала 0-10); +14 тестов M12.24 (пустой→ok, srv-db-01>4, KEV, ctrl, override, кастомные веса/пороги, ovKpi-шкала/тултип, ovSide view=edit, pAdmin, hashParse, collect-форма, riskOverride, CNT.collect) — **тестов 116**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 116 ok, 0 FAIL`, `dom: ok`.
44. **M12.25 — вкладка «Сбор данных» по прототипу: панель, 6 колонок, CRUD источников в сессии, меню запуска** (hash `496fc78`, ветка `dev`):
    - `js/constants.js`: `SRC_LIST` (11 ключей протоколов) + `srcLabel(k)`;
    - `js/state.js`: сессионные `S.collectSources` (null → источники из модели), `S.collectForm`, `S.collectMenu` (в `localStorage` не пишутся);
    - `js/views/card-tabs.js`: `COL_COLLECTS`, `COL_ST`/`colStChip`, `colWin`, `colSourcesDefault(a, c)` (из модели: `COL_SRC`, `colOk`, `colLast`, `s.src` служб), `colSources` (сессия), `colRow` (чип источника · что собирается · mono-дата · чип статуса · окно mono · действия play/edit/del), `colTblEmpty` (строка «Нет источников», colspan=6), `colSrcForm` (src-form: select `data-fmsrc="id"` из `SRC_LIST` + label/collects/scanWindow + select status + collect-save/collect-cancel), `colMenu` (collect-menu, чекбоксы `data-collect-src` + play/cancel); `colTab` — заголовок `.sect-h` («Сбор данных» + счётчик + иконочные B `collect-add`/`collect-run`), таблица `tbl(..., 'fx')`; панель **не сворачивается** (решение пользователя), «Параметры подключения» сняты;
    - `js/views/events.js`: `collect-add`, `collect-edit`, `collect-del`, `collect-save`, `collect-cancel`, `collect-src`; `collect-run` расширен (id → строка; без id → меню S.collectMenu → запуск по выбранным, пусто → тост); `input`/`change` по `data-fmsrc` и `data-collect-src`;
    - `css/views.css`: `.sect-h/.sect-t/.sect-c/.sect-a`, `.src-form`, `.collect-menu` (+ медиа 760px), только токены DS;
    - `tools/smoke.js`: тесты M12.14b и M12.19 вкладки collect заменены на M12.25 (3 теста) + форма/меню — **тестов 118**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 118 ok, 0 FAIL`, `dom: ok`.
45. **M12.25 (доработка) — вкладка «Сбор данных» по прототипу: таблица с чекбоксами, карточки 11 протоколов, модалка настройки подключения, inline-расписание** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `js/constants.js`: `CONN_PROTOCOLS` (11 протоколов: label/port/fields/desc), `SCHED_TYPES` (5 типов), `WEEKDAYS` (7 дней);
    - `js/state.js`: `S.collectSources` (null → из модели), `S.selectedSources` ({srcId: true}), `S.editingSchedule` ({sourceIndex} | null), `S.connModal` ({mode, sourceIndex, sourceLabel, data} | null), `S.protoPicker` ({} | null); `S.collectForm` / `S.collectMenu` удалены;
    - `js/views/card-tabs.js`: `colSchedDef`, `colSchedText` (формат прототипа: «каждые 15 мин» / «ежедневно 02:00» / «Понедельник 04:00» / «cron: 0 2 * * *»), `colConnDefault(proto)`, `colSchedEdit` / `colSchedCell` (inline-редактор: select типа + значение + save/cancel), `colRow(s, idx)` (7 колонок: ☑ `data-src-id` + `collect-src` · Источник · Что собирается · Расписание · Последний запуск · Статус · Действия edit/del), `colConnField` / `colConnModal` (модалка «Настройка подключения — <протокол>», сегменты протоколов в mode add, поля по `fields`, расписание сбора, Сохранить/Отмена), `colProtoInner` / `colProtoGrid` / `colProtoPicker` (модалка выбора способа сбора, уже добавленные — `.off`), `colModalHTML(c)` (слой для `#lay`), `colTblEmpty` (colspan=7), `colTab` — `.collect-block` + `.collect-toolbar` («Добавить источник» `collect-add`, «Запустить сбор (N)» `collect-run`, счётчик «N источн.») + таблица + `.avail-section` / `.proto-grid` / `.proto-card` (11 протоколов, добавленные скрыты); `colSourcesDefault` получил `schedule` / `conn`;
    - `js/views/events.js`: `collect-add` (открывает `S.protoPicker`), `proto-pick`, `proto-cancel`, `collect-edit` (connModal mode edit), `conn-field` (сегменты/чекбокс), `conn-cancel`, `conn-save` (валидация: host обязателен кроме collector; mode add → push в `S.collectSources`, mode edit → splice), `collect-del` (чистит `selectedSources` / `editingSchedule`), `collect-src`, `collect-src-all`, `sched-edit`, `sched-cancel`, `sched-save` (значения из DOM `data-sched-type/val/day`), `collect-run` (без id → выбранные чекбоксами `S.selectedSources`); `input`/`change` по `data-conn-field`; Esc закрывает `S.connModal` / `S.protoPicker`;
    - `js/views/shell.js`: `layers()` добавляет `colModalHTML(cardCtx(A(S.pid)))` в `#lay`;
    - `css/views.css`: `.collect-block/.collect-toolbar/.check-col/.collect-chk/.avail-*/.proto-grid/.proto-card(.off)/.proto-name/.proto-port/.proto-desc/.proto-mark/.sched-cell/.sched-none/.sched-edit/.modal-overlay/.modal(.conn-modal)/.modal-hd/.modal-body/.modal-footer/.conn-grid/.conn-fix/.conn-hint/.conn-row/.chk-in/.seg-row/.seg-btn(.on)` (+ медиа 760px); `.src-form` / `.collect-menu` удалены; только токены DS;
    - `tools/smoke.js`: 3 теста M12.25 переписаны (тулбар + 7 колонок + карточки протоколов; пустое состояние colspan=7; CRUD через модалки + чекбоксы + запуск), 2 теста заменены (модалка подключения + inline-расписание; форма источника/меню) и добавлены 2 новых (`colSchedText`; `CONN_PROTOCOLS` / `SCHED_TYPES` / `WEEKDAYS`) — **тестов 120**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 120 ok, 0 FAIL`, `dom: ok`.
46. **M12.25 (правка UI) — поля модалки подключения тёмные, тулбар иконочный, кнопка запуска в строке** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `js/views/card-tabs.js`: `colConnField` — всем `input` добавлен `class="inp"` (`port` — `inp mono`) → тёмный фон `var(--input)` как у полей формы устройства; `colRow` — в блок действий добавлена кнопка запуска `collect-run` (`play`, `data-id = s.id`, `manual` → `dis`, `data-tip` «Запустить сбор: <label>»); `colTab` — кнопки тулбара переведены на иконочные `B()`: «Добавить источник» (`collect-add`, `plus`, `pri`) и «Запустить сбор» (`collect-run`, `play`, `gh`, `cnt` = число выбранных), вместо текстовых `.btn`;
    - `css/views.css`: `.conn-grid .inp` / `.conn-row .inp` — `background: var(--input); color: var(--txt)`; новый блок `.modal-overlay .inp / select.inp / textarea.inp` и `.modal-overlay select.inp option` — тёмный фон полей и списка (браузерный белый не допускается); удалено неиспользуемое правило `.collect-toolbar .btn`;
    - `tools/smoke.js`: тест вкладки collect обновлён (иконочные кнопки: `data-tip` вместо текста, `collect-run` в строке `data-id="ssh"`), тест модалки — проверка `class="inp"` у `data-conn-field="host"` / `port`; тестов 120;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 120 ok, 0 FAIL`, `dom: ok`.
47. **M12.25 (правка) — без «Ручного ввода» в источниках, SNMP объединён (v2c/v3 в одной модалке), хост — выбор из IP устройства** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `js/views/card-tabs.js`: `COL_SRC` = `['ssh','snmp','agent','collector']` (без `manual`); `colAvail` / `colOk` / `colLast` — ветки `manual` удалены (ручной ввод остаётся только значением источника полей/атрибутов `SRC.manual`); `COL_COLLECTS.manual` удалён; `colConnDefault` — поле `snmpVer: 'v2c'`;
    - `js/constants.js`: `SRC_LIST` без `snmpv3` (10 протоколов); `CONN_PROTOCOLS.snmpv3` удалён; у `snmp` — `fields` с полями v2c и v3 + `versions: [{id:'v2c', fields:['community']}, {id:'v3', fields:['user','authProto','authKey','privProto','privKey']}]`;
    - `js/views/card-tabs.js`: `colConnField` — `host` получает `list="colHostList"` (datalist IP устройства, свободный ввод разрешён), новый сегмент `snmpVer` («Версия SNMP», v2c / v3); `colConnModal(m, ips)` — фильтрует поля по выбранной версии SNMP (`pd.versions`, `snmpVer` остаётся всегда) и рендерит `<datalist id="colHostList">`; новый `colIps(a)` — `a.ips` + `a.ip` без дублей; `colModalHTML(c)` передаёт `colIps(c.a)`;
    - `js/views/events.js`: `collect-edit` — старая запись `snmpv3` открывается как `snmp` + `snmpVer: 'v3'`; `conn-field` уже обрабатывает `snmpVer` общей веткой (`d[f] = v` + `layers()`);
    - `tools/smoke.js`: тесты вкладки collect (без «Ручной ввод»), ovKpi (без «Ручной ввод»), модалка (datalist `colHostList` + значение IP), `CONN_PROTOCOLS` (10, SNMP объединён), CRUD (через `snmp`); +1 тест «SNMP — одна модалка, переключатель версии v2c / v3 меняет поля» — **тестов 121**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 121 ok, 0 FAIL`, `dom: ok`.
48. **M12.25 (правка UI/данных) — кнопки модалки, широкое расписание, хост/описание в таблице, несколько источников одного протокола, выбор хоста из IP устройства** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `css/views.css`: базовый `.modal-footer .btn` (+ `.sm`), `.btn.pri` — синяя заливка, `.btn.out` — только синий контур (`--indigo`, текст `--link-hi`); расписание — отдельная строка `tr.sched-row > td` (фон `--surface`), `.sched-edit` flex-wrap с широкими полями (`sched-type` 210px, `sched-val` min 150px, `sched-day` 190px); `.conn-host` / `.conn-host-in` (select + поле «Другой адрес…»), `.conn-grid .field.conn-full` (во всю ширину);
    - `js/views/card-tabs.js`: `colConnModal` — «Отмена» `btn sm out`; `colSchedEdit` больше не рендерится в ячейке, а выводится строкой `tr.sched-row` под строкой источника (colspan=8, `colTab`); таблица источников — 8 колонок: ☑ · Источник · **Хост** (mono, `conn.host`) · **Описание** (`conn.desc` || `collects`) · Расписание · Последний запуск · Статус · Действия; пустое состояние colspan=8; `colProtoPicker` / `colTab` — карточки протоколов всегда видны (добавленные с пометкой «добавлено: N»), один протокол можно добавлять несколько раз; `colConnField` — `host` = `<select>` IP устройства (`colIps`) + «Другой адрес…» → текстовое поле `host`, новое поле `desc` («Описание»); `colSourcesDefault` — `conn.host` из `a.conn.host` / `a.ip`, `conn.desc` из `COL_COLLECTS`;
    - `js/views/events.js`: `conn-field` / `change` — `hostSel` (выбор из списка или `__other__`), `conn-save` — введённый вручную хост дописывается в `a.ips` (`{v, s:'manual'}`) и `a.ip` (если пуст) через `DeviceRepo.update` + `save()`; `desc` пишется в `collects` (и `conn.desc`); `proto-pick` — предзаполнение хоста первым IP устройства и описания из `COL_COLLECTS`; `collect-edit` — `desc` из `collects`;
    - `js/views/assets.js`: `CNT.collect = colSources(a, c).length` — счётчик вкладки совпадает с «N источн.» тулбара;
    - `tools/smoke.js`: тесты обновлены (8 колонок/Хост/Описание, 10 карточек, colspan=8, `hostSel`, `desc`, кнопки pri/out), CRUD-тест расширен (новый хост → `a.ips`, два snmp-источника, восстановление `a.ips`) — **тестов 121**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 121 ok, 0 FAIL`, `dom: ok`.
49. **M12.25 (синхронизация) — «Общая информация» читает источники сбора из вкладки «Сбор данных»; добавлены SSH-хост и Активность** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `js/views/card-tabs.js`: `ovCollect(a, c)` переписан — данные из `colSources(a, c)` (единый источник правды с `colTab`): сводка «Активный сбор» · **«SSH-хост»** (`sshHost`: `conn.host` SSH-источника, иначе `a.conn.host` / `a.ip`) · **«Активность»** (`colAct`: максимум `lastInv` по источникам, иначе `invAt`/`seen` + чип Активен/Нет данных) + `.ovl` — список добавленных источников (наименование · хост mono · статус-чип · последний запуск); счётчик секции = `colSources(...).length`; новые `sshHost(a, srcs)`, `colAct(a, srcs)`; `ovTab` передаёт `ovCollect(a, c)`; `ovKpi` «Сбор данных» — `n = colSources(a, c).length`;
    - `js/schema/render.js`: `dModalTabHTML('ov')` (edit) — `ovCollect(v, c)` (правка видит те же сессионные источники);
    - `css/views.css`: `.ovl` (+ `.ovl .dr` / `.dk` / `.dv`) — плотный список источников в панели «Сбор данных» (токены DS);
    - синхронизация: `conn-save` / `collect-del` / `sched-save` уже вызывают `main()` — вкладка «Общая информация» перерисовывается из того же `colSources`, отдельного механизма не требуется;
    - `tools/smoke.js`: тест M12.19 `ovCollect` обновлён (строки «SSH-хост» / «Активность», `.ovl`, все источники в списке); +1 тест «синхронизация `ovCollect` со списком источников» (новый источник → строка + счётчик, активность = max `lastInv`) — **тестов 122**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 122 ok, 0 FAIL`, `dom: ok`.
50. **M12.25 (таблица + обзор) — колонка «Порт · пользователь», секция «Источники сбора данных» со всеми источниками** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `js/views/card-tabs.js`: таблица источников — 9 колонок: ☑ · Источник · Хост · **Порт · пользователь** (`conn.port` / `conn.user`, mono; пусто → «—»; `colspan` пустого состояния и `sched-row` — 9); ширины пересчитаны (Источник 140 · Хост 124 · Порт 116 · Расписание 112 · Запуск 124 · Статус 112);
    - `ovCollect` — заголовок секции «Сбор данных» → **«Источники сбора данных»**; в `.ovl` — все источники вкладки `colSources(a, c)` с параметрами подключения: хост:порт · пользователь · статус-чип · последний запуск;
    - `tools/smoke.js`: тест вкладки обновлён (9 колонок, `Порт · пользователь`, colspan=9), тест ovCollect — новое название + добавленный тест «все источники вкладки + колонка порт/пользователь» — **тестов 123**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 123 ok, 0 FAIL`, `dom: ok`.
51. **M12.25 (правки) — без «Активного сбора» в обзоре, колонка порт/пользователь читается, расписание только в модалке** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `js/views/card-tabs.js`: `ovCollect` — строка «Активный сбор» (ручной ввод) убрана; секция «Источники сбора данных» = сводка «SSH-хост» · «Активность» + `.ovl` список всех источников вкладки `colSources(a, c)`;
    - `colTab` / `colTblEmpty`: таблица получила класс `fx coltbl` (CSS `min-width: 1080px`, `white-space: nowrap`, скролл в `.tw`) — при узком контейнере колонки не сжимаются, «Порт · пользователь» (130px; Хост 130px) читается; колонка «Описание» — обычный перенос;
    - расписание: `colSchedCell` — только текст (`formatSchedule`), клик/inline больше нет; `colSchedEdit` удалён; строка `tr.sched-row` из `colTab` убрана; расписание правится ТОЛЬКО в модалке «Настройка подключения» — секция «Расписание сбора» показывается в обеих ветках (`add` и `edit`); `conn-save` (mode edit) сохраняет `schedule` и в источник; `collect-edit` подставляет расписание строки в модалку;
    - `css/views.css`: `table.fx.coltbl` (min-width 1080, nowrap/ellipsis, описание — перенос);
    - `tools/smoke.js`: тесты обновлены (ovCollect без «Активный сбор»; расписание в модалке для add/edit; в таблице нет `sched-edit`/`sched-row`; CRUD-тест сохраняет расписание через модалку) — **тестов 123**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 123 ok, 0 FAIL`, `dom: ok`.
52. **M12.25 (правки) — обзор без «SSH-хост»/«Активность», Порт и Пользователь отдельными колонками, «Последний запуск» дд.мм.гггг чч:мм** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `js/views/card-tabs.js`: `ovCollect` — строки «SSH-хост» и «Активность» убраны, тело секции = только `.ovl` список источников вкладки (наименование · хост:порт · пользователь · статус-чип · последний запуск);
    - таблица «Сбор данных» — 10 колонок: ☑ · Источник · Хост · **Порт** (64) · **Пользователь** (116) · Описание · **Расписание** (176) · Последний запуск (150) · Статус · Действия; `colspan` пустого состояния = 10; `min-width` таблицы `coltbl` 1140px; перенос строк только в «Описании» (`td:nth-child(6)`);
    - новый `colLastText(v)` — «дата месяц год время» (дд.мм.гггг чч:мм) для «Последнего запуска» (таблица и список в обзоре);
    - `tools/smoke.js`: тесты обновлены (10 колонок, отдельные «Порт»/«Пользователь», без «Порт · пользователь»; ovCollect без «SSH-хост»/«Активность»); +1 тест `colLastText` — **тестов 124**;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 124 ok, 0 FAIL`, `dom: ok`.
53. **M13 — правило DS 4.10 для таблиц внутри карточки + чистка checkpoint** (ветка `dev`; hash — `git log -1 --format=%h`):
    - `.clinerules` («Правила правок»): новый пункт — таблицы внутри карточки устройства — исключение из DS 4.10 (не требуют `TL(cfg)` + `tlBar(cfg)`: тулбара, чекбоксов выбора, сортировки, настройки колонок); оформлять через `tbl()`, действия строк — иконочные `B()`; основание — `blueprint/common.md` §2.4 (референс RunZero);
    - чистка: удалён `_q.txt` (временный grep-результат из checkpoint `8560b5d`); прототип-макет перенесён в `context/summaries/prototypes/Общая инфорация.html` (имя с опечаткой сохранено); `_g.txt` в дереве и индексе отсутствовал — не трогался; `.clinerules` и `context/WORKFLOW.md` — легитимные файлы, не тронуты;
    - `js/**`, `css/**`, `tools/**` не менялись; `efros-am-ds21` и `DEVICE_SCHEMA_VERSION = 1` не менялись;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 124 ok, 0 FAIL`, `dom: ok`.
54. **M12.29 — раздел «Оценка риска» админки приведён к прототипу `admin-risk.html`** (ветка `dev`, коммит `6cb6500`):
    - `css/admin.css`: блок «Оценка риска» переписан по прототипу — `.layout-grid` `1fr 1fr` + `.col-full`, `.risk-card`/`.risk-card-h`, `.presets` (auto-fit 220px), `.preset` (`.preset-name/-desc/-weights/-method/-del`, `.custom-badge`), `.preset-add` (dashed), `.weights-grid` 2 колонки + `.weight-box` (подпись/значение/слайдер), `.formula-hd/-body/-row`, `.exp-check` (4 сигнала с `.exp-weight`), `.thr` 3 колонки + `.err-line`, `.admin-acts`/`.a-btn`, `.mw-grid`/`.mw-sum` (модалка профиля); только токены DS v2.3;
    - `js/views/admin.js`: `renderRiskSection()` — двухколоночный макет (слева пресеты/экспозиция/пороги, справа веса/формула V, внизу `.col-full` с кнопками); пресеты с описанием/методикой (`ADMIN_PRESET_META`) + `.preset-add` + `.preset-del` у своих; экспозиция — 4 сигнала с весами (`ADMIN_EXP_META`); пороги — `.thr` + `.err-line` (`adminThrValid`); формула V — раскрывающаяся панель (`adminFormulaToggle`); `apreset-ok` читает числовые веса из модалки; слайдеры (4 `type=range`), `rwbad/rwwarn/rwinfo`, `rwsum`, `data-act="admin-save|admin-reset|admin-export"` сохранены (контракт smoke M12.24);
    - `js/views/modals.js`: модалка `apreset` — числовые поля весов V/A/E/C (`type=number`, step 0.01) + сумма;
    - `js/schema/risk.js`, разделы «Профиль»/«О системе», ключи `localStorage` не менялись; прототип `context/summaries/prototypes/admin-risk.html` добавлен в репозиторий;
    - **Проверки:** `python tools/verify.py` → `js: bad 0`, `smoke: 124 ok, 0 FAIL`, `dom: ok`.

---





---

## 5. Текущее промежуточное состояние после M12.24 (важно!)
- Каркас: `pAsset()` = шапка + `CNT` / `T` / `tab` + `tabs(T, tab)` + `cardTabs(T, tab, a, c)`;
  тела вкладок — в `js/views/card-tabs.js` (`cardCtx`, `ovTab … attrsTab`), счётчики — в `CNT` внутри `pAsset()`
  (единственное место расчёта).
- Overview (M12.2; состав колонок — M12.10; M12.13 — `own` скрыт; **M12.15 — все секции панели**):
  вкладка `ov` — `.grid.ovg` из 3 колонок (`.ovc`), каждая секция — сворачиваемая панель `ovSec(key,
  icon, label, body)` (`.ovs`, заголовок — `button` `data-act="dcol"` `data-id=<key>`, `aria-expanded`,
  состояние — `S.dcol`, сессия, по умолчанию всё раскрыто):
  лево — «Информация об активе» (`info`, 10 полей обзора: `sub, crit, inheritCrit, desc, org, ou,
  groups, tags, internet, invno` — M12.19: «Наследовать критичность» — отдельное поле формы и
  обзора, а не часть строки критичности; `own` скрыт, `kcd` — только в форме) +
  «Операционная система» (`os`, M12.18 — только список ОС `oses` «платформа + версия» с источниками,
  скаляры `os`/`osn` производные) + «Связи и положение в модели КИИ» (`rel` = `bp, ok, is, net, dev` —
  панель под «ОС», M12.18; поля `lifecycle, loc, room, contract` остались в `DEVICE_FIELDS`, но в UI
  не выводятся — группа `legacy` из `DEVICE_FORM` снята),
  центр — «Системные настройки» (`sys` = `seen, host, hostnames, fqdns, domains, ips, macs, dns`) +
  «Технические параметры» (`tech` = `cpus, ramGb, hdds, diskGb`, M12.16),
  право — `ovSide` — read-only дашборд «Данные по безопасности» (EDR + Антивирус + SIEM +
  Сканер уязвимостей, с версиями `edrVer/avVer/siemVer/scannerVer`), одинаковый в view и edit (M12.24);
  точки редактирования `av/siem/scanner` — переключатели на вкладке формы «Сбор данных» (группа `collect`);
  «Сбор данных» (`collect`) — только чтение, `ovCollect(a, c)` (M12.25: читает `colSources(a, c)` —
  синхронно со вкладкой «Сбор данных»: «Активный сбор» · «SSH-хост» · «Активность» + `.ovl`
  список источников).
  Класс `.ovb` и `.sect` в обзоре
  сняты (M12.15); «Данные по сети» и счётчики секции убраны в M12.14a; плитки KPI (`ovKpi`) из тела
  вкладки убраны в M12.14b — они рендерятся **над таб-баром** карточки (`<div class="ovk">`,
  при `tab === 'ov'`) и **над формой правки** (`pDevForm`).
  Тот же Overview в правке (`dModalTabHTML('ov', v, true)` → `.mform.c3`): лево `info + os + rel`,
  центр `sys + tech` (при создании — `sys + tech + ovCollect + sec`), право `ovSide + ovCollect`
  (секция `sec` в правке — переключатели `ovSide`, отдельной панелью не дублируется; при создании —
  панель `sec` во второй колонке, M12.16; M12.17: состав полей групп формы — `ff`
  (в `info` нет отдельной ячейки `kcd` — она в строке критичности `.mg-crit`, КЦД
  раскрывается кнопкой `data-act="fm-kcd-tog"`, `S.kcdOpen` — M12.18; M12.19: `inheritCrit` —
  снова отдельное поле-переключатель; `os` — только список ОС `oses`; группа `collect`
  (14 полей, `conn.*`) — не в обзоре, а на вкладке формы «Сбор данных»: `dModalTabs` включает
  вкладку с группой `DEVICE_FORM`, тело вкладки — `dModalGroupHTML` + `dModalTabFields`);
  M12.18: просмотр = зеркало формы, только чтение (нет `data-act="ed"`, `ed-mv-add`, `ed-bool`, `ro-m`,
  КЦД); группы формы —
  те же панели `ovSec` с общим `S.dcol` (M12.15). Правка идёт на месте, в адресе `#/device/<id>` (M12.14a:
  `S.amode = 'edit'`, шаг истории не создаётся, F5 → просмотр), вкладка «Связи» формой не
  выводится — её поля (`bp/ok/is/net/dev`) идут панелью «Связи и положение в модели КИИ» (`rel`)
  в левой колонке под «ОС» (M12.18, вместо блока `.sect` под сплитом); создание (`#/device/new`) —
  компактное: 2 колонки без боковой колонки и плиток.
- Шапка карточки (`pAsset`, M12.13; M12.14b): `host` (моно) + чип подтипа + **тег ЖЦ**
  (`LIFE[a.lifecycle]`, иконка `hist`), подзаголовок
  `ip · ОС · подразделение · организация` (без `own`), «Последнее обновление: дата · чип
  источника» (`invAt` → fallback `seen`; источник — `SRC[a.src]`) и «Обнаружено: дата»
  (`discoveredAt`); в `ovTab`/`ovSide` это время не дублируется. Кнопки смены стадии в группе
  действий: `lc-set` — «Подтвердить актив» (`active`), «В ремонт» (`maintenance`), «Списать»
  (`retired`); текущая стадия скрыта. Подтверждение — модалка `t: 'life'` (`lc-ok`),
  запись — `DeviceRepo.update(id, {lifecycle})`.
- Вкладка `cfg`: временно только `.al` (M9 — текст про профиль сбора, портов и CVE не упоминает);
  таблицы ПО нет (ушла на `vuln` в M5). Профиль сбора (секция `collect`) — M15.
- Вкладка «Сбор данных» (`collect`, M12.14b): `.al` → `tbl` «Источник · Доступность · Последний
  сбор · Собрано · действие» по `COL_SRC` = `ssh, snmp, agent, collector, manual` (подписи и
  цвета — `SRC`). Доступность: `conn.p === k` → «Настроен», агент — `edr` («Активен»/«Не покрыт»),
  коллектор — `col`/`COLN`, ручной ввод — «Ручной ввод» всегда. Последний сбор: агент — `seen`,
  иначе `invAt || seen` при `a.src === k`. Собрано: `c.sv` с этим `s.src` + атрибуты с этим
  источником (`kvRows`). Действие — `data-act="collect-run"` (иконка `play`, подсказка
  «Запустить сбор: …»); для `manual` кнопка `disabled` («Ручной ввод — сбор не выполняется»).
  Запуск: `startJob(a.id, src)` (транспорт задания = выбранный источник) + тост, без
  prompt/confirm; ручной ввод игнорируется. Данные — только из модели. Счётчика у вкладки нет.
  M12.19: под таблицей — read-only панель «Параметры подключения» (`conn.p / conn.port / conn.acc`
  через `dViewCell` + `fgrid`); правятся они в форме устройства на этой же вкладке (`tab: 'collect'`).
- Жизненный цикл: секция «Жизненный цикл» из Overview убрана (M12.10), тег ЖЦ и кнопки статуса
  в шапке карточки — M12.11; поля `lifecycle` / `loc` / `room` / `contract` остались в модели
  (`DEVICE_FIELDS`), в UI не выводятся — группа `legacy` из `DEVICE_FORM` снята в M12.18;
  `seen` — в «Системных настройках», `invAt` — в «Сборе данных»,
  `discoveredAt` в обзоре не выводится (вернётся с ЖЦ-тегом в шапке, M12.11).
- Карточка/форма устройства (M12.3/M12.4; M12.13): «Группы» и «Теги» — в просмотре компактные
  read-only чипсы (`.mvc` + `.tag`, без «×» и полей ввода), в форме — мультиселект-список
  (`js/views/ui.js: msel` — `<details class="msel">` с чекбоксами `data-ms`, счётчик `.msel-n`,
  чипсы выбранных `.msel-v`, добавление тега `data-msnew`; обработчик `fmMsToggle` в
  `js/views/events.js`), КЦД — компактные сегменты `X/L/M/H`
  (`kcdUI` в карточке, `.kcd` + `data-act="fm-kcd"` в форме), FQDN / домен / IP / MAC / DNS —
  строки «значение + источник» (`.mvl/.mv-c` в карточке, `data-fm`/`data-fms` в форме);
  списки — источник правды, скаляры `ip` / `fqdn` / `domain` производные (`dNorm`, `mvSync`).
- Вкладка `svc` (M4): секция «Сетевые порты» (таблица портов, протокол зашит `TCP`) **сверху** →
  секция «Службы ОС» (таблица служб) ниже; пусто → `empty('Открытых портов нет')` /
  `empty('Службы не обнаружены', 'Запустите сбор данных узла')`.
- Вкладка `vuln` (M5, `blueprint/vuln.md`): `.al` (критические CVSS ≥ 9.0: N из M) → «Уязвимости (CVE)»
  (`tbl`: Уязвимость · CVSS · EPSS · Пакет · Версия · Служба, сортировка по CVSS ↓) → «Установленное ПО»
  (`tbl`: Пакет · Версия · Издатель · CVE · CVSS · Служба, данные из `c.sw`); пусто →
  `empty('Уязвимостей не найдено', 'Для установленного ПО CVE не сопоставлены')` и `empty('ПО не сопоставлено')`.
- Вкладка `dup` (M6, `blueprint/dup.md`): `.al w` → «Совпадения» (`tbl`: Основание · Значение · Записи) →
  `empty('Дубликатов не найдено', …)` при 0; «Записи» по DS 4.8 (1 → `LK('asset')`, 2+ → `.cntb` → `#rel`);
  в `rel` список дублей не выводится — строка «Дубликаты в реестре» ссылается на вкладку `dup`.
  Кнопок «объединить» / «игнорировать» нет: `DeviceRepo.merge` / `ignore` отсутствуют.
- Вкладка `attrs` (M7.2, `blueprint/attrs.md`, образец runZero Attributes): `.att` — две колонки.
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
- Вкладка «Сети» (`net`, M8.4, `blueprint/net.md`) — для **всех** подтипов: `.net-f` (иконочные
  кнопки `B()` с подсказками: «Создать сеть» `net-add`, «Привязать сеть из реестра» `net-link`
  при наличии свободных сетей реестра, «Добавить фильтр» `tl-filter-open` со счётчиком) →
  `tlSearch(cfg, …, true)` (поиск `#tlq` `data-list="netcard"`, счётчик «найдено / всего») +
  `tlTags(cfg)` (полоса тегов «Сегмент: …» / «Зона: …», состояние `S.tl.netcard`) → таблица
  сетей устройства **без заголовка секции** (`tbl(..., 'fx')` по `c.nets`: Сеть (ссылка + CIDR
  второй строкой) · Сегмент · Зона (чип) · VLAN · **Сетевое оборудование** (1 → наименование + IP
  второй строкой, 2+ → `.cntb`) · Хостов (`relVal('asset', hOfNet)`) · Действия
  (`net-edit` правка записи реестра, `nt-unlink` отвязка от устройства, `net-del` удаление записи
  реестра, `dis` при `hOfNet > 0`)); строка → `open-net`. Пусто → `empty('Сеть не указана', …)`,
  фильтр без совпадений → `empty('Ничего не найдено', …)`.
  Данные — из `cardCtx` (`c.nets` — `devNets(a)`: `a.nets/[a.net]` ∪ сети интерфейсов ∪ сети, где
  узел `gw`/`devices`). Справочники: `ZONES` / `SEGMENTS`, `netZone` / `segLabel`, чип — `zoneChip`.
  Прежние блоки (оборудование, «Интерфейсы устройства», «Другие устройства в обслуживаемых сетях»)
  сняты в M8.2 — интерфейсы/оборудование доступны в разделах «Сети» (`net-detail`) и карточке
  оборудования. Реестр `NETS` правится только в сессии (модалка `mNet`, `netlink`, `netdel`);
  `save()` его не пишет — после перезагрузки реестр возвращается к исходному (устройства — нет).
- Вкладка `cfg`: временно только `.al` (M9 — текст про профиль сбора, портов и CVE не упоминает);
  таблицы ПО нет (ушла на `vuln` в M5). Профиль сбора (секция `collect`) — M15.
- Счётчики вкладок (blueprint §4): `net` = число сетей устройства (`c.nets.length`, 0 → скрыт;
  совпадает с числом строк таблицы «Сети устройства» — M8.2),
  `svc` = службы + уникальные порты (совпадает с телом: строки портов + строки служб),
  `vuln` = число CVE (= строки секции «Уязвимости (CVE)»; **ПО в счётчик не входит**),
  `aud` = проваленные проверки, `dup` = группы совпадений в реестре,
  `attrs` = пары «ключ — значение»; у `ov` / `cfg` / `rel` — нет (у `collect` — источники сбора).
  Счётчиков в шапке нет (blueprint §9 M3 их не задаёт). KPI-плитки — M12.21: `ovKpi` —
  5 плиток строго по прототипу `renderKpiTiles` (`.kpi-hd`/`.kpi-val`/`.kpi-circles`/`.kpi-tools`,
  `data-act="tab"` → vuln/aud/svc/collect) над таб-баром карточки и над формой правки;
  `relTab` — 3 KPI через `kpiGrid` (см. §8).
- Страница устройства (M12.1): большая модалка `mAsset` удалена; создание/правка — страница
  (`js/views/device-page.js`): `pAsset()` — просмотр `#/device/<id>`, `pDevForm()` — `#/device/<id>/edit`
  и `#/device/new`; адреса — `js/views/route.js` (`hashOf` / `hashParse` / `hashSync` / `hashApply`).
  Режим — `S.amode` (`'' | view | edit | new`), черновик формы — `S.form` (`{id, isNew, v}`,
  поля по `data-f`, `devDraft()` в events.js), активная вкладка формы — `S.tab` (`mtab` → `main()`).
  Форма: сплит `.mform` (2 колонки `.mform-c`: актив | системные настройки + сбор данных;
  ≤900px — 1 колонка); вкладки — `tabs(list, tab, 'mtab')` только в правке и при >1 доступной
  вкладке (`ov` + `DEVICE_TABS` с полями `f.form`: сейчас `ov` + `rel`); создание — без таб-бара,
  поля `rel` — секцией под сплитом. Выход — `asset-save` (→ карточка) / `dclose` / Esc → `devClose()`.
- Read-only политика (M11 / M11.1): единая точка — `js/schema/validators.js` (`dRoReason` /
  `isEditableField` / `dRoTip` / `dRoGuard`), `render.js` — только потребитель. Форма: `.mo-ro` —
  значение видно и копируется (не `disabled`), тултип «Заполнено автоматически: <источник> ·
  Изменить вручную» + кнопка `data-act="ro-m"` (поля сбора) либо «Системное поле · только
  просмотр» (sys/ro, без кнопки); подтверждение `rounlock` переводит `src` записи в «Вручную».
  Карточка: read-only ячейки — тултип + скрытый edit, кнопка «Изменить вручную» (`ro-m` →
  `roUnlock`), гарды `edStart` / `edCommit` / `edMvDel` / `edMvCommit` с тостом; элементы
  `ips` / `macs` / `dns` с `s !== 'manual'` — только чтение (без удаления и селекта источника);
  списки в форме — `dModalList` (только чтение). Запись: `DeviceRepo.update` игнорирует правку
  read-only полей и возвращает warn (`ro: 1`), тост в `asset-save` и инлайн-правке; ручной ввод
  в auto-поле → `src = 'manual'`.
- Модалка устройства (M10): сетка полей — классы `css/views.css` (`.grid.mgrid` — 2 колонки,
  `@media(max-width:760px)` → 1 колонка; `.mg-full` — полноширинная ячейка, `.mg-top` / `.mg-label` —
  отступы 12px / 4px); инлайновых `style="grid-template-columns…"` в разметке карточки и модалки нет;
  инлайновые `style="color:CH…"` — только мелкая семантика (значения плиток KPI, CVSS, иконка
  проверки), см. §8.
- Что ещё НЕ реализовано (ожидаемо до M15; следующая — M13):
  - версии СЗИ (`edrVer / avVer / siemVer / scannerVer`) — не поля модели: выводятся в `ovSide`,
    только если ключ есть в записи (M12.19); «нет данных» у `av/siem/scanner` — когда поля нет
    в записи;
  - 14 полей секции `collect` (включая `conn.p / conn.port / conn.acc`) правятся на вкладке формы
    «Сбор данных» (M12.19); сводка «Сетевые интерфейсы узла» и `dForm` по `sec: 'collect'` — M15
    (`blueprint/cfg.md`);
  - плитки «Уязвимости» и «Аудит» считаются по связанным коллекциям (CVE установленного ПО по
    бэндам CVSS, находки по `sev`, проверки `chk`): отдельной модели уязвимостей/аудита у Device
    нет, `CNT.aud` в списке вкладок = проваленные проверки (TODO в `js/views/assets.js`);
    чипы источника у элементов списков (M12.11) не делались;
  - read-only политика вне области M11.1: вкладка `attrs` (свои `ATTR_SRC`, M7.2 / M7.3) —
    элементы с внешним источником только для чтения; строки списков `ips` / `macs` / `dns` /
    `fqdns` / `domains` с внешним источником в форме — `readonly` + чип источника (M12.4),
    ручной разблокировки у них нет (скалярный `ip` разблокируется через «Изменить вручную»);
  - `subs` в модалке — фильтр `f.subs` сделан (M11, `dModalFieldOk`), но полей с `subs` в схеме
    пока нет; обзор/форма карточки в 3 колонки + чипсы и списки (M12.2–M12.4) ожидают
    визуальной проверки страницы устройства в браузере; planned-поля и CRUD-вкладки карточки,
    правило DS 4.10 (M13), smoke по вкладкам (M14) — по порядку `M_TASKS.md` (см. §6);
  - в `dup` нет действий «объединить» / «игнорировать» — в `DeviceRepo` нет `merge` / `ignore`
    (только просмотр и переход к записям);
  - `attrsTab` (M7.2): группировка по источнику и копирование сделаны; поиск по ключу/значению
    не сделан (отложен, §8).
- **Визуально проверить:** открыть `index.html`, F12 Console (0 ошибок), переключить вкладки, убедиться, что счётчики совпадают с содержимым (у `svc` — порты + службы, у `vuln` — секции «Уязвимости (CVE)» и «Установленное ПО», счётчик = число CVE), старые разделы (активы, сети, службы, комплаенс, симулятор) работают, `efros-am-ds21` не сломан.

---

## 6. Что дальше: активный план M11–M15 (M_TASKS.md); M13 выполнена (правило DS 4.10 для таблиц в карточке), следующая — M14 (smoke: проверки `dup`, `attrs`, `svc`, `vuln`, счётчиков), затем M15
**Активный план — `context/summaries/M_TASKS.md` (M11–M15).**
Сделано в M12.25 (см. §4 п. 44 и 45, hash `496fc78` + доработка): вкладка «Сбор данных» по
прототипу — тулбар («Добавить источник» / «Запустить сбор (N)» / счётчик), таблица 7 колонок с
чекбоксами, пустое состояние строкой «Нет источников» (colspan=7), карточки 11 протоколов
(`CONN_PROTOCOLS`), модалка настройки подключения и выбора протокола (`colConnModal` /
`colProtoPicker`), inline-расписание (`SCHED_TYPES` / `WEEKDAYS`), CRUD источников в сессии
(`S.collectSources` / `S.selectedSources` / `S.editingSchedule` / `S.connModal` / `S.protoPicker`);
тестов 120.
Сделано в M12.24 (см. §4 п. 43): единый read-only дашборд правой колонки («Данные по безопасности» +
«Сбор данных») в view/edit, «Оценка риска» шкалой 0-10 с разбивкой факторов в тултипе, движок
`calcAssetRisk` (`js/schema/risk.js`) + админка весов/порогов (`js/views/admin.js`, #/admin),
`CNT.collect` = доступные источники, `av/siem/scanner` правятся на вкладке формы «Сбор данных»; тестов 116.
Сделано в M12.19 (см. §4 п. 38): Overview по макету — 5 плиток KPI («Оценка риска», «Уязвимости»,
«Аудит», «СЗИ», «Сбор данных»), версии СЗИ из необязательных ключей записи (`edrVer` …),
`inheritCrit` — отдельное поле `info` (10 полей), `ovCollect` — только чтение (список источников),
группа `collect` (14 полей, `conn.*`) переехала на вкладку формы «Сбор данных» (`dModalTabs` +
`dModalGroupHTML`), `colTab` — read-only панель «Параметры подключения»; тестов 102.
Сделано в M12.18 (см. §4 п. 37): просмотр «Общей информации» = зеркало формы (только чтение) —
лево `info` (9) + `os` (`oses`) + `rel` («Связи и положение в модели КИИ» под «ОС»), центр
`sys + tech`, право `ovSide` («Средства безопасности», без секции «Агент») + `ovCollect`
(«Сбор данных» построчной сводкой, строки те же в правке — контролы `dModalCtl`); группа
`legacy` из формы убрана (поля в модели); КЦД — по кнопке `fm-kcd-tog` (`S.kcdOpen`), в просмотре
КЦД нет; просмотр без инлайн-правки (`dViewCell`, `mvRO`, `boolRO`); тестов 100.
Сделано в M12.17 (см. §4 п. 36): форма «Общая информация» приведена к макету — 3 колонки
(лево `info + os`, центр `legacy + sys + tech`, право `ovSide` (sec + agent) + `collect`),
состав полей групп формы — новое поле `ff` (в `info` КЦД и наследование — в строке
критичности `.mg-crit` с селектом критичности; `os` — только `oses`; `collect` — 14 полей),
`tech` — только железо, `conn.*` — в `collect`; тестов 93.
Сделано в M12.16 (см. §4 п. 35): 10 новых полей модели Device (аддитивно, версия схемы не менялась) —
`oses` (список ОС «платформа + версия» с источниками), `hostnames`, `cpus`, `ramGb`, `hdds`, `diskGb`,
`av`, `siem`, `scanner` (три состояния), `inheritCrit`; формы/секции: `info` 11 полей, `os` + `oses`,
`sys` + `hostnames`, новые ov-группы `tech` (центр) и `sec` (правая колонка при создании; в правке —
переключатели `ovSide`); плитка «Средства защиты» = сумма пяти флагов; `dNorm` переносит legacy
`os`/`osn` в `oses`; тестов 87. «Параметры подключения» (`conn.p / conn.port / conn.acc`) и «Источники
сбора» (вкладка `collect`, M12.14b) отдельных полей не требуют.
Следующая задача — **M13** — правило в `.clinerules`: таблицы **внутри карточки устройства** —
исключение из DS 4.10 (не требуют `TL(cfg)` + `tlBar(cfg)`: тулбара, чекбоксов, сортировки,
выбора колонок — таблицы вкладок `svc` / `vuln` / `dup` / `attrs` / `net` и `collect` сделаны
на `tbl`). Источник — §2.4 blueprint, §9 (шаблон ниже).
Сделано в M12.15 (см. §4 п. 34): все секции «Общей информации» — сворачиваемые панели `ovSec`
(`S.dcol`, сессия; то же в форме правки), группа `os` («Операционная система», `os`/`osn`)
вынесена из `sys`, раскладка колонок по макету (лево `info + os`, центр `sys`, право
`ovSide + collect`), `.ovb`/`.sect` в обзоре сняты, тестов 77.
Сделано в M12.14b (см. §4 п. 33): вкладка «Сбор данных» (`collect`, 10-я вкладка) с таблицей
источников и запуском сбора (`startJob(a.id, src)`), 5 плиток KPI (`ovKpi`, `c5`) над таб-баром
карточки и над формой правки — «Оценка риска» числом во всю плитку (шкала `rc`) + круги уровней
критичности, «Средства защиты» (`N / 5` + круги), ЖЦ-тег и `discoveredAt` в шапке `pAsset`,
кнопки `lc-set` / модалка `life` / `lc-ok` (запись через `DeviceRepo.update`), тестов 74.
Сделано в M12.14a (см. §4 п. 32): правка на месте (`#/device/<id>`, `hashSync(false)`, F5 →
просмотр), вкладка «Связи» скрыта в форме (поля `bp/ok/is/net/dev` — группой «Связи и положение
в модели КИИ» под сплитом), `ovSide` — 2 секции («Средства безопасности» перечнем + «Агент»),
«Данные по сети» и счётчики секции убраны, тестов 68.
Сделано в M12.13 (см. §4 п. 31): «Группы»/«Теги» — мультиселект-список в форме и read-only
чипсы в просмотре, `own` («Владелец») скрыт из обзора и формы (в модели остался),
«Последнее обновление» (дата + чип источника) перенесено в шапку карточки, тестов 63.
Сделано в M12.10 (см. §4 п. 30): левая колонка Overview — 11 полей, `ovSide` — 3 секции
(без ЖЦ, связей, дубликатов, результатов действий), поля размещения/поддержки — в группе
`legacy` (только форма правки), тестов 59.
Сделано в M12.3/M12.4 (см. §4 п. 28–29): Overview карточки — чистая левая колонка, чипсы
«Группы»/«Теги», компактный КЦД (`X/L/M/H`), списки FQDN/домен/IP/MAC/DNS со источниками;
форма правки — паритет (чипсы, КЦД-сегменты, редактируемые строки списков, `asset-save`
сохраняет списки и выводит скаляры `ip`/`fqdn`/`domain`), тестов 55.
Ранее M12.2 (см. §4 п. 27): Overview страницы устройства в 3 колонки + правая колонка из
сворачиваемых секций (`ovSide`, `S.dcol`; с M12.10 их 3) — в просмотре (`ovTab`) и в правке
(`dModalTabHTML`), плитки KPI (`ovKpi`), создание (`#/device/new`) компактное, тестов 44.
Ранее M12.1 (см. §4 п. 26): страница устройства (`js/views/device-page.js`) и hash-маршрутизация
(`js/views/route.js`: `#/devices`, `#/device/new`, `#/device/<id>`, `#/device/<id>/edit`),
режим `S.amode`, черновик `S.form`, большая модалка `mAsset` удалена, тестов 41.
Ранее M11.1 (см. §4 п. 25): read-only политика перенесена в `js/schema/validators.js`,
гард `dRoGuard` в `validateDevice(rec, {prev})` / `DeviceRepo.update`, «Изменить вручную»
(`ro-m` / `rounlock` / `ro-unlock-ok`), гарды инлайн-правки карточки, тестов 40.
Ранее M10.1/M11 (`08633a1`): большая карточка создания/правки с вкладками формы,
сплит `ov` (2 колонки), read-only поля по источнику `.mo-ro`, фильтр `f.subs` (`dModalFieldOk`);
см. §4 п. 24.

- **Трек M16–M23 — ОТЛОЖЕНО** (`context/summaries/field-components-audit.md`): вернуться после
  M15 или по отдельной команде. Не выполнять в рамках серии M8–M15.
- История серии M1–M7.1: M1 (`bdc3ec5`), M2 (`b16875b`), M3 (`f1a5f07`), M4 (`38e42cc`),
  M5 (`a42ab5b`), M6 (`4bd7173`), M7 (`1364201`), M7.1 (плоские строки `attrs` с источником
  `ATTR_SRC`, `a.attrs = [{k, v, s}]`, см. §4 п. 14), **M7.2 (выполнено: `attrs` по образцу
  runZero Attributes — группы источников слева + плотная таблица kv справа, `S.atg`/`S.ate`,
  `atg`/`at-ed`/`cp-kv`, `attrsRedraw`, см. §4 п. 15)**, **M7.3 (выполнено: в строке `attrs` —
  одна кнопка копирования «key: value» (`cp-kv`, `val='kv'`) и удаление `trash` + `dgr`, см. §4 п. 16)**,
  **M8 (выполнено: `netTab` для всех подтипов — «Сеть и шлюз» / «Сетевое оборудование» / «Интерфейсы
  устройства» / «Другие устройства», empty-states, fallback `cardTabs` снят, см. §4 п. 17)**,
  **M8.1 (выполнено: справочники `ZONES`/`SEGMENTS`, таблица «Сети и сегменты устройства» по всем сетям
  узла, `a.nets`, `netDevsOf`, `zoneChip`, см. §4 п. 18)**, **M8.2 (выполнено: вкладка `net` → «Сети»,
  таблица «Сети устройства» + CRUD реестра `NETS` в сессии (`net-add`/`net-edit`/`net-link`/`nt-unlink`/
  `net-del`, `mNet`/`netlink`/`netdel`), три прежних блока сняты, `CNT.net = c.nets.length`,
  см. §4 п. 19)**, **M8.3 (выполнено: поиск/фильтры вкладки «Сети» (`S.netq` / `S.netf`),
  объединённая колонка «Сетевое оборудование», ячейка «Сеть» в две строки, счётчик хостов через
  `relVal`, см. §4 п. 20)**, **M8.4 (выполнено: фильтры вкладки «Сети» — теги как в реестре
  активов (`S.tl.netcard`, `#tlq` + `.tags`, кнопка «Добавить фильтр»), «Сетевое оборудование»
  в две строки (наименование + IP), колонки фиксированной ширины `tbl(..., 'fx')`,
  см. §4 п. 21)**, **M9 (выполнено: `cardCtx.kpi` — один расчёт KPI, хелпер `kpiGrid`
  (`.grid.kpig.c4/c3`), `ov` — 4 плитки, `rel` — 3 KPI, `.al`-тексты в `cfg` / `net` / `vuln` /
  `rel` / `dup`, `CNT` не менялся, см. §4 п. 22)**, **M10 (выполнено: инлайновые grid-стили
  модалки устройства → классы `.mgrid` / `.mg-full` / `.mg-top` / `.mg-label`, адаптив
  `@media(max-width:760px)`, см. §4 п. 23)**, **M10.1/M11 (выполнено: `.mdl.mlg`, вкладки формы
  `mtab` + draft, сплит `.mform`, read-only `.mo-ro` по источнику, фильтр `f.subs`, +13 ключей
  `asset-save`, тестов 38; см. §4 п. 24)**, **M11.1 (выполнено: read-only политика в
  `js/schema/validators.js`, `dRoGuard` в `validateDevice(rec, {prev})` / `DeviceRepo.update`,
  «Изменить вручную» (`ro-m` / `rounlock` / `ro-unlock-ok`), гарды инлайн-правки, тестов 40;
  см. §4 п. 25)**, **M12.3/M12.4 (выполнено: оформление карточки и формы — чипсы «Группы»/«Теги»,
  компактный КЦД, списки FQDN/домен/IP/MAC/DNS со источниками в просмотре и правке, списки —
  источник правды, тестов 55; см. §4 п. 28–29)**.
- Оставшиеся задачи плана (для памяти; серия M12.1–M12.17 — оформление карточки/формы, идёт
  отдельно от нумерации `M_TASKS.md`): **M12.16–M12.17 — выполнено** (новые поля модели и
  форма «Общая информация» по макету, §4 п. 35–36);
  **M12** — planned-поля + CRUD-вкладки карточки;
  **M13** — правило DS 4.10; **M14** — smoke по `dup`/`attrs`/`svc`/`vuln`/счётчикам;
  **M15** — `cfg` (профиль сбора, секция `collect`, `blueprint/cfg.md`).
- Трек M16–M23 (`field-components-audit.md`) — по-прежнему **отложен**; merge `dev → main` —
  после M15 и по явной команде.

После M15 (когда всё готово и проверено):
- визуальная проверка → merge `dev → main` по явной команде.

---

## 7. Проверки перед каждым коммитом
```powershell
python tools/verify.py
```
Одна команда: `check_js` + `smoke` + `dom` (ожидается `js: bad 0`, `smoke: 93 ok, 0 FAIL`, `dom: ok`).
Запускать `check_js.py` / `smoke_gen.py` / `smoke_run.ps1` / `smoke_show.py` / `dom_check.py`
по отдельности — ЗАПРЕЩЕНО (`.clinerules`).

---

## 8. Тех-долг и риски
- **Движок риска (M12.24) — тех-долг:** EPSS используется как порог-балл 0..1 из демо-данных, без
  перцентильного рейтинга (полноценный EPSS-перцентиль — отдельная задача); каталог БДУ (банк данных
  угроз) для KEV/эксплуатируемости не подключён — `w.kev` проставляется в `seed.js` вручную (демо).
  Веса/пороги хранятся в отдельных ключах `efros-am-ds21.riskWeights` / `.riskThresholds` (конверт
  `efros-am-ds21` не менялся); `riskOverride` — `comp: 'num'`, `tab: null` (в UI не выводится).
- **Пробел blueprint (закрывается M15):** 14 полей секции `collect` (M1 перенёс их на `tab: 'cfg'`)
  сейчас не выводятся ни на одной вкладке — в `blueprint/common.md` (§9) отдельной микрозадачи на профиль сбора нет.
- **`.al` в `cfgTab`** — M9: текст переписан под профиль сбора (портов и CVE не упоминает);
  сам профиль сбора (секция `collect`, `blueprint/cfg.md`) — M15.
- **KPI карточки (M9) — один расчёт в `cardCtx` (`c.kpi`), согласован со счётчиками `CNT`
  (`js/views/assets.js`); не «исправлять» без задачи:**
  * «Критических CVE» = `c.kpi.crit` = `c.crit.length` — **подмножество `CNT.vuln`** (`c.vuln.length`),
    критерий `CVSS ≥ 9.0`; `.kd` — «CVSS ≥ 9.0 · из N CVE»;
  * «Провалено проверок» = `c.kpi.fail` = `c.fail.length` = **`CNT.aud`** (равно); `.kd` — «из N проверок»;
  * «Служб запущено» = `c.kpi.run` « / » `c.sv.length` — **подмножество `CNT.svc`** (`c.sv.length +
    c.keys.length`, службы + уникальные порты): считаются только службы (`c.sv`) со `st === 'running'`,
    порты в KPI не входят; `.kd` — «запущено / всего служб»;
  * «Нарушений» = `c.kpi.fnd` = `c.f.length` (`openF()` по устройству, коллекция `S.find`) — счётчика
    вкладки нет (`CNT.fnd` отсутствует; `CNT.aud` считает проверки `S.chk` — другая коллекция);
  * `rel`: «Нарушений в БП» = `fOf(hOfBp(bp.id)).length`, «Нарушений в ОКИИ» = `fOf(hOfOk(ok.id)).length`,
    «Устройств в ИС» = `hOfIs(is.id).length` — по модели КИИ, со счётчиками вкладок не связаны;
    при отсутствии `a.bp` / `a.ok` / `a.is` → `0` (карточка не падает).
- **Фактическое состояние Overview после M12.10 (важно для M12.11):** плиток KPI **4**
  (`ovKpi`, `kpiGrid(4)`), они рендерятся **внизу** `ovTab` / `dModalTabHTML`, а не над таб-баром;
  5-й плитки «СЗИ» и отдельной плитки «Оценка риска» нет; «кругов уровней критичности» нет —
  КЦД выводится компактными сегментами `X/L/M/H` (`kcdUI` / `fm-kcd`); в шапке карточки (`pAsset`)
  только чип подтипа — ЖЦ-тега и кнопок смены статуса нет. Секция «Жизненный цикл» из `ovSide`
  убрана в M12.10, поэтому `discoveredAt` в обзоре сейчас не выводится — вернуть его вместе с
  ЖЦ-тегом в шапке (M12.11). Поля `lifecycle` / `loc` / `room` / `contract` вынесены в группу
  `DEVICE_FORM.legacy` («Размещение и поддержка»): в обзоре их нет, в форме правки они есть
  (`dModalTabHTML` рендерит все ov-группы кроме `info`), в модели и миграции не тронуты.
- **M12.14a — решения по правке на месте (зафиксировано):** 1) адрес правки равен адресу
  просмотра (`hashOf()` без `/edit`), шаг истории не создаётся (`hashSync(false)`);
  `#/device/<id>/edit` по-прежнему принимается `hashParse` как легаси-ссылка; 2) F5 в правке →
  просмотр, черновик `S.form` не сохраняется (как и раньше); «Назад» из правки уводит на
  предыдущую страницу истории, т.к. шага правки нет; 3) вкладка «Связи» (`rel`) формой не
  выводится — поля `bp/ok/is/net/dev` идут группой «Связи и положение в модели КИИ» под сплитом
  (и в правке, и при создании); 4) инлайн-правка просмотра (M12.3–M12.13: карандаш, «×»/«+»,
  селект источника, «Изменить вручную», редактор «ключ–значение») сохранена — новых контролов в
  просмотре не добавляем; 5) перечень средств безопасности строится только на полях модели: EDR
  (`edr`), Агент (`agent`); антивирус, SIEM, сканер уязвимостей полей не имеют → «нет данных»
  (`ovNd` в `js/views/card-tabs.js`); появятся поля — добавить строки в `ovSide`.
- **Скрытое в UI, но живое в модели (M12.10/M12.13):** `own` («Владелец») — нет в `DEVICE_FORM.info`
  и в `pAsset`-подзаголовке, поле осталось в `DEVICE_FIELDS`, `validateField`, `dNorm`;
  `lifecycle` / `loc` / `room` / `contract` — только форма правки (`legacy`). Обработчики
  `m-grp`, `ed-mv-del` для групп/тегов, `edMvTag` / `edMvPick` (`js/views/card.js`) в разметке
  просмотра больше не вызываются, но оставлены (совместимость со smoke-вызовами и legacy-кодом).
- **«Последнее обновление» (M12.13)** — в шапке `pAsset`: время `invAt` (fallback `seen`),
  источник — `SRC[a.src]` (не `invSrc`): при смене источника сбора время и чип в шапке меняются
  вместе. Если потребуется разделить «источник данных» и «последнее обновление» — вводить
  отдельное поле в `DEVICE_FIELDS` и `DEVICE_PROV`.
- **`kpiGrid(cols, list)` живёт в `js/views/card-tabs.js`** (карточный примитив рядом с `netSegId`):
  `<div class="grid kpig c<N>">` + `.kpi` (`.kl` / `.kv mono` / `.kd`), цвета значений — `CH`
  (`js/constants.js`), новые токены не вводились; при переиспользовании на страницах-реестрах —
  переносить в `js/views/ui.js`. Значение плитки — `.kv mono` (счётчики/технические значения — моно, DS).
- **`cfgTab` до M15 — только `.al`** (таблицы ушли: порты — на `svc` в M4, установленное ПО — на `vuln` в M5);
  вкладка `cfg` временно пустая по данным, наполнение — M15.
- **Счётчик `vuln` — только CVE:** `CNT.vuln = c.vuln.length` отражает число строк секции «Уязвимости (CVE)»,
  а не сумму строк секций CVE + ПО (`blueprint/vuln.md`). Не «исправлять» на общее число строк.
- **`data-act="open-svc"` повторяется в теле `vuln`** (несколько CVE/пакетов ссылаются на одну службу) — это
  по дизайну; HTML-`id` в теле вкладок не используются, кроме двух якорей вкладки `attrs`
  (`#attG` — группы, `#attR` — правая колонка, M7.2): они рендерятся один раз на страницу, дублей нет.
- **EPSS** выводится из `w.epss` (`Number(w.epss).toFixed(2)`); поля EPSS в схеме Device нет — значение
  берётся из коллекции `software` как есть (если в данных `epss` отсутствует → `0.00`; при необходимости
  уточнить формат в M14/позже).
- **Протокол портов — ограничение данных (`blueprint/common.md`, Приложение Б1):** в `s.ports` только номера,
  поэтому колонка «Протокол» в таблице портов `svc` зашита `TCP` (как в as-is); для UDP нужна
  структура `{p, proto}` — модель не менялась, данные не выдумываются.
- Параметр `T` в `cardTabs(T, tab, a, c)` пока не используется — оставлен под M3 (счётчики/порядок вкладок).
- `relVal` и `hostTbl` остаются в `js/views/assets.js`, `findList` — в `js/views/services.js`;
  `card-tabs.js` вызывает их по имени, поэтому порядок `<script>` в `index.html` менять нельзя без smoke.
- **`dup` (M6) — только просмотр (пробел данных):** `DeviceRepo.merge` / `ignore` отсутствуют
  (`blueprint/common.md`, Приложение Б3), поэтому в `dupTab` нет кнопок «объединить» / «игнорировать»: доступны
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
- **`net` (M8.1) — интерпретации и fallback (не «исправлять» без задачи):**
  * справочники `ZONES` / `SEGMENTS` (`js/constants.js`) — единственный источник подписей и цветов зон;
    разбор `zoneOf` / `segOf` регистронезависимый (id или подпись, пробелы/`_`/`-` игнорируются),
    неизвестное значение → `null` и **fallback**: сегмент выводится исходной строкой (`segLabel`),
    зона — `«Не определена»` цветом `C.dim`; исходные строки `n.seg` / `n.z` в данных не переписываются
    (рядом пишутся `n.sid` / `n.zid` / `n.zx` в `seed.js`);
  * **конфликт зоны:** если явная `n.z` расходится с зоной сегмента (`n.zx`, `netZone(n).conflict`),
    в чипе выводится второй чип `≠ <ожидаемая зона>` (`zoneChip`, `js/views/ui.js`) и `.zx` в данных;
    в демо-данных конфликтов нет (все 5 сетей согласованы);
  * **зона узла не одна:** узел может быть в нескольких зонах — зоны показываются списком/чипами
    («Границы зон» в блоке оборудования), единой «зоны устройства» в модели нет;
  * **`a.nets`** — массив привязанных сетей узла: нормализуется в `dNorm` (`[a.net]` ∪ существующий
    массив, дубли убраны, `{id}` → `id`), поле объявлено в `DEVICE_FIELDS` (`nets`, `tab: null`,
    своя форма — только через вкладку «Сети»: `net-link`/`net-link-ok` добавляют, `nt-unlink`
    убирают, всё через `DeviceRepo.update`). `a.net` остаётся первичной сетью и не может стать
    пустой при `nt-unlink` (тост-предупреждение);
  * **`NETS` — только сессия (M8.2):** `save()` реестр не пишет (`snap()`/`doUndo()` тоже), поэтому
    создание/правка/удаление сети живут до перезагрузки; `netNorm(n)` (`js/data/seed.js`) считается
    при каждом сохранении записи (`sid/zid/zx`), CIDR проверяется `vCidr` (`js/schema/validators.js`)
    и должен быть уникальным в реестре, VLAN — 0…4094;
  * **отвязка ≠ удаление (M8.2):** `nt-unlink` меняет только карточку (запись реестра остаётся),
    `net-del` удаляет запись реестра и доступен только при `hOfNet(id).length === 0`; `nt-unlink`
    недоступен (`dis`) для сетей, выведенных из интерфейсов/шлюза (`linked`), — их нельзя «отвязать»
    вручную, они исчезнут при смене интерфейсов;
  * **счётчик = строки таблицы:** `CNT.net = c.nets.length` (0 → вкладка скрыта) — совпадает с числом
    строк «Сети устройства» (M8.2); прежнее `c.d.if.length` больше не используется;
  * **снятые блоки (M8.2):** «Обслуживающее/Собственное сетевое оборудование», «Интерфейсы
    устройства» и «Другие устройства в обслуживаемых сетях» из вкладки `net` удалены вместе с
    полями `cardCtx.dnIds` / `cardCtx.dh` (и зависимостью `hostTbl`); оборудование и интерфейсы —
    в разделах «Сети» (`net-detail`) и «Оборудование» (`dev-detail`), не возвращать без задачи;
  * **DS 4.8:** колонка «Сетевое оборудование» — 0 → «—», 1 → наименование + IP (M8.4), 2+ → `.cntb` →
    панель `#rel` (`RELK.dev`), шлюз сети может ссылаться на собственное устройство узла — это норма;
  * `js/views/networks.js` обновлён точечно (`segLabel` / `zoneChip` / `netZone` в списке, карточке
    сети и подписи фильтра `#nfz`); значения фильтра — по-прежнему id (`n.z`), разметка таблиц не
    менялась; если понадобится глубже (фильтр по `sid`, колонка «Сегмент» в списке) — отдельной задачей;
  * **smoke (M8.2):** добавлены 2 теста (вкладка «Сети» — таблица/действия/снятые блоки; события
    реестра сетей — создание/отвязка/удаление с восстановлением ссылок устройства), тестов 36;
    тест «render: полный проход всех разделов и вкладок» по-прежнему рендерит `net` для всех устройств.
  * **фильтры вкладки «Сети» (M8.4):** поиск и теги — общая механика `TL` (`tlState` / `tlFilt` /
    `tlSearch` / `tlTags`, `js/views/tablelist.js`), id списка `netcard`; состояние живёт в `S.tl.netcard`
    и **пишется в `localStorage`** (`save()` пишет `S.tl`, как для реестров), `S.netq` / `S.netf` удалены;
    поля фильтра — `seg` (`netSegId`, id `SEGMENTS`) и `z` (`netZone(x).id`, id `ZONES`), значения
    `vals()` берутся ТОЛЬКО по сетям устройства; при смене устройства фильтр может дать
    `empty('Ничего не найдено')` — это штатный empty-state, сбрасывать его автоматически не нужно
    (счётчик «найдено / всего» и полоса тегов показывают причину);
  * **таблица вкладки «Сети» (M8.4):** класс `fx` (`table-layout: fixed`) — ширины колонок фиксированы
    (Сеть 212 · Сегмент 92 · Зона 108 · VLAN 56 · Сетевое оборудование 248 · Хостов 132), колонка
    действий без `w` забирает остаток (`table{width:100%}`, `.att-a` прижимает кнопки вправо);
    при добавлении/переименовании колонки — проверить сумму ширин (лишнее съест колонка действий);
  * **«Сетевое оборудование» (M8.4):** 1 устройство → наименование `LK('dev', …, plain)` + IP строкой
    `.ts mono` (без иконок в ссылке, DS п.6), 0 → «—», 2+ → `.cntb` (`relVal`); чип «первичная»
    в ячейке «Сеть» снят (первичность видна в карточке сети);
  * **`netDevsOf` (M8.3):** к совпадению по `cidr` добавлено совпадение по `vlan` (`+i.vlan === +n.vlan`);
    из-за этого в колонке «Сетевое оборудование» чаще появляется `.cntb` (2+ → панель `#rel`, `RELK.dev`) —
    это ожидаемо (DS 4.8); колонки «Шлюз» больше нет (объединена с «Оборудованием»);
  * **`relVal` в теле вкладки (M8.3):** «Сетевое оборудование» и «Хостов» строятся через `relVal`
    (`js/views/assets.js`) — он вызывает `cntBtn`/`RELK` из `js/views/rel.js`, поэтому порядок `<script>`
    в `index.html` менять нельзя; счётчик хостов больше не жирный `.mono` (DS 4.8: 0 → «—», 1 → `LK`, 2+ → `.cntb`).
- **`cardTabs` без fallback (M8):** ветка по умолчанию `return relTab(x)` заменена на `return ''` — все 10
  вкладок (`ov` / `cfg` / `collect` / `net` / `svc` / `vuln` / `aud` / `rel` / `dup` / `attrs`; `collect` — M12.14b) имеют явные ветки.
  Guard допустимости `tab` остался в `pAsset()` (`js/views/assets.js`: `const tab = T.some(x => x.k === S.tab)
  ? S.tab : 'ov'`), поэтому неизвестный `S.tab` даёт вкладку `ov`, а не пустую карточку. Если guard
  когда-либо уберут — вернуть fallback `relTab`.
- **Инлайн-сетки закрыты (M9 + M10):** плитки карточки — классы `.kpig.c4` / `.kpig.c3` + `.kpig .kv`
  (`font-size:22px`, M9); модалка устройства — `.grid.mgrid` + `.mg-full` / `.mg-top` / `.mg-label`
  (`css/views.css`, M10) с адаптивом `@media(max-width:760px){.mgrid{grid-template-columns:1fr}}`
  (на узких экранах одна колонка; `.mg-full` = `grid-column:1/-1` остаётся полноширинным и в одну
  колонку, отступы `.mg-top` 12px / `.mg-label` 4px сохраняются). Новые сетки карточки и модалки —
  только классами `css/views.css`; инлайновый `style="grid-template-columns…"` не добавлять.
- **Плитки KPI (M12.14b — принято):** `ovKpi` — 5 плиток через `kpiGrid(5, …)` (`.kpig.c5`) и
  рендерятся **над таб-баром** карточки (`pAsset`, `<div class="ovk">`, только при `tab === 'ov'`)
  и **над формой правки** (`pDevForm`); в теле `ovTab` / `dModalTabHTML` плиток нет. `cardCtx`
  черновика в правке считается один раз в `pDevForm` и передаётся в `dModalForm(…, {c})` →
  `dModalTabHTML(tab, v, edit, cx)`. `kpiGrid` принимает 5-й элемент (класс плитки, напр. `krisk`)
  и 6-й (доп. разметка — круги `kDots`); «Служб запущено» из плиток снята (значение `c.kpi.run`
  осталось). «Оценка риска» = максимальный `s.risk` служб узла (как «Макс. риск» в карточках
  реестра), цвет — `rc` (js/views/core.js); круги уровней критичности — 4 точки `CRIT`, активная —
  `a.crit`. «Средства защиты» = `c.kpi.szi` (`edr` + `agent`) из 5 + круги EDR / Агент / Антивирус /
  SIEM / Сканер (что не хранится в модели — `C.dim` и подсказка «нет данных»). Новых токенов нет:
  `.kdots` / `.kdot` (8px, радиус 4px) и `.ovk` — только в `css/views.css`.
- **Жизненный цикл в шапке (M12.14b — принято):** тег `chip(LIFE[a.lifecycle].c, …)` + «Обнаружено»
  (`discoveredAt`); смена — кнопки `lc-set` (текущая стадия скрыта) → модалка `t: 'life'` →
  `lc-ok`: `snap()` → `DeviceRepo.update(id, {lifecycle})` → `save()` / `main()` / `layers()` + тост;
  прямой записи в `a` нет, только через репозиторий (как `asset-save`).
- **Вкладка «Сбор данных» (M12.14b → M12.25 — принято, доработка по прототипу):** ключ
  `collect` в `DEVICE_TABS` (10 вкладок), `colTab` в `js/views/card-tabs.js` — 6 блоков
  прототипа «Общая информация» (`renderCollectTab` / `renderProtoPicker` / `renderConnModal` /
  `renderScheduleEditor`): `.collect-block` + `.collect-toolbar` («Добавить источник»
  `collect-add`, «Запустить сбор (N)» `collect-run`, счётчик «N источн.») → таблица `fx`
  8 колонок «☑ (`collect-src-all` в заголовке, `data-src-id` / `collect-src` в строках) ·
  Источник · Хост · Описание · Расписание · Последний запуск · Статус · Действия (edit/del)»
  (исключение DS 4.10 для таблиц карточки — M13), пусто → строка таблицы «Нет источников»
  (colspan=8), не `empty()` → `.avail-section` / `.proto-grid` / `.proto-card` (10 протоколов
  `CONN_PROTOCOLS`, карточки всегда видны — протокол можно добавлять несколько раз;
  клик `proto-pick` → модалка подключения; SNMP — один протокол с переключателем версии
  v2c / v3; `host` — select IP устройства `colIps(a)` + «Другой адрес…»; введённый хост
  дописывается в `a.ips`). Inline-расписание — строка `tr.sched-row` под таблицей.
  Inline-расписание: `sched-cell` (`sched-edit`) → `colSchedEdit` (select `SCHED_TYPES` +
  значение по типу + `sched-save` / `sched-cancel`), формат — `colSchedText`
  («каждые 15 мин» / «ежедневно 02:00» / «Понедельник 04:00» / «cron: 0 2 * * *»).
  Модалки — `colConnModal` / `colProtoPicker` через `colModalHTML` в `#lay` (`layers()`,
  `js/views/shell.js`): поля по `CONN_PROTOCOLS[proto].fields` (`data-conn-field`),
  сегменты протоколов и расписание — только в `mode: 'add'`; валидация `conn-save` — `host`
  обязателен (кроме `collector`). Источники по умолчанию — только из модели
  (`colSourcesDefault`: `COL_SRC`, `colOk`, `colLast`, `s.src` служб + `schedule` / `conn`);
  CRUD — в сессии (`S.collectSources`, `S.selectedSources`, `S.editingSchedule`,
  `S.connModal`, `S.protoPicker`; в `localStorage` не пишутся). `collect-run`: с `id` —
  строка (`startJob(a.id, src)` + тост, `manual` не собирается); без `id` — отмеченные
  чекбоксами `S.selectedSources`. «Параметры подключения» (M12.19) сняты — справа в обзоре
  остаётся read-only `ovCollect`. Счётчика у вкладки нет.
- **Панели Overview (M12.15 — принято):** все секции «Общей информации» — один компонент
  `ovSec(key, icon, label, body)` (`js/views/card-tabs.js`): `.ovs` (+ `.off` — свёрнута), заголовок
  `button data-act="dcol" data-id=<key>` с `aria-expanded`, тело `.ovs-b`. Ключи `S.dcol` = ключи
  групп `DEVICE_FORM` (`info, os, sys, collect, sec, agent`), состояние **сессионное** (в
  `localStorage` не пишется), по умолчанию всё раскрыто, общее для просмотра и формы правки.
  `case 'dcol'` (`js/views/events.js`) по-прежнему общий — правка черновика `S.form.v` сохраняется.
  `dModalGroupHTML` (`js/schema/render.js`) рендерит группы формы тем же `ovSec` (тело — `.grid.mgrid`).
  Класс `.ovb` и правило `.ovb .sect` (`css/views.css`) удалены; `.mform-g` / `.sect` остались для
  группы связей (`extra`) под сплитом. Секции макета, которых нет на существующих полях модели
  (список ОС, техпараметры, источники сбора, перечень СЗИ), — M12.16; значения не выдумываются.
- **Инлайн цвета `style="color:CH…"` (решение M10 — оставить):** только мелкая семантика ≤400 px² —
  значения плиток KPI (`kpiGrid`), CVSS в таблице `vuln`, иконка результата проверки в `aud`
  (`js/views/card-tabs.js`); `CH` — JS-константа (`js/constants.js`), не CSS-токен, в `css/tokens.css`
  не переносится. Полноширинных цветных заливок/блоков нет; если появится цветной блок >400 px² —
  нарушение DS п.6, переносить в токены/классы.
- **Инлайновые `grid-template-columns` вне карточки** (`js/views/assets.js` — сетка карточек реестра,
  `kii.js`, `networks.js`, `services.js`, `compliance.js`, `modals.js`, `dirs.js`, `simulator.js`,
  `dashboard.js`) — не входят в M10 (карточка актива) и не трогались; при необходимости — отдельной
  задачей.
- `pAsset()` передаёт готовый `cardCtx(a)` в `cardTabs`, поэтому коллекции считаются один раз
  на рендер; новые тела вкладок должны брать данные только из контекста.
- **Read-only политика (M11 / M11.1):** единая точка — `js/schema/validators.js`
  (`dModalSrcOf` / `dRoReason(f, v, edit)` / `isEditableField` / `dRoTip` / `dRoGuard`), `render.js`
  и `card.js` — потребители. Приоритет: `sys` / `ro` → «Системное поле · только просмотр»
  (всегда, кнопки разблокировки нет); `auto: true` (поля сбора) → read-only при `edit`, если
  значение не пустое и источник (`src` записи или `s` элементов списка) ≠ `manual`, тултип
  «Заполнено автоматически: <источник> · Изменить вручную»; пустое поле — под ручной ввод.
  Управляющие элементы (`switch` / `kcd` / `mv` / `kv`) и административные поля (без `auto`:
  `sub, crit, lifecycle, own, org, ou, groups, tags, invno, loc, room, contract, suppEnd, desc,
  role, hostOwn, strategic, internet, src, col, conn.*, priv, wFrom, wTo, edr`) редактируемы всегда.
  Read-only поле НЕ `disabled`: значение видно и копируется (`.mo-ro`), `data-f` не выводится.
- **Семантика записи (M11.1 — принято):** запрет read-only полей — **ignore + warn**, не отказ:
  `dRoGuard(prev, rec)` выкидывает изменения sys/ro и `auto`-полей с внешним источником (значение
  остаётся как в `prev`), возвращает предупреждения `{k, lvl: 'w', ro: 1, msg}`; `deviceUpdate`
  применяет гард до `dNorm` и дописывает warn в `errors`; `validateDevice(rec, {prev})` — то же
  для предпросмотра. Пустая строка / «—» / `null` изменением не считаются (в т.ч. очистка —
  тихо игнорируется). Ручной ввод в `auto`-поле (значение было пустым или `src` = `manual`)
  ставит `src` записи в `manual` (если вызывающий не передал иной `src`).
- **Ручная разблокировка (M11.1):** у read-only поля сбора в форме (`.mo-ro`) и в карточке
  (`fcell`) — кнопка «Изменить вручную» (`data-act="ro-m"`); `roUnlock` открывает подтверждение
  `S.modal.t = 'rounlock'` (`modal()` → `mw(..., 'ro-unlock-ok')`); `case 'ro-unlock-ok'` из формы
  возвращает форму с сохранённым draft и `src: 'manual'`, из карточки — ставит `src = 'manual'`,
  сохраняет и открывает редактор поля (`edStart`). Системные/производные
  (`discoveredAt, lastInventoryAt / invAt, agentAt, seen, schemaVersion`) не разблокируются.
- **Карточка (M11.1):** read-only ячейки — тултип причины и скрытый `edit`; гарды
  `edStart` / `edCommit` (тост `roToast`), `edMvDel` / `edMvCommit` (`mvLock` / `mvRoToast`);
  элементы `ips` / `macs` / `dns` с `s !== 'manual'` — readonly без удаления и селекта источника.
  Вкладка `attrs` (`edKv*`) в M11.1 не менялась (свой `ATTR_SRC`, M7.2 / M7.3).
- **Паритет полей формы и размещение (M10.1, отличие от референса — зафиксировано):**
  `sub` и `lifecycle` — в левой колонке «Информация об активе» (не в шапке: шапка модалки — только
  заголовок и кнопки); `ou` — рядом с `org` / `own`; `edr` — в группе «Сбор данных» (правая
  колонка, как контроль покрытия); `conn.p` / `conn.port` / `conn.acc` / `agent` / `cport` — в
  «Сбор данных»; `ip` / `ips` / `macs` / `dns` / `host` / `fqdn` / `domain` / `os` / `osn` —
  «Системные настройки»; `seen` / `invAt` / `agentAt` — read-only, «система». Поля вкладки `rel`
  (`bp/ok/is/net/dev`) — вкладка «Связи» формы (правка), при создании — секцией под сплитом.
  Вкладка «Конфигурация» в форме не выводится: все её поля (`collect`) входят в группу «Сбор данных».
- **Форма и вкладки (M10.1/M12.1):** таб-бар `tabs(list, tab, 'mtab')` только при `edit` и >1 доступной
  вкладке; переключение — `case 'mtab'` → `S.tab` + `main()` (перерисовка страницы устройства),
  `S.form.v` (draft) не трогается; `dModalValue` отдаёт приоритет значению по `f.form`
  (`connp` / `connport` / `account` и т.п.), затем запись, затем `def` схемы.
- **Overview 3 колонки (M12.2) — трактовки данных:** «Последний ответ» агента = поле `a.seen`
  (отдельного «последнего ответа» в модели Device нет); «Межсетевой экран», «Uptime», «Последний
  пользователь» в модели отсутствуют → в секции «Данные по безопасности» выводится «—»
  (значения не выдумываются); «Шлюз» — `n.gw` привязанной сети через `relVal('dev', …)`;
  унаследованное поле `unit` (`tab: null`) в левой колонке Overview не выводится (снято в M12.3;
  в форму ввода не входит — в схеме `DEVICE_FORM` его нет); `S.dcol` — сессионное, в `localStorage`
  не пишется; ссылка «Совпадения» на вкладку `dup` — только в просмотре (у формы такой вкладки нет);
  «Результаты действий» читают `S.jobs` (`targets` содержит `a.id`), `S.tasks` (по службам узла `c.sv`)
  и `S.acc` (принятые риски) — при отсутствии данных секция показывает «—»-текст.
- **Списки и чипсы (M12.3/M12.4) — трактовки:** `fqdns` / `domains` — новые поля-списки модели
  Device (`[{v, s}]`, `comp: 'mv', kind: 'val'`), списки — **источник правды**, скаляры `ip` /
  `fqdn` / `domain` производные: `dNorm` переносит legacy-скаляр в первую строку списка
  (источник — `src` записи, иначе `manual`) и обратно выводит скаляр из первой строки
  (`fqdn` → `host`, `domain` → `''`); `mvSync` / `fmMvCommit` держат их в актуальном состоянии;
  `role` / `hostOwn` / `strategic` / `suppEnd` остались в модели (`tab: null`), но в Overview
  и форме не выводятся (M12.3); источник строки списка (`s`) — `SUBS`/`SRC` (`agent`, `ssh`,
  `winrm`, `wmi`, `collector`, `snmp`, `manual`), внешний источник → `readonly` + чип-замок
  (`mvLock` / `mvCheck` / `mvRoToast` из `js/views/card.js`); черновик формы — поверхностная
  копия записи, поэтому списки копируются (`fmMvArr`) и мутируется только копия; `asset-save`
  пишет списки (`ml()` отбрасывает пустые строки) и выводит скаляры от первых строк.
- **Адреса (M12.1; M12.14a — правка на месте):** `location.hash` — `#/devices`, `#/device/new`,
  `#/device/<id>` (и просмотр, и правка), `#/<page>`; `#/device/<id>/edit` — только легаси-вход
  (`hashParse`), `hashOf()` его больше не формирует; пишет только `go()` / `back()` / `asset-save` (`hashSync(true)`),
  `edit-asset` — `hashSync(false)` (без шага истории), читает `hashApply()` по
  `hashchange` / `popstate` и при загрузке (`app.js`). `history.pushState` на `file://` может бросить —
  запасной путь `location.hash`. Черновик `S.form` — сессионный, в `localStorage` не пишется.

---

## 9. Шаблон промта для следующей задачи (M14)

    Новая задача. Ветка dev. Протокол: context/WORKFLOW.md, .clinerules.
    Сначала план (до 60 слов), затем код после моего «ОК».

    Контекст: M13 завершена — в .clinerules («Правила правок») зафиксировано исключение из
    DS 4.10: таблицы ВНУТРИ карточки устройства не требуют TL(cfg) + tlBar(cfg), оформляются
    через tbl(), действия строк — иконочные B() (основание — blueprint/common.md §2.4);
    заодно почищен checkpoint 8560b5d (_q.txt удалён, прототип-макет перенесён в
    context/summaries/prototypes/). Тестов 124 (smoke); см. PROJECT_STATE §4 п. 52–53, §5, §8.
    Активный план — context/summaries/M_TASKS.md.
    Задача: M14 — smoke: проверки вкладок карточки: dupTab рендерится (строки = c.dup, 0 → empty),
    attrsTab (kvCell + empty), svcTab (порты выше служб, строки = данные, счётчик = сумма),
    vulnTab (секции CVE/ПО, счётчик = число CVE, порядок .al → CVE → ПО), счётчики вкладок =
    содержимое; существующие 124 проверки сохранить. Источник — cardCtx(a), cardTabs(T, tab, a, c),
    dFindDuplicates, CNT (js/views/assets.js). Детали — M_TASKS.md (M14).

    ИСТОРИЧЕСКИЙ КОНТЕКСТ (M12.24): движок оценки риска (js/schema/risk.js, calcAssetRisk),
    админка весов/порогов (js/views/admin.js, #/admin), «Оценка риска» шкалой 0-10 с разбивкой
    в тултипе, единый read-only дашборд правой колонки (ovSide «Данные по безопасности» +
    ovCollect «Сбор данных»), av/siem/scanner правятся на вкладке формы «Сбор данных»;
    тестов 116; см. PROJECT_STATE §4 п. 43, §5, §8.

    Читай только:
    - .clinerules (раздел «Правила правок», пункты про DS 4.10 и исключение для карточки);
    - context/summaries/M_TASKS.md → раздел M14;
    - context/summaries/PROJECT_STATE.md → §5, §6, этот шаблон;
    - tools/smoke.js (точечно), js/views/card-tabs.js (точечно — cardCtx / cardTabs).
    НЕ читай: `context/summaries/blueprint/` целиком (для вкладки X — только `blueprint/common.md` + `blueprint/X.md`), js/**, css/**,
    Concept, roadmap, _legacy/*.

    Проверка: ТОЛЬКО `python tools/verify.py` (js: bad 0, smoke: 124 ok 0 FAIL, dom: ok).
    Коммит в dev + push + отчёт с hash и откатом. main не трогать.

    После проверки и перед финальным коммитом точечно обнови context/summaries/PROJECT_STATE.md (§4, §5, §6, §9).
