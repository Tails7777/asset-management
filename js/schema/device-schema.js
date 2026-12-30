/* ===== Efros AM · схема сущности Device (декларативная, версионируемая) =====
   Единственный источник правды о полях устройства: ключ записи (k), подпись, раздел,
   вкладка карточки, компонент ввода (comp), формат вывода (view), обязательность (req),
   формат значения (rx / fmts), справочник (opts), применимость по подтипу (subs),
   имя поля в API (api). Схема не зависит от состояния: opts — ленивые функции.
   Потребители: js/schema/validators.js (нормализация и проверки),
   js/schema/render.js (карточка и модальное окно), js/data/device-repository.js (хранение). */

/* Версия схемы записи устройства (пишется в каждую запись как schemaVersion) */
const DEVICE_SCHEMA_VERSION = 1;

/* Происхождение записи: имена полей модели API → фактические ключи хранилища
   (ключи src/seen/invAt не переименовываются: их читают реестр, экспорт и карточка) */
const DEVICE_PROV = {
    sourceType: 'src',
    lastSeen: 'seen',
    lastInventoryAt: 'invAt',
    discoveredAt: 'discoveredAt',
    schemaVersion: 'schemaVersion'
};

/* Подтипы устройства — разновидности из справочника SUBS (общий раздел «Устройства») */
const dSubtypes = () => Object.keys(SUBS);

/* Справочник платформ ОС (M12.16): платформа + версия — строки списка ОС узла (oses,
   поле модели operatingSystems). Платформы те же, что в select поля os */
const OS_LIST = [['linux', 'Linux'], ['windows', 'Windows']];
/* Подпись строки списка ОС: «платформа · версия» (пустые части отбрасываются,
   платформа вне справочника выводится как есть) */
function osLabel(v) {
    const o = v && typeof v === 'object' ? v : {}
      , p = String(o.platform == null ? '' : o.platform).trim()
      , n = String(o.version == null ? '' : o.version).trim()
      , pl = (OS_LIST.filter(x => x[0] === p)[0] || ['', p])[1];
    return [pl, n].filter(Boolean).join(' · ')
}

/* Разделы карточки: ключ, подпись, иконка, вкладка карточки */
const DEVICE_SECTIONS = [{
    k: 'ident',
    l: 'Идентификация и классификация',
    i: 'server',
    tab: 'ov'
}, {
    k: 'lifecycle',
    l: 'Жизненный цикл и атрибуты',
    i: 'hist',
    tab: 'ov'
}, {
    k: 'owner',
    l: 'Организация-владелец, группы и теги',
    i: 'org',
    tab: 'ov'
}, {
    k: 'net',
    l: 'Сетевая идентификация',
    i: 'net',
    tab: 'ov'
}, {
    k: 'collect',
    l: 'Инвентаризация и сбор данных',
    i: 'radar',
    tab: 'cfg'
}, {
    k: 'rel',
    l: 'Связи и положение в модели КИИ',
    i: 'link',
    tab: 'rel'
}];

/* Вкладки карточки устройства: sub — подтипы, для которых вкладка применима */
const DEVICE_TABS = [{
    k: 'ov',
    l: 'Общая информация',
    i: 'server'
}, {
    k: 'cfg',
    l: 'Конфигурация',
    i: 'gear'
}, {
    /* M12.14b: вкладка «Сбор данных» — источники сбора узла (SSH / SNMP / Агент /
       Коллектор / Ручной ввод) и запуск сбора; поля профиля сбора (tab: 'cfg')
       формой на этой вкладке не выводятся, счётчика нет.
       M12.19: вкладка же — вкладка ФОРМЫ: здесь правится группа collect DEVICE_FORM
       (профиль сбора и «Параметры подключения»: conn.p / conn.port / conn.acc) */
    k: 'collect',
    l: 'Сбор данных',
    i: 'radar'
}, {
    k: 'net',
    l: 'Сети',
    i: 'net'
}, {
    k: 'svc',
    l: 'Службы и порты',
    i: 'layers'
}, {
    k: 'vuln',
    l: 'Уязвимости и ПО',
    i: 'bug'
}, {
    k: 'aud',
    l: 'Аудит соответствия',
    i: 'shield'
}, {
    k: 'rel',
    l: 'Связи',
    i: 'link'
}, {
    k: 'dup',
    l: 'Дубликаты',
    i: 'copy'
}, {
    k: 'attrs',
    l: 'Атрибуты',
    i: 'tag'
}];

