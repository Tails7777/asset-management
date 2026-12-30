# Efros AM — архитектура проекта (doc-only, самодостаточный)

Файл описан по коду на коммите `75d105c` (ветка `dev`). Читается без проекта: всё, что нужно
для генерации кода вкладки, есть в этом файле + `blueprint/<вкладка>.md` + `css/tokens.css`.

---

## 1.1 Обзор

**Efros AM** — учебно-демонстрационная система управления активами (asset management):
реестр устройств (сущность `Device`), сети, службы и порты, уязвимости и ПО, аудит
соответствия, модель КИИ (БП / ОКИИ / ИС), задачи, симулятор сбора и оценка риска актива.
Стек — **vanilla JavaScript** (без сборки, без импортов: все файлы подключаются тегами
`<script src=...>` в `index.html` и работают в одной глобальной области видимости),
**localStorage** как хранилище (`efros-am-ds21`), CSS без препроцессоров.
Дизайн-система — **DS v2.3** «Professional Dark · Refined»: единственный источник HEX-значений
и радиусов — `css/tokens.css`; примитивы — `css/components.css`; раскладка — `css/views.css`.
Сущность `Device` описана **декларативной схемой v1**: `DEVICE_SCHEMA_VERSION = 1`
(`js/schema/device-schema.js`), конверт хранения — `efros-am-ds21`
(`js/state.js`, `js/data/device-repository.js`). Ни версию схемы, ни ключ конверта менять нельзя.
Дополнительно в localStorage лежат отдельные ключи настроек риска
`efros-am-ds21.riskWeights` и `.riskThresholds` (админка `#/admin`).

---

## 1.2 Модули и файлы

