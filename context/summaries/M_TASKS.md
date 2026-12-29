# M_TASKS — выжимка микрозадач M1–M15 (карточка актива)

> Назначение: НЕ читать blueprint целиком. Для вкладки X — только `context/summaries/blueprint/common.md` + `context/summaries/blueprint/X.md`.
> Здесь только суть. Детали — по ссылке в `blueprint/common.md` или `blueprint/<вкладка>.md` (читать точечно, если нужно).
> Ветка работы — `dev`. Каждая M = отдельный коммит. Ключ `localStorage`: `efros-am-ds21` не менять.
> Поля Device — только в `DEVICE_FIELDS` (`js/schema/device-schema.js`); запись — только через `DeviceRepo`.

## M1–M6 — ✅ выполнено

| # | ✅ | Что сделано | Commit |
| --- | --- | --- | --- |
| M1 | ✅ | `DEVICE_TABS`: 9 вкладок `ov→cfg→net→svc→vuln→aud→rel→dup→attrs`; снято `sub` у `net`; подписи `svc`/`vuln`; `collect` → `tab:'cfg'`, `attrs` → `tab:'attrs'` | `bdc3ec5` |
| M2 | ✅ | Тела вкладок вынесены в `js/views/card-tabs.js` (`cardCtx` + `ovTab…relTab` + `cardTabs`); разметка побайтово идентична | `b16875b` |
| M3 | ✅ | Счётчики вкладок в `CNT` (`pAsset()`, `js/views/assets.js`) — единственное место расчёта; `net` 0 → скрыт | `f1a5f07` |
| M4 | ✅ | `svc`: «Сетевые порты» сверху (уникальные порты служб), «Службы ОС» ниже; из `cfg` порты удалены | `38e42cc` |
| M5 | ✅ | `vuln`: `.al` (CVSS ≥ 9: N из M) → «Уязвимости (CVE)» → «Установленное ПО» (перенос из `cfg`) | `a42ab5b` |
| M6 | ✅ | `dup`: `.al w` → «Совпадения» (`tbl`: Основание · Значение · Записи); в `rel` — ссылка на вкладку `dup` | `4bd7173` |

Текущее состояние и «что в else-ветке» — см. `PROJECT_STATE.md` §5.

---

## M7 — вкладка `attrs`
- **Файлы:** `js/views/card-tabs.js`.
- **Что делать:** новый `attrsTab(c)` — секция «Атрибуты» с `kvCell(a, dField('attrs'))`; в `cardTabs` явная ветка `attrs` (сейчас попадает в `relTab` по умолчанию); счётчик `CNT.attrs` уже есть — не менять.
- **Источник:** `a.attrs` (`k:'attrs'`, `comp:'kv'`, `view:'kv'`, `api:'attributes'`); примитивы `kvCell`/`kvt`/`kvRows`, действия `edKvAdd / edKvDel / edKvCommit / edKvSel`, `focusKv`.
- **Empty state:** «Атрибутов нет» + «Добавьте пару: например, «Договор» — «№ 42-2026»».
- **Проверка:** добавить/удалить пару → перезагрузить страницу → сохранилось; `check_js.py` + smoke 34 ok + `dom_check.py`.
- **Детали:** `blueprint/attrs.md`.

## M8 — вкладка `net` для всех подтипов
- **Файлы:** `js/views/card-tabs.js`.
- **Что делать:** `netTab` для всех подтипов: `.al` (инфо) → «Сетевое оборудование» (`desc([row(…)])`) → «Интерфейсы устройства» (`tbl`: Интерфейс · IP · CIDR · VLAN · Зона · Статус · Хостов) → «Другие устройства в обслуживаемых сетях» (`hostTbl`); блок «Сеть и шлюз» для не-сетевых подтипов.
- **Источник:** `a.net`, `a.dev`, `DEVICE_COLLECTIONS.interfaces`, `DEVS` (`d.v`,`d.m`,`d.os`,`d.ip`,`d.seg`,`d.mg`), `netsOfDev / devOfNet`; `network_device` → `DV(a.dev)`, иначе `devOfNet(a.net)`.
- **Empty state:** «Сеть не указана»; нет оборудования → `empty('Устройство не привязано', 'Укажите сетевое оборудование…')`.
- **Проверка:** карточка сервера и карточка сетевого устройства; счётчик `net` = `d.if.length` (0 → скрыт), клик по строке → `open-net`.
- **Детали:** `blueprint/net.md`.

