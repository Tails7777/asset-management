# Контекст для генерации вкладки <ВКЛАДКА>

> Шаблон. Заменить `<ВКЛАДКА>`, `<ТАБ>`, `<HASH>`, `<ФУНКЦИЯ_ТЕЛА>`, `<data-act>` и вставить
> указанные фрагменты. Ветка `dev`; ключ `efros-am-ds21` и `DEVICE_SCHEMA_VERSION = 1`
> не менять. Актуально на коммит `<HASH>`.

## 1. Спецификация

[вставить `context/summaries/blueprint/<вкладка>.md` целиком]

Дополнительно (общие правила карточки): `context/summaries/blueprint/common.md`
§2.2 (каталог примитивов), §2.3 (правила раскладки), §2.4 (исключение DS 4.10).

## 2. Справочники (выдержка из `js/constants.js`)

Актуально на коммит `<HASH>`.

| Имя | Назначение |
| --- | --- |
| `C` | палитра статусов/акцентов: `ok`, `warn`, `bad`, `info`, `pur`, `cyan`, `rose`, `orange`, `yellow`, `ind`, `dim` (HEX) |
| `CH` | приглушённые цвета значений в `.kpi` / тексте: `ok`, `warn`, `bad`, `info`, `pur`, `cyan`, `ind`, `slate` |
| `ST` | статусы службы: `running` / `stopped` / `failed` → `{c, l}` |
| `AU` | автозапуск: `enabled` / `disabled` / `masked` / `automatic` / `manual` / `delayed` |
| `SRC` | источник сбора устройства: `agent`, `ssh`, `wmi`, `winrm`, `collector`, `snmp`, `manual` → `{c, l}` |
| `SRC_LIST` | порядок протоколов-источников вкладки «Сбор данных»: `ssh, snmp, wmi, winrm, agent, ipmi, redfish, vmware, ad, collector`; `srcLabel(k)` — подпись с fallback на ключ |
| `CONN_PROTOCOLS` | протоколы подключения: `label`, `port` (по умолчанию, `'—'` = без подключения), `fields` (поля формы настройки), `desc`; у `snmp` — `versions: v2c / v3` |
| `SCHED_TYPES` | типы расписания: `none` («Не задано»), `every` («Каждые N мин»), `daily`, `weekly`, `cron` |
| `WEEKDAYS` | дни недели для `weekly` (индекс = `s.day`): Понедельник … Воскресенье |
| `ATTR_SRC` | источник атрибута (`a.attrs[i].s`): `manual`, `ssh`, `snmp`, `agent`, `collector`, `scanner` |
| `SUBS` / `SUB` / `subOf` | подтипы устройств (хост, сервер, ВМ, гипервизор, АРМ, сетевое оборудование, мобильные, IoT, АСУ ТП …): `{l, i, c}`; `SUB(a)` — подтип записи |
| `KCDL` / `KCDA` | уровни КЦД (`X/L/M/H`) и их порядок для сегментов `kcdUI` / `fm-kcd` |
| `PRIVL` | уровни привилегий учётной записи сбора |
| `RISK_WEIGHTS_DEFAULT` | `{v: 0.45, a: 0.30, e: 0.15, c: 0.10}` — веса формулы риска |
| `RISK_THRESHOLDS_DEFAULT` | `{bad: 8, warn: 6, info: 4}` — пороги цветов шкалы 0–10 |
| `RISK_LABELS` | подписи факторов: `v` Уязвимость, `a` Критичность, `e` Экспозиция, `c` Комплаенс |
| `CONNP` | протоколы автоинвентаризации и порты: `ssh` 22, `snmp` 161, `wmi` 135 |
| `LIFE` | жизненный цикл: `planned`, `active`, `maintenance`, `storage`, `retired` → `{l, c}` |
| `ZONES` | зоны безопасности (от недоверенной к доверенной): `untrust`, `quarantine`, `industrial`, `trust` → `{id, l, s, c}` |
| `SEGMENTS` | сегменты сети и их зона: `dmz`, `perimeter`, `internal`, `core`, `office`, `legacy`, `ot` → `{id, l, z}` |
| `dictKey` | нормализация значения справочника (нижний регистр, без разделителей) |
| `DEVS` (из `js/data/seed.js`) | демо-оборудование сети (вкладка `net`, привязка интерфейсов) |
| `CRIT` / `SEV` (из `js/data/seed.js`) | критичность (`crit`) и важность (`sev`) — `{w, …}` для расчётов и подписей |

Полный текст справочников — `js/constants.js` (подключается после `js/icons.js`, до `js/utils.js`).

---

## 3. Токены DS v2.3 (полный `css/tokens.css`)