/* Состав формы модального окна устройства (M10.1/M11): группы вкладок формы.
   tab — вкладка формы (ov — «Общая информация», cfg/rel — вкладки карточки);
   k — ключ группы (для сплит-раскладки ov: info — левая колонка, sys + collect — правая);
   l — подпись группы, i — иконка заголовка, f — поля (ссылки на k из DEVICE_FIELDS).
   В форме выводятся только поля этих групп и поля с f.form из вкладок DEVICE_TABS.
   M12.3: левая колонка — без role/hostOwn/strategic/suppEnd (в модели поля остались),
   «Системные настройки» — мультисписки FQDN / домен / IP / MAC / DNS (скаляры ip,
   fqdn, domain в обзоре не выводятся: они производные от первых строк списков).
   M12.10: группа info — ровно 11 полей обзора (sub, crit, desc, org, ou, own, groups,
   tags, internet, invno, kcd); lifecycle/loc/room/contract вынесены в отдельную
   ov-группу legacy — в обзоре её нет (ovTab берёт только info/sys/collect), в форме
   правки она выводится (dModalTabHTML рендерит все ov-группы кроме info). Поля
   остаются в модели (DEVICE_FIELDS), миграции и нормализации.
   M12.13: «Владелец» (own) скрыт из UI — ровно 10 полей обзора (sub, crit, desc,
   org, ou, groups, tags, internet, invno, kcd); поле остаётся в модели (DEVICE_FIELDS),
   миграции и нормализации, чтобы не терять legacy-данные.
   M12.15: состав секций обзора — по макету «Общая информация»: левая колонка —
   info + os («Операционная система», поля os/osn перенесены из sys), центр — sys,
   правая — ovSide + collect. Ключи групп (k) — они же ключи сворачивания S.dcol.
   M12.16: новые поля модели — список ОС (oses в группе os), техпараметры
   (группа tech — центр, под sys: cpus, ramGb, hdds, diskGb), источники СЗИ
   (группа sec — правая колонка, её строки рендерит ovSide: av, siem, scanner),
   признак наследования критичности (inheritCrit — в info) и имена хостов
   (hostnames — в sys). Группа sec в форме правки заменяется ovSide, при создании
   (edit: false) выводится панелью во второй колонке.
   M12.17: ff — состав полей группы в ФОРМЕ (если отличается от f — состава обзора):
   info — КЦД и наследование критичности выводятся внутри строки критичности
   (dModalCritRow, js/schema/render.js), а не отдельными ячейками; os — в форме
   правится только список ОС (oses — источник правды), скаляры os/osn производные
   (dNorm) и остаются в просмотре; collect — в форме 14 полей (добавлено
   «Обнаружено впервые», discoveredAt).
   M12.18: состав полей обзора = состав формы (ff || f) — просмотр это зеркало формы
   только для чтения; группа legacy убрана, добавлена группа rel (панель под «ОС»).
   M12.19: «Сбор данных» в обзоре — список источников сбора (ovCollect, только чтение),
   профиль сбора и «Параметры подключения» правятся на вкладке «Сбор данных»
   (tab: 'collect' — группа collect DEVICE_FORM); наследование критичности
   (inheritCrit) — отдельный переключатель в info (ff), не в строке критичности. */
