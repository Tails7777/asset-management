/* ===== Efros AM · рендер-движок по схеме устройства =====
   DVIEW — реестр форматoв вывода значения поля (карточка и строки связей);
   dEditSpec — описание инлайн-редактора поля (EDF строится из схемы);
   dCell / dForm — ячейки и разделы карточки устройства;
   dModalForm — форма модального окна нового/редактируемого устройства.
   Движок не хранит состояние: только чтение схемы и записей. */

/* Форматы вывода значений полей карточки */
const DVIEW = {
    text: (f, a) => H(dGet(a, f.k) == null ? '' : dGet(a, f.k)),
    mono: (f, a) => '<span class="mono">' + H(dGet(a, f.k) == null ? '' : dGet(a, f.k)) + '</span>',
    host: (f, a) => '<span class="mono">' + H(a.host) + '</span>',
    date: (f, a) => H(dmy(dGet(a, f.k))),
    datetime: (f, a) => dGet(a, f.k) ? H(dt(dGet(a, f.k))) : '',
    sub: (f, a) => {
        const s = SUB(a);
        return chip(s.c, s.l, s.i)
    },
    crit: (f, a) => {
        const c = CRIT[a.crit] || CRIT.medium;
        return chip(c.c, c.l)
    },
    os: (f, a) => osbOf(a) + ' ' + H(a.osn || ''),
    life: (f, a) => {
        const l = LIFE[a.lifecycle] || LIFE.active;
        return chip(l.c, l.l)
    },
    org: (f, a) => {
        const o = ORG(a.org);
        return o ? H(o.n) : ''
    },
    ou: (f, a) => {
        const o = ORG(a.ou);
        return o ? H(o.n) : ''
    },
    col: (f, a) => {
        const c = a.col ? COLN(a.col) : null;
        return c ? H(c.n) + ' · ' + H(c.ip) : ''
    },
    connp: (f, a) => a.conn && a.conn.p ? chip(C.ind, (CONNP[a.conn.p] || CONNP.ssh).l) : '',
    priv: (f, a) => a.priv ? H((PRIVL[a.priv] || {}).l || a.priv) : '',
    src: (f, a) => {
        const s = SRC[a.src] || SRC.manual;
        return chip(s.c, s.l)
    },
    invAt: (f, a) => dmy(a.invAt) ? H(dmy(a.invAt)) + ' <span class="dim">· ' + rel(a.seen) + ' назад</span>' : '',
    /* Связь: сетевое оборудование привязано явно у network_device, у остальных — шлюз сети (DS 4.8) */
    ref: (f, a) => {
        if (f.kind === 'dev') {
            const nd = subOf(a) === 'network_device'
              , n = a.net ? NT(a.net) : null
              , d = nd ? null : n ? devOfNet(n.id) : null;
            return relVal('dev', [nd ? a.dev : d ? d.id : null])
        }
        return relVal(f.kind, [a[f.k]])
    }
};
/* Виды ячеек, которые рендерятся специализированными компонентами карточки */
const dSpecial = {
    switch: (a, f) => boolCell(a, f.k, f.l, f.tip),
    mv: (a, f) => mvCell(a, f.k, {
        l: f.l,
        kind: f.kind,
        ph: f.ph,
        tip: f.tip
    }),
    kcd: (a, f) => kcdCell(a),
    kv: (a, f) => kvCell(a, f)
};

/* Описание инлайн-редактора поля по схеме: {l — подпись, m — режим, o — список значений} */
function dEditSpec(k) {
    const f = dField(k);
    if (!f)
        return null;
    const m = {
        text: 't',
        textarea: 'a',
        num: 'n',
        date: 'd',
        time: 'tm',
        select: 's',
        ref: 's'
    }[f.comp] || 't'
      , spec = {
            l: f.l,
            m: m
        };
    if (m === 's')
        spec.o = a => dOpts(f, a);
    return spec
}
/* Ячейка поля карточки по описанию схемы */
function dCell(a, f) {
    const sp = dSpecial[f.comp]
      , vw = DVIEW[f.view] || DVIEW.text
      , why = dRoReason(f, a, true);
    if (sp)
        return sp(a, f);
    return fcell(a, {
        k: f.k,
        l: f.l,
        v: vw(f, a),
        tip: f.tip,
        mono: f.mono,
        full: f.full,
        ro: !!why,
        roWhy: why,
        roSys: isSysField(f)
    })
}
/* Ячейка обзора в ПРОСМОТРЕ (M12.18): только чтение — состав полей тот же, что в форме
   (ff || f группы DEVICE_FORM), но без инлайн-правки (data-act="ed"), без «Добавить»,
   без КЦД и без кнопки «Изменить вручную»: правка — только в режиме редактирования */