## M9 — плитки KPI и `.al`-подсказки
- **Файлы:** `js/views/card-tabs.js`, `css/views.css`.
- **Что делать:** привести плитки KPI к `blueprint/ov.md`: `ov` — 4 плитки («Критических CVE» CVSS ≥ 9, «Провалено проверок», «Служб запущено» `running / всего`, «Нарушений»); `rel` — 3 KPI (нарушений в БП / в ОКИИ / устройств в ИС); тексты `.al`-подсказок в `cfg` / `net` / `vuln` / `rel` / `dup`.
- **Источник:** `c.vuln`, `c.fail`, `c.sv`, `findings` (`openF()`), `hOfBp / hOfOk / hOfIs`.
- **Empty state:** не применимо (плитки и подсказки — не списки).
- **Проверка:** визуальная сверка по `blueprint/ov.md` / `blueprint/rel.md`; Console без ошибок.
- **Детали:** `blueprint/ov.md`, `blueprint/rel.md`.

## M10 — раскладка классов из инлайна в CSS
- **Файлы:** `css/views.css`, `js/views/card-tabs.js`.
- **Что делать:** заменить инлайновые `style="grid-template-columns:…"` в разметке карточки классами из `css/views.css`; значения сеток — в CSS, не в JS-строках.
- **Источник:** разметка вкладок в `card-tabs.js` (данные не меняются).
- **Empty state:** не применимо.
- **Проверка:** в отрендеренной карточке нет `style="grid-template-columns`; визуально карточка не изменилась.
- **Детали:** `blueprint/common.md` (§2.3, §4).

## M11 — `subs`: фильтр полей в модальном окне
- **Файлы:** `js/schema/render.js`.
- **Что делать:** `dModalField / dModalForm` фильтруют `DEVICE_FIELDS` по `f.subs` с учётом `a.sub` (как уже делает карточка); вкладки/секции модалки — по той же логике.
- **Источник:** `DEVICE_FIELDS` (`js/schema/device-schema.js`), `SUBS` / `subOf` (`js/constants.js`), `DEVICE_FORM`.
- **Empty state:** не применимо.
- **Проверка:** модалка для `vm` и `host` — лишние поля подтипа не показываются; `check_js.py` + smoke 34 ok.
- **Детали:** `blueprint/common.md` (§3.1, §3.4).

## M12 — planned-поля (§3.3, после утверждения)
- **Файлы:** `js/schema/device-schema.js` (при необходимости `DEVICE_FORM`).
- **Что делать:** добавить подтип-специфичные поля из §3.3 в `DEVICE_FIELDS` (`k`, `sec`, `tab`, `subs`, `comp`, `view`); валидация/нормализация строятся из схемы; вёрстку в `js/views/*` не дублировать.
- **Источник:** список полей `blueprint/common.md` (§3.3); `dField / dFields / dSections / dOpts / dDefVal`, `validateField / dNorm`.
- **Empty state:** не применимо (ячейка без значения → `не задано`).
- **Проверка:** карточки `vm`, `storage`, `mobile` — поля видны только своим подтипам; `check_js.py` + smoke + `dom_check.py`.
- **Детали:** `blueprint/common.md` (§3.3). **Не начинать без утверждения списка полей.**

## M12.15 — ✅ выполнено: сворачиваемые панели «Общей информации»
- **Файлы:** `js/schema/device-schema.js`, `js/views/card-tabs.js`, `js/schema/render.js`, `css/views.css`, `js/views/events.js` (комментарий), `tools/smoke.js`.
- **Что сделано:** все секции обзора — один компонент `ovSec(key, icon, label, body)` (`data-act="dcol"`, `S.dcol`, сессия; то же в форме правки через `dModalGroupHTML`); группа `os` («Операционная система», `os` / `osn`) вынесена из `sys`; колонки как в макете: лево `info + os`, центр `sys`, право `ovSide` (`sec`, `agent`) + `collect`; `.ovb` / `.ovb .sect` сняты; тестов 77.
- **Commit:** см. `git log` (`feat(asset-card): M12.15 — Overview panels, OS section, 3-column layout`).

