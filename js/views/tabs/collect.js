/* ===== Efros AM · views/tabs: вкладка «Сбор данных» карточки актива (M12.27) =====
   Вынесено из js/views/card-tabs.js и js/views/events.js без изменения логики (M12.27):
   colTab / colSourcesDefault / colSources / colRow / colConnModal / colProtoPicker /
   colModalHTML и связанные помощники; обработчики — CollectTab.handlers
   (collect-add, proto-pick, proto-cancel, collect-edit, conn-field, conn-cancel,
   conn-save, collect-del, collect-src, collect-src-all, sched-edit, sched-cancel,
   sched-save, collect-run). Состояние сессии остаётся в js/state.js (S.collectSources,
   S.selectedSources, S.editingSchedule, S.connModal, S.protoPicker) — localStorage
   не пишется. Зависимости: js/constants.js (SRC, SRC_LIST, CONN_PROTOCOLS, SCHED_TYPES,
   WEEKDAYS, CH, C), js/utils.js (H, uid, dt, opt, toast), js/views/ui.js (chip, B, ic),
   js/views/card-tabs.js (cardCtx, colAvail, colOk, colLast), js/data/device-repository.js
   (DeviceRepo), js/state.js. Экспорт: window.CollectTab = {colTab, initCollectSources,
   handlers}. */

/* ===== Вкладка «Сбор данных» (M12.14b; M12.25 — по прототипу «Общая информация») =====
   Прототип: renderCollectTab / renderCollectBody / renderProtoPicker / renderConnModal /
   renderScheduleEditor / formatSchedule / bindPage.
   Блок 1 — таблица источников с чекбоксами: 10 колонок «☑ · Источник · Хост · Порт ·
   Пользователь · Описание · Расписание · Последний запуск · Статус · Действия»
   (tbl, класс fx + coltbl — таблицы внутри
   карточки исключены из DS 4.10, M13); чекбокс «Выбрать все» в заголовке
   (collect-src-all) и чекбоксы строк (data-src-id, collect-src); пусто → строка
   «Нет источников» (colspan=10). Тулбар .collect-toolbar: «Добавить источник»
   (collect-add) + «Запустить сбор (N)» (collect-run) + счётчик источников.
   Блок 2 — карточки протоколов (.proto-grid / .proto-card, data-proto):
   10 протоколов CONN_PROTOCOLS; один протокол можно добавлять несколько раз (разные
   хосты/роли) — карточки не скрываются; клик — модалка настройки подключения.
   Блок 3 — расписание: в ячейке только текст (formatSchedule: «каждые 15 мин» /
   «ежедневно 02:00» / «Понедельник 04:00» / «cron: 0 2 * * *»); правится ТОЛЬКО в
   модалке «Настройка подключения» (кнопка edit строки): select типа SCHED_TYPES +
   значение (data-conn-field schedType / schedVal). Inline-редактор из строки убран.
   Хост в модалке подключения — выпадающий список IP устройства (colIps) + «Другой адрес…»
   (d.hostSel = '__other__'); введённый вручную хост при сохранении дописывается в a.ips.
   Состояние сессии (localStorage не пишется): S.collectSources (null → из модели,
   colSourcesDefault: COL_SRC / colOk / colLast), S.selectedSources, S.editingSchedule,
   S.connModal, S.protoPicker. Модалка подключения — colConnModal / colProtoPicker
   (вставляется в #lay через colModalHTML, см. js/views/events.js → layers()).
   События: collect-add / collect-edit / collect-del / collect-run / collect-src /
   collect-src-all / sched-edit / sched-save / sched-cancel / conn-save / conn-cancel /
   conn-field / proto-pick / proto-cancel (js/views/events.js). Счётчик вкладки
   (CNT.collect) = число строк таблицы источников. */
/* Что собирается источником по умолчанию (прототип getDefaultCollects) */
const COL_COLLECTS = {
    ssh: 'ОС, порты, ПО, конфигурация',
    snmp: 'Интерфейсы, ARP, маршруты',
    snmpv3: 'Интерфейсы, ARP, маршруты (SNMPv3)',
    wmi: 'Windows-активы, службы, реестр, события',
    winrm: 'Windows-активы, службы, процессы (WinRM)',
    agent: 'Службы, процессы, EDR, инвентарь',
    ipmi: 'BMC, температура, вентиляторы, питание',
    redfish: 'BMC, прошивки, конфигурация сервера',
    vmware: 'Виртуальные машины, хосты, хранилища',
    ad: 'Компьютеры домена, пользователи, группы',
    collector: 'Агрегация данных от коллекторов'
};
/* Статусы источника: подпись и цвет чипа (CH — как у остальных чипов карточки) */
const COL_ST = {
    ok: {
        l: 'Активен',
        c: CH.ok
    },
    warn: {
        l: 'Предупреждение',
        c: CH.warn
    },
    bad: {
        l: 'Ошибка',
        c: CH.bad
    },
    off: {
        l: 'Отключён',
        c: CH.slate
    }
};
const colStChip = s => {
    const x = COL_ST[s] || COL_ST.off;
    return chip(x.c, x.l)
};
/* Расписание по умолчанию (прототип defaultSchedule) */
const colSchedDef = () => ({
    type: 'daily',
    value: '02:00',
    day: '0'
});
/* «Последний запуск» источника (M12.25): дата месяц год время — дд.мм.гггг чч:мм
   (Date-строка / ISO); пусто → '' */