function dViewCell(a, f) {
    if (f.comp === 'kcd' || f.comp === 'kv')
        return '';
    if (f.comp === 'switch')
        return boolRO(a, f);
    if (f.comp === 'mv')
        return mvRO(a, f);
    const why = dRoReason(f, a, true);
    return fcell(a, {
        k: f.k,
        l: f.l,
        v: (DVIEW[f.view] || DVIEW.text)(f, a),
        tip: f.tip,
        mono: f.mono,
        full: f.full,
        ro: true,
        roSys: true,
        roWhy: why,
        plain: true
    })
}
/* Форма вкладки карточки: разделы схемы с ячейками полей */
function dForm(tab, a) {
    const sub = subOf(a);
    return dSections(tab, sub).map(s => '<div class="sect">' + ic(s.i, 13) + '<span>' + H(s.l) + '</span></div>' + fgrid(s.f.map(f => dCell(a, f)))).join('')
}
/* Строки связей вкладки «Связи»: подпись поля + ссылка или счётчик (DS 4.8) */
function dRefRows(a) {
    return dFields({
        tab: 'rel',
        sub: subOf(a)
    }).map(f => row(f.l, (DVIEW[f.view] || DVIEW.ref)(f, a)))
}

/* ===== Форма модального окна устройства (M10.1/M11) =====
   Значение поля: введённое в форму (draft по data-f), из записи, иначе по умолчанию */
function dModalValue(f, v) {
    v = v || {};
    if (f.k === 'tags')
        return Array.isArray(v.tags) ? v.tags.join(', ') : String(v.tags == null ? '' : v.tags);
    /* draft формы: введённое значение (имя поля формы ≠ k) приоритетнее записи */
    if (f.form && f.form !== f.k && v[f.form] !== undefined && v[f.form] !== null && v[f.form] !== '')
        return v[f.form];
    const cur = dGet(v, f.k);
    if (cur !== undefined && cur !== null && cur !== '' && !(Array.isArray(cur) && !cur.length))
        return cur;
    if (f.k === 'conn.p')
        return v.conn && CONNP[v.conn.p] ? v.conn.p : v.os === 'windows' ? 'wmi' : 'ssh';
    if (f.k === 'conn.port') {
        const p = v.conn && v.conn.port ? v.conn.port : 0;
        return p > 0 ? p : (CONNP[dModalValue(dField('conn.p'), v)] || CONNP.ssh).port
    }
    if (f.k === 'conn.acc')
        return (v.conn && v.conn.acc) || v.account || '';
    if (f.k === 'kcd')
        return '';
    return dDefVal(f)
}
/* --- Read-only политика формы (M10.1/M11/M11.1) ---
   Причина read-only, доступность правки, тултип и гард записи — в js/schema/validators.js:
   dModalSrcOf / dRoReason / isEditableField / dRoTip / dRoGuard (единый источник правды) */
/* Текст значения read-only поля формы */
function dRoText(f, v) {
    const cur = dModalValue(f, v);
    if (cur === undefined || cur === null || cur === '')
        return '';
    if (f.view === 'datetime' || f.view === 'invAt')
        return dt(cur);
    if (f.comp === 'date')
        return dmy(cur);
    if (f.comp === 'select' || f.comp === 'ref') {
        const o = dOpts(f, v).filter(x => x[0] === String(cur))[0];
        return o ? o[1] : String(cur)
    }
    if (f.comp === 'switch')
        return cur ? 'Да' : 'Нет';
    if (Array.isArray(cur))
        return cur.map(x => x && typeof x === 'object' ? x.v : x).join(', ');
    return String(cur)
}
/* Read-only поле формы: значение видно и копируется (не disabled), подпись и тултип
   с источником. Для полей сбора (M11.1) — кнопка «Изменить вручную» (подтверждение →
   src записи «вручную»); системные/производные — только просмотр, без кнопки */