const DEVICE_FORM = [{
    tab: 'ov',
    k: 'info',
    l: 'Информация об активе',
    i: 'server',
    f: ['sub', 'crit', 'desc', 'org', 'ou', 'groups', 'tags', 'internet', 'invno', 'kcd', 'inheritCrit'],
    ff: ['sub', 'crit', 'inheritCrit', 'desc', 'org', 'ou', 'groups', 'tags', 'internet', 'invno']
}, {
    /* M12.15: «Операционная система» — отдельная секция левой колонки обзора;
       M12.16: к платформе и версии добавлен список ОС (oses) */
    tab: 'ov',
    k: 'os',
    l: 'Операционная система',
    i: 'term',
    f: ['os', 'osn', 'oses'],
    ff: ['oses']
}, {
    /* M12.18: «Связи и положение в модели КИИ» — сворачиваемая панель левой колонки обзора
       и формы (под «Операционной системой»); поля вкладки rel (bp/ok/is/net/dev), которые
       раньше выводились блоком под сплитом формы. Вкладка «Связи» карточки остаётся.
       Группа legacy (размещение и поддержка: lifecycle/loc/room/contract) из формы убрана —
       поля остаются в модели (DEVICE_FIELDS, миграция, валидация), в UI не выводятся */
    tab: 'ov',
    k: 'rel',
    l: 'Связи и положение в модели КИИ',
    i: 'link',
    f: ['bp', 'ok', 'is', 'net', 'dev']
}, {
    tab: 'ov',
    k: 'sys',
    l: 'Системные настройки',
    i: 'net',
    f: ['seen', 'host', 'hostnames', 'fqdns', 'domains', 'ips', 'macs', 'dns']
}, {
    /* M12.16: технические параметры узла — центр колонки обзора, под «Системными настройками».
       M12.24 (тех): процессоры и диски — составные значения (модель + размер), суммы — производные
       поля ramGb / diskGb (sys, read-only); порядок: RAM слева, диски справа, ниже процессоры, ниже диски */
    tab: 'ov',
    k: 'tech',
    l: 'Технические параметры',
    i: 'cpu',
    f: ['ramGb', 'diskGb', 'cpus', 'hdds']
}, {
    /* M12.19: профиль сбора и «Параметры подключения» — вкладка «Сбор данных» формы
       (tab: 'collect'): в «Общей информации» секция «Сбор данных» выводит только список
       источников сбора (ovCollect, просмотр); раздела «Технические параметры» это не
       касается — conn.* остаётся полями профиля сбора, не железом */
    tab: 'collect',
    k: 'collect',
    l: 'Сбор данных',
    i: 'radar',
    f: ['src', 'invAt', 'col', 'conn.p', 'conn.port', 'conn.acc', 'priv', 'agent', 'cport', 'agentAt', 'wFrom', 'wTo', 'edr', 'av', 'siem', 'scanner'],
    ff: ['src', 'col', 'invAt', 'discoveredAt', 'conn.p', 'conn.port', 'conn.acc', 'priv', 'agent', 'cport', 'agentAt', 'wFrom', 'wTo', 'edr', 'av', 'siem', 'scanner']
}];


/* Поля сущности Device. Каждое поле — атрибут записи реестра:
   comp: text | textarea | num | date | time | select | ref | switch | mv | kcd | kv | ro
   view: формат вывода значения в карточке (реестр рендеров DVIEW)
   form: имя поля в модальном окне (data-f), null — в модальном окне не выводится
   auto: значение собирается сбором (агент, сканер, коллектор): в форме read-only,
         если заполнено и источник (src) не «вручную» (js/schema/render.js, dRoReason)
   sys/ro: системное и производное поле — в форме всегда read-only */