function colLastText(v) {
    const t = String(v == null ? '' : v).trim();
    if (!t)
        return '';
    const d = new Date(t);
    if (isNaN(d.getTime()))
        return t;
    const p = n => String(n).padStart(2, '0');
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}
/* Расписание (прототип formatSchedule): «каждые 15 мин» / «ежедневно 02:00» /
   «Понедельник 04:00» / «cron: 0 2 * * *»; не задано → '' */
function colSchedText(s) {
    if (!s || !s.type || s.type === 'none')
        return '';
    if (s.type === 'every')
        return 'каждые ' + (s.value || 0) + ' мин';
    if (s.type === 'daily')
        return 'ежедневно ' + (s.value || '');
    if (s.type === 'weekly')
        return (WEEKDAYS[parseInt(s.day || 0, 10)] || WEEKDAYS[0]) + ' ' + (s.value || '');
    if (s.type === 'cron')
        return 'cron: ' + (s.value || '');
    return ''
}
/* Данные подключения по умолчанию для протокола (прототип getDefaultConnData) */
function colConnDefault(proto) {
    const def = CONN_PROTOCOLS[proto] || CONN_PROTOCOLS.ssh;
    return {
        protocol: proto,
        host: '',
        port: def.port,
        user: '',
        authType: 'password',
        password: '',
        key: '',
        snmpVer: 'v2c',
        community: 'public',
        domain: '',
        namespace: 'root\\cimv2',
        useSSL: false,
        authProto: 'SHA256',
        authKey: '',
        privProto: 'AES256',
        privKey: '',
        baseDN: 'DC=corp,DC=local',
        bindUser: '',
        bindPassword: '',
        schedule: colSchedDef()
    }
}
/* Ячейка «Расписание»: только текст (M12.25 — расписание правится кнопкой «Настройка
   подключения» в модалке, inline-редактор из строки убран) */
function colSchedCell(s, idx) {
    const t = colSchedText(s.schedule);
    return t ? '<span class="mono">' + H(t) + '</span>' : '<span class="dim">не задано</span>'
}
/* Источники сбора по умолчанию — ТОЛЬКО из модели устройства (M12.25): ключи COL_SRC
   (SSH, SNMP, Агент, Коллектор, Ручной ввод), доступность colOk (conn.p / edr / col),
   последняя инвентаризация colLast (seen / invAt / a.src), «что собирается» —
   COL_COLLECTS, статус: доступен → ok, агент без EDR → warn, недоступен → off;
   окно сканирования в модели не хранится → «—» */
function colSourcesDefault(a, c) {
    c = c || cardCtx(a);
    return COL_SRC.map(k => {
        const x = SRC[k] || {
                l: k,
                c: C.dim
            }
          , on = colOk(a, k)
          , lt = colLast(a, k)
          , st = on ? 'ok' : k === 'agent' ? 'warn' : 'off';
        const conn = colConnDefault(CONN_PROTOCOLS[k] ? k : 'collector');
        conn.host = String((a.conn && a.conn.host) || a.ip || '').trim();
        conn.desc = COL_COLLECTS[k] || '';
        return {
            id: k,
            src: k,
            label: x.l,
            collects: COL_COLLECTS[k] || '—',
            lastInv: lt ? dt(lt) : '',
            status: st,
            schedule: colSchedDef(),
            conn: conn,
            count: c.sv.filter(s => s.src === k).length,
            auto: true
        }
    })
}
/* Источники сбора вкладки: сессионный массив S.collectSources, иначе — из модели */
const colSources = (a, c) => Array.isArray(S.collectSources) ? S.collectSources : colSourcesDefault(a, c);
/* Строка таблицы: ☑ · источник (чип) · хост (mono) · порт · пользователь (mono, параметры
   подключения conn.port / conn.user) · описание · расписание · последний запуск (mono) ·
   статус (чип) · действия (play / edit / del) */
