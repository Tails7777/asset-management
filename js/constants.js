/* Константы цветов и статусов */
const C = {
                    ok: '#10B981',
                    warn: '#F59E0B',
                    bad: '#F43F5E',
                    info: '#38BDF8',
                    pur: '#8B5CF6',
                    cyan: '#22D3EE',
                    rose: '#FB7185',
                    orange: '#FB923C',
                    yellow: '#FBBF24',
                    ind: '#6366F1',
                    dim: '#475569'
                };
                const CH = {
                    ok: '#3F9E7C',
                    warn: '#C0913C',
                    bad: '#C25F6B',
                    info: '#4E90B4',
                    pur: '#7C6DAE',
                    cyan: '#48949E',
                    ind: '#6C7BB4',
                    slate: '#6B7686'
                };

const ST = {
                    running: {
                        c: C.ok,
                        l: 'Запущена'
                    },
                    stopped: {
                        c: C.dim,
                        l: 'Остановлена'
                    },
                    failed: {
                        c: C.bad,
                        l: 'Сбой'
                    }
                };
                const AU = {
                    enabled: {
                        c: C.ok,
                        l: 'enabled'
                    },
                    disabled: {
                        c: C.dim,
                        l: 'disabled'
                    },
                    masked: {
                        c: C.bad,
                        l: 'masked'
                    },
                    automatic: {
                        c: C.ok,
                        l: 'Automatic'
                    },
                    manual: {
                        c: C.warn,
                        l: 'Manual'
                    },
                    delayed: {
                        c: C.info,
                        l: 'Delayed'
                    }
                };
                const SRC = {
                    agent: {
                        c: C.ok,
                        l: 'Агент'
                    },
                    ssh: {
                        c: C.info,
                        l: 'SSH'
                    },
                    wmi: {
                        c: C.cyan,
                        l: 'WMI'
                    },
                    winrm: {
                        c: C.ind,
                        l: 'WinRM'
                    },
                    collector: {
                        c: C.pur,
                        l: 'Коллектор'
                    },
                    snmp: {
                        c: C.cyan,
                        l: 'SNMP'
                    },
                    manual: {
                        c: C.dim,
                        l: 'Вручную'
                    }
                };

/* Список протоколов-источников сбора (M12.25, вкладка «Сбор данных» карточки):
   порядок выбора в форме «Добавить источник» (select id), подписи и цвета — SRC.
   Ключи, которых нет в SRC (snmpv3 / ipmi / redfish / vmware / ad), подписываются
   собственным id; новых цветов нет — C.dim */
const SRC_LIST = ['ssh', 'snmp', 'wmi', 'winrm', 'agent', 'ipmi', 'redfish', 'vmware', 'ad', 'collector'];
/* Подпись источника по ключу (fallback — сам ключ) */
const srcLabel = k => (SRC[k] || {}).l || String(k || '');

/* Протоколы подключения вкладки «Сбор данных» карточки (M12.25, прототип CONN_PROTOCOLS):
   label — название, port — порт по умолчанию ('—' = без подключения),
   fields — поля формы настройки подключения, desc — описание для карточки протокола.
   Порядок ключей = порядок карточек и сегментов протокола (SRC_LIST) */