function dModalRO(f, v, why) {
    const txt = dRoText(f, v)
      , sys = isSysField(f)
      , tip = dRoTip(f, v, true)
      , cap = sys ? 'система' : 'авто: ' + why.replace(DRO_AUTO, '')
      , mono = f.mono || f.k === 'ip' || f.k === 'fqdn'
      , btn = sys ? '' : B({
            act: 'ro-m',
            id: f.k,
            i: 'edit',
            tip: tip,
            v: 'gh',
            sz: 'sm'
        });
    return '<div><label class="fl">' + H(f.l) + '</label><div class="mo-ro" data-tip="' + H(tip) + '">' + '<span class="mo-v' + (mono ? ' mono' : '') + '">' + (txt ? H(txt) : '<span class="dim">—</span>') + '</span>' + '<span class="mo-s">' + H(cap) + '</span>' + btn + '</div></div>'
}
/* ===== Мультизначные поля формы устройства (M12.4) =====
   Паритет с карточкой (M12.3, js/views/card.js: mvt): группы и теги — чипсы,
   списки значений — строки «значение + источник». Правка идёт в черновик формы
   (devDraft, js/views/events.js: fm-mv-add / fm-mv-del / fm-mvcommit), запись —
   кнопкой формы (asset-save). Копия списка — в fmMvArr, запись реестра не мутируется */
function fmList(v, k) {
    const raw = (v || {})[k];
    return Array.isArray(raw) ? raw : []
}
/* Список значений (FQDN, домен, IP, MAC, DNS): строка «значение + источник» либо
   чип источника для значения внешнего сбора (mvLock — только просмотр) */
function dModalList(f, v) {
    const arr = fmList(v, f.k);
    return '<div class="mg-full"><label class="fl">' + H(f.l) + '</label><div class="mvl">'
        + arr.map((x, j) => {
            const lock = mvLock(f.k, x)
              , sc = SRC[x && x.s] || SRC.manual
              , val = x && x.v != null ? x.v : '';
            return '<div class="mv-c">'
                + '<input class="inp" data-fm="' + f.k + '" data-fi="' + j + '" value="' + H(val) + '" placeholder="' + H(f.ph || f.l) + '" aria-label="' + H(f.l) + '" autocomplete="off"' + (lock ? ' readonly data-tip="' + H('Заполнено автоматически: ' + sc.l) + '"' : '') + '>'
                + (lock ? chip(sc.c, sc.l, 'lock')
                    : '<select class="inp mv-src" data-fms="' + f.k + '" data-fi="' + j + '" aria-label="Источник значения">' + Object.keys(SRC).map(y => opt(y, SRC[y].l, x && x.s ? x.s : 'manual')).join('') + '</select><button type="button" class="ib gh xs" data-act="fm-mv-del" data-id="' + f.k + ':' + j + '" data-tip="Удалить значение" aria-label="Удалить значение">' + ic('x', 13) + '</button>')
                + '</div>'
        }
        ).join('')
        + '<button type="button" class="mv-add" data-act="fm-mv-add" data-id="' + f.k + '" data-tip="Добавить" aria-label="Добавить">' + ic('plus', 12) + '</button></div></div>'
}
/* Список ОС в форме (M12.16): строка — селект платформы (справочник OS_LIST) + поле
   версии + источник; значение строки — объект {platform, version} (data-fmf — какая
   часть составного значения меняется). Значение внешнего источника (mvLock) — только
   просмотр: подпись «платформа · версия» + чип источника */