function colRow(s, idx) {
    const x = SRC[s.src || s.id] || {
            c: C.dim
        }
      , lt = String(s.lastInv || '').trim()
      , cn = s.conn || {}
      , hs = String(cn.host || '').trim()
      , po = String(cn.port == null ? '' : cn.port).trim()
      , us = String(cn.user || '').trim()
      , ds = String(cn.desc || '').trim() || String(s.collects || '').trim()
      , cnt = s.count ? ' <span class="dim">·</span> <span class="mono">' + s.count + '</span> служб' : ''
      , chk = '<input type="checkbox" class="collect-chk" data-src-id="' + H(s.id) + '" data-act="collect-src" data-id="' + H(s.id) + '"' + ((S.selectedSources || {})[s.id] ? ' checked' : '') + ' aria-label="Выбрать источник: ' + H(s.label) + '">'
      , acts = '<div class="att-a">'
        + B({
            act: 'collect-run',
            id: s.id,
            i: 'play',
            tip: (s.src || s.id) === 'manual' ? 'Ручной ввод — сбор не выполняется' : 'Запустить сбор: ' + s.label,
            v: 'gh',
            sz: 'sm',
            dis: (s.src || s.id) === 'manual'
        })
        + B({
            act: 'collect-edit',
            id: s.id,
            i: 'edit',
            tip: 'Настройка подключения',
            v: 'gh',
            sz: 'sm'
        })
        + B({
            act: 'collect-del',
            id: s.id,
            i: 'trash',
            tip: 'Удалить источник',
            v: 'dgr',
            sz: 'sm'
        }) + '</div>';
    return '<tr>'
        + '<td class="check-col">' + chk + '</td>'
        + '<td>' + chip(x.c || C.dim, s.label) + '</td>'
        + '<td class="mono">' + (hs ? H(hs) : '<span class="dim">—</span>') + '</td>'
        + '<td class="mono">' + (po ? H(po) : '<span class="dim">—</span>') + '</td>'
        + '<td class="mono">' + (us ? H(us) : '<span class="dim">—</span>') + '</td>'
        + '<td>' + (ds ? H(ds) : '<span class="dim">—</span>') + cnt + '</td>'
        + '<td>' + colSchedCell(s, idx) + '</td>'
        + '<td class="mono">' + (lt ? H(colLastText(lt)) : '<span class="dim">—</span>') + '</td>'
        + '<td>' + colStChip(s.status) + '</td>'
        + '<td>' + acts + '</td>'
        + '</tr>'
}
/* Поля формы подключения (прототип renderConnModal): host/port/user/authType/... —
   значения в S.connModal.data через data-conn-field (js/views/events.js → conn-field).
   'host' — select IP-адресов устройства (colIps) + пункт «Другой адрес…» с полем ввода;
   'desc' — описание источника (во всю ширину сетки);
   'snmpVer' — сегмент версии SNMP (v2c / v3): показываются поля только выбранной версии */