const CONN_PROTOCOLS = {
    ssh: {
        label: 'SSH',
        port: '22',
        fields: ['host', 'port', 'user', 'authType', 'password', 'key'],
        desc: 'Универсальный для Linux/Unix. Сбор ОС, портов, ПО, конфигураций.'
    },
    snmp: {
        label: 'SNMP',
        port: '161',
        fields: ['host', 'port', 'snmpVer', 'community', 'user', 'authProto', 'authKey', 'privProto', 'privKey'],
        versions: [{
            id: 'v2c',
            label: 'v2c',
            fields: ['community']
        }, {
            id: 'v3',
            label: 'v3',
            fields: ['user', 'authProto', 'authKey', 'privProto', 'privKey']
        }],
        desc: 'Сетевое оборудование. Интерфейсы, ARP, маршруты (v2c / v3).'
    },
    wmi: {
        label: 'WMI',
        port: '135',
        fields: ['host', 'port', 'domain', 'user', 'password', 'namespace'],
        desc: 'Windows-активы через DCOM. Службы, реестр, события.'
    },
    winrm: {
        label: 'WinRM',
        port: '5985',
        fields: ['host', 'port', 'user', 'password', 'useSSL'],
        desc: 'Современный доступ к Windows через HTTP/HTTPS.'
    },
    agent: {
        label: 'Агент',
        port: '8443',
        fields: ['host', 'port'],
        desc: 'Агент на целевой машине. Службы, процессы, EDR, инвентарь.'
    },
    ipmi: {
        label: 'IPMI',
        port: '623',
        fields: ['host', 'port', 'user', 'password'],
        desc: 'Управление серверами на уровне BMC (iLO, iDRAC).'
    },
    redfish: {
        label: 'Redfish',
        port: '443',
        fields: ['host', 'port', 'user', 'password'],
        desc: 'Современный стандарт управления серверами (замена IPMI).'
    },
    vmware: {
        label: 'VMware vSphere',
        port: '443',
        fields: ['host', 'port', 'user', 'password'],
        desc: 'Виртуальные машины, хосты, хранилища из vCenter.'
    },
    ad: {
        label: 'AD/LDAP',
        port: '389',
        fields: ['host', 'port', 'baseDN', 'bindUser', 'bindPassword'],
        desc: 'Компьютеры домена, пользователи, группы из AD.'
    },
    collector: {
        label: 'Коллектор',
        port: '—',
        fields: [],
        desc: 'Агрегация данных от внешних коллекторов. Без прямого подключения.'
    }
};

/* Типы расписания сбора (M12.25, прототип SCHED_TYPES): подписи для select */
const SCHED_TYPES = [{
    id: 'none',
    label: 'Не задано'
}, {
    id: 'every',
    label: 'Каждые N мин'
}, {
    id: 'daily',
    label: 'Ежедневно'
}, {
    id: 'weekly',
    label: 'Еженедельно'
}, {
    id: 'cron',
    label: 'Cron-выражение'
}];
/* Дни недели для расписания weekly (M12.25, прототип WEEKDAYS): индекс = s.day */
const WEEKDAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

/* Источники атрибутов устройства (вкладка attrs, поле comp: 'kv'):
   отдельный реестр — SRC (происхождение данных устройства, фильтр «Источник данных»)
   не меняется. Ключи: manual — значение введено вручную (fallback для legacy-данных
   без источника); ssh / snmp / agent / collector / scanner — получено сбором */
const ATTR_SRC = {
    manual: {
        l: 'Ручной ввод'
    },
    ssh: {
        l: 'SSH'
    },
    snmp: {
        l: 'SNMP'
    },
    agent: {
        l: 'Агент'
    },
    collector: {
        l: 'Коллектор'
    },
    scanner: {
        l: 'Сканер'
    }
};

/* Разновидности устройств (сущность Device, общий раздел реестра):
   классификация по практикам asset management — вычисления (сервер, ВМ,
   гипервизор, рабочая станция), хранение, сетевое оборудование,
   мобильные устройства, IoT и промышленные контроллеры.
   Подпись, иконка, цвет — для бейджей и списков выбора подтипа */