const DEVICE_FIELDS = [
    /* --- Идентификация и классификация --- */
    {
        k: 'host',
        l: 'Имя узла',
        sec: 'ident',
        tab: 'ov',
        comp: 'text',
        view: 'host',
        form: 'host',
        req: true,
        uniq: 'host',
        mono: true,
        auto: true,
        tip: 'Сетевое имя устройства в реестре',
        api: 'hostname'
    }, {
        k: 'fqdn',
        l: 'FQDN',
        sec: 'ident',
        tab: null,
        comp: 'text',
        view: 'text',
        form: 'fqdn',
        auto: true,
        req: true,
        api: 'fqdn'
    }, {
        k: 'domain',
        l: 'Домен',
        sec: 'ident',
        tab: null,
        comp: 'text',
        view: 'text',
        form: 'domain',
        auto: true,
        api: 'domain'
    }, {
        /* M12.3: FQDN и домены — настоящие списки [{v, s}] (как ips/macs/dns).
           Скалярные fqdn/domain — производные: первое значение списка (dNorm) */
        k: 'fqdns',
        l: 'FQDN',
        sec: 'ident',
        tab: 'ov',
        comp: 'mv',
        kind: 'val',
        fmts: 'fqdn',
        auto: true,
        view: 'mv',
        ph: 'host.corp.local',
        tip: 'Полные доменные имена узла: строка — значение и источник. Первое значение — основное (поле FQDN)',
        api: 'fqdns'
    }, {
        k: 'domains',
        l: 'Домены',
        sec: 'ident',
        tab: 'ov',
        comp: 'mv',
        kind: 'val',
        fmts: 'domain',
        auto: true,
        view: 'mv',
        ph: 'corp.local',
        tip: 'Домены (зоны) узла: строка — значение и источник. Первое значение — основной домен',
        api: 'domains'
    }, {
        k: 'sub',
        l: 'Тип устройства',
        sec: 'ident',
        tab: 'ov',
        comp: 'select',
        view: 'sub',
        form: 'sub',
        req: true,
        def: 'server',
        opts: () => Object.keys(SUBS).map(k => [k, SUBS[k].l]),
        api: 'subtype'
    }, {
        k: 'crit',
        l: 'Критичность',
        sec: 'ident',
        tab: 'ov',
        comp: 'select',
        view: 'crit',
        form: 'crit',
        req: true,
        def: 'medium',
        opts: () => Object.keys(CRIT).map(k => [k, CRIT[k].l]),
        api: 'criticality'
    },

    {
        k: 'os',
        l: 'Платформа',
        sec: 'ident',
        tab: 'ov',
        comp: 'select',
        view: 'os',
        form: 'os',
        auto: true,
        def: 'linux',
        opts: () => OS_LIST,
        api: 'platform'
    }, {
        k: 'osn',
        l: 'Версия ОС',
        sec: 'ident',
        tab: 'ov',
        comp: 'text',
        view: 'text',
        form: 'osn',
        auto: true,
        api: 'osVersion'
    }, {
        /* M12.16: список ОС узла — [{v: {platform, version}, s}] (вид списка — kind: 'os').
           Скаляры os/osn — производные от первой строки (dNorm, mvSync); платформа
           строки — из справочника OS_LIST, версия — свободный текст */
        k: 'oses',
        l: 'Операционные системы',
        sec: 'ident',
        tab: 'ov',
        comp: 'mv',
        kind: 'os',
        auto: true,
        view: 'mv',
        tip: 'Установленные операционные системы узла: платформа, версия и источник. Первая строка — основная (поля «Платформа» и «Версия ОС»)',
        api: 'operatingSystems'
    }, {
        k: 'own',
        l: 'Владелец',
        sec: 'ident',
        tab: 'ov',
        comp: 'text',
        view: 'text',
        form: 'own',
        api: 'owner'
    }, {
        k: 'hostOwn',
        l: 'Владелец хоста',
        sec: 'ident',
        tab: 'ov',
        comp: 'text',
        view: 'text',
        form: 'hostOwn',
        api: 'hostOwner'
    }, {
        k: 'role',
        l: 'Роль устройства',
        sec: 'ident',
        tab: 'ov',
        comp: 'text',
        view: 'text',
        form: 'role',
        api: 'role'
    }, {
        k: 'strategic',
        l: 'Стратегическое устройство',
        sec: 'ident',
        tab: 'ov',
        comp: 'switch',
        view: 'bool',
        tip: 'Устройство критично для достижения целей организации',
        api: 'strategic'
    }, {
        k: 'internet',
        l: 'Доступ из интернета',
        sec: 'ident',
        tab: 'ov',
        comp: 'switch',
        view: 'bool',
        tip: 'Устройство опубликовано во внешнем периметре',
        api: 'internetFacing'
    }, {
        /* M12.16: критичность узла наследуется от объекта КИИ / информационной системы */
        k: 'inheritCrit',
        l: 'Наследовать критичность',
        sec: 'ident',
        tab: 'ov',
        comp: 'switch',
        view: 'bool',
        tip: 'Критичность устройства наследуется от объекта КИИ или информационной системы',
        api: 'inheritCriticality'
    }, {
        k: 'desc',
        l: 'Описание',
        sec: 'ident',
        tab: 'ov',
        comp: 'textarea',
        view: 'text',
        full: true,
        form: 'desc',
        api: 'description'
    },

    /* --- Жизненный цикл и атрибуты --- */
    {
        k: 'lifecycle',
        l: 'Жизненный цикл',
        sec: 'lifecycle',
        tab: 'ov',
        comp: 'select',
        view: 'life',
        form: 'lifecycle',
        req: true,
        opts: () => Object.keys(LIFE).map(k => [k, LIFE[k].l]),
        def: 'active',
        tip: 'Стадия эксплуатации: планирование, эксплуатация, обслуживание, склад, вывод',
        api: 'lifecycle'
    }, {
        k: 'attrs',
        l: 'Атрибуты',
        sec: 'lifecycle',
        tab: 'attrs',
        comp: 'kv',
        view: 'kv',
        full: true,
        tip: 'Произвольные пары «ключ — значение»: инвентарные и договорные признаки',
        api: 'attributes'
    },

    /* --- Организация-владелец, группы и теги --- */
    {
        k: 'org',
        l: 'Организация',
        sec: 'owner',
        tab: 'ov',
        comp: 'ref',
        kind: 'org',
        view: 'org',
        form: 'org',
        empty: 'Не указана',
        opts: () => S.orgs.filter(x => (x.t || 'org') === 'org').map(x => [x.id, x.n]),
        api: 'organizationId'
    }, {
        k: 'ou',
        l: 'Подразделение-владелец',
        sec: 'owner',
        tab: 'ov',
        comp: 'ref',
        kind: 'unit',
        view: 'ou',
        form: 'ou',
        empty: 'Не указано',
        opts: a => orgKids(a.org).map(x => [x.id, x.n]),
        tip: 'Владелец выбирается только из дочерних подразделений организации',
        api: 'unitId'
    }, {
        k: 'groups',
        l: 'Группы',
        sec: 'owner',
        tab: 'ov',
        comp: 'mv',
        kind: 'group',
        view: 'mv',
        tip: 'Логические группы устройств с общим контуром контроля',
        api: 'groupIds'
    }, {
        k: 'tags',
        l: 'Теги',
        sec: 'owner',
        tab: 'ov',
        comp: 'mv',
        kind: 'tag',
        view: 'mv',
        form: 'tags',
        ph: 'Например: ПРОД',
        tip: 'Свободные метки для быстрых выборок в реестре',
        api: 'tags'
    }, {
        k: 'invno',
        l: 'Инвентарный номер',
        sec: 'owner',
        tab: 'ov',
        comp: 'text',
        view: 'mono',
        mono: true,
        form: 'invno',
        api: 'inventoryNumber'
    }, {
        k: 'loc',
        l: 'Расположение',
        sec: 'owner',
        tab: 'ov',
        comp: 'text',
        view: 'text',
        form: 'loc',
        api: 'location'
    },

    {
        k: 'room',
        l: 'Помещение',
        sec: 'owner',
        tab: 'ov',
        comp: 'text',
        view: 'text',
        form: 'room',
        api: 'room'
    }, {
        k: 'contract',
        l: 'Контракт на поддержку',
        sec: 'owner',
        tab: 'ov',
        comp: 'text',
        view: 'text',
        form: 'contract',
        api: 'supportContract'
    }, {
        k: 'suppEnd',
        l: 'Окончание поддержки',
        sec: 'owner',
        tab: 'ov',
        comp: 'date',
        view: 'date',
        form: 'suppEnd',
        api: 'supportEndsAt'
    }, {
        k: 'kcd',
        l: 'КЦД · конструктор определения критичности',
        sec: 'owner',
        tab: 'ov',
        comp: 'kcd',
        view: 'kcd',
        full: true,
        form: 'kcd',
        tip: 'КЦД: требования к конфиденциальности (CR), целостности (IR) и доступности (AR)',
        api: 'kcd'
    },
    /* --- Сетевая идентификация --- */
    {
        k: 'ips',
        l: 'IP-адреса',
        sec: 'net',
        tab: 'ov',
        comp: 'mv',
        kind: 'val',
        fmts: 'ip',
        auto: true,
        view: 'mv',
        ph: '10.24.8.115',
        tip: 'Вкладка слева — значение, справа источник: сканирование, DHCP, агент, вручную',
        api: 'ipAddresses'
    }, {
        k: 'macs',
        l: 'MAC-адреса',
        sec: 'net',
        tab: 'ov',
        comp: 'mv',
        kind: 'val',
        fmts: 'mac',
        auto: true,
        view: 'mv',
        ph: '00:1B:44:11:3A:B7',
        tip: 'Вкладка слева — значение, справа источник',
        api: 'macAddresses'
    }, {
        k: 'dns',
        l: 'DNS-имена',
        sec: 'net',
        tab: 'ov',
        comp: 'mv',
        kind: 'val',
        fmts: 'dns',
        auto: true,
        view: 'mv',
        ph: 'host.corp.local',
        tip: 'Вкладка слева — значение, справа источник',
        api: 'dnsNames'
    }, {
        /* M12.16: имена хостов узла — список [{v, s}], формат — доменное имя (fmts: dns) */
        k: 'hostnames',
        l: 'Имена хостов',
        sec: 'net',
        tab: 'ov',
        comp: 'mv',
        kind: 'val',
        fmts: 'dns',
        auto: true,
        view: 'mv',
        ph: 'host.corp.local',
        tip: 'Имена узла в сетях и доменах: строка — значение и источник',
        api: 'hostnames'
    },

    /* --- Технические параметры узла (M12.16; группа tech обзора) --- */
    {
        k: 'cpus',
        l: 'Процессоры',
        sec: 'collect',
        tab: 'ov',
        comp: 'mv',
        kind: 'cpu',
        auto: true,
        view: 'mv',
        full: true,
        ph: 'Intel Xeon Silver 4314',
        tip: 'Процессоры узла: модель и объём её оперативной памяти (ГБ); сумма — поле «Оперативная память»',
        api: 'cpus'
    }, {
        k: 'ramGb',
        l: 'Оперативная память, ГБ',
        sec: 'collect',
        tab: 'ov',
        comp: 'num',
        view: 'mono',
        auto: true,
        mono: true,
        sys: true,
        ro: true,
        min: 1,
        max: 1024,
        tip: 'Суммарный объём оперативной памяти (сумма по процессорам)',
        api: 'ramGb'
    }, {
        k: 'hdds',
        l: 'Диски',
        sec: 'collect',
        tab: 'ov',
        comp: 'mv',
        kind: 'disk',
        auto: true,
        view: 'mv',
        full: true,
        ph: 'Samsung PM9A3 1.92 ТБ',
        tip: 'Накопители узла: модель и объём (ГБ); сумма — поле «Объём дисков»',
        api: 'storageDevices'
    }, {
        k: 'diskGb',
        l: 'Объём дисков, ГБ',
        sec: 'collect',
        tab: 'ov',
        comp: 'num',
        view: 'mono',
        auto: true,
        mono: true,
        sys: true,
        ro: true,
        min: 1,
        max: 65535,
        tip: 'Суммарный объём накопителей (сумма по дискам)',
        api: 'diskGb'
    },

    /* --- Связи и положение в модели КИИ (вкладка «Связи», форма модального окна) --- */
    {
        k: 'bp',
        l: 'Бизнес-процесс',
        sec: 'rel',
        tab: 'rel',
        comp: 'ref',
        kind: 'bp',
        view: 'ref',
        form: 'bp',
        req: true,
        def: 'bp1',
        opts: () => BPS.map(b => [b.id, b.n]),
        api: 'businessProcessId'
    }, {
        k: 'ok',
        l: 'Объект КИИ',
        sec: 'rel',
        tab: 'rel',
        comp: 'ref',
        kind: 'ok',
        view: 'ref',
        form: 'ok',
        req: true,
        def: 'ok1',
        opts: () => OKS.map(o => [o.id, o.n + ' · КЗ ' + o.cat]),
        api: 'criticalInfrastructureObjectId'
    }, {
        k: 'is',
        l: 'Информационная система',
        sec: 'rel',
        tab: 'rel',
        comp: 'ref',
        kind: 'is',
        view: 'ref',
        form: 'is',
        req: true,
        def: 'is1',
        opts: () => ISS.map(i => [i.id, i.n]),
        api: 'informationSystemId'
    }, {
        k: 'net',
        l: 'Сеть',
        sec: 'rel',
        tab: 'rel',
        comp: 'ref',
        kind: 'net',
        view: 'ref',
        form: 'net',
        req: true,
        def: 'n1',
        opts: () => NETS.map(n => [n.id, n.n + ' · ' + n.cidr]),
        api: 'networkId'
    }, {
        k: 'dev',
        l: 'Сетевое оборудование',
        sec: 'rel',
        tab: 'rel',
        comp: 'ref',
        kind: 'dev',
        view: 'ref',
        form: 'dev',
        empty: 'Не привязано',
        opts: () => DEVS.map(d => [d.id, d.n + ' · ' + d.role]),
        api: 'networkDeviceId'
    }, {
        /* Набор сетей узла (мультихоум, M8.1): хранится в a.nets, нормализуется в dNorm
           (нет a.nets → [a.net]; оба → объединение). UI-поля пока нет — tab: null,
           поэтому поле не выводится ни в одной вкладке; редактирование набора сетей —
           после M16–M23 (чипсы). Первичная сеть — поле `net` */
        k: 'nets',
        l: 'Сети устройства',
        sec: 'rel',
        tab: null,
        comp: 'mv',
        kind: 'net',
        view: 'mv',
        tip: 'Набор сетей узла: первичная (поле «Сеть»), сети интерфейсов и обслуживаемые сети',
        api: 'networkIds'
    },
    /* --- Инвентаризация и сбор данных --- */
    {
        k: 'col',
        l: 'Узел сбора',
        sec: 'collect',
        tab: 'cfg',
        comp: 'ref',
        kind: 'col',
        view: 'col',
        form: 'col',
        empty: 'Не назначен',
        opts: () => COLS.map(c => [c.id, c.n + ' · ' + c.ip]),
        api: 'collectorId'
    }, {
        k: 'conn.p',
        l: 'Протокол подключения',
        sec: 'collect',
        tab: 'cfg',
        comp: 'select',
        view: 'connp',
        form: 'connp',
        opts: () => Object.keys(CONNP).map(k => [k, CONNP[k].l]),
        def: 'ssh',
        api: 'collectProtocol'
    }, {
        k: 'conn.port',
        l: 'Порт подключения',
        sec: 'collect',
        tab: 'cfg',
        comp: 'num',
        view: 'mono',
        form: 'connport',
        mono: true,
        req: true,
        min: 1,
        max: 65535,
        def: 22,
        api: 'collectPort'
    }, {
        k: 'conn.acc',
        l: 'Учётная запись подключения',
        sec: 'collect',
        tab: 'cfg',
        comp: 'text',
        view: 'text',
        form: 'account',
        api: 'collectAccount'
    },

    {
        k: 'priv',
        l: 'Повышение привилегий',
        sec: 'collect',
        tab: 'cfg',
        comp: 'select',
        view: 'priv',
        form: 'priv',
        empty: 'Не требуется',
        opts: () => Object.keys(PRIVL).map(k => [k, PRIVL[k].l]),
        api: 'privilegeEscalation'
    }, {
        k: 'cport',
        l: 'Порт агента',
        sec: 'collect',
        tab: 'cfg',
        comp: 'num',
        view: 'mono',
        mono: true,
        min: 1,
        max: 65535,
        form: 'cport',
        auto: true,
        api: 'agentPort'
    }, {
        k: 'agent',
        l: 'Агент',
        sec: 'collect',
        tab: 'cfg',
        comp: 'text',
        view: 'text',
        form: 'agent',
        auto: true,
        api: 'agent'
    }, {
        k: 'agentAt',
        l: 'Агент установлен',
        sec: 'collect',
        tab: 'cfg',
        comp: 'date',
        view: 'date',
        sys: true,
        ro: true,
        api: 'agentInstalledAt'
    }, {
        k: 'wFrom',
        l: 'Окно сканирования: начало',
        sec: 'collect',
        tab: 'cfg',
        comp: 'time',
        view: 'mono',
        form: 'wFrom',
        mono: true,
        def: '00:00',
        api: 'scanWindowFrom'
    }, {
        k: 'wTo',
        l: 'Окно сканирования: окончание',
        sec: 'collect',
        tab: 'cfg',
        comp: 'time',
        view: 'mono',
        form: 'wTo',
        mono: true,
        def: '06:00',
        api: 'scanWindowTo'
    }, {
        k: 'src',
        l: 'Источник данных',
        sec: 'collect',
        tab: 'cfg',
        comp: 'select',
        view: 'src',
        form: 'src',
        req: true,
        def: 'agent',
        opts: () => Object.keys(SRC).map(k => [k, SRC[k].l]),
        api: DEVICE_PROV.sourceType
    }, {
        k: 'invAt',
        l: 'Последняя инвентаризация',
        sec: 'collect',
        tab: 'cfg',
        comp: 'date',
        view: 'invAt',
        sys: true,
        ro: true,
        api: DEVICE_PROV.lastInventoryAt
    }, {
        k: 'discoveredAt',
        l: 'Обнаружено впервые',
        sec: 'collect',
        tab: 'cfg',
        comp: 'ro',
        view: 'datetime',
        sys: true,
        ro: true,
        api: DEVICE_PROV.discoveredAt
    }, {
        k: 'schemaVersion',
        l: 'Версия схемы записи',
        sec: 'collect',
        tab: 'cfg',
        comp: 'ro',
        view: 'mono',
        mono: true,
        sys: true,
        ro: true,
        api: DEVICE_PROV.schemaVersion
    },

    /* --- Поля, не выводимые в карточке (модальное окно, служебные, унаследованные) --- */
    {
        k: 'ip',
        l: 'Основной IP-адрес',
        sec: 'net',
        tab: null,
        comp: 'text',
        view: 'text',
        form: 'ip',
        auto: true,
        req: true,
        rx: 'ipv4',
        ph: '10.10.5.30',
        tip: 'Первый адрес списка IP-адресов устройства',
        api: 'primaryIp'
    },
    /* --- Средства защиты информации (M12.16): перечень ovSide — av / siem / scanner.
       Значение: true — средство обнаружено на узле, false — не обнаружено,
       нет поля в записи — «нет данных» (ovSide, js/views/card-tabs.js) --- */
    {
        k: 'av',
        l: 'Антивирус',
        sec: 'collect',
        tab: 'ov',
        comp: 'switch',
        view: 'bool',
        auto: true,
        tip: 'Средство антивирусной защиты обнаружено на узле',
        api: 'antivirus'
    }, {
        k: 'siem',
        l: 'SIEM',
        sec: 'collect',
        tab: 'ov',
        comp: 'switch',
        view: 'bool',
        auto: true,
        tip: 'Агент SIEM обнаружен на узле',
        api: 'siem'
    }, {
        k: 'scanner',
        l: 'Сканер уязвимостей',
        sec: 'collect',
        tab: 'ov',
        comp: 'switch',
        view: 'bool',
        auto: true,
        tip: 'Сканер уязвимостей обнаружен на узле',
        api: 'vulnerabilityScanner'
    }, {
        k: 'edr',
        l: 'Покрытие EDR-агентом',
        sec: 'lifecycle',
        tab: null,
        comp: 'switch',
        view: 'bool',
        act: 'm-edr',
        api: 'edrCovered'
    }, {
        k: 'unit',
        l: 'Подразделение (наименование)',
        sec: 'owner',
        tab: null,
        comp: 'text',
        view: 'text',
        legacy: true,
        api: 'unitName'
    }, {
        k: 'account',
        l: 'Учётная запись (унаследованное поле)',
        sec: 'collect',
        tab: null,
        comp: 'text',
        view: 'text',
        legacy: true,
        api: 'account'
    }, {
        k: 'seen',
        l: 'Последнее обнаружение',
        sec: 'collect',
        tab: null,
        comp: 'ro',
        view: 'datetime',
        sys: true,
        ro: true,
        api: DEVICE_PROV.lastSeen
    }, {
        /* M12.24: ручной override оценки риска (0..10). tab: null / form: null — в UI
           не выводится (правится движком calcAssetRisk); значение сохраняется dNorm как
           лишний ключ записи, DEVICE_SCHEMA_VERSION не менялся */
        k: 'riskOverride',
        l: 'Ручная оценка риска',
        sec: 'ident',
        tab: null,
        comp: 'num',
        view: 'text',
        api: 'riskOverride'
    }
];

