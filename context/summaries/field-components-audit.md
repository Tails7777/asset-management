# Аудит компонентов полей карточки актива · схема → рендерер → контролы

**Дата:** 24.12.2026 · **Ветка:** `dev` · **Статус:** только аудит и план, код не менялся
**Цель:** проверить, покрывают ли `DEVICE_FIELDS` / `DEVICE_TABS` / `render.js` / примитивы
все контролы полей с референса Security Vision (split-раскладка, IP/MAC-списки с `+`/удалить,
мультиселект-чипсы, КЦД, `…`-пикеры, инлайн-редактирование, switch / segmented).

## 0. Что читалось

| Источник | Объём |
| --- | --- |
| `context/summaries/blueprint/` (`common.md` + файлы вкладок) | §1.1, §1.2, §2, §3, §4, §5, §9 (точечно) |
| `js/schema/device-schema.js` | целиком (768 строк) |
| `js/schema/render.js` | целиком (199 строк) |
| `js/ui/badges.js` | целиком (7 строк) |
| `js/views/card.js` | фрагменты: 1–140 (ячейки), 326–352 (mv/kv-хелперы) |
| `js/views/events.js`, `js/schema/validators.js` | только grep по `data-act` / `fmts` |
| `index.html` | блок `<script>` |
| `context/summaries/PROJECT_STATE.md` | §2, §4–§6, §8 |

**Не читалось:** остальные `js/views/*`, `js/data/*`, `css/*`, `Concept`, `roadmap`, `_legacy/*`.

**Числа подтверждены подсчётом по коду (не на глаз):** `DEVICE_FIELDS` — 52 поля и 12 значений `comp`
(`text=16, textarea=1, num=2, date=3, time=2, select=7, ref=8, switch=3, mv=5, kcd=1, kv=1, ro=3`);
`DVIEW` — 17 форматов; в схеме используются 21 различных значения `view`, включая `view: 'kcd'/'kv'/'mv'`
(их рисует `dSpecial`, а не `DVIEW`); `DEVICE_FORM` — 25 ключей (25/52 покрытие формы модального окна).

## 1. Ключевые находки

| № | Находка | Влияние |
| --- | --- | --- |
| F1 | **`js/ui/primitives.js` не существует.** Файла нет в репозитории и он не подключён в `index.html`; упоминается только в `PROJECT_STATE.md` стр. 24 («`primitives.js` (если используется)»). Фактические примитивы: `js/views/ui.js` (`B`, `chip`, `osb`, `row`, `desc`, `lf`, `tbl`, `tr`, `tabs`, `empty`, `ring`, `LK`) и `js/views/card.js` (`fcell`, `fEdit`, `fgrid`, `boolCell`, `mvt`/`mvCell`, `kcdUI`/`kcdCell`, `kvt`/`kvCell`) | новые контролы складывать некуда — нужен явный файл/место; `PROJECT_STATE` содержит недостоверную строку |
| F2 | Словарь контролов = единственный ключ схемы **`comp`**, 12 значений: `text`, `textarea`, `num`, `date`, `time`, `select`, `ref`, `switch`, `mv`, `kcd`, `kv`, `ro` | новые типы (`segmented`, `chips`, `iplist`) вводятся только расширением `comp`; альтернативного ключа `component` в схеме нет |
| F3 | `DVIEW` содержит **17** форматов (`text, mono, host, date, datetime, sub, crit, os, life, org, ou, col, connp, priv, src, invAt, ref`), а не 13 как указано в `blueprint/common.md` (§1.1) | `blueprint/common.md` (§1.1) надо поправить (M23) |
| F4 | **`DVIEW.bool` отсутствует**, хотя 3 поля объявляют `view: 'bool'` (`strategic`, `internet`, `edr`) | сейчас безопасно (`dSpecial.switch` срабатывает раньше), но `dRefRows` → `(DVIEW[f.view] \|\| DVIEW.ref)` для switch-поля упадёт на `DVIEW.ref` → `relVal('undefined', …)` |
| F5 | `dSpecial.mv` **не пробрасывает `fmts`** в `mvCell` (`l, kind, ph, tip` — только эти 4 ключа). Формат `ip/mac/dns` известен только валидации (`validators.js:176-189`, `card.js:330-335`) | рендер не может подсказать формат (`placeholder`/`inputmode`) даже при наличии `fmts` в схеме |
| F6 | **`mvKind(k)` — хардкод по ключу** (`card.js:328`: `tags→'tag'`, `groups→'group'`, иначе `'val'`) и используется в **записи** (`edMvAdd:357`, `edMvDel:382`, `edMvCommit:422`) | новый mv-ключ в схеме (например, `owners`) на запись получит форму `{v, s}` вместо строки — **write-путь не управляется схемой** |
| F7 | `EDF` **строится из схемы** (`card.js:9-17` через `dEditSpec`) — инлайн-редакторы схемой управляются (`t/a/n/d/tm/s`) | ок, переиспользуем для новых контролов |
| F8 | `…`-пикеры отсутствуют в актуальном коде: `pick-open` / `pick-del` есть только в устаревшем `asset.html` (legacy) | контрол надо создавать с нуля |
| F9 | Модальное окно покрывает **25 из 52** ключей (`DEVICE_FORM`, `device-schema.js:98`: `bp, col, conn.acc, conn.p, conn.port, crit, dev, edr, groups, host, ip, is, kcd, lifecycle, net, ok, org, os, osn, ou, own, priv, src, sub, tags`); `mv` там — «через запятую» строкой (`render.js:194`), `groups` — список switch-строк (`dModalGroups`), `kcd` — 3 `<select>` | паритет контролов карточки и модалки не достигнут |