const SUBS = {
    host: {
        l: 'Хост',
        i: 'server',
        c: C.info
    },
    server: {
        l: 'Сервер',
        i: 'server',
        c: C.ind
    },
    vm: {
        l: 'Виртуальная машина',
        i: 'grid',
        c: C.ind
    },
    hypervisor: {
        l: 'Гипервизор',
        i: 'layers',
        c: C.pur
    },
    storage: {
        l: 'СХД',
        i: 'db',
        c: C.cyan
    },
    network_device: {
        l: 'Сетевое оборудование',
        i: 'rtr',
        c: C.cyan
    },
    workstation: {
        l: 'Рабочая станция',
        i: 'win',
        c: C.ok
    },
    mobile: {
        l: 'Мобильное устройство',
        i: 'term',
        c: C.pur
    },
    iot: {
        l: 'IoT-устройство',
        i: 'plug',
        c: C.yellow
    },
    ot_plc: {
        l: 'Промышленный контроллер',
        i: 'zap',
        c: C.orange
    }
};
/* Подтип устройства: явный a.sub, иначе вывод из имени узла и версии ОС (миграция прежних данных) */
function subOf(a) {
    if (a.sub && SUBS[a.sub])
        return a.sub;
    const s = String(a.host || '') + ' ' + String(a.osn || '');
    if (/^ws-|Windows (10|11)/.test(s))
        return 'workstation';
    if (/^(vm|vdi|virt)-|virtual machine|виртуальн/i.test(s))
        return 'vm';
    if (/^(mob|phone|tablet)-|Android|iPadOS|iOS/i.test(s))
        return 'mobile';
    if (/^(iot|cam|sensor|printer)-/i.test(s))
        return 'iot';
    if (/ot\.local|plc/i.test(s))
        return 'ot_plc';
    if (/esxi|hypervisor/i.test(s))
        return 'hypervisor';
    if (/^san-|storage|СХД/i.test(s))
        return 'storage';
    if (/^(sw|rt|fw|gw)-/i.test(s))
        return 'network_device';
    return 'server'
}
const SUB = a => SUBS[subOf(a)] || SUBS.host;

/* КЦД — конструктор определения критичности: три требования по четыре уровня */
const KCDL = {
    X: {
        l: 'Не определено (X)'
    },
    L: {
        l: 'Низкие (L)'
    },
    M: {
        l: 'Средние (M)'
    },
    H: {
        l: 'Высокие (H)'
    }
};
const KCDA = [{
    k: 'cr',
    l: 'Требования к конфиденциальности (CR)',
    t: 'Уровень требований по конфиденциальности информации, обрабатываемой устройством'
}, {
    k: 'ir',
    l: 'Требования к целостности (IR)',
    t: 'Уровень требований по целостности информации, обрабатываемой устройством'
}, {
    k: 'ar',
    l: 'Требования к доступности (AR)',
    t: 'Уровень требований по доступности сервиса, предоставляемого устройством'
}];
/* Повышение привилегий учётной записи сбора (PRIV занято списком УЗ в rules.js) */
const PRIVL = {
    none: {
        l: 'Нет'
    },
    sudo: {
        l: 'sudo'
    },
    su: {
        l: 'su'
    },
    uac: {
        l: 'UAC'
    },
    admin: {
        l: 'Администратор'
    }
};
/* Оценка риска (M12.24): веса факторов формулы Risk = clamp(0.45·V + 0.30·A + 0.15·E + 0.10·C, 0, 10) × M_ctrl.
   Веса и пороги настраиваются в #/admin и хранятся в отдельных ключах localStorage
   (efros-am-ds21.riskWeights / .riskThresholds); это дефолты, сам конверт efros-am-ds21 не меняется */
const RISK_WEIGHTS_DEFAULT = {
    v: 0.45, a: 0.30, e: 0.15, c: 0.10
};
const RISK_THRESHOLDS_DEFAULT = {
    bad: 8, warn: 6, info: 4
};
const RISK_LABELS = {
    v: 'Уязвимость', a: 'Критичность', e: 'Экспозиция', c: 'Комплаенс'
};

/* Протоколы подключения автоинвентаризации и порты по умолчанию */
const CONNP = {
    ssh: {
        l: 'SSH',
        port: 22
    },
    snmp: {
        l: 'SNMP',
        port: 161
    },
    wmi: {
        l: 'WMI (Windows)',
        port: 135
    }
};
/* Жизненный цикл устройства (lifecycle): стадия эксплуатации по практикам AM */
const LIFE = {
    planned: {
        l: 'Планируется',
        c: C.info
    },
    active: {
        l: 'В эксплуатации',
        c: C.ok
    },
    maintenance: {
        l: 'Обслуживание',
        c: C.warn
    },
    storage: {
        l: 'На складе',
        c: C.dim
    },
    retired: {
        l: 'Выведено из эксплуатации',
        c: C.bad
    }
};