```css
:root {
  --bg: #0F111A;            --surface: #141925;        --surface2: #1E2536;
  --overlay: #1C2333;       --input: #0B0D14;          --scrim: rgba(8,11,16,.74);
  --txt: #F1F5F9;           --txt2: #94A3B8;           --label: #64748B;
  --muted: #475569;
  --line: rgba(241,245,249,.08);  --line2: rgba(241,245,249,.15);
  --line3: rgba(241,245,249,.04);
  --line-calm: rgba(241,245,249,.10); --accent-line: rgba(99,102,241,.35);
  --btn: #1E3A8A;           --btn-hi: #26479E;         --btn-soft: rgba(30,58,138,.22);
  --indigo: #6366F1;        --indigo-hi: #818CF8;
  --ok: #10B981;            --warn: #F59E0B;           --bad: #F43F5E;
  --info: #38BDF8;          --purple: #8B5CF6;         --cyan: #22D3EE;
  --rose: #FB7185;          --sev-high: #FB923C;       --sev-medium: #FBBF24;
  --ch-ok: #3F9E7C;         --ch-warn: #C0913C;        --ch-bad: #C25F6B;
  --ch-info: #4E90B4;       --ch-pur: #7C6DAE;         --ch-cyan: #48949E;
  --ch-ind: #6C7BB4;        --ch-slate: #6B7686;
  --link: #7FB0DC;          --link-hi: #A9CDEB;        --link-bg: rgba(127,176,220,.12);
  --r-card: 8px;            --r-btn: 6px;              --r-chip: 4px;
  --gap-col: 14px;          --gap-row: 14px;
  --pad-section: 14px;      --pad-kpi: 10px 12px;
  --font-kpi: 18px;         --font-chip-src: 10px;     --height-chip-src: 18px;
  --shadow: 0 4px 6px -1px rgba(0,0,0,.3),0 2px 4px -1px rgba(0,0,0,.2);
  --sans: 'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
  --mono: 'JetBrains Mono','SF Mono',Consolas,monospace;
  --side: 244px;            --head: 60px;              --cy: 7px; --cx: 9px;
  --dur: .17s;
}
```

Новые цвета — только в `css/tokens.css`; в разметке — `var(--...)`, без HEX.
Радиусы: карточки 8px, кнопки 6px, чипсы 4px.

---

## 4. Модель полей (выдержка из `js/schema/device-schema.js`)

### 4.1 `DEVICE_TABS` (все вкладки, порядок — как в коде)

| k | l | i | sub |
| --- | --- | --- | --- |
| `ov` | Общая информация | `server` | — |
| `cfg` | Конфигурация | `gear` | — |
| `collect` | Сбор данных | `radar` | — |
| `net` | Сети | `net` | — |
| `svc` | Службы и порты | `layers` | — |
| `vuln` | Уязвимости и ПО | `bug` | — |
| `aud` | Аудит соответствия | `shield` | — |
| `rel` | Связи | `link` | — |
| `dup` | Дубликаты | `copy` | — |
| `attrs` | Атрибуты | `tag` | — |

[вставить полный объект `DEVICE_TABS` из `js/schema/device-schema.js`]

### 4.2 `DEVICE_FIELDS` — поля целевой вкладки `<ТАБ>`

[вставить только поля с `tab: '<ТАБ>'`: `k`, `l`, `comp`, `view`, `form`, `tab`, `def`, `opts`,
`auto`/`sys`/`ro`]

### 4.3 `DEVICE_FORM` — группы вкладки `<ТАБ>`

[вставить группы с `tab: '<ТАБ>'`: `{tab, k, l, i, f, ff}`; `f` — состав обзора, `ff` — состав
формы, если отличается; ключ `k` = ключ сворачивания `S.dcol`]

### 4.4 Форма полей (для справки)

`comp`: `text | textarea | num | date | time | select | ref | switch | mv | kcd | kv | ro`;
`view` — формат вывода в карточке (`DVIEW`, `js/schema/render.js`);
`form` — имя поля в форме (`data-f`), `null` — в форме не выводится;
`auto` — собирается сбором (в форме read-only, если заполнено и источник не «вручную»);
`sys` / `ro` — системное и производное (в форме всегда read-only, см. `dRoReason`).

---

## 5. Текущее состояние (если доработка существующей вкладки)

### 5.1 Текущая функция тела вкладки

[вставить текущую `<ФУНКЦИЯ_ТЕЛА>` из `js/views/card-tabs.js` — например `ovTab`, `cfgTab`,
`colTab`, `netTab`, `svcTab`, `vulnTab`, `audTab`, `relTab`, `dupTab`, `attrsTab`;
диспетчер — `cardTabs(T, tab, a, c)`, контекст собирает `cardCtx(a)`]

### 5.2 Текущие обработчики `data-act`

