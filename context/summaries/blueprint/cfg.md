# Вкладка: Конфигурация (`cfg`)

Этот файл — часть спецификации карточки устройства. Общий контекст (DS, примитивы, модель подтипов, точки правок, риски, порядок реализации) — в `common.md`. Ссылки §4.2 сохранены для совместимости с M_TASKS.md / PROJECT_STATE.md.

### 4.2 `cfg` — «Конфигурация»

| Параметр | Значение |
| --- | --- |
| Цель | профиль сбора данных и параметры автоинвентаризации узла |
| Секции | `.al` (инфо: как собирается конфигурация и чем определяется достоверность) → «Профиль сбора данных» (`dForm` по `sec: 'collect'`) → «Сетевые интерфейсы узла» (сводка: сколько интерфейсов у привязанного оборудования, ссылка на вкладку `net`) |
| Поля | 14 из 52 (вся секция `collect`): `col`, `conn.p`, `conn.port`, `conn.acc`, `priv`, `cport`, `agent`, `agentAt`, `wFrom`, `wTo`, `src`, `invAt`, `discoveredAt`, `schemaVersion`. В to-be у этих полей `tab: 'cfg'` (сейчас `tab: 'ov'`), поэтому секция `collect` уходит с обзорной вкладки |
| Примитивы | `dForm` по секции `collect`; `desc([row(…)])` для сводки |
| Счётчик | нет (as-is считал `sw + ports`; после переноса портов и ПО — не нужен) |
| Fallback | `account` (унаследованная УЗ) как значение `conn.acc`; `src` / `seen` |
| Пустое состояние | «Профиль сбора не задан» + подсказка «Укажите узел сбора и протокол подключения» |
| Действия | инлайн-правка полей профиля |
| Чем отличается от as-is | таблицы «Сетевые порты» и «Установленное ПО» **уходят** на вкладки `svc` и `vuln` |

### А.6 Инвентаризация и сбор данных (`sec: 'collect'`, вкладка `ov` → **`cfg`**)

| `k` | Подпись | `comp` | `view` | Модалка | `api` |
| --- | --- | --- | --- | --- | --- |
| `col` | Узел сбора | `ref` (`col`) | `col` | `col` | `collectorId` |
| `conn.p` | Протокол подключения | `select` (`CONNP`) | `connp` | `connp` | `collectProtocol` |
| `conn.port` | Порт подключения | `num` | `mono` | `connport` | `collectPort` |
| `conn.acc` | Учётная запись подключения | `text` | `text` | `account` | `collectAccount` |
| `priv` | Повышение привилегий | `select` (`PRIVL`) | `priv` | `priv` | `privilegeEscalation` |
| `cport` | Порт агента | `num` | `mono` | — | `agentPort` |
| `agent` | Агент | `text` | `text` | — | `agent` |
| `agentAt` | Агент установлен | `date` | `date` | — | `agentInstalledAt` |
| `wFrom` | Окно сканирования: начало | `time` | `mono` | `wFrom` | `scanWindowFrom` |
| `wTo` | Окно сканирования: окончание | `time` | `mono` | `wTo` | `scanWindowTo` |
| `src` | Источник данных | `select` (`SRC`) | `src` | `src` | `DEVICE_PROV.sourceType` → ключ `src` |
| `invAt` | Последняя инвентаризация | `date` | `invAt` | — | `DEVICE_PROV.lastInventoryAt` → ключ `invAt` |
| `discoveredAt` | Обнаружено впервые | `ro` | `datetime` | — | `DEVICE_PROV.discoveredAt` |
| `schemaVersion` | Версия схемы записи | `ro` | `mono` | — | `DEVICE_PROV.schemaVersion` |