## 2. Таблица: контрол со скриншота → есть ли → где → чего не хватает

| Контрол (референс SV) | Есть сейчас | Где (файл:строка) | Чего не хватает |
| --- | --- | --- | --- |
| **Split-карточка** (2 колонки, половина / полная ширина) | частично | `fcell` — класс `.fc.full` (`card.js:59`), `fgrid` (`card.js:66`), признак `full: true` (`desc`, `kcd`, `attrs`); раскладка секций — инлайновые `grid-template-columns` в `ovTab` | нет схемного признака ширины (`span`/`cols`) — только `full: true` = «на всю строку»; инлайн-раскладка должна уйти в CSS (M10); нет `cols` у `DEVICE_SECTIONS` |
| **IP-список с `+` / удалить** | **есть** | `comp: 'mv'`, `kind: 'val'`, `fmts: 'ip'` (`device-schema.js:386-396`) → `dSpecial.mv` (`render.js:61-66`) → `mvt` (`card.js:100-106`: вкладки значений + `input` + `select` источника + `x`) + `edMvAdd` (`+`, `card.js:351`) / `edMvDel` (`card.js:366`) | `fmts` не доходит до рендера (F5); write-путь по хардкоду `mvKind` (F6); в модалке поля нет вовсе (`form` не задан) |
| **MAC-список** | **есть** | то же, `fmts: 'mac'`, `ph: '00:1B:44:11:3A:B7'` (`device-schema.js:398-409`) | то же (F5, F6) |
| **DNS-список** | **есть** | `fmts: 'dns'` (`device-schema.js:410-421`) | то же (F5, F6) |
| **Мультиселект-чипсы** | частично | `groups` — `select «Добавить группу…»` + вкладки (`card.js:95-99`), `tags` — свободный текст + вкладки (`card.js:107-108`); модалка: `dModalGroups` (switch-строки, `render.js:175-178`), `tags` — «через запятую» (`render.js:194`) | нет `comp: 'chips'`: toggle-чипсы из справочника с `×`, поиск/фильтр по справочнику, свободные значения + подсказки из уже введённых; нет общего рендера чипсов |
| **КЦД (CR/IR/AR × X/L/M/H)** | **есть** | `comp: 'kcd'` → `dSpecial.kcd` (`render.js:67`) → `kcdCell`/`kcdUI` (`card.js:72-79`), сегменты `.seg`/`.sg` + `data-act="ed-kcd"`, запись `edKcd` (`card.js:315`) | контрол `segmented` **не выделен** в общий компонент схемы (зашит в `kcdUI`); модалка рисует 3 `<select>` вместо сегментов (`render.js:146`) |
| **`…`-пикеры** (выбор сущности/справочника) | **нет** | — (`ref`/`select` → нативный `<select class="inp">`: `fEdit` `card.js:38-43`, модалка `render.js:148-155`) | нет признака `pick: true` в схеме; нет якорной панели выбора с поиском (образец — `#rel` / `js/views/rel.js`); нет `data-act` `ed-pick`/`pick-*`; нет `#pick` в `index.html` |
| **Инлайн-редактирование** | **есть** | `fcell` (`card.js:55-65`: `.clk`, иконка `edit` 11px, `data-act="ed"`), `fEdit` (`card.js:30-53`), `edStart`/`edCommit`/`edCancel` (`card.js:235+`), состояние `S.ed`, единая точка фокуса `#edv` | нет «редактировать всё» / групповой правки; нет отображения ошибки валидации внутри ячейки (валидация — на `edCommit`) |
| **Switch** | **есть** | `comp: 'switch'` → `dSpecial.switch` → `boolCell` (`card.js:68-70`, `data-act="ed-bool"`, «Да/Нет»), `edBool` (`card.js:306`); модалка — `dModalSwitch` (`render.js:170-173`) | `view: 'bool'` без `DVIEW.bool` (F4); в `DEVICE_FORM` из 3 switch-полей только `edr` |
| **Segmented** (Linux/Windows, протокол, приоритет) | частично | только внутри `kcdUI` (`card.js:75-76`), CSS `.seg`/`.sg` уже есть (`css/components.css:1313`) | нет `comp: 'segmented'`; нет `data-act="ed-seg"`; `os`, `conn.p`, `priv` рисуются как `<select>` (в карточке и в модалке) |
| Служебные (для полноты) | **есть** | `comp: 'ro'` → `fcell` c `ro` (без `.clk`); `comp: 'kv'` → `kvCell`/`kvt` (`card.js:121-137`) + `edKv*`; `DVIEW.mono` для mono-значений | у `kv` нет представительства в модалке (`form` не задан); `kcd` в модалке — 3 `<select>` (`render.js:145-146`) |