[вставить нужные `case '<data-act>':` из `js/views/events.js` — например `tab`, `dcol`, `mtab`,
`asset-save`, `collect-add`, `collect-edit`, `collect-del`, `collect-src`, `collect-src-all`,
`collect-run`, `conn-field`, `conn-save`, `conn-cancel`, `admin-save`]

### 5.3 Счётчики вкладки (если меняется)

[вставить блок `CNT` из `js/views/assets.js` — `net`, `svc`, `vuln`, `aud`, `dup`, `attrs`,
`collect`]

---

## 6. Прототип (если есть)

[вставить ключевые фрагменты HTML / CSS / JS прототипа (разметка секции, классы раскладки,
структура данных); полный прототип не прикладывать — только то, что порождает разметку]

---

## 7. Ограничения

* Токены DS v2.3 (`css/tokens.css`); новых HEX/радиусов не вводить; в разметке — `var(--...)`.
* `localStorage`-ключ `efros-am-ds21` и `DEVICE_SCHEMA_VERSION = 1` не менять.
* Запреты DS п.6: без `#000`/`#FFF` фона, неона, градиентов на статике, шрифтов < 11px,
  текстовых кнопок действий, подчёркнутых ссылок, иконок в ссылках и ОС-бейджах (`osb`),
  семантики как заливки графиков (семантика — ≤ 400 px²: текст/иконка/контур/подложка 13%).
* Радиусы: карточки 8px, кнопки 6px, чипсы 4px. IP/MAC/UUID/хеши/порты/счётчики — `.mono`.
* Вёрстка полей устройства — только из схемы (`DEVICE_FIELDS` / `DEVICE_FORM`), не дублировать
  в `js/views/*`; подписи и порядок — из схемы.
* Таблицы внутри карточки — `tbl()/tr()`, не `TL(cfg)` (исключение DS 4.10,
  `blueprint/common.md` §2.4). Табличные реестры — только `TL(cfg)` + `tlBar(cfg)`.
* Действия — иконочные `B({...})`, обязательны `data-tip` и `aria-label`; текст кнопки
  действия запрещён.
* `grid-template-columns` и раскладка — классами `css/views.css`, не инлайном в разметке.
* `dFindDuplicates` напрямую не вызывать — брать `c.dup` из `cardCtx(a)`.
* Порядок `<script>`/`<link>` в `index.html` не менять (иначе ломается связывание функций).
* Запись устройств — только через `DeviceRepo`; структуру конверта не менять.
* Не трогать `js/data/seed.js`, `js/state.js`, `js/data/device-repository.js`,
  `js/views/rel.js`, `js/views/tablelist.js`, `css/tokens.css`, `js/views/events.js`
  (обработчики `tab`, `ed*`, `rel`, `sort` уже есть) — если задача не требует прямо.
* Пустое состояние — `empty(title, hint)`, не пустая таблица и не скрытие вкладки.
* Стиль кода: `const`/`let`, шаблонные строки отсутствуют — конкатенация `'...' + x`;
  экранирование пользовательских значений через `H(...)`.

---

## 8. DoD (критерии приёмки)

* [ ] Вкладка `<ТАБ>` рендерится в карточке актива (`#/device/<id>`), тело — отдельная функция
      в `js/views/card-tabs.js`, ветка в `cardTabs(...)`; вкладка есть в `DEVICE_TABS`.
* [ ] Разметка соответствует `blueprint/<вкладка>.md` (состав секций, подписи, порядок,
      счётчики, пустые состояния `empty()`).
* [ ] Поля — из `DEVICE_FIELDS` (никаких новых литералов вёрстки), `comp`/`view`/`form`
      соблюдены; новые поля (если есть) добавлены в `DEVICE_FIELDS` + `DEVICE_FORM`.
* [ ] Использованы только токены DS v2.3 и существующие примитивы (`chip`, `B`, `row`,
      `tbl/tr`, `empty`, `kpiGrid`, `LK`, `relVal`); запреты DS п.6 соблюдены.
* [ ] Действия — иконочные с `data-tip`/`aria-label`, обработчики в `js/views/events.js`
      (новые `data-act` — только при необходимости).
* [ ] `tools/smoke.js` обновлён (пересборка `tools/smoke_gen.py`) под новые проверки.
* [ ] `python tools/verify.py` → `js: bad 0`, `smoke: 116 ok 0 FAIL`, `dom: ok`.
* [ ] `index.html` открывается без ошибок в консоли (F12 → Console).
* [ ] `efros-am-ds21` и `DEVICE_SCHEMA_VERSION = 1` не изменены; порядок скриптов не изменён.
* [ ] Коммит в ветку `dev` по протоколу (`context/WORKFLOW.md`), отчёт с hash и командой отката.