| Файл | Назначение | Ключевые сущности |
| --- | --- | --- |
| `js/views/card-tabs.js` | тела вкладок карточки актива (10 вкладок) | `cardCtx`, `ovTab`, `ovSide`, `ovKpi`, `ovCollect`, `cfgTab`, `colTab`, `colSources`, `colRow`, `colConnModal`, `colProtoPicker`, `netTab`, `svcTab`, `vulnTab`, `audTab`, `relTab`, `dupTab`, `attrsTab`, `cardTabs(T, tab, a, c)`, `kpiGrid`, `kDots`, `colStChip`, `colSchedText` |
| `js/views/assets.js` | каркас карточки и реестр активов | `pAssets`, `pAsset`, `CNT` (счётчики вкладок), `astFields`, `astRows`, `astCols`, `assetCsv`, `hostTbl`, `relVal(kind, ids, o)` |
| `js/views/device-page.js` | страница устройства (просмотр/правка/создание) | `pDevPage`, `pDevForm`, `devFormInit`, `devClose` |
| `js/views/admin.js` | админка весов и порогов риска (`#/admin`) | `pAdmin`, `adminReadWeights`, `adminWeightSum`, `adminSyncW`, `adminSyncN`, `adminWeightRow`, `adminSave`, `adminReset`, `adminExport`, `adminImportText`, `adminImportFile`, `RISK_KEYS = ['v','a','e','c']` |
| `js/views/route.js` | маршрутизация hash → страница | `RTP` (список маршрутов), `hashOf`, `hashParse`, `hashSync(push)`, `hashApply` |
| `js/views/shell.js` | шапка приложения, меню, каркас страницы | `render`, `page`, `main`, `layers`, `search`, `a11y` |
| `js/views/events.js` | делегированные обработчики `data-act="..."` | один большой `switch (act)`: `case 'tab'`, `'dcol'`, `'mtab'`, `'asset-save'`, `'collect-add'`, `'conn-save'`, `'admin-save'`, … |
| `js/views/ui.js` | примитивы вывода | `B` (иконочная кнопка), `chip`, `zoneChip`, `osb`, `row`, `desc`, `LK`, `lf`, `tbl`, `tr`, `tabs`, `empty`, `ring`, `donut`, `bars`, `evr`, `toast`, `snap`, `doUndo`, `showTip`, `hideTip`, `msel`, `opt`, `msChips` |
| `js/views/tablelist.js` | единый стандарт табличных реестров (DS 4.10) | `TL(cfg)`, `tlBar`, `tlState`, `tlVis`, `tlOrder`, `tlFilt`, `tlViews`, `tlSearch`, `tlTags`, `tlFilterHTML`, `colListHTML` |
| `js/views/rel.js` | счётчик связей и якорная панель `#rel` (DS 4.8) | `RELK`, `cntBtn`, `renderRel`, `openRel`, `closeRel` |
| `js/views/card.js` | инлайн-правка полей карточки | `EDF`, `fcell`, `fEdit`, `edStart`, `edCommit`, `kvRows` |
| `js/views/nav.js`, `dashboard.js`, `kii.js`, `dirs.js`, `networks.js`, `services.js`, `compliance.js`, `simulator.js`, `modals.js`, `actions.js`, `core.js` | прочие страницы и модалки | `pDash`, `pBps/pBp`, `pOks/pOk`, `pIss/pIs`, `pOrgs/pGrps`, `pNets/pNet`, `pDevs/pDev`, `pSvcs/pSvc`, `pFind`, `pTasks`, `pColl`, `verify`, `accept`, `excl`, `delRec` |
| `js/schema/device-schema.js` | декларативная схема сущности Device (v1) | `DEVICE_SCHEMA_VERSION = 1`, `DEVICE_PROV`, `DEVICE_SECTIONS`, `DEVICE_TABS`, `DEVICE_FORM`, `DEVICE_FIELDS`, `DEVICE_COLLECTIONS`, `dField`, `dFields`, `dSections`, `dOpts`, `dDefVal`, `osLabel` |
| `js/schema/render.js` | рендер по схеме (просмотр + форма) | `DVIEW`, `dSpecial`, `dEditSpec`, `dCell`, `dViewCell`, `dForm`, `dRefRows`, `dModalValue`, `dModalRO`, `dModalList`, `dModalOsList`, `dModalTechList`, `dModalTags`, `dKcdSeg`, `dModalCtl`, `dModalField`, `dModalSwitch`, `dModalCritRow`, `dModalGroups`, `dModalCell`, `dModalGroupHTML`, `dModalTabFields`, `dModalTabs`, `dModalTabHTML(tab, v, edit, cx)`, `dModalForm(v, o)` |
| `js/schema/risk.js` | движок оценки риска | `calcAssetRisk(a, c)`, `getRiskWeights`, `getRiskThresholds`, `riskBand`, `riskSevScore`, `riskExpM`, `riskV`, `riskA`, `riskE`, `riskC`, `riskCtrl` |
| `js/schema/validators.js` | нормализация и проверки | `vRx`, `vIp4`, `vCidr`, `dGet`, `dSet`, `dKv`, `dNorm`, `astNorm`, `dRoReason`, `isEditableField`, `dRoTip`, `dPathDrop`, `dRoGuard`, `dCheckField`, `dCheckMv`, `validateField`, `validateDevice`, `dFindDuplicates` |
| `js/data/device-repository.js` | репозиторий устройств | `DeviceRepo` (`all/get/view/list/create/update/remove/validate/duplicates/serialize/migrate`), `DeviceView` |
| `js/state.js` | глобальное состояние `S`, сохранение/загрузка | `S.*`, `save()`, `load()`, `KEY = 'efros-am-ds21'`, геттеры `A`, `SV`, `BP`, `ORG`, … |
| `js/constants.js` | справочники и цвета | `C`, `CH`, `ST`, `AU`, `SRC`, `SRC_LIST`, `srcLabel`, `CONN_PROTOCOLS`, `SCHED_TYPES`, `WEEKDAYS`, `ATTR_SRC`, `SUBS`/`SUB`/`subOf`, `KCDL`, `KCDA`, `PRIVL`, `RISK_WEIGHTS_DEFAULT`, `RISK_THRESHOLDS_DEFAULT`, `RISK_LABELS`, `CONNP`, `LIFE`, `ZONES`, `SEGMENTS`, `dictKey` |
| `js/data/seed.js` | демо-данные | `BPS`, `OKS`, `ISS`, `NETS`, `DEVS`, `CRIT`, `SEV`, `AST`, `SWS`, `SID`, `mk`, `seedSvc` |
| `js/data/rules.js` | правила и сравнения (комплаенс, симулятор) | `SECSVC..UNIX`, `RULES`, `CMPS` |
| `js/icons.js`, `js/utils.js`, `js/ui/badges.js`, `js/app.js` | иконки, утилиты, бейджи, инициализация | `P`, `ic()`, `$`, `H`, `uid`, `lev`, `dl`, `cp`, даты |
| `css/tokens.css` | токены DS v2.3 (`:root`) — единственное место с HEX и радиусами | `--bg`, `--surface`, `--surface2`, `--txt`, `--txt2`, `--label`, `--line*`, `--btn*`, `--ok/warn/bad/info/purple/cyan/rose`, `--ch-*`, `--r-card:8px`, `--r-btn:6px`, `--r-chip:4px`, `--gap-col/row`, `--pad-section`, `--pad-kpi`, `--font-kpi`, `--shadow`, `--sans`, `--mono`, `--side`, `--head` |
| `css/base.css` | reset, типографика, keyframes, focus, скроллбары | — |
| `css/layout.css` | каркас: shell, head, side, main, page | — |
| `css/components.css` | примитивы | `.chip`, `.kpi` (` .kl/.kv/.kd`), `.tbl`, `.pnl`, `.btn`, `.ib`, `.sect`, `.empty`, `.tabs`, `.desc`, `.dr/.dk/.dv`, `.cntb`, `.check-col`, `.bulk` |
| `css/views.css` | раскладка страниц и карточек | `.ovg`, `.ovc`, `.ovs`, `.kpig`, `.admin-page`, `.weight-row`, `.proto-grid`, `.coltbl`, `.fx`, `@media` |
| `tools/smoke.js` | smoke-тесты модели Device (116 проверок) в headless Edge | генерируется `tools/smoke_gen.py`, запускается `tools/smoke_run.ps1`, показывается `tools/smoke_show.py` |
| `tools/verify.py` | единая проверка: `check_js.py` + smoke + `dom_check.py` | отдельные скрипты запускать нельзя |