function dModalOsList(f, v) {
    const arr = fmList(v, f.k);
    return '<div class="mg-full"><label class="fl">' + H(f.l) + '</label><div class="mvl">'
        + arr.map((x, j) => {
            const lock = mvLock(f.k, x)
              , sc = SRC[x && x.s] || SRC.manual
              , val = x && x.v && typeof x.v === 'object' ? x.v : {}
              , pl = String(val.platform == null ? '' : val.platform)
              , ver = String(val.version == null ? '' : val.version);
            if (lock)
                return '<div class="mv-c"><span class="mono">' + H(osLabel(val) || '—') + '</span>' + chip(sc.c, sc.l, 'lock') + '</div>';
            return '<div class="mv-c">'
                + '<select class="inp" data-fm="' + f.k + '" data-fi="' + j + '" data-fmf="platform" aria-label="Платформа ОС">'
                + [['', 'Платформа ОС']].concat(OS_LIST).map(o => opt(o[0], o[1], pl)).join('') + '</select>'
                + '<input class="inp" data-fm="' + f.k + '" data-fi="' + j + '" data-fmf="version" value="' + H(ver) + '" placeholder="Версия" aria-label="Версия ОС" autocomplete="off">'
                + '<select class="inp mv-src" data-fms="' + f.k + '" data-fi="' + j + '" aria-label="Источник значения">' + Object.keys(SRC).map(y => opt(y, SRC[y].l, x && x.s ? x.s : 'manual')).join('') + '</select>'
                + '<button type="button" class="ib gh xs" data-act="fm-mv-del" data-id="' + f.k + ':' + j + '" data-tip="Удалить значение" aria-label="Удалить значение">' + ic('x', 13) + '</button>'
                + '</div>'
        }
        ).join('')
        + '<button type="button" class="mv-add" data-act="fm-mv-add" data-id="' + f.k + '" data-tip="Добавить" aria-label="Добавить">' + ic('plus', 12) + '</button></div></div>'
}
/* Список технических параметров (M12.24: процессоры / диски) — составное значение строки:
   модель (v) + размер (ramGb для cpu, sizeGb для disk) + источник; сумма размеров — производное
   поле (ramGb / diskGb, sys). Правка в черновик (fm-mv-add / fm-mv-del / change по data-fm/data-fmb),
   запись — кнопкой формы (asset-save) */
function dModalTechList(f, v) {
    const arr = fmList(v, f.k)
      , cpu = f.kind === 'cpu'
      , sizeKey = cpu ? 'ramGb' : 'sizeGb'
      , sizePh = cpu ? 'RAM, ГБ' : 'Объём, ГБ';
    return '<div class="mg-full"><label class="fl">' + H(f.l) + '</label><div class="mvl">'
        + arr.map((x, j) => {
            const lock = mvLock(f.k, x)
              , sc = SRC[x && x.s] || SRC.manual
              , val = x && x.v != null ? x.v : ''
              , sz = x && x[sizeKey] != null ? x[sizeKey] : '';
            if (lock)
                return '<div class="mv-c"><span class="mono">' + H(val || '—') + '</span>' + (sz !== '' ? ' <span class="dim">· ' + H(sz) + ' ГБ</span>' : '') + chip(sc.c, sc.l, 'lock') + '</div>';
            return '<div class="mv-c">'
                + '<input class="inp" data-fm="' + f.k + '" data-fi="' + j + '" data-fmf="v" value="' + H(val) + '" placeholder="' + H(f.ph || f.l) + '" aria-label="' + H(f.l) + ': модель" autocomplete="off">'
                + '<input class="inp" data-fm="' + f.k + '" data-fi="' + j + '" data-fmf="' + sizeKey + '" value="' + H(sz) + '" placeholder="' + sizePh + '" aria-label="' + H(f.l) + ': ' + sizePh + '" autocomplete="off">'
                + '<select class="inp mv-src" data-fms="' + f.k + '" data-fi="' + j + '" aria-label="Источник значения">' + Object.keys(SRC).map(y => opt(y, SRC[y].l, x && x.s ? x.s : 'manual')).join('') + '</select>'
                + '<button type="button" class="ib gh xs" data-act="fm-mv-del" data-id="' + f.k + ':' + j + '" data-tip="Удалить значение" aria-label="Удалить значение">' + ic('x', 13) + '</button>'
                + '</div>'
        }).join('')
        + '<button type="button" class="mv-add" data-act="fm-mv-add" data-id="' + f.k + '" data-tip="Добавить" aria-label="Добавить">' + ic('plus', 12) + '</button></div></div>'
}
/* Теги в форме (M12.13): мультиселект-список значений (js/views/ui.js: msel) —
   значениями списка служат текущие теги черновика (снятая галочка удаляет тег,
   data-ms), добавление — поле в списке (data-msnew → fmMvTag). Ниже списка — чипсы
   выбранных. Правка идёт в черновик (devDraft), запись — кнопкой формы (asset-save) */
