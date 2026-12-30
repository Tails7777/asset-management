# Вкладка: Общая информация (`ov`)

Этот файл — часть спецификации карточки устройства. Общий контекст (DS, примитивы, модель подтипов, точки правок, риски, порядок реализации) — в `common.md`. Ссылки §4.1 сохранены для совместимости с M_TASKS.md / PROJECT_STATE.md.

### 4.1 `ov` — «Общая информация»

| Параметр | Значение |
| --- | --- |
| Цель | идентификация, классификация, владение, жизненный цикл, сбор данных |
| Секции (схема, `tab: 'ov'`) | `ident` → «Идентификация и классификация»; `lifecycle` → «Жизненный цикл и атрибуты» (только поле `lifecycle`; `attrs` уходит на вкладку `attrs`); `owner` → «Организация-владелец, группы и теги»; `net` → «Сетевая идентификация». Секция `collect` на этой вкладке **не выводится** — её поля живут на вкладке `cfg` (§4.2) |
| Поля | 27 из 52: `ident` 13 + `lifecycle` 1 + `owner` 10 + `net` 3; применимость по `f.subs` |
| Примитивы | `dForm('ov', a)` → `.sect` + `fgrid(dCell…)`; `fcell` / `boolCell` / `mvCell` / `kcdCell` |
| KPI-полоса | 4 плитки: «Критических CVE» (CVSS ≥ 9), «Провалено проверок», «Служб запущено» (`running / всего`), «Нарушений» |
| Счётчик | нет |
| Fallback к legacy-полям | `host` (узел), `ip` (первый из `ips`), `os` / `osn` (платформа), `crit`, `own` + `unit` (подразделение текстом), `src`, `seen`, `edr`, `unit`, `account` |
| Пустое состояние | не требуется: ячейка без значения показывает `<span class="nonev">не задано</span>` |
| Действия | инлайн-редактирование по клику на ячейку (`data-act="ed"`), переключатели `ed-bool`, мультизначные — `ed-mv*`, КЦД — `ed-kcd` |
| Чем отличается от as-is | `attrs` (kv-редактор) уходит на отдельную вкладку `attrs`; раскладка — классами CSS вместо инлайновых `grid-template-columns` |

### А.1 Идентификация (`sec: 'ident'`, вкладка `ov`)

| `k` | Подпись | Раздел | `comp` | `view` | Модалка | `api` |
| --- | --- | --- | --- | --- | --- | --- |
| `host` | Имя узла | `ident` | `text` | `host` | `host` | `hostname` |
| `fqdn` | FQDN | `ident` | `text` | `text` | — | `fqdn` |
| `domain` | Домен | `ident` | `text` | `text` | — | `domain` |
| `sub` | Тип устройства | `ident` | `select` (`SUBS`) | `sub` | `sub` | `subtype` |
| `crit` | Критичность | `ident` | `select` (`CRIT`) | `crit` | `crit` | `criticality` |
| `os` | Платформа | `ident` | `select` (Linux/Windows) | `os` | `os` | `platform` |
| `osn` | Версия ОС | `ident` | `text` | `text` | `osn` | `osVersion` |
| `own` | Владелец | `ident` | `text` | `text` | `own` | `owner` |
| `hostOwn` | Владелец хоста | `ident` | `text` | `text` | — | `hostOwner` |
| `role` | Роль устройства | `ident` | `text` | `text` | — | `role` |
| `strategic` | Стратегическое устройство | `ident` | `switch` | `bool` | — | `strategic` |
| `internet` | Доступ из интернета | `ident` | `switch` | `bool` | — | `internetFacing` |
| `desc` | Описание | `ident` | `textarea` | `text` | — | `description` |

### А.2 Жизненный цикл (`sec: 'lifecycle'`)

| `k` | Подпись | Вкладка | `comp` | `view` | Модалка | `api` |
| --- | --- | --- | --- | --- | --- | --- |
| `lifecycle` | Жизненный цикл | `ov` | `select` (`LIFE`) | `life` | `lifecycle` | `lifecycle` |
| `attrs` | Атрибуты | `ov` → **`attrs`** | `kv` | `kv` | — | `attributes` |

### А.3 Владение (`sec: 'owner'`, вкладка `ov`)

| `k` | Подпись | `comp` | `view` | Модалка | `api` |
| --- | --- | --- | --- | --- | --- |
| `org` | Организация | `ref` (`org`) | `org` | `org` | `organizationId` |
| `ou` | Подразделение-владелец | `ref` (`unit`) | `ou` | `ou` | `unitId` |
| `groups` | Группы | `mv` (`group`) | `mv` | — | `groupIds` |
| `tags` | Теги | `mv` (`tag`) | `mv` | `tags` | `tags` |
| `invno` | Инвентарный номер | `text` | `mono` | — | `inventoryNumber` |
| `loc` | Расположение | `text` | `text` | — | `location` |
| `room` | Помещение | `text` | `text` | — | `room` |
| `contract` | Контракт на поддержку | `text` | `text` | — | `supportContract` |
| `suppEnd` | Окончание поддержки | `date` | `date` | — | `supportEndsAt` |
| `kcd` | КЦД · конструктор определения критичности | `kcd` | `kcd` | `kcd` | `kcd` |

### А.4 Сетевая идентификация (`sec: 'net'`, вкладка `ov`)

| `k` | Подпись | `comp` | `view` | Формат | Модалка | `api` |
| --- | --- | --- | --- | --- | --- | --- |
| `ips` | IP-адреса | `mv` (`val`) | `mv` | `fmts: 'ip'` | — | `ipAddresses` |
| `macs` | MAC-адреса | `mv` (`val`) | `mv` | `fmts: 'mac'` | — | `macAddresses` |
| `dns` | DNS-имена | `mv` (`val`) | `mv` | `fmts: 'dns'` | — | `dnsNames` |