/* Связанные коллекции устройства (нормализованное хранение: выборка по a === device.id) */
const DEVICE_COLLECTIONS = [{
    k: 'services',
    l: 'Службы ОС',
    get: a => S.svc.filter(s => s.a === a.id)
}, {
    k: 'software',
    l: 'Установленное ПО',
    get: a => S.sw.filter(w => w.a === a.id)
}, {
    k: 'findings',
    l: 'Нарушения',
    get: a => openF().filter(f => f.a === a.id)
}, {
    k: 'checks',
    l: 'Проверки соответствия',
    get: a => S.chk.filter(c => c.a === a.id)
}, {
    k: 'vulnerabilities',
    l: 'Уязвимости',
    get: a => S.sw.filter(w => w.a === a.id && w.cve)
}, {
    k: 'interfaces',
    l: 'Интерфейсы сетевого оборудования',
    get: a => {
        const d = subOf(a) === 'network_device' ? DV(a.dev) : (NT(a.net) ? devOfNet(a.net) : null);
        return d ? d.if : []
    }
}, {
    k: 'duplicates',
    l: 'Дубликаты в реестре',
    get: a => dFindDuplicates(a)
}];

/* ===== Выборки схемы ===== */
const dIdx = {};
DEVICE_FIELDS.forEach(f => {
    dIdx[f.k] = f
}
);
const dField = k => dIdx[k] || null;