function dModalTags(f, v) {
    const arr = fmList(v, 'tags');
    return '<div class="mg-full"><label class="fl">' + H(f.l) + '</label>'
        + msel({
            k: 'tags',
            l: f.l,
            sl: 'Выбрать теги',
            opt: arr.map(x => ({
                v: String(x),
                l: String(x),
                on: true
            })),
            chips: arr,
            add: f.ph || 'Новый тег'
        }) + '</div>'
}
/* КЦД в форме (M12.4; M12.17 — вынесено из dModalField): компактные сегменты,
   как в карточке (kcdUI, js/views/card.js); выбор пишется в черновик
   (data-act="fm-kcd", значения kcdcr/kcdir/kcdar). В строке критичности (dModalCritRow)
   и в отдельной ячейке поля kcd разметка одна и та же */
function dKcdSeg(v) {
    return '<div class="kcd">' + KCDA.map(g => {
        const val = fKcdVal(v, g.k);
        return '<div class="kcd-r"><div class="kcd-l" data-tip="' + H(g.l + ' — ' + g.t) + '">' + H(g.k.toUpperCase()) + '</div>'
            + '<div class="seg" role="group" aria-label="' + H(g.l) + '">'
            + Object.keys(KCDL).map(x => '<button type="button" class="sg' + (val === x ? ' on' : '') + '" data-act="fm-kcd" data-id="' + g.k + ':' + x + '" aria-pressed="' + (val === x) + '" data-tip="' + H(KCDL[x].l) + '">' + H(x) + '</button>').join('')
            + '</div></div>'
    }
    ).join('') + '</div>'
}
/* Контрол поля формы без подписи (M12.18 — вынесено из dModalField): селект, ввод,
   число, дата, время, textarea. Read-only политика — уровнем выше (dModalField/dModalRO)
   и в построчных панелях (ovCtl, js/views/card-tabs.js) */
function dModalCtl(f, v) {
    const cur = dModalValue(f, v);
    if (f.comp === 'select' || f.comp === 'ref') {
        let o = dOpts(f, v);
        /* текущее значение, отсутствующее в справочнике, остаётся доступным для выбора */
        if (cur && !o.some(x => x[0] === String(cur)))
            o = o.concat([[String(cur), String(cur)]]);
        if (!o.length)
            return '<input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '" readonly data-tip="Нет доступных значений">';
        return '<select class="inp" data-f="' + f.form + '" style="width:100%">' + o.map(x => opt(x[0], x[1], cur == null ? '' : String(cur))).join('') + '</select>'
    }
    if (f.comp === 'num')
        return '<input class="inp" data-f="' + f.form + '" type="number" min="' + (f.min || 1) + '" max="' + (f.max || 65535) + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '">';
    if (f.comp === 'date')
        return '<input class="inp" data-f="' + f.form + '" type="date" style="width:100%" value="' + H(cur ? String(cur).slice(0, 10) : '') + '">';
    if (f.comp === 'time')
        return '<input class="inp" data-f="' + f.form + '" type="time" style="width:100%" value="' + H(cur || '') + '">';
    if (f.comp === 'textarea')
        return '<textarea class="inp" data-f="' + f.form + '" rows="3" style="width:100%">' + H(cur == null ? '' : cur) + '</textarea>';
    const ph = f.ph ? ' placeholder="' + H(f.ph) + '"' : ''
      , list = f.comp === 'mv' ? ' placeholder="prod, pci, db"' : ph;
    return '<input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '"' + list + '>'
}
/* Поле формы модального окна: подпись + контрол ввода (data-f — имя поля в S.modal.v) */
function dModalField(f, v, edit) {
    const ro = dRoReason(f, v, edit);
    if (ro && f.comp !== 'kcd')
        return dModalRO(f, v, ro);
    if (f.comp === 'kcd')
        return '<div class="mg-full">' + dKcdSeg(v) + '</div>';
    const lab = '<label class="fl">' + H(f.l) + '</label>';
    if (f.comp === 'textarea')
        return '<div class="mg-full">' + lab + dModalCtl(f, v) + '</div>';
    return '<div>' + lab + dModalCtl(f, v) + '</div>'
}
/* Переключатель формы (M12.17 — вынесен из dModalSwitch): cls — классы ячейки-обёртки
   ('mg-full mg-top' — отдельная строка формы, '' — внутри строки критичности) */