---

## 1.3 Точки входа

* **`index.html`** — единственный HTML. CSS в порядке
  `tokens → base → layout → components → views`; JS в порядке
  `icons → constants → utils → ui/badges → data/rules → data/seed → schema/device-schema →
  schema/validators → data/device-repository → schema/render → state → views/core → views/ui →
  views/rel → views/tablelist → views/card → views/card-tabs → schema/risk → views/nav →
  views/route → views/shell → views/admin → dashboard → kii → views/assets → views/device-page →
  dirs → networks → services → compliance → simulator → modals → actions → views/events → app`.
  **Порядок тегов менять нельзя**: `card-tabs.js` вызывает `relVal`/`hostTbl` из `assets.js` и
  `findList` из `services.js`, `assets.js` вызывает `cardTabs` из `card-tabs.js`
  (связывание по имени в рантайме, после отрисовки).
* **`render()`** (`js/views/shell.js`) — корневая отрисовка: шапка, меню, страница; внутри
  `function page()` — `switch (S.page)`: `asset-detail` → `pDevPage()`, `admin` → `pAdmin()`,
  `assets` → `pAssets()`, `dash` → `pDash()` и т.д.
* **`pAsset()`** (`js/views/assets.js`) — карточка устройства: шапка (крошки `bc()`, `h1`
  с `chip(SB.c, SB.l, SB.i)`, подзаголовок, иконочные действия `edit-asset`, `new-svc`,
  `filter-asset`, `job-one`, `del-asset`), `CNT` (счётчики вкладок), `T` (вкладки с учётом
  `x.sub`), `tabs(T, tab)`, тело — `cardTabs(T, tab, a, cardCtx(a))`.
* **`pDevPage()`** (`js/views/device-page.js`) — диспетчер `S.amode`: `'edit'|'new'` →
  `pDevForm()`, иначе `pAsset()`.
* **`pDevForm()`** — форма правки/создания: `devFormInit()` строит черновик `S.form`, над
  формой — `ovKpi(cardCtx(f.v))`, тело — `dModalForm(f.v, {edit, tab: S.tab, c})`.
  Выход — `devClose()` (`data-act="dclose"`).
* **`pAdmin()`** (`js/views/admin.js`) — админка весов факторов и порогов цветов (`#/admin`).
* **`route.js`** — hash-адреса: `#/device/<id>` (просмотр), `#/device/<id>/edit` (легаси-ссылка
  правки), `#/device/new` (создание), `#/devices` → `assets`. `hashApply()` применяет разбор
  к `S.page/S.pid/S.amode`, сбрасывает `S.form/S.modal/S.ed/S.sel`, ставит `S.tab = 'ov'` для
  `asset-detail` и закрывает `#rel`.
* **`js/app.js`** — инициализация: `load()` → hash → `render()` → подписки.

---

## 1.4 Поток данных