## M12.16 — новые поля модели под секции макета «Общая информация»
- **Файлы:** `js/schema/device-schema.js` (поля), `js/schema/validators.js` (`dNorm` / `validateField`), `js/data/device-repository.js` (миграция), `js/views/card-tabs.js` (перечень `sec` — точечно).
- **Что делать:** добавить поля, которых нет на существующих: список ОС с источниками (`[{v, s}]`), техпараметры (CPU / RAM / диски, `auto`), тип подключения, список имён хостов, источники сбора (список с датой), СЗИ — антивирус / SIEM / сканер (`auto`) → перечень `sec`. Вёрстка — из схемы (`dCell` / `ovSec`), в `js/views/*` не дублировать.
- **Источник:** макет `e:/AM/Кодинг/Общая инфорация.md`; образец списка — `os` / `ips` / `fqdns` (M12.3/M12.4), образец `auto`-поля — `edr` / `agent` (M11).
- **Empty state:** «нет данных» (`ovNd`), значения не выдумываются.
- **Проверка:** новые поля видны в обзоре и форме правки, миграция старых записей в `localStorage` `efros-am-ds21` не ломает данные; `python tools/verify.py` → smoke 77+ ok, 0 FAIL.
- **Детали:** PROJECT_STATE §5, §8 (панели Overview), §9 (шаблон промта).

## M13 — правила: исключение из DS 4.10
- **Файлы:** `.clinerules`.
- **Что делать:** добавить пункт: таблицы **внутри карточки устройства** — исключение из DS 4.10 (не требуют `TL(cfg)` + `tlBar(cfg)`: тулбара, чекбоксов, сортировки, выбора колонок).
- **Источник:** `blueprint/common.md` (§2.4).
- **Empty state:** не применимо.
- **Проверка:** чтение `.clinerules` — пункт на месте, не противоречит остальным правилам.
- **Детали:** `blueprint/common.md` (§2.4).

## M14 — smoke: проверки `dup`, `attrs`, `svc`, `vuln`, счётчиков
- **Файлы:** `tools/smoke.js`.
- **Что делать:** добавить проверки: `dupTab` рендерится (строки = `c.dup`, 0 → `empty`), `attrsTab` (`kvCell` + `empty`), `svcTab` (порты выше служб, строки = данные, счётчик = сумма), `vulnTab` (секции CVE/ПО, счётчик = число CVE, порядок `.al → CVE → ПО`), счётчики вкладок = содержимое; существующие 34 проверки сохранить.
- **Источник:** `cardCtx(a)`, `cardTabs(T, tab, a, c)`, `dFindDuplicates`, `CNT` (`js/views/assets.js`).
- **Empty state:** проверять `empty(...)` на устройстве без данных (напр. `plc-gw-01` — dup 0; `esxi-05` — 0 служб/портов/CVE).
- **Проверка:** `tools/smoke_run.ps1` → все ok, 0 FAIL/ERR/ONERROR.
- **Детали:** `blueprint/common.md` (§9, M14), `blueprint/svc.md` / `blueprint/vuln.md` / `blueprint/dup.md` / `blueprint/attrs.md`.

## M15 — `cfg`: профиль сбора данных
- **Файлы:** `js/views/card-tabs.js`.
- **Что делать:** `cfgTab` = `.al` (инфо; **снять упоминание портов**) → «Профиль сбора данных» (`dForm` по `sec: 'collect'`, 14 полей) → «Сетевые интерфейсы узла» (сводка `desc([row(…)])`: сколько интерфейсов у привязанного оборудования + ссылка на вкладку `net`).
- **Источник:** `dForm` / `dFields({sec:'collect'})` — `col`, `conn.p`, `conn.port`, `conn.acc`, `priv`, `cport`, `agent`, `agentAt`, `wFrom`, `wTo`, `src`, `invAt`, `discoveredAt`, `schemaVersion`; интерфейсы — `d.if.length` / `DEVICE_COLLECTIONS.interfaces`.
- **Empty state:** «Профиль сбора не задан» + «Укажите узел сбора и протокол подключения».
- **Проверка:** на `cfg` выводятся 14 полей секции `collect`, таблиц портов/ПО нет; счётчика у `cfg` нет; smoke + `dom_check.py`.
- **Детали:** `blueprint/cfg.md`.

---

## DoD всей задачи (кратко)
1. Карточка открывается без ошибок в Console, все 10 вкладок переключаются.
2. Порты — только на `svc`, ПО — только на `vuln`; на `cfg` их таблиц нет.
3. Счётчики совпадают с фактическим числом строк/значений.
4. `git status` чистый, коммиты в `dev`; есть точка отката.
5. `tools/check_js.py`, `tools/smoke_run.ps1`, `tools/dom_check.py` — без ошибок.
6. После M14 — визуальная проверка и merge `dev → main` **только по явной команде**.