function dModalSw(f, v, cls) {
    const on = f.k === 'edr' ? v.edr !== false : !!dGet(v, f.k);
    return '<div class="sw' + (cls ? ' ' + cls : '') + (on ? ' on' : '') + '" data-act="' + (f.act || 'm-' + f.k) + '" role="switch" tabindex="0"><div class="swt"></div><span>' + H(f.l) + '</span></div>'
}
/* Переключатель модального окна (EDR, стратегическое, доступ из интернета, СЗИ) */
function dModalSwitch(f, v) {
    return dModalSw(f, v, 'mg-full mg-top')
}
/* Строка критичности в форме (M12.17): критичность (селект) + КЦД (компактные сегменты
   fm-kcd) — одна ячейка .mg-full .mg-crit вместо отдельных. Поле kcd остаётся в группе
   info (f) и в модели; в форме его ячейку заменяет эта строка (ff группы info).
   M12.18: конструктор КЦД раскрывается кнопкой (data-act="fm-kcd-tog", состояние сессии
   S.kcdOpen, по умолчанию свёрнут) — в просмотре КЦД не выводится вовсе.
   M12.19: наследование критичности (inheritCrit) из строки убрано — это отдельный
   переключатель info (ff: 'crit' → 'inheritCrit'), как в макете «Общая информация» */
function dModalCritRow(f, v, edit) {
    const kf = dField('kcd')
      , kOk = kf && dModalFieldOk(kf, v)
      , open = !!S.kcdOpen;
    return '<div class="mg-full mg-crit">' + dModalField(f, v, edit)
        + (kOk ? B({
            act: 'fm-kcd-tog',
            i: 'shield',
            tip: 'Конструктор КЦД — требования CR / IR / AR',
            v: 'gh',
            sz: 'sm'
        }) : '')
        + (kOk && open ? '<div class="mg-kcd">' + dKcdSeg(v) + '</div>' : '') + '</div>'
}
/* Группы устройств в форме (M12.13): мультиселект-список по справочнику S.grps
   (js/views/ui.js: msel) — чекбоксы data-ms="groups" (значение — id группы), ниже
   списка чипсы выбранных; правка идёт в черновик (devDraft) */
function dModalGroups(f, v) {
    const g = Array.isArray(v.groups) ? v.groups : [];
    return '<div class="mg-full"><label class="fl">' + H(f.l) + '</label>'
        + msel({
            k: 'groups',
            l: f.l,
            sl: 'Выбрать группы',
            opt: S.grps.map(x => ({
                v: x.id,
                l: x.n,
                on: g.indexOf(x.id) > -1
            })),
            chips: g.map(x => GRP(x) ? GRP(x).n : x)
        }) + '</div>'
}
/* Применимость поля формы к подтипу записи (f.subs; M11) */
function dModalFieldOk(f, v) {
    return !(f.subs && f.subs.indexOf(subOf(v)) < 0)
}
/* Ячейка формы по типу поля схемы: группы, список значений, переключатель, поле ввода.
   M12.17: критичность — строка «селект + КЦД + наследование» (dModalCritRow) */