* **Запись устройства**: `S.assets` — массив записей `Device` (демо `js/data/seed.js`,
  хранение `localStorage['efros-am-ds21']`, поле `assets` сериализуется `DeviceRepo.serialize`).
  Доступ: геттер `A(id)`, `DeviceRepo.view(id)` → `DeviceView`, `DeviceRepo.list(...)`.
* **Коллекции** (связанные данные, фильтр по `device_id`): `S.svc` (службы/порты),
  `S.sw` (ПО), `S.chk` (проверки аудита), `S.find` (нарушения), `S.vuln`. В карточке они
  приходят через `cardCtx` как `c.sv`, `c.keys`, `c.ports`, `c.vuln`, `c.sw`, `c.chk`,
  `c.fail`, `c.f`, `c.dup`, `c.nets`, `c.kpi`.
* **`cardCtx(a)`** (`js/views/card-tabs.js`) — единственная точка агрегации для тел вкладок
  и KPI: поля устройства + коллекции + `c.kpi` (`crit`, `fail`, `run`, `fnd`) + `c.dup`
  (`dFindDuplicates(a)` считается один раз на рендер — R7 закрыт). Тела вкладок не вызывают
  `dFindDuplicates` напрямую; `S.*` читают только там, где значения нет в `c` (например
  `S.collectSources`).
* **Черновик**: `S.form = {id, isNew, v, dirty?}` — `v` это копия записи
  (`Object.assign({}, a)`) при правке или стартовые `def`-значения полей при создании.
  `S.form` живёт только в сессии, в localStorage не пишется. `S.form.dirty` — флаг
  несохранённых изменений. Контролы формы собирают значения по `data-f` (имя поля `f.form`).
* **Сохранение**: `data-act="asset-save"` (`js/views/events.js`) → `validateDevice` /
  `dRoGuard` → `S.assets[id] = S.form.v` (через `DeviceRepo.update`/`create`) → `save()` →
  `localStorage['efros-am-ds21']` → `hashSync(false)` → `render()`. Отмена: `dclose` →
  `devClose()`.
* **Сессионные (не в localStorage)**: `S.collectSources` (источники сбора вкладки «Сбор
  данных»; `null` → `colSourcesDefault(a, c)`), `S.netIfaces`, `S.selectedSources`,
  `S.editingSchedule`, `S.connModal`, `S.protoPicker`, `S.modal`, `S.rel`, `S.ed`, `S.tab`,
  `S.dcol` (свёрнутые панели обзора; ключ = `k` группы `DEVICE_FORM`), `S.lastErrors`,
  `S.mvi`.
* **Настройки риска**: `efros-am-ds21.riskWeights` / `.riskThresholds` (админка) →
  `getRiskWeights()` / `getRiskThresholds()` (`js/schema/risk.js`) → `calcAssetRisk(a, c)`.
  Конверт `efros-am-ds21` эти ключи не меняют.

---

## 1.5 Граф зависимостей (кто кого вызывает)

```
ui.js          ← базовый слой примитивов (chip, B, row, tbl, tr, tabs, empty, msel, toast, tip)
constants.js   ← справочники, цвета (C, CH, SRC, SUBS, LIFE, ZONES, RISK_WEIGHTS_DEFAULT)
state.js       ← S.*, save/load, геттеры A / SV / BP / ORG

card-tabs.js   ← ui.js, constants.js, state.js, schema/render.js (dCell), schema/risk.js
assets.js      ← card-tabs.js (cardCtx, cardTabs), constants.js, state.js, ui.js, tablelist.js
device-page.js ← schema/render.js (dModalForm), device-schema.js (DEVICE_FIELDS),
                 schema/validators.js, card-tabs.js (cardCtx, ovKpi)
render.js      ← device-schema.js (DEVICE_FIELDS/DEVICE_FORM/dField), ui.js, constants.js
risk.js        ← constants.js (RISK_*), state.js (getRiskWeights/getRiskThresholds)
validators.js  ← device-schema.js, constants.js
events.js      ← все views/* (обработчики data-act вызывают функции страниц и схемы)
route.js       ← shell.js, assets.js, device-page.js, admin.js (hash → страница)
shell.js       ← все p*(...) страницы, route.js (hashApply)
admin.js       ← schema/risk.js (getRiskWeights/getRiskThresholds)
```

Правило: `card-tabs.js` не обращается к `assets.js` напрямую — только обратные вызовы по
имени в рантайме. Новые функции тел вкладок живут в `card-tabs.js`, примитивы — в `ui.js`.

---

