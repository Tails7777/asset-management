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

/* Значение поля в форме модального окна: введённое, из записи, иначе по умолчанию */
function dModalValue(f, v) {
    v = v || {};
    if (f.k === 'tags')
        return Array.isArray(v.tags) ? v.tags.join(', ') : String(v.tags == null ? '' : v.tags);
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
/* Поле формы модального окна: подпись + контрол ввода (data-f — имя поля в S.modal.v) */
function dModalField(f, v) {
    const cur = dModalValue(f, v);
    if (f.comp === 'kcd')
        return KCDA.map(g => '<div><label class="fl">' + H(g.l) + '</label><select class="inp" data-f="kcd' + g.k + '" style="width:100%">' + Object.keys(KCDL).map(x => opt(x, KCDL[x].l, (v.kcd || {})[g.k] || 'X')).join('') + '</select></div>').join('');
    const lab = '<label class="fl">' + H(f.l) + '</label>';
    if (f.comp === 'select' || f.comp === 'ref') {
        let o = dOpts(f, v);
        /* текущее значение, отсутствующее в справочнике, остаётся доступным для выбора */
        if (cur && !o.some(x => x[0] === String(cur)))
            o = o.concat([[String(cur), String(cur)]]);
        if (!o.length)
            return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '" disabled></div>';
        return '<div>' + lab + '<select class="inp" data-f="' + f.form + '" style="width:100%">' + o.map(x => opt(x[0], x[1], cur == null ? '' : String(cur))).join('') + '</select></div>'
    }
    if (f.comp === 'num')
        return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" type="number" min="' + (f.min || 1) + '" max="' + (f.max || 65535) + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '"></div>';
    if (f.comp === 'date')
        return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" type="date" style="width:100%" value="' + H(cur ? String(cur).slice(0, 10) : '') + '"></div>';
    if (f.comp === 'time')
        return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" type="time" style="width:100%" value="' + H(cur || '') + '"></div>';
    if (f.comp === 'textarea')
        return '<div style="grid-column:1/-1">' + lab + '<textarea class="inp" data-f="' + f.form + '" rows="3" style="width:100%">' + H(cur == null ? '' : cur) + '</textarea></div>';
    const ph = f.ph ? ' placeholder="' + H(f.ph) + '"' : ''
      , list = f.comp === 'mv' ? ' placeholder="prod, pci, db"' : ph;
    return '<div>' + lab + '<input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(cur == null ? '' : cur) + '"' + list + '></div>'
}
/* Переключатель модального окна (EDR, стратегическое, доступ из интернета) */
function dModalSwitch(f, v) {
    const on = f.k === 'edr' ? v.edr !== false : !!dGet(v, f.k);
    return '<div class="sw' + (on ? ' on' : '') + '" data-act="' + (f.act || 'm-' + f.k) + '" style="margin-top:12px;grid-column:1/-1" role="switch" tabindex="0"><div class="swt"></div><span>' + H(f.l) + '</span></div>'
}
/* Группы устройств в модальном окне: переключатели по справочнику S.grps */
function dModalGroups(f, v) {
    const g = Array.isArray(v.groups) ? v.groups : [];
    return '<div style="margin-top:12px;grid-column:1/-1"><label class="fl">' + H(f.l) + '</label>' + S.grps.map(x => '<div class="sw' + (g.indexOf(x.id) > -1 ? ' on' : '') + '" data-act="m-grp" data-id="' + x.id + '" role="switch" tabindex="0"><div class="swt"></div><span>' + H(x.n) + '</span></div>').join('') + '</div>'
}
/* Форма модального окна устройства по составу DEVICE_FORM */
function dModalForm(v) {
    v = v || {};
    const out = [];
    DEVICE_FORM.forEach(g => {
        out.push('<div class="kl" style="grid-column:1/-1;margin-top:4px">' + H(g.l) + '</div>');
        g.f.forEach(k => {
            const f = dField(k);
            if (!f)
                return;
            if (f.comp === 'mv' && f.kind === 'group')
                out.push(dModalGroups(f, v));
            else if (f.comp === 'switch')
                out.push(dModalSwitch(f, v));
            else if (f.comp === 'mv')
                out.push('<div><label class="fl">' + H(f.l) + ' (через запятую)</label><input class="inp" data-f="' + f.form + '" style="width:100%" value="' + H(dModalValue(f, v)) + '" placeholder="prod, pci, db"></div>');
            else
                out.push(dModalField(f, v))
        }
        )
    }
    );
    return '<div class="grid" style="grid-template-columns:1fr 1fr">' + out.join('') + '</div>'
}