function colConnField(f, d, protoDef, ips) {
    const i = (k, l, t, ph, list) => '<div class="field"><label>' + H(l) + '</label><input class="inp' + (t === 'number' ? ' mono' : '') + '"' + (t ? ' type="' + t + '"' : '') + (list ? ' list="' + list + '"' : '') + ' data-conn-field="' + k + '" value="' + H(d[k] == null ? '' : d[k]) + '" placeholder="' + H(ph || '') + '" autocomplete="off"></div>'
      , seg = (k, l, list, cur) => '<div class="field"><label>' + H(l) + '</label><div class="seg-row">'
        + list.map(o => '<button type="button" class="seg-btn' + (cur === o.v ? ' on' : '') + '" data-act="conn-field" data-id="' + k + '" data-val="' + H(o.v) + '">' + H(o.l) + '</button>').join('')
        + '</div></div>';
    if (f === 'host') {
        /* Хост: select из IP устройства (colIps) + пункт «Другой адрес…» → текстовое поле;
           состояние выбора — d.hostSel ('__other__' | значение), d.host — итоговое значение */
        const cur = String(d.host || '').trim()
          , own = (d.hostSel === '__other__' || (cur && (ips || []).indexOf(cur) < 0)) ? cur : ''
          , sel = d.hostSel === '__other__' ? '__other__' : (own ? '' : cur);
        return '<div class="field"><label>Хост</label>'
            + '<select class="inp conn-host" data-conn-field="hostSel">'
            + opt('', '— выберите IP устройства —', sel)
            + (ips || []).map(x => opt(x, x, sel)).join('')
            + opt('__other__', 'Другой адрес…', sel)
            + '</select>'
            + '<input class="inp mono conn-host-in" data-conn-field="host" value="' + H(own) + '" placeholder="10.10.5.20" autocomplete="off"'
            + (own ? '' : ' hidden') + '>'
            + '</div>';
    }
    if (f === 'desc')
        return '<div class="field conn-full"><label>Описание</label><input class="inp" data-conn-field="desc" value="' + H(d.desc == null ? '' : d.desc) + '" placeholder="Что собирается: ОС, порты, ПО…" autocomplete="off"></div>';
    if (f === 'snmpVer')
        return seg('snmpVer', 'Версия SNMP', (protoDef.versions || []).map(v => ({
            v: v.id,
            l: v.label
        })), d.snmpVer || 'v2c');
    if (f === 'port')
        return i('port', 'Порт', 'number', protoDef.port === '—' ? '' : protoDef.port);
    if (f === 'user')
        return i('user', 'Пользователь', 'text', 'root');
    if (f === 'password')
        return i('password', 'Пароль', 'password', '••••••••');
    if (f === 'key')
        return d.authType === 'key' ? i('key', 'Ключ', 'text', '~/.ssh/id_rsa') : '';
    if (f === 'authType')
        return seg('authType', 'Тип входа', [{
            v: 'password',
            l: 'Пароль'
        }, {
            v: 'key',
            l: 'Ключ'
        }], d.authType || 'password');
    if (f === 'community')
        return i('community', 'Community', 'text', 'public');
    if (f === 'domain')
        return i('domain', 'Домен', 'text', 'CORP');
    if (f === 'namespace')
        return i('namespace', 'Namespace', 'text', 'root\\cimv2');
    if (f === 'useSSL')
        return '<div class="field"><label class="chk-in"><input type="checkbox" data-conn-field="useSSL" data-act="conn-field" data-id="useSSL"' + (d.useSSL ? ' checked' : '') + '> Использовать SSL</label></div>';
    if (f === 'authProto')
        return seg('authProto', 'Протокол аутентификации', [{
            v: 'SHA1',
            l: 'SHA1'
        }, {
            v: 'SHA256',
            l: 'SHA256'
        }, {
            v: 'SHA512',
            l: 'SHA512'
        }], d.authProto || 'SHA256');
    if (f === 'authKey')
        return i('authKey', 'Ключ аутентификации', 'password', '');
    if (f === 'privProto')
        return seg('privProto', 'Протокол шифрования', [{
            v: 'AES128',
            l: 'AES128'
        }, {
            v: 'AES256',
            l: 'AES256'
        }, {
            v: 'DES',
            l: 'DES'
        }], d.privProto || 'AES256');
    if (f === 'privKey')
        return i('privKey', 'Ключ шифрования', 'password', '');
    if (f === 'baseDN')
        return i('baseDN', 'Base DN', 'text', 'DC=corp,DC=local');
    if (f === 'bindUser')
        return i('bindUser', 'Пользователь привязки', 'text', '');
    if (f === 'bindPassword')
        return i('bindPassword', 'Пароль привязки', 'password', '');
    return ''
}

/* Модалка настройки подключения (прототип renderConnModal): заголовок
   «Настройка подключения — <протокол>», сегменты протоколов (mode 'add'),
   поля по CONN_PROTOCOLS[proto].fields, расписание (mode 'add'), «Сохранить» / «Отмена» */
function colConnModal(m, ips) {
    const d = m.data || {}
      , proto = CONN_PROTOCOLS[d.protocol] ? d.protocol : 'ssh'
      , pd = CONN_PROTOCOLS[proto]
      , ver = pd.versions ? (d.snmpVer || 'v2c') : ''
      , vf = pd.versions ? ((pd.versions.find(v => v.id === ver) || pd.versions[0]).fields || []) : null
      , flds = pd.fields.filter(f => !vf || f === 'snmpVer' || vf.indexOf(f) > -1).concat(['desc'])
      , seg = '<div class="seg-row">' + SRC_LIST.filter(k => CONN_PROTOCOLS[k]).map(k => '<button type="button" class="seg-btn' + (proto === k ? ' on' : '') + '" data-act="conn-field" data-id="protocol" data-val="' + k + '">' + H(CONN_PROTOCOLS[k].label) + '</button>').join('') + '</div>'
      , sched = '<div class="conn-row"><label class="fl">Расписание сбора</label>'
        + '<select class="inp" data-conn-field="schedType" data-act="conn-field" data-id="schedType">'
        + SCHED_TYPES.map(x => opt(x.id, x.label, (d.schedule || {}).type || 'none')).join('') + '</select>'
        + '<input class="inp mono" data-conn-field="schedVal" value="' + H((d.schedule || {}).value || '') + '" placeholder="15 / 02:00 / 0 2 * * *" autocomplete="off">'
        + '</div>';
    return '<div class="modal-overlay" role="dialog" aria-modal="true"><div class="modal conn-modal">'
        + '<div class="modal-hd"><span class="title">Настройка подключения — ' + H(CONN_PROTOCOLS[proto].label) + '</span>'
        + '<button type="button" class="ib gh sm" data-act="conn-cancel" data-tip="Закрыть" aria-label="Закрыть">' + ic('x', 15) + '</button></div>'
        + '<div class="modal-body">'
        + '<div class="conn-grid">'
        + '<div class="field"><label>Протокол</label>' + (m.mode === 'add' ? seg : '<span class="seg-btn on conn-fix">' + H(pd.label) + '</span>') + '</div>'
        + flds.map(f => colConnField(f, d, pd, ips)).join('')
        + '</div>'
        + sched
        + '</div>'
        + '<div class="modal-footer">'
        + '<button type="button" class="btn sm pri" data-act="conn-save">' + ic('save', 15) + ' Сохранить</button>'
        + '<button type="button" class="btn sm out" data-act="conn-cancel">Отмена</button>'
        + '</div></div></div>'
}
/* Внутренности карточки протокола: название · порт · описание */
const colProtoInner = pid => '<div class="proto-name">' + H(CONN_PROTOCOLS[pid].label) + '</div>'
    + '<div class="proto-port">' + (CONN_PROTOCOLS[pid].port && CONN_PROTOCOLS[pid].port !== '—' ? 'порт ' + H(CONN_PROTOCOLS[pid].port) : 'без подключения') + '</div>'
    + '<div class="proto-desc">' + H(CONN_PROTOCOLS[pid].desc) + '</div>';