## 1.6 Правила правок (кратко)

1. Не менять `localStorage`-ключ `efros-am-ds21` и `DEVICE_SCHEMA_VERSION = 1`.
2. **Новое поле устройства** — только в `DEVICE_FIELDS` (`js/schema/device-schema.js`):
   `comp` (`text|textarea|num|date|time|select|ref|switch|mv|kcd|kv|ro`), `view`, `form`,
   `auto`, `sys`/`ro`, `tab`. Затем — в нужную группу `DEVICE_FORM` (`f` — состав обзора,
   `ff` — состав формы, если отличается). Вёрстку полей в `js/views/*` не дублировать:
   карточка (`dForm`/`dCell`), форма (`dModalTabHTML`), инлайн-редактор (`EDF`), валидация
   (`validateField`/`validateDevice`) и нормализация (`dNorm`) строятся из схемы.
3. **Новая вкладка** — добавить в `DEVICE_TABS` (`k`, `l`, `i`, при необходимости `sub`),
   функцию тела в `js/views/card-tabs.js`, ветку в `cardTabs(T, tab, a, c)`, при необходимости
   счётчик в `CNT` (`js/views/assets.js`) и обработчик/маршрут в `js/views/events.js`.
4. CSS — только токены DS v2.3 (`css/tokens.css`), новые HEX не вводить. Запреты DS п.6:
   без `#000`/`#FFF` фона, неона, градиентов на статике, шрифтов < 11px, текстовых кнопок
   действий, подчёркнутых ссылок, иконок в ссылках/ОС-бейджах, семантики как заливки графиков.
   Семантика — только ≤ 400 px² (текст/иконка/контур/подложка 13%). Радиусы: карточки 8px,
   кнопки 6px, чипсы 4px. IP/MAC/UUID/хеши/порты/счётчики — `.mono`.
5. Табличные реестры — только `TL(cfg)` + `tlBar(cfg)` (DS 4.10). Исключение — таблицы
   **внутри карточки**: `tbl()/tr()` (`blueprint/common.md` §2.4) с обязательными `.th`,
   сортировкой `data-act="sort"`, `empty()` при отсутствии данных и `.mono` для чисел.
6. Smoke обновляется вместе с кодом: `tools/smoke.js` (пересборка `tools/smoke_gen.py`),
   запуск только `python tools/verify.py` — ждать `js: bad 0`, `smoke: 116 ok 0 FAIL`, `dom: ok`.
7. Запись устройств — только через `DeviceRepo` (`js/data/device-repository.js`).
8. Ключи сворачивания панелей обзора `S.dcol` = `k` групп `DEVICE_FORM`.
9. Действия — иконочные: `B({act, i, tip, v, sz, id, dis, cnt, key})`, обязательны `data-tip`
   и `aria-label`.

---

## 1.7 Техдолг (из `PROJECT_STATE.md` §8)

* **TD1 — чипы inline в JS (неоновые):** цвет чипа задаётся строкой в разметке
  (`c + '57'` контур, `c + '21'` подложка), часть чипов выбивается из приглушённой палитры
  DS v2.3. Задача после M16+ (в задачах вкладок не трогать).
* **TD2 — EPSS перцентиль:** EPSS используется как порог-балл 0..1 из демо-данных `w.epss`,
  без перцентильного рейтинга; для полноценного EPSS нужен справочник FIRST. Поля EPSS
  в схеме `Device` нет — берётся из коллекции `software` как есть, при отсутствии `0.00`.
* **TD3 — каталог БДУ ФСТЭК:** аналог CISA KEV не подключён, `w.kev` проставляется
  в `js/data/seed.js` вручную (демо).
* **TD4 — `--pad-section` не задействован:** токен `--pad-section: 14px` объявлен в
  `css/tokens.css`, но в раскладке не используется (паддинги секций заданы числами).

Ограничения из `PROJECT_STATE.md` §8, влияющие на вкладки: KPI карточки считаются один раз
в `cardCtx` (`c.kpi`) и согласованы с `CNT` — не «исправлять» без задачи; `CNT.vuln` = число
строк секции CVE; протокол портов в `svc` зашит `TCP` (в данных только номера); `dupTab` —
только просмотр (в `DeviceRepo` нет `merge`/`ignore`); порядок `<script>` в `index.html`
не менять без smoke-проверки; `attrs` — массив `[{k, v, s}]`, источник `s` из `ATTR_SRC`
(`SRC` устройств не трогать).