function dModalCell(f, v, edit) {
    if (f.k === 'crit')
        return dModalCritRow(f, v, edit);
    if (f.comp === 'mv' && f.kind === 'group')
        return dModalGroups(f, v);
    if (f.comp === 'mv' && f.kind === 'tag')
        return dModalTags(f, v);
    if (f.comp === 'mv' && f.kind === 'val')
        return dModalList(f, v);
    if (f.comp === 'mv' && f.kind === 'os')
        return dModalOsList(f, v);
    if (f.comp === 'mv' && (f.kind === 'cpu' || f.kind === 'disk'))
        return dModalTechList(f, v);
    if (f.comp === 'switch')
        return dModalSwitch(f, v);
    if (f.comp === 'mv')
        return '<div><label class="fl">' + H(f.l) + ' (через запятую)</label><input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(dModalValue(f, v)) + '" placeholder="' + H(f.ph || 'prod, pci, db') + '"></div>';
    return dModalField(f, v, edit)
}
/* Значение КЦД в форме (M12.4): свежий выбор черновика (kcdcr/kcdir/kcdar),
   иначе значение записи, иначе «X» — как в kcdOf (js/views/events.js) */
function fKcdVal(v, k) {
    const nw = (v || {})['kcd' + k];
    return KCDL[nw] ? nw : (((v || {}).kcd || {})[k] || 'X')
}
/* Группа полей формы (M12.15): сворачиваемая панель ovSec (js/views/card-tabs.js) —
   тот же компонент и то же состояние S.dcol, что в просмотре карточки; тело — сетка
   .mgrid (2 колонки → 1 на узких экранах). M12.17: состав полей формы — g.ff
   (если задан), иначе g.f — состав обзора */
function dModalGroupHTML(g, v, edit) {
    const list = (g.ff || g.f).map(k => dField(k)).filter(f => f && dModalFieldOk(f, v));
    if (!list.length)
        return '';
    return ovSec(g.k, g.i || 'list', g.l, '<div class="grid mgrid">' + list.map(f => dModalCell(f, v, edit)).join('') + '</div>')
}
/* Поля вкладки формы вне «Общей информации» (cfg, rel): все поля схемы с f.form,
   применимые к подтипу и не входящие в группы DEVICE_FORM */
function dModalTabFields(tab, v) {
    const used = {};
    DEVICE_FORM.forEach(g => g.f.forEach(k => {
        used[k] = 1
    }
    ));
    return DEVICE_FIELDS.filter(f => f.tab === tab && f.form && !used[f.k] && dModalFieldOk(f, v))
}
/* Доступные вкладки формы: «Общая информация» + вкладки DEVICE_TABS с полями формы
   либо с группой DEVICE_FORM (M12.19: «Сбор данных» — группа collect).
   M12.14a: вкладка «Связи» (rel) формой не выводится — её поля (bp/ok/is/net/dev)
   показываются группой в «Общей информации» (dModalTabHTML) */
function dModalTabs(v) {
    return DEVICE_TABS.filter(t => (t.k === 'ov' || dModalTabFields(t.k, v).length || DEVICE_FORM.some(g => g.tab === t.k)) && t.k !== 'rel')
}
/* Тело вкладки формы: ov — сплит колонок (актив | настройки + сбор данных);
   M12.2: при правке (edit) — 3 колонки (.mform.c3): третья — сворачиваемые секции
   Overview (ovSide по cardCtx черновика v); создание (edit: false) —
   прежние 2 колонки, без боковой колонки.
   M12.14a: вкладка «Связи» формой не выводится, её поля (bp/ok/is/net/dev) — группа
   «Связи и положение в модели КИИ» под сплитом (и при правке, и при создании).
   M12.14b: плитки KPI (ovKpi) из тела убраны — их рендерит pDevForm над формой
   (js/views/device-page.js), cardCtx считается один раз и передаётся в o.c.
   M12.15: колонки — как в ovTab (лево: info + os; центр: legacy + sys при правке и
   sys + collect при создании; право: ovSide + collect при правке); группы — панели
   ovSec (dModalGroupHTML), состояние сворачивания общее с просмотром (S.dcol).
   M12.16: центр — + группа tech; при правке секция «Средства безопасности» — ovSide
   в режиме правки (переключатели av / siem / scanner), группа sec в колонки не идёт;
   при создании группа sec (три переключателя) выводится последней в центре.
   M12.17: раскладка по макету «Общая информация» — лево info + os (в форме только
   список ОС), центр legacy + sys + tech (legacy — первая, только в форме), право
   sec + agent (ovSide, правка) + collect.
   M12.18: просмотр = зеркало формы: лево info + os + rel («Связи и положение в модели
   КИИ» — панель под «ОС», блок .sect под сплитом убран), центр sys + tech, право
   sec (ovSide: только «Средства безопасности») + collect; legacy из формы убрана.
   M12.19: «Сбор данных» — вкладка формы (группа collect DEVICE_FORM: профиль сбора и
   параметры подключения conn.*); в «Общей информации» справа — только список
   источников сбора (ovCollect, просмотр). Вкладка формы вне «Общей информации» —
   группы DEVICE_FORM этой вкладки (панели ovSec) + её поля dModalTabFields */