## 3. Матрица «comp → кто рендерит» (факт)

| `comp` | Карточка (`dCell`) | Инлайн-редактор (`EDF`/`fEdit`) | Модальное окно (`dModalField`) | Полей |
| --- | --- | --- | --- | --- |
| `text` | `DVIEW[f.view]` + `fcell` | `m: 't'` | `<input>` | 16 |
| `textarea` | `fcell` + `full` | `m: 'a'` | `<textarea>` | 1 |
| `num` | `fcell` + `mono` | `m: 'n'` | `type=number` | 2 |
| `date` | `fcell` (`DVIEW.date` / `invAt`) | `m: 'd'` | `type=date` | 3 |
| `time` | `fcell` + `mono` | `m: 'tm'` | `type=time` | 2 |
| `select` | `DVIEW[f.view]` + `fcell` | `m: 's'` (`dOpts`) | `<select>` | 7 |
| `ref` | `DVIEW.ref`/`org`/`ou`/`col` + `fcell` | `m: 's'` (`dOpts`) | `<select>` (пустой справочник → `input disabled`) | 8 |
| `switch` | **`dSpecial.switch` → `boolCell`** | `—` (`ed-bool`) | `dModalSwitch` | 3 |
| `mv` | **`dSpecial.mv` → `mvCell`/`mvt`** | `—` (`ed-mv*`) | строка «через запятую» / `dModalGroups` | 5 |
| `kcd` | **`dSpecial.kcd` → `kcdCell`/`kcdUI`** | `—` (`ed-kcd`) | 3 `<select>` | 1 |
| `kv` | **`dSpecial.kv` → `kvCell`/`kvt`** | `—` (`ed-kv*`) | — | 1 |
| `ro` | `fcell` (без правки) | `—` (исключён из `EDF`) | своей ветки нет → обычный `<input>` (`render.js:165-167`) | 3 |

Итого 52 поля. `dSpecial` покрывает 4 составных контрола (`switch`, `mv`, `kcd`, `kv`), остальные 8 —
`fcell` + `DVIEW`/`EDF`. **Неизвестный `comp` молча** падает в `DVIEW.text` + режим `'t'`
(`dEditSpec` default) — валидации схемы нет.

## 4. Чего не хватает, чтобы поля настраивались схемой