/* Сетка карточек протоколов (fn(pid) → HTML карточки) */
const colProtoGrid = fn => '<div class="proto-grid">' + SRC_LIST.filter(k => CONN_PROTOCOLS[k]).map(fn).join('') + '</div>';
/* Модалка выбора протокола (прототип renderProtoPicker): карточки CONN_PROTOCOLS,
   один протокол можно добавлять несколько раз (пометка «добавлено: N»); выбор — proto-pick */
function colProtoPicker(srcs) {
    const cnt = {};
    (srcs || []).forEach(s => {
        const k = s.src || s.id;
        cnt[k] = (cnt[k] || 0) + 1
    }
    );
    return '<div class="modal-overlay" role="dialog" aria-modal="true"><div class="modal conn-modal">'
        + '<div class="modal-hd"><span class="title">Выберите способ сбора данных</span>'
        + '<button type="button" class="ib gh sm" data-act="proto-cancel" data-tip="Закрыть" aria-label="Закрыть">' + ic('x', 15) + '</button></div>'
        + '<div class="modal-body"><div class="conn-hint">Доступные протоколы подключения. Нажмите на карточку, чтобы добавить источник и настроить подключение. Один протокол можно добавлять несколько раз — для разных хостов и ролей.</div>'
        + colProtoGrid(pid => '<div class="proto-card" data-act="proto-pick" data-id="' + pid + '" role="button" tabindex="0">'
            + colProtoInner(pid) + (cnt[pid] ? '<div class="proto-mark">добавлено: ' + cnt[pid] + '</div>' : '') + '</div>')
        + '</div>'
        + '<div class="modal-footer"><button type="button" class="btn sm out" data-act="proto-cancel">Отмена</button></div>'
        + '</div></div>'
}
/* IP-адреса устройства для выбора хоста в модалке подключения (M12.25): a.ips (список
   [{v, s}]) + a.ip, без дублей и пустых; свободный ввод в поле не запрещён */
function colIps(a) {
    const out = [];
    (Array.isArray(a && a.ips) ? a.ips : []).forEach(x => {
        const v = String(x && typeof x === 'object' ? x.v : x || '').trim();
        if (v && out.indexOf(v) < 0)
            out.push(v)
    }
    );
    const ip = String(a && a.ip || '').trim();
    if (ip && out.indexOf(ip) < 0)
        out.unshift(ip);
    return out
}
/* Слой модалок вкладки «Сбор данных» (M12.25): вставляется в #lay (js/views/events.js → layers) */
function colModalHTML(c) {
    if (S.connModal)
        return colConnModal(S.connModal, colIps(c ? c.a : null));
    if (S.protoPicker)
        return colProtoPicker(c ? colSources(c.a, c) : []);
    return ''
}

/* Пустое состояние — строка таблицы «Нет источников» (colspan=8), не empty() */
const colTblHead = allSel => '<th class="check-col" style="width:36px"><input type="checkbox" data-act="collect-src-all" data-id="all"' + (allSel ? ' checked' : '') + ' data-tip="Выбрать все" aria-label="Выбрать все"></th>'
    + '<th style="width:132px"><span class="th">Источник</span></th>'
    + '<th style="width:124px"><span class="th">Хост</span></th>'
    + '<th style="width:64px"><span class="th">Порт</span></th>'
    + '<th style="width:116px"><span class="th">Пользователь</span></th>'
    + '<th><span class="th">Описание</span></th>'
    + '<th style="width:176px"><span class="th">Расписание</span></th>'
    + '<th style="width:150px"><span class="th">Последний запуск</span></th>'
    + '<th style="width:112px"><span class="th">Статус</span></th>'
    + '<th style="width:104px"><span class="th"></span></th>';
const colTblEmpty = () => '<div class="tw"><table class="fx coltbl"><thead><tr>' + colTblHead()
    + '</tr></thead><tbody><tr><td colspan="10"><span class="dim">Нет источников</span></td></tr></tbody></table></div>';