function dModalTabHTML(tab, v, edit, cx) {
    if (tab === 'ov') {
        const G = keys => DEVICE_FORM.filter(g => g.tab === 'ov' && keys.indexOf(g.k) > -1)
          , L = G(['info', 'os', 'rel'])
          , M = G(['sys', 'tech'])
          , ext = edit ? [] : dModalTabs(v).filter(t => t.k !== 'ov')
          , extra = ext.map(t => ({
                l: t.l,
                i: t.i,
                f: dModalTabFields(t.k, v),
                g: DEVICE_FORM.filter(g => g.tab === t.k)
            })).filter(g => g.f.length || g.g.length).map(g => '<div class="mform-g">' + g.g.map(x => dModalGroupHTML(x, v, edit)).join('')
                + (g.f.length ? '<div class="sect">' + ic(g.i || 'list', 13) + '<span>' + H(g.l) + '</span></div><div class="grid mgrid">' + g.f.map(f => dModalCell(f, v, edit)).join('') + '</div>' : '') + '</div>').join('')
          , c = edit ? (cx || cardCtx(v)) : null
          , gHTML = list => list.map(g => dModalGroupHTML(g, v, edit)).join('');
        return '<div class="mform' + (c ? ' c3' : '') + '"><div class="mform-c">' + gHTML(L) + '</div>'
            + '<div class="mform-c">' + gHTML(M) + '</div>'
            + (c ? '<div class="mform-c">' + ovSide(v, c, {
                edit: true
            }) + ovCollect(v, c) + '</div>' : '') + '</div>' + extra
    }
    const gs = DEVICE_FORM.filter(g => g.tab === tab).map(g => dModalGroupHTML(g, v, edit)).join('')
      , fs = dModalTabFields(tab, v);
    const formBody = gs + (fs.length ? '<div class="grid mgrid">' + fs.map(f => dModalCell(f, v, edit)).join('') + '</div>' : '');
    /* M12.24: в режиме редактирования вкладки карточки без полей формы (net/svc/vuln/aud/dup/attrs/cfg)
       показывают read-only тело карточки (cardTabs), чтобы был полный таб-бар и переходы, как в просмотре */
    if (edit && !formBody && tab !== 'ov') {
        const cc = cx || (typeof cardCtx === 'function' ? cardCtx(v) : null);
        if (cc)
            return cardTabs(DEVICE_TABS, tab, v, cc)
    }
    return formBody
}
/* Форма модального окна устройства: состав — DEVICE_FORM (ov) и поля формы вкладок
   DEVICE_TABS; o = {edit — правка записи, tab — активная вкладка формы, c — готовый
   cardCtx черновика (необязателен, M12.14b)}.
   Создание (edit: false): одна вкладка «Общая информация», таб-бар скрыт.
   Переключение вкладки (data-act="mtab") перерисовывает только тело: draft формы
   живёт в S.modal.v и не сбрасывается. */
function dModalForm(v, o) {
    v = v || {};
    o = o || {};
    const edit = o.edit !== undefined ? !!o.edit : !!v.id
      , list = edit ? DEVICE_TABS.filter(t => t.k !== 'rel' && !(t.sub && t.sub.indexOf(subOf(v)) < 0)) : dModalTabs(v)
      , tab = edit && list.some(t => t.k === o.tab) ? o.tab : 'ov';
    return (edit && list.length > 1 ? tabs(list, tab, 'mtab') : '') + '<div role="tabpanel">' + dModalTabHTML(tab, v, edit, o.c) + '</div>'
}