| № | Пробел | Схема (`DEVICE_FIELDS`) | `render.js` | Контролы |
| --- | --- | --- | --- | --- |
| G1 | нет реестра контролов | `DEVICE_COMPONENTS` — «ключ контрола → подпись → базовый `comp` → алиасы»; `dComp(f)` / `dCompOf(k)` (нормализация: `iplist → {comp:'mv', kind:'val', fmts:'ip'}`, `maclist`, `dnslist`, `chips`, `segmented`) | `dCell`/`dSpecial`/`dEditSpec` работают через `dComp(f)`, а не через `f.comp`; неизвестный `comp` → предупреждение в консоль (не молча) | — |
| G2 | write-путь `mv` не по схеме | — | пробросить `fmts` в `mvCell` (`dSpecial.mv`) | `mvKind(k)` → `dField(k).kind` (fallback `'val'`); `mvCheck` уже по схеме |
| G3 | нет `DVIEW.bool` | — | `bool: (f, a) => a[f.k] ? 'Да' : 'Нет'` в `DVIEW` | — |
| G4 | нет `segmented` | `comp: 'segmented'` (+ `opts` из справочника); кандидаты: `os`, `conn.p`, `priv` | `dSpecial.segmented`; `dEditSpec` → `m: 's'`; `DVIEW` — существующий формат поля | общий `segUI(a, k, o)` (вынести разметку `.seg`/`.sg` из `kcdUI`); `data-act="ed-seg"`; `case 'ed-seg'` в `events.js` (`snap` → `fSet` → `save` → `main`) |
| G5 | нет `chips` (мультиселект) | `comp: 'chips'`, `src: 'catalog' \| 'free'`, опционально `max` | `dSpecial.chips`; модалка — чипсы/переключатели из `dOpts` (переиспользовать подход `dModalGroups`) | `chipsUI(a, k, o)` на `.chip` (контур `c+'57'`, подложка `c+'21'`); `data-act="ed-chip"` / `ed-chip-del`; `case 'ed-chip'`; состояние — массив id в `a[k]`, без новых `S.*` |
| G6 | нет пикера `…` | `pick: true` у длинных справочников (`org`, `ou`, `col`, `dev`, `net`, `bp`, `ok`, `is`), опционально `pickMin` | `dEditSpec` → `spec.pick = !!f.pick`; в модалке — пикер либо `<select>` (решить в M20) | новый `js/views/picker.js` (образец — `js/views/rel.js`): якорная панель `#pick` в `index.html` + поиск; `data-act="ed-pick"`/`pick-sel`/`pick-q`; иконочная кнопка `…` (проверить иконку в `js/icons.js`) |
| G7 | split-раскладка не по схеме | `span: 1 \| 2` (вместо `full: true`; `full` — алиас = `span: 2`), опционально `cols` у `DEVICE_SECTIONS` | `dCell` передаёт `span`, а не `full` | `fcell` → класс `.fc.span2`; `.fgrid.c2` в `css/views.css` (в связке с M10) |
| G8 | модалка отстаёт от карточки | — | `dModalField` для `mv` (список, не «через запятую»), `chips`, `segmented`, `picker`; фильтр `f.subs` (M11) | переиспользовать `chipsUI`/`segUI` |
| G9 | нет валидации схемы | — | проверка при загрузке: `comp` ∈ `DEVICE_COMPONENTS`, `view` ∈ `DVIEW` (или `dSpecial`), `sec` ∈ `DEVICE_SECTIONS`, `tab` ∈ `DEVICE_TABS` | вынести в smoke (`tools/smoke.js`, M14) |

## 5. Предлагаемые микрозадачи (M16–M23, после M15)