function colTab(c) {
    const a = c.a
      , srcs = colSources(a, c)
      , sel = S.selectedSources || {}
      , nSel = srcs.filter(s => sel[s.id]).length
      , allSel = srcs.length > 0 && nSel === srcs.length
      , head = '<div class="collect-block"><div class="collect-toolbar">'
        + B({
            act: 'collect-add',
            i: 'plus',
            tip: 'Добавить источник',
            v: 'pri',
            sz: 'sm'
        })
        + B({
            act: 'collect-run',
            i: 'play',
            tip: nSel ? 'Запустить сбор по выбранным: ' + nSel : 'Запустить сбор по выбранным',
            v: 'gh',
            sz: 'sm',
            cnt: nSel || null
        })
        + '<span class="spacer"></span>'
        + '<span class="cnt mono">' + srcs.length + ' источн.</span>'
        + '</div>'
      , rows = srcs.map((s, i) => colRow(s, i))
      , thead = '<div class="tw"><table class="fx coltbl"><thead><tr>' + colTblHead(allSel) + '</tr></thead><tbody>'
      , tblHTML = rows.length ? thead + rows.join('') + '</tbody></table></div>' : colTblEmpty()
      , grid = '<div class="avail-section"><div class="avail-title">Доступные способы сбора</div>'
        + '<div class="avail-subtitle">Нажмите на карточку, чтобы добавить источник и настроить подключение. Один протокол можно добавлять несколько раз — для разных хостов и ролей.</div>'
        + colProtoGrid(pid => '<div class="proto-card" data-act="proto-pick" data-id="' + pid + '" role="button" tabindex="0">' + colProtoInner(pid) + '</div>')
        + '</div>';
    return head + tblHTML + grid + '</div>'
}

/* ===== Инициализация источников сбора из модели (M12.27) =====
   Источники из модели устройства: профиль подключения (conn.p → ssh / snmp),
   агент (edr → agent), узел сбора (col → collector). Возвращает массив
   источников сессии (COL_SRC / colOk / colLast / COL_COLLECTS) */
function initCollectSources(a) {
    return colSourcesDefault(a, a ? cardCtx(a) : null)
}

/* ===== Обработчики вкладки «Сбор данных» (M12.27) =====
   Перенесены из js/views/events.js без изменения логики: вызываются общим
   делегатом (click/input/change) по префиксу действия. Сигнатура — h(id, v, act)
   → результат (true — обработка выполнена) */