/* Пункты справочника поля: [[значение, подпись]]; пустой пункт — для необязательных ссылок */
function dOpts(f, a) {
    if (!f)
        return [];
    let o = typeof f.opts === 'function' ? f.opts(a || {}) : (f.opts || []);
    o = (o || []).map(x => [String(x[0]), x[1]]);
    if (f.empty)
        o = [['', f.empty]].concat(o);
    return o
}
/* Значение поля по умолчанию (по схеме) */
function dDefVal(f) {
    if (!f)
        return '';
    if (f.def !== undefined)
        return f.def;
    if (f.comp === 'switch')
        return false;
    if (f.comp === 'mv')
        return [];
    if (f.comp === 'kv')
        return [];
    return ''
}
/* Поля вкладки/раздела, применимые к подтипу (tab: null — только через o.all) */
function dFields(o) {
    o = o || {};
    return DEVICE_FIELDS.filter(f => {
        if (f.tab === null || f.tab === undefined)
            return !!o.all;
        if (o.tab && f.tab !== o.tab)
            return false;
        if (o.sec && f.sec !== o.sec)
            return false;
        if (f.subs && o.sub && f.subs.indexOf(o.sub) < 0)
            return false;
        return true
    }
    )
}
/* Разделы вкладки карточки: [{k, l, i, f: [поля]}] — пустые разделы отбрасываются */
function dSections(tab, sub) {
    return DEVICE_SECTIONS.filter(s => s.tab === tab).map(s => Object.assign({}, s, {
        f: dFields({
            tab: tab,
            sec: s.k,
            sub: sub
        })
    })).filter(s => s.f.length)
}