| # | Микрозадача | Файлы | Проверка | Риск / примечание |
| --- | --- | --- | --- | --- |
| **M16** | **Реестр контролов + нормализация `comp`** (G1) и **`DVIEW.bool`** (G3): `DEVICE_COMPONENTS`, `dComp(f)`, `dCompOf(k)`, алиасы `iplist`/`maclist`/`dnslist`/`chips`/`segmented`; `dCell`/`dSpecial`/`dEditSpec` → через `dComp(f)` | `js/schema/device-schema.js`, `js/schema/render.js` | `python tools/verify.py`; HTML карточки (11 устройств × 9 вкладок) **побайтово идентичен** | расширение словаря; HTML не меняется, если `fmts` не влиять на вывод |
| **M17** | **`mv` по схеме** (G2): `mvKind(k)` → `dField(k).kind`; проброс `fmts` в `mvCell` (`inputmode` / подсказка формата) | `js/views/card.js` (`mvKind`, `edMv*`), `js/schema/render.js` (`dSpecial.mv`) | `verify.py` + probe: добавление/правка/удаление ip/mac/dns/tags/groups сохраняется; ключ `efros-am-ds21` не меняется | разметка может измениться (атрибуты формата) → делать после M16, обновить ожидания smoke |
| **M18** | **`comp: 'segmented'`** (G4): общий `segUI(a, k, o)` (вынести из `kcdUI`), `dSpecial.segmented`, `ed-seg` + обработчик в `events.js`; перевод `os` на `segmented` (**после подтверждения**), `conn.p`, `priv` — опционально | `js/views/card.js`, `js/views/events.js`, `js/schema/render.js`, `js/schema/device-schema.js` (+ `js/schema/validators.js`: `dNorm`/`validateField`) | `verify.py` + карточка: переключение `os` меняет `osb`-бейдж, `#edv`-фокус не теряется | DS: сегмент — контрол **значения**, не текстовая кнопка действия (как в КЦД). `validators.js` в аудите не читался — ветку нормализации проверить до правок |
| **M19** | **`comp: 'chips'`** (G5): `chipsUI`, `ed-chip`, `dSpecial.chips`, модалка; перевод `groups` (`src:'catalog'`) и `tags` (`src:'free'`) | `js/views/card.js`, `js/views/events.js`, `js/schema/render.js`, `js/schema/device-schema.js` (+ `validators.js`) | `verify.py` + probe: чипсы = `a.groups` / `a.tags`, порядок и сохранение после перезагрузки | замена `select`-пикера групп меняет разметку `ov` → обновить ожидания smoke; чипсы только на `.chip` (без новых цветов) |
| **M20** | **Пикер `…`** (G6): новый `js/views/picker.js` + `#pick` в `index.html`, `ed-pick`/`pick-sel`/`pick-q`, поиск; `pick: true` у 8 `ref`-полей; интеграция в `fEdit` и модалку. Делить: **M20a** — каркас панели + пилот (`org`), **M20b** — остальные поля | `js/views/picker.js` (новый), `js/views/card.js`, `js/views/events.js`, `index.html`, `js/schema/render.js`, `js/schema/device-schema.js` | `verify.py` + клик: панель открывается, поиск фильтрует, выбор пишется в `a[k]`, `Esc`/клик вне закрывает | самая крупная; якорная панель, а не центрированная модалка (DS 4.8/4.9); проверить иконку `…` в `js/icons.js`; `<script>` для `picker.js` — после `js/views/card.js` |
| **M21** | **Split-раскладка через схему** (G7): `span`/`cols`, классы `.fc.span2` / `.fgrid.c2`, `full` → алиас `span: 2` | `js/schema/device-schema.js`, `js/schema/render.js`, `js/views/card.js`, `css/views.css` | `verify.py` + визуально: ширина ячеек совпадает с текущей | делать **вместе с M10** (инлайновые `grid-template-columns` → классы), иначе CSS правится дважды |
| **M22** | **Паритет модального окна** (G8) + **M11** (`f.subs`): `dModalField` для `mv` (список), `chips`, `segmented`, `picker`; включить `ips`/`macs`/`dns` в `DEVICE_FORM` (если решено) | `js/schema/render.js`, `js/schema/device-schema.js` | `verify.py` + модалка: все 52 ключа достижимы или явно исключены | `modals.js` не читался — проверить, что значения читаются по `data-f`; объединить с M11, чтобы не править `dModalForm` дважды |
| **M23** | **Документация и правила** (G9): `blueprint/common.md` §1.1 (17 форматов, не 13), §2.2 (каталог контролов), Приложение А (`comp`/`view`/`pick`/`span`; common.md + ov/cfg/rel); `.clinerules` — «новый контрол = значение `comp` + рендерер в `dSpecial`/`DVIEW` + запись в `DEVICE_COMPONENTS` + smoke»; исправить `PROJECT_STATE` §2 (строка про `primitives.js`) | `context/summaries/blueprint/` (common.md + файлы вкладок), `.clinerules`, `context/summaries/PROJECT_STATE.md` | чтение документов | — |

### Порядок и зависимости

```
M16 (реестр comp, без визуальных изменений) + DVIEW.bool
 ├── M17 (mv: kind/fmts из схемы)
 ├── M18 (segmented)   ── требует M16
 ├── M19 (chips)       ── требует M16
 └── M20 (picker …)    ── требует M16; самая крупная — M20a/M20b
M21 (span/cols)        ── в связке с M10
M22 (паритет модалки)  ── после M18–M20 + M11
M23 (docs/правила)     ── сразу после M16
```

## 6. Где размещать новые контролы (F1)

`js/ui/primitives.js` в проекте нет. Порядок скриптов (`index.html:24-54`):
`… → js/views/ui.js → js/views/rel.js → js/views/tablelist.js → js/views/card.js →
js/views/card-tabs.js → …`.