const COL_HANDLERS = {
    'collect-add': function (id, v, act) {
        /* «Добавить источник»: открыть модалку выбора протокола (protoPicker) */
        S.connModal = null;
        S.protoPicker = {};
        S.editingSchedule = null;
        layers();
        return true
    },
    'proto-pick': function (id) {
        /* выбор протокола из карточки/protoPicker → модалка настройки подключения */
        if (!CONN_PROTOCOLS[id])
            return true;
        S.protoPicker = null;
        const d1 = colConnDefault(id)
          , a1 = A(S.pid);
        /* предзаполнение: хост — первый IP устройства, описание — из COL_COLLECTS */
        if (a1 && CONN_PROTOCOLS[id].fields.indexOf('host') > -1)
            d1.host = (colIps(a1)[0] || '');
        d1.desc = COL_COLLECTS[id] || '';
        S.connModal = {
            mode: 'add',
            sourceIndex: -1,
            sourceLabel: CONN_PROTOCOLS[id].label,
            data: d1
        };
        layers();
        return true
    },
    'proto-cancel': function () {
        S.protoPicker = null;
        layers();
        return true
    },
    'collect-edit': function (id) {
        /* «Настройка подключения» строки таблицы: модалка mode 'edit' */
        const a = A(S.pid)
          , list = a ? colSources(a, cardCtx(a)) : []
          , idx = list.findIndex(x => x.id === id)
          , s = idx > -1 ? list[idx] : null;
        if (!s)
            return true;
        const proto = s.src || s.id;
        S.editingSchedule = null;
        S.protoPicker = null;
        /* SNMPv3 объединён с SNMP (M12.25): старая запись snmpv3 → протокол snmp + версия v3 */
        const key = proto === 'snmpv3' ? 'snmp' : (CONN_PROTOCOLS[proto] ? proto : 'collector')
          , base = colConnDefault(key)
          , d0 = Object.assign(base, s.conn || {});
        if (!String(d0.desc || '').trim())
            d0.desc = String(s.collects || '').trim();
        /* расписание строки → в модалку (M12.25: расписание правится только в модалке) */
        if (s.schedule && s.schedule.type)
            d0.schedule = Object.assign({}, s.schedule);
        if (proto === 'snmpv3')
            d0.snmpVer = 'v3';
        S.connModal = {
            mode: 'edit',
            sourceIndex: idx,
            sourceLabel: s.label,
            data: d0
        };
        layers();
        return true
    },
    'conn-cancel': function () {
        S.connModal = null;
        layers();
        return true
    },
    'conn-field': function (id, v) {
        /* выбор сегмента/чекбокса в модалке подключения: data-id — поле (protocol /
           authType / authProto / privProto / useSSL / schedType), data-val — значение */
        const m = S.connModal;
        if (!m)
            return true;
        const f = id || ''
          , d = m.data || (m.data = {});
        if (f === 'protocol') {
            const nd = colConnDefault(v);
            m.data = Object.assign(nd, d.schedule ? {
                schedule: d.schedule
            } : {})
        } else if (f === 'hostSel') {
            /* выбор хоста из IP устройства (M12.25): '__other__' → своё значение */
            if (v === '__other__')
                d.hostSel = '__other__';
            else {
                d.hostSel = '';
                d.host = String(v || '')
            }
        } else if (f === 'schedType') {
            d.schedule = Object.assign(colSchedDef(), d.schedule || {}, {
                type: v || 'none'
            })
        } else if (f === 'useSSL')
            d.useSSL = !d.useSSL;
        else if (v != null)
            d[f] = v;
        layers();
        return true
    },
    'conn-save': function () {
        /* сохранение подключения: mode 'add' — новый источник в сессии (S.collectSources),
           mode 'edit' — обновление источника; валидация: host обязателен (кроме collector) */
        const a = A(S.pid)
          , m = S.connModal;
        if (!a || !m)
            return true;
        const d = m.data || {}
          , proto = CONN_PROTOCOLS[d.protocol] ? d.protocol : 'ssh'
          , pd = CONN_PROTOCOLS[proto]
          , nm = pd.label
          , host = String(d.host || '').trim();
        if (proto !== 'collector' && !host) {
            toast('Укажите хост', 'Поле «Хост» обязательно для протокола ' + nm, 'w');
            return true
        }
        /* введённый вручную хост попадает в список IP устройства (a.ips / a.ip) —
           чтобы был доступен в выпадающем списке других источников (M12.25) */
        if (host && colIps(a).indexOf(host) < 0) {
            const ips = (Array.isArray(a.ips) ? a.ips.slice() : []);
            ips.push({
                v: host,
                s: 'manual'
            });
            DeviceRepo.update(a.id, {
                ips: ips,
                ip: String(a.ip || '').trim() ? a.ip : host
            });
            save()
        }
        const sched = d.schedule && d.schedule.type && d.schedule.type !== 'none' ? Object.assign({}, d.schedule) : colSchedDef()
          , list = colSources(a, cardCtx(a)).slice()
          , desc = String(d.desc || '').trim() || COL_COLLECTS[proto] || '—';
        if (m.mode === 'add') {
            list.push({
                id: uid('src'),
                src: proto,
                label: nm,
                collects: desc,
                lastInv: '',
                status: 'ok',
                schedule: sched,
                conn: Object.assign({}, d, {
                    protocol: proto,
                    schedule: sched
                }),
                count: 0
            });
            S.connModal = null;
            S.protoPicker = null;
            S.collectSources = list;
            layers();
            main();
            toast('Источник добавлен', nm + (host ? ' · ' + host : ''), 's');
            return true
        }
        const old = list[m.sourceIndex];
        if (!old)
            return true;
        list.splice(m.sourceIndex, 1, Object.assign({}, old, {
            collects: desc,
            schedule: sched,
            conn: Object.assign({}, d, {
                protocol: proto,
                schedule: sched
            })
        }));
        S.collectSources = list;
        S.connModal = null;
        layers();
        main();
        toast('Подключение сохранено', old.label, 's');
        return true
    },
    'collect-del': function (id) {
        const a = A(S.pid);
        if (!a)
            return true;
        const list = colSources(a, cardCtx(a))
          , s = list.find(x => x.id === id);
        if (!s)
            return true;
        const pos = list.indexOf(s);
        S.collectSources = list.filter(x => x.id !== id);
        if (S.editingSchedule) {
            const es = S.editingSchedule;
            if (+es.sourceIndex === pos)
                S.editingSchedule = null;
            else if (+es.sourceIndex > pos)
                S.editingSchedule = {
                    sourceIndex: +es.sourceIndex - 1
                }
        }
        if ((S.selectedSources || {})[id]) {
            const m = Object.assign({}, S.selectedSources);
            delete m[id];
            S.selectedSources = m
        }
        main();
        toast('Источник удалён', s.label, 's');
        return true
    },
    'collect-src': function (id, v) {
        /* чекбокс строки таблицы (data-src-id → id): S.selectedSources */
        const on = !(v === '0' || v === 'false')
          , m = Object.assign({}, S.selectedSources || {});
        if (on)
            m[id] = true;
        else
            delete m[id];
        S.selectedSources = m;
        main();
        return true
    },
    'collect-src-all': function () {
        /* чекбокс «Выбрать все» в заголовке таблицы источников */
        const a = A(S.pid)
          , list = a ? colSources(a, cardCtx(a)) : []
          , cur = S.selectedSources || {}
          , on = !list.length || list.some(s => !cur[s.id])
          , m = {};
        if (on)
            list.forEach(s => {
                m[s.id] = true
            }
            );
        S.selectedSources = m;
        main();
        return true
    },
    'sched-edit': function (id) {
        /* клик по ячейке расписания: inline-редактор S.editingSchedule = {sourceIndex} */
        S.editingSchedule = {
            sourceIndex: parseInt(id, 10) || 0
        };
        main();
        return true
    },
    'sched-cancel': function () {
        S.editingSchedule = null;
        main();
        return true
    },
    'sched-save': function (id) {
        /* сохранение расписания строки: select типа (data-sched-type) + значение
           (data-sched-val) + день недели (data-sched-day) из DOM */
        const a = A(S.pid)
          , idx = parseInt(id, 10) || 0
          , list = a ? colSources(a, cardCtx(a)).slice() : []
          , s = list[idx];
        if (!s)
            return true;
        const ty = document.querySelector('[data-sched-type="' + idx + '"]')
          , vl = document.querySelector('[data-sched-val="' + idx + '"]')
          , dy = document.querySelector('[data-sched-day="' + idx + '"]')
          , type = ty ? ty.value : 'none';
        let sched = {
            type: type,
            value: vl ? vl.value : '',
            day: dy ? dy.value : '0'
        };
        if (type === 'none')
            sched = {
                type: 'none'
            };
        if ((type === 'every' || type === 'daily' || type === 'weekly') && !String(sched.value || '').trim())
            sched.value = type === 'every' ? '15' : '02:00';
        list[idx] = Object.assign({}, s, {
            schedule: sched
        });
        S.collectSources = list;
        S.editingSchedule = null;
        main();
        toast('Расписание сохранено', s.label + ': ' + (colSchedText(sched) || 'не задано'), 's');
        return true
    },
    /* ===== input/change по полям модалки подключения (M12.25; перенесено из
       js/views/events.js → document 'input' / 'change', M12.27) ===== */
    'conn-input': function (f, val) {
        const m = S.connModal;
        if (!m)
            return true;
        const d = m.data || (m.data = {});
        if (f === 'schedVal') {
            d.schedule = Object.assign(colSchedDef(), d.schedule || {}, {
                value: val
            })
        } else if (f !== 'conn-change' && f !== 'useSSL' && f !== 'protocol' && f !== 'authType' && f !== 'authProto' && f !== 'privProto' && f !== 'schedType' && f !== 'hostSel')
            d[f] = val;
        return true
    },
    'conn-change': function (f, val) {
        /* schedType — тип расписания с перерисовкой слоя; hostSel — выбор хоста из
           списка IP устройства / «Другой адрес…» */
        const m = S.connModal;
        if (!m)
            return true;
        const d = m.data || (m.data = {});
        if (f === 'schedType')
            d.schedule = Object.assign(colSchedDef(), d.schedule || {}, {
                type: val
            });
        else if (f === 'hostSel') {
            if (val === '__other__')
                d.hostSel = '__other__';
            else {
                d.hostSel = '';
                d.host = val
            }
        }
        layers();
        return true
    },
    'collect-run': function (id) {
        /* M12.14b: запуск сбора по источникам вкладки «Сбор данных» — задание с выбранным
           транспортом (SRC); без prompt/confirm; ручной ввод не собирается.
           M12.25: id задан (кнопка строки) → этот источник; id не задан → отмеченные
           чекбоксами источники (S.selectedSources) */
        const a = A(S.pid)
          , src = id || '';
        if (!a)
            return true;
        if (!src) {
            const sel = S.selectedSources || {}
              , list = colSources(a, cardCtx(a)).filter(s => sel[s.id] && (s.src || s.id) !== 'manual');
            if (!list.length) {
                toast('Нет активных источников', 'Отметьте источники для запуска', 'w');
                return true
            }
            list.forEach(s => startJob(a.id, s.src || s.id));
            main();
            toast('Сбор запущен', list.map(s => s.label).join(', ') + ' · ' + a.host, 's');
            return true
        }
        const x = SRC[src];
        if (!x || src === 'manual')
            return true;
        startJob(a.id, src);
        toast('Сбор запущен', x.l + ' · ' + a.host, 's');
        return true
    }
};

/* Экспорт вкладки «Сбор данных» (M12.27): рендер, инициализация из модели, обработчики */
window.CollectTab = {
    colTab: colTab,
    initCollectSources: initCollectSources,
    handlers: COL_HANDLERS
};