/* Зоны безопасности и сегменты сети (M8.1): справочники для подписей и производных значений.
   Значения в данных (NETS.z / NETS.seg / DEVS.seg / интерфейсы) — строки; разбор
   регистронезависимый (id или подпись), неизвестное значение → fallback на исходную строку.
   Зона сети: явная n.z, иначе производная от сегмента; расхождение n.z с зоной сегмента
   помечается признаком conflict (показывается в UI отдельным чипом, §8 PROJECT_STATE).
   Порядок ZONES — от недоверенной к доверенной; цвета — из палитры C (без новых токенов) */
const ZONES = {
    untrust: {
        id: 'untrust',
        l: 'Недоверенная зона',
        s: 'Untrust',
        c: C.bad
    },
    quarantine: {
        id: 'quarantine',
        l: 'Карантин',
        s: 'Quarantine',
        c: C.warn
    },
    industrial: {
        id: 'industrial',
        l: 'Промышленная зона (АСУ ТП)',
        s: 'Industrial',
        c: C.pur
    },
    trust: {
        id: 'trust',
        l: 'Доверенная зона',
        s: 'Trust',
        c: C.ok
    }
};
/* Сегменты: z — зона сегмента (ключ ZONES). DMZ / Internal / Office / Legacy / OT — значения NETS.seg,
   Perimeter / Core / Office / OT — значения DEVS.seg (оборудование может стоять на границе зон) */
const SEGMENTS = {
    dmz: {
        id: 'dmz',
        l: 'DMZ',
        z: 'untrust'
    },
    perimeter: {
        id: 'perimeter',
        l: 'Perimeter',
        z: 'untrust'
    },
    internal: {
        id: 'internal',
        l: 'Internal',
        z: 'trust'
    },
    core: {
        id: 'core',
        l: 'Core',
        z: 'trust'
    },
    office: {
        id: 'office',
        l: 'Office',
        z: 'trust'
    },
    legacy: {
        id: 'legacy',
        l: 'Legacy',
        z: 'quarantine'
    },
    ot: {
        id: 'ot',
        l: 'OT',
        z: 'industrial'
    }
};
/* Индексы разбора: ключ — нормализованное значение (нижний регистр, без пробелов и разделителей) */
const dictKey = v => String(v == null ? '' : v).trim().toLowerCase().replace(/[\s_\-]+/g, '');
const zoneIdx = {}
  , segIdx = {};
Object.keys(ZONES).forEach(k => {
    zoneIdx[k] = ZONES[k];
    zoneIdx[dictKey(ZONES[k].l)] = ZONES[k];
    zoneIdx[dictKey(ZONES[k].s)] = ZONES[k]
}
);
Object.keys(SEGMENTS).forEach(k => {
    segIdx[k] = SEGMENTS[k];
    segIdx[dictKey(SEGMENTS[k].l)] = SEGMENTS[k]
}
);
/* Зона по значению (id/подпись); неизвестное → null */
function zoneOf(v) {
    const k = dictKey(v);
    return k && zoneIdx[k] ? zoneIdx[k] : null
}
/* Сегмент по значению (id/подпись); неизвестное → null */
function segOf(v) {
    const k = dictKey(v);
    return k && segIdx[k] ? segIdx[k] : null
}
/* Подпись сегмента для вывода: из справочника, иначе исходная строка (fallback без потери данных) */
function segLabel(v) {
    const s = segOf(v);
    return s ? s.l : String(v == null ? '' : v)
}
/* Зона сети: {id, l, s, c, derived, conflict, expected}.
   derived — зона выведена из сегмента (n.z не задана);
   conflict — явная n.z расходится с зоной сегмента (expected — ожидаемая зона сегмента) */
function netZone(n) {
    const s = segOf(n && n.seg)
      , z = zoneOf(n && n.z)
      , d = s ? zoneOf(s.z) : null;
    if (z)
        return {
            id: z.id,
            l: z.l,
            s: z.s,
            c: z.c,
            derived: false,
            conflict: !!(d && d.id !== z.id),
            expected: d ? d.s : ''
        };
    if (d)
        return {
            id: d.id,
            l: d.l,
            s: d.s,
            c: d.c,
            derived: true,
            conflict: false,
            expected: ''
        };
    return {
        id: '',
        l: 'Не определена',
        s: '—',
        c: C.dim,
        derived: true,
        conflict: false,
        expected: ''
    }
}