| Вариант | Плюсы | Минусы |
| --- | --- | --- |
| **A. новый `js/ui/controls.js`** после `js/views/card.js`, до `js/views/card-tabs.js` | правило «новый код — в новый файл»; `segUI`/`chipsUI`/`pickBtn` отдельно от ячеек; `PROJECT_STATE` §2 получает достоверную строку | +1 файл и +1 строка в `index.html`; порядок скриптов критичен (проверять `verify.py`) |
| B. дописывать в `js/views/card.js` | 0 новых файлов | `card.js` — уже библиотека ячеек; смешение «ячейка поля» и «общий контрол» |
| C. буквально создать `js/ui/primitives.js` | совпадёт со строкой в `PROJECT_STATE` | вводит в заблуждение: `B`/`chip`/`row`/`tbl` НЕ переносятся (их вызывают все views) → «второй набор примитивов» |

**Рекомендация:** вариант **A** (`js/ui/controls.js`) + правка строки `PROJECT_STATE` §2.

## 7. Соответствие DS v2.2 и концепции (проверка плана)

| Проверка | Результат |
| --- | --- |
| Палитра/токены | новые цвета не требуются: `.seg`/`.sg` уже в `components.css:1313`, чипсы — на `.chip` (`c+'57'` / `c+'21'`) |
| DS п.6 (нет неона/градиентов, ≥11px) | `segmented` и `chips` — контролы **значения** (как КЦД), не текстовые кнопки действий; иконочные кнопки `+`/`×`/`…` — с `data-tip` + `aria-label` |
| Радиусы | карточки 8px / кнопки 6px / чипсы 4px — новых радиусов не вводится |
| Семантика ≤400 px² | `chips` — цвет только текстом/контуром/подложкой 13% |
| DS 4.8 / 4.9 | пикер — якорная панель (не центрированная модалка); в ячейке остаётся одна сущность |
| `blueprint/common.md` (§2.4 / DS 4.10) | раскладка и `span` — классами CSS (M10 + M21), не инлайном |
| `efros-am-ds21`, `DEVICE_SCHEMA_VERSION` | не меняются: правки аддитивные (`comp`-алиасы, `span`, `pick`) |
| roadmap / концепция | противоречий нет: расширение декларативной схемы Device (унификация модели v1) |

## 8. Открытые вопросы (нужны ответы до M18–M22)

| № | Вопрос | Предложение по умолчанию |
| --- | --- | --- |
| 1 | Вводить ли алиасы `iplist`/`maclist` (G1) или оставить `comp: 'mv'` + `kind`/`fmts`? | алиасы как **сахар**: в схеме можно писать `comp: 'iplist'`, внутри — нормализация к `mv` |
| 2 | Переводить ли `os`, `conn.p`, `priv` на `segmented`? | да для `os` (2 варианта); `crit` (5) и `sub` (10) не трогать |
| 3 | `tags` — свободный ввод или чипсы с подсказками? | чипсы с подсказками из уже использованных тегов + свободный ввод (`src: 'free'`) |
| 4 | Пикер `…`: в карточке и модалке или только в карточке? | в обеих (M22), но M20a — только карточка |
| 5 | Нужен ли `span`/`cols`, если `full: true` уже работает? | да — для парных полей и 3-колоночных секций (split-карточка SV) |
| 6 | Расширять ли `DEVICE_FORM` полями `ips`/`macs`/`dns`? | да (M22), формат — список, а не «через запятую» |

## 9. Итог

- **Покрыто схемой и рендерером:** IP/MAC/DNS-списки с `+`/удалить и источником (`mv`), КЦД (`kcd`),
  инлайн-редактирование (все 12 `comp`), switch (`boolCell`), kv-атрибуты, readonly (`ro`),
  частично сегменты (только внутри КЦД) и мультиселект (вкладки + `select`).
- **Не покрыто:** `…`-пикеры (0 %), `comp: 'segmented'` (нет как контрола схемы), `comp: 'chips'` (нет),
  `span`/`cols` (split-раскладка), `DVIEW.bool`, валидация `comp`/`view` при загрузке схемы,
  паритет модального окна (25 из 52 ключей `DEVICE_FORM`).
- **Расхождения в документации:** `js/ui/primitives.js` (файла нет), `DVIEW` — 17 форматов
  (в `blueprint/common.md` (§1.1) — 13).
- **Главный долг по управляемости схемой:** write-путь `mvKind(k)` (хардкод по ключу),
  `fmts` не доходит до рендера, у `comp`-словаря нет реестра и валидации → базовый шаг — **M16**.
