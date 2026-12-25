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
      , vw = DVIEW[f.view] || DVIEW.text;
    if (sp)
        return sp(a, f);
    return fcell(a, {
        k: f.k,
        l: f.l,
        v: vw(f, a),
        tip: f.tip,
        mono: f.mono,
        full: f.full,
        ro: f.ro || f.sys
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
/* --- Read-only политика формы (M10.1/M11) ---
   Источник значения поля: у списков [{v, s}] — по элементам, у одиночных — src записи */
function dModalSrcOf(f, v) {
    const val = dGet(v || {}, f.k);
    if (Array.isArray(val) && val.length && val.every(x => x && typeof x === 'object' && x.s !== undefined))
        return val.every(x => x.s === 'manual') ? 'manual' : (val.filter(x => x.s !== 'manual')[0] || {}).s;
    return (v || {}).src || 'manual'
}
/* Причина read-only рендера поля формы: '' — поле редактируемо.
   Системные и производные (sys/ro) — всегда; поля сбора (auto) в режиме правки —
   если заполнены и источник не «вручную»; пустые — под ручной ввод.
   Управляющие элементы (switch / kcd / mv / kv) редактируемы. */
function dRoReason(f, v, edit) {
    if (!f)
        return '';
    if (f.sys || f.ro)
        return 'Заполнено автоматически: система';
    if (!edit || !f.auto || f.comp === 'switch' || f.comp === 'kcd' || f.comp === 'mv' || f.comp === 'kv')
        return '';
    const val = dGet(v || {}, f.k);
    if (val === undefined || val === null || val === '' || (Array.isArray(val) && !val.length))
        return '';
    const s = dModalSrcOf(f, v);
    if (!s || s === 'manual')
        return '';
    return 'Заполнено автоматически: ' + ((SRC[s] || {}).l || s)
}
/* Единый хелпер доступности поля для правки (используется формой, с M11.1 — проверками) */
function isEditableField(f, v, edit) {
    return !dRoReason(f, v, edit)
}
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
   с источником «Заполнено автоматически: <источник>» */
function dModalRO(f, v, why) {
    const txt = dRoText(f, v)
      , cap = why.indexOf('система') > -1 ? 'система' : 'авто: ' + why.replace('Заполнено автоматически: ', '')
      , mono = f.mono || f.k === 'ip' || f.k === 'fqdn';
    return '<div><label class="fl">' + H(f.l) + '</label><div class="mo-ro" data-tip="' + H(why) + '">' + '<span class="mo-v' + (mono ? ' mono' : '') + '">' + (txt ? H(txt) : '<span class="dim">—</span>') + '</span>' + '<span class="mo-s">' + H(cap) + '</span></div></div>'
}
/* Список значений мультизначного поля (IP/MAC/DNS) в форме: только чтение,
   правка набора — в карточке узла; подпись — источник значений */
function dModalList(f, v) {
    const raw = dGet(v || {}, f.k)
      , arr = Array.isArray(raw) ? raw.filter(Boolean) : []
      , vals = arr.map(x => x && typeof x === 'object' ? x.v : x)
      , s = arr.map(x => x && typeof x === 'object' && x.s && x.s !== 'manual' ? x.s : '').filter(Boolean)[0]
      , why = s ? 'Заполнено автоматически: ' + ((SRC[s] || {}).l || s) : 'Список значений поля: правка — в карточке устройства'
      , cap = s ? ((SRC[s] || {}).l || 'авто') : 'список';
    return '<div><label class="fl">' + H(f.l) + '</label><div class="mo-ro" data-tip="' + H(why) + '">' + '<span class="mo-v mono">' + (vals.length ? H(vals.join(', ')) : '<span class="dim">—</span>') + '</span>' + '<span class="mo-s">' + H(cap) + '</span></div></div>'
}
/* Поле формы модального окна: подпись + контрол ввода (data-f — имя поля в S.modal.v) */
function dModalField(f, v, edit) {
    const ro = dRoReason(f, v, edit);
    if (ro && f.comp !== 'kcd')
        return dModalRO(f, v, ro);
    const cur = dModalValue(f, v);
    if (f.comp === 'kcd')
        return KCDA.map(g => {
            const nw = v['kcd' + g.k]
              , val = KCDL[nw] ? nw : ((v.kcd || {})[g.k] || 'X');
            return '<div><label class="fl">' + H(g.l) + '</label><select class="inp" data-f="kcd' + g.k + '" style="width:100%">' + Object.keys(KCDL).map(x => opt(x, KCDL[x].l, val)).join('') + '</select></div>'
        }
        ).join('');
    const lab = '<label class="fl">' + H(f.l) + '</label>';
    if (f.comp === 'select' || f.comp === 'ref') {
        let o = dOpts(f, v);
        /* текущее значение, отсутствующее в справочнике, остаётся доступным для выбора */
        if (cur && !o.some(x => x[0] === String(cur)))
            o = o.concat([[String(cur), String(cur)]]);
        if (!o.length)
            return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '" readonly data-tip="Нет доступных значений"></div>';
        return '<div>' + lab + '<select class="inp" data-f="' + f.form + '" style="width:100%">' + o.map(x => opt(x[0], x[1], cur == null ? '' : String(cur))).join('') + '</select></div>'
    }
    if (f.comp === 'num')
        return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" type="number" min="' + (f.min || 1) + '" max="' + (f.max || 65535) + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '"></div>';
    if (f.comp === 'date')
        return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" type="date" style="width:100%" value="' + H(cur ? String(cur).slice(0, 10) : '') + '"></div>';
    if (f.comp === 'time')
        return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" type="time" style="width:100%" value="' + H(cur || '') + '"></div>';
    if (f.comp === 'textarea')
        return '<div class="mg-full">' + lab + '<textarea class="inp" data-f="' + f.form + '" rows="3" style="width:100%">' + H(cur == null ? '' : cur) + '</textarea></div>';
    const ph = f.ph ? ' placeholder="' + H(f.ph) + '"' : ''
      , list = f.comp === 'mv' ? ' placeholder="prod, pci, db"' : ph;
    return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '"' + list + '></div>'
}
/* Переключатель модального окна (EDR, стратегическое, доступ из интернета) */
function dModalSwitch(f, v) {
    const on = f.k === 'edr' ? v.edr !== false : !!dGet(v, f.k);
    return '<div class="sw mg-full mg-top' + (on ? ' on' : '') + '" data-act="' + (f.act || 'm-' + f.k) + '" role="switch" tabindex="0"><div class="swt"></div><span>' + H(f.l) + '</span></div>'
}
/* Группы устройств в модальном окне: переключатели по справочнику S.grps */
function dModalGroups(f, v) {
    const g = Array.isArray(v.groups) ? v.groups : [];
    return '<div class="mg-full mg-top"><label class="fl">' + H(f.l) + '</label>' + S.grps.map(x => '<div class="sw' + (g.indexOf(x.id) > -1 ? ' on' : '') + '" data-act="m-grp" data-id="' + x.id + '" role="switch" tabindex="0"><div class="swt"></div><span>' + H(x.n) + '</span></div>').join('') + '</div>'
}
/* Применимость поля формы к подтипу записи (f.subs; M11) */
function dModalFieldOk(f, v) {
    return !(f.subs && f.subs.indexOf(subOf(v)) < 0)
}
/* Ячейка формы по типу поля схемы: группы, список значений, переключатель, поле ввода */
function dModalCell(f, v, edit) {
    if (f.comp === 'mv' && f.kind === 'group')
        return dModalGroups(f, v);
    if (f.comp === 'mv' && f.kind === 'val')
        return dModalList(f, v);
    if (f.comp === 'switch')
        return dModalSwitch(f, v);
    if (f.comp === 'mv')
        return '<div><label class="fl">' + H(f.l) + ' (через запятую)</label><input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(dModalValue(f, v)) + '" placeholder="' + H(f.ph || 'prod, pci, db') + '"></div>';
    return dModalField(f, v, edit)
}
/* Группа полей формы: заголовок с иконкой и сетка .mgrid (2 колонки → 1 на узких экранах) */
function dModalGroupHTML(g, v, edit) {
    const list = g.f.map(k => dField(k)).filter(f => f && dModalFieldOk(f, v));
    if (!list.length)
        return '';
    return '<div class="mform-g"><div class="sect">' + ic(g.i || 'list', 13) + '<span>' + H(g.l) + '</span></div><div class="grid mgrid">' + list.map(f => dModalCell(f, v, edit)).join('') + '</div></div>'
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
/* Доступные вкладки формы: «Общая информация» + вкладки DEVICE_TABS с полями формы */
function dModalTabs(v) {
    return DEVICE_TABS.filter(t => t.k === 'ov' || dModalTabFields(t.k, v).length)
}
/* Тело вкладки формы: ov — сплит 2 колонки (актив | настройки + сбор данных);
   при создании (таб-бара нет) под сплитом выводятся поля остальных вкладок формы,
   чтобы состав полей совпадал с правкой (bp/ok/is/net/dev) */
function dModalTabHTML(tab, v, edit) {
    if (tab === 'ov') {
        const L = DEVICE_FORM.filter(g => g.tab === 'ov' && g.k === 'info')
          , R = DEVICE_FORM.filter(g => g.tab === 'ov' && g.k !== 'info')
          , extra = edit ? '' : dModalTabs(v).filter(t => t.k !== 'ov').map(t => '<div class="mform-g"><div class="sect">' + ic(t.i || 'list', 13) + '<span>' + H(t.l) + '</span></div><div class="grid mgrid">' + dModalTabFields(t.k, v).map(f => dModalCell(f, v, edit)).join('') + '</div></div>').join('');
        return '<div class="mform"><div class="mform-c">' + L.map(g => dModalGroupHTML(g, v, edit)).join('') + '</div><div class="mform-c">' + R.map(g => dModalGroupHTML(g, v, edit)).join('') + '</div></div>' + extra
    }
    return '<div class="grid mgrid">' + dModalTabFields(tab, v).map(f => dModalCell(f, v, edit)).join('') + '</div>'
}
/* Форма модального окна устройства: состав — DEVICE_FORM (ov) и поля формы вкладок
   DEVICE_TABS; o = {edit — правка записи, tab — активная вкладка формы}.
   Создание (edit: false): одна вкладка «Общая информация», таб-бар скрыт.
   Переключение вкладки (data-act="mtab") перерисовывает только тело: draft формы
   живёт в S.modal.v и не сбрасывается. */
function dModalForm(v, o) {
    v = v || {};
    o = o || {};
    const edit = o.edit !== undefined ? !!o.edit : !!v.id
      , list = dModalTabs(v)
      , tab = edit && list.some(t => t.k === o.tab) ? o.tab : 'ov';
    return (edit && list.length > 1 ? tabs(list, tab, 'mtab') : '') + '<div role="tabpanel">' + dModalTabHTML(tab, v, edit) + '</div>'
}

