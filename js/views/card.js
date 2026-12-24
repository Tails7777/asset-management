/* ===== Efros AM · views: карточка устройства (конструктор критичности) =====
   Ячейки полей fcell/fgrid, инлайн-редактирование (edStart/edCommit/edCancel),
   сегментированный КЦД (kcdUI), мультизначные поля вкладками слева (mvt)
   с источником значения. Зависимости: constants.js, utils.js, state.js, ui.js. */

/* Режимы инлайн-редактирования: t — текст, a — многострочный, n — число,
   d — дата, tm — время ЧЧ:ММ, s — выбор из справочника (o — список [значение, подпись]) */
const EDF = {
    host: {
        l: 'Имя узла',
        m: 't'
    },
    fqdn: {
        l: 'FQDN',
        m: 't'
    },
    domain: {
        l: 'Домен',
        m: 't'
    },
    desc: {
        l: 'Описание',
        m: 'a'
    },
    role: {
        l: 'Роль устройства',
        m: 't'
    },
    own: {
        l: 'Владелец',
        m: 't'
    },
    hostOwn: {
        l: 'Владелец хоста',
        m: 't'
    },
    invno: {
        l: 'Инвентарный номер',
        m: 't'
    },
    loc: {
        l: 'Расположение',
        m: 't'
    },
    room: {
        l: 'Помещение',
        m: 't'
    },
    contract: {
        l: 'Контракт на поддержку',
        m: 't'
    },
    suppEnd: {
        l: 'Окончание поддержки',
        m: 'd'
    },
    sub: {
        l: 'Тип устройства',
        m: 's',
        o: () => Object.keys(SUBS).map(k => [k, SUBS[k].l])
    },
    crit: {
        l: 'Критичность',
        m: 's',
        o: () => Object.keys(CRIT).map(k => [k, CRIT[k].l])
    },
    os: {
        l: 'Платформа',
        m: 's',
        o: () => [['linux', 'Linux'], ['windows', 'Windows']]
    },
    osn: {
        l: 'Версия ОС',
        m: 't'
    },
    org: {
        l: 'Организация',
        m: 's',
        o: () => S.orgs.filter(x => (x.t || 'org') === 'org').map(x => [x.id, x.n])
    },
    ou: {
        l: 'Подразделение-владелец',
        m: 's',
        o: a => orgKids(a.org).map(x => [x.id, x.n])
    },
    src: {
        l: 'Источник',
        m: 's',
        o: () => Object.keys(SRC).map(k => [k, SRC[k].l])
    },
    invAt: {
        l: 'Последняя инвентаризация',
        m: 'd'
    },
    account: {
        l: 'Учётная запись',
        m: 't'
    },
    priv: {
        l: 'Повышение привилегий',
        m: 's',
        o: () => Object.keys(PRIVL).map(k => [k, PRIVL[k].l])
    },
    cport: {
        l: 'Порт',
        m: 'n'
    },
    agent: {
        l: 'Агент',
        m: 't'
    },
    agentAt: {
        l: 'Агент установлен',
        m: 'd'
    },
    col: {
        l: 'Узел сбора',
        m: 's',
        o: () => COLS.map(c => [c.id, c.n + ' · ' + c.ip])
    },
    wFrom: {
        l: 'Окно сканирования: начало',
        m: 'tm'
    },
    wTo: {
        l: 'Окно сканирования: окончание',
        m: 'tm'
    },
    'conn.p': {
        l: 'Протокол подключения',
        m: 's',
        o: () => Object.keys(CONNP).map(k => [k, CONNP[k].l])
    },
    'conn.port': {
        l: 'Порт подключения',
        m: 'n'
    },
    'conn.acc': {
        l: 'Учётная запись подключения',
        m: 't'
    }
};
/* Чтение и запись значения поля устройства, в т.ч. вложенного (conn.p) */
const fGet = (a, k) => k.indexOf('.') > 0 ? (a[k.split('.')[0]] || {})[k.split('.')[1]] : a[k];
function fSet(a, k, v) {
    const p = String(k).split('.');
    if (p.length > 1) {
        a[p[0]] = a[p[0]] || {};
        a[p[0]][p[1]] = v
    } else
        a[k] = v
}
const dmy = t => t ? new Date(t).toLocaleDateString('ru-RU') : '';
const IPv4 = v => /^(\d{1,3}\.){3}\d{1,3}$/.test(v) && v.split('.').every(o => +o >= 0 && +o <= 255)
  , IPv6 = v => /^[0-9a-fA-F:]{3,39}$/.test(v) && v.indexOf(':') > -1
  , MAC = v => /^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$/.test(v);

/* Контрол редактирования поля: id="edv" — единая точка фокуса после рендера */
function fEdit(a, k) {
    const d = EDF[k] || {
        l: k,
        m: 't'
    }
      , v = fGet(a, k)
      , al = ' aria-label="' + H(d.l || k) + '"'
      , id = ' id="edv" data-ed="' + k + '"';
    if (d.m === 's') {
        const o = d.o ? d.o(a) : [];
        if (!o.length)
            return '<div class="mv-e">Нет доступных значений: сначала укажите родителя</div>';
        return '<select class="inp"' + id + al + '>' + o.map(x => opt(String(x[0]), x[1], v == null ? '' : String(v))).join('') + '</select>'
    }
    if (d.m === 'd')
        return '<input class="inp"' + id + ' type="date" value="' + H(v ? String(v).slice(0, 10) : '') + '"' + al + '>';
    if (d.m === 'a')
        return '<textarea class="inp"' + id + ' rows="3" placeholder="Описание устройства"' + al + '>' + H(v || '') + '</textarea>';
    if (d.m === 'n')
        return '<input class="inp"' + id + ' type="number" min="1" max="65535" value="' + H(v == null ? '' : v) + '"' + al + '>';
    if (d.m === 'tm')
        return '<input class="inp"' + id + ' type="time" value="' + H(v || '') + '"' + al + '>';
    return '<input class="inp"' + id + ' value="' + H(v == null ? '' : v) + '"' + al + ' autocomplete="off">'
}
/* Ячейка поля: подпись сверху, значение (клик → редактирование) снизу */
function fcell(a, o) {
    const editing = !!(S.ed && S.ed.a === a.id && S.ed.f === o.k)
      , can = !o.ro && !!o.k
      , val = o.v === '' || o.v == null ? '<span class="nonev">не задано</span>' : o.v;
    return '<div class="fc' + (o.full ? ' full' : '') + (editing ? ' ed' : '') + (can && !editing ? ' clk' : '') + '">'
        + '<div class="fc-h"><span class="fk"' + (o.tip ? ' data-tip="' + H(o.tip) + '"' : '') + '>' + H(o.l) + '</span>'
        + (can && !editing ? '<span class="fe">' + ic('edit', 11) + '</span>' : '') + '</div>'
        + '<div class="fv' + (o.mono ? ' mono' : '') + (can && !editing ? ' clk' : '') + '"'
        + (can && !editing ? ' data-act="ed" data-id="' + H(o.k) + '" role="button" tabindex="0"' : '') + '>'
        + (editing ? fEdit(a, o.k) : val) + '</div></div>'
}
const fgrid = arr => '<div class="fgrid">' + arr.filter(Boolean).join('') + '</div>';
/* Ячейка-переключатель (стратегическое устройство, интернет, EDR) */
const boolCell = (a, k, l, tip) => '<div class="fc"><div class="fc-h"><span class="fk"' + (tip ? ' data-tip="' + H(tip) + '"' : '') + '>' + H(l) + '</span></div>'
    + '<div class="fv"><button type="button" class="sw' + (a[k] ? ' on' : '') + '" data-act="ed-bool" data-id="' + k + '" aria-pressed="' + !!a[k] + '">'
    + '<span class="swt"></span><span>' + (a[k] ? 'Да' : 'Нет') + '</span></button></div></div>';
/* Конструктор КЦД: три требования (CR/IR/AR) по четыре уровня (X/L/M/H) */
function kcdUI(a) {
    const k = a.kcd || {};
    return '<div class="kcd">' + KCDA.map(g => '<div class="kcd-r"><div class="kcd-l" data-tip="' + H(g.t) + '">' + H(g.l) + '</div>'
        + '<div class="seg" role="group" aria-label="' + H(g.l) + '">'
        + Object.keys(KCDL).map(v => '<button type="button" class="sg' + (k[g.k] === v ? ' on' : '') + '" data-act="ed-kcd" data-id="' + g.k + ':' + v + '" aria-pressed="' + (k[g.k] === v) + '">' + H(KCDL[v].l) + '</button>').join('')
        + '</div></div>').join('') + '</div>'
}
const kcdCell = a => '<div class="fc full"><div class="fc-h"><span class="fk" data-tip="КЦД: требования к конфиденциальности (CR), целостности (IR) и доступности (AR)">КЦД · конструктор определения критичности</span></div>' + kcdUI(a) + '</div>';

/* Мультизначное поле: вкладки значений слева внутри ячейки.
   o.kind: val — значение + источник (IP/MAC/DNS), tag — свободный текст,
   group — ссылка на группу из справочника S.grps */
function mvt(a, k, o) {
    const arr = a[k] || []
      , n = arr.length
      , i = clamp(S.mvi[k] | 0, 0, Math.max(0, n - 1))
      , lab = x => o.kind === 'group' ? GRP(x) ? GRP(x).n : x : x && x.v != null ? x.v : x || ''
      , src = x => o.kind === 'val' && x && x.s ? SRC[x.s] ? SRC[x.s].l : '' : ''
      , tabs = arr.map((x, j) => '<button type="button" class="mv-b' + (j === i ? ' on' : '') + '" data-act="ed-mv" data-id="' + k + ':' + j + '" role="tab" aria-selected="' + (j === i) + '">'
            + '<span>' + H(lab(x) || '—') + '</span>' + (src(x) ? '<i>' + H(src(x)) + '</i>' : '') + '</button>').join('')
      , del = '<button type="button" class="ib gh sm" data-act="ed-mv-del" data-id="' + k + ':' + i + '" data-tip="Удалить значение" aria-label="Удалить значение">' + ic('x', 15) + '</button>'
      , add = '<button type="button" class="mv-add" data-act="ed-mv-add" data-id="' + k + '">' + ic('plus', 12) + '<span>Добавить</span></button>';
    let ctl = '';
    if (o.kind === 'group') {
        const free = S.grps.filter(g => !arr.includes(g.id));
        ctl = '<select class="inp" data-mv="' + k + '" data-i="' + i + '" aria-label="' + H(o.l) + '"' + (free.length ? '' : ' disabled') + '>'
            + opt('', free.length ? 'Добавить группу…' : 'Все группы добавлены', '') + free.map(g => opt(g.id, g.n, '')).join('') + '</select>'
            + (n ? del : '')
    } else if (o.kind === 'val') {
        const cur = arr[i] || {
            v: '',
            s: 'manual'
        };
        ctl = (n ? '<input class="inp" data-mv="' + k + '" data-i="' + i + '" value="' + H(cur.v) + '" placeholder="' + H(o.ph || '') + '" aria-label="' + H(o.l) + '" autocomplete="off">'
                + '<select class="inp mv-src" data-mv="' + k + '" data-src="1" data-i="' + i + '" aria-label="Источник значения">' + Object.keys(SRC).map(x => opt(x, SRC[x].l, cur.s)).join('') + '</select>' + del : '') + add
    } else
        ctl = (n ? '<input class="inp" data-mv="' + k + '" data-i="' + i + '" value="' + H(arr[i] || '') + '" placeholder="' + H(o.ph || '') + '" aria-label="' + H(o.l) + '" autocomplete="off">' + del : '') + add;
    return '<div class="mvt">' + (n ? '<div class="mv-t" role="tablist" aria-label="' + H(o.l) + '">' + tabs + '</div>' : '') + '<div class="mv-c">' + ctl + '</div></div>'
}
/* Ячейка мультизначного поля */
const mvCell = (a, k, o) => '<div class="fc"><div class="fc-h"><span class="fk"' + (o.tip ? ' data-tip="' + H(o.tip) + '"' : '') + '>' + H(o.l) + '</span></div>' + mvt(a, k, o) + '</div>';

/* ===== Инлайн-редактирование полей карточки ===== */
function focusEd() {
    const x = $('#edv');
    if (!x)
        return;
    x.focus();
    if (x.tagName === 'INPUT' && x.select)
        try {
            x.select()
        } catch (e) {}
}
function edStart(f) {
    if (!S.pid || !EDF[f] || !A(S.pid))
        return;
    S.ed = {
        a: S.pid,
        f: f
    };
    main();
    focusEd()
}
function edCancel() {
    if (!S.ed)
        return;
    S.ed = null;
    main()
}
function edCommit(raw) {
    if (!S.ed)
        return;
    const a = A(S.ed.a)
      , k = S.ed.f;
    if (!a) {
        S.ed = null;
        return
    }
    const d = EDF[k] || {
        m: 't'
    };
    let v = raw == null ? '' : String(raw).trim();
    if (d.m === 'n') {
        const nn = parseInt(v, 10);
        if (!nn || nn < 1 || nn > 65535) {
            toast('Некорректное значение', (d.l || k) + ': ожидается число 1–65535', 'w');
            return
        }
        v = nn
    } else if (d.m === 'd') {
        if (v) {
            const t = new Date(v);
            if (isNaN(t.getTime())) {
                toast('Некорректная дата', d.l || k, 'w');
                return
            }
            v = t.toISOString()
        }
    } else if (d.m === 'tm') {
        if (!/^\d{2}:\d{2}$/.test(v)) {
            toast('Некорректное время', (d.l || k) + ': формат ЧЧ:ММ', 'w');
            return
        }
    } else if (d.m === 's') {
        if (!(d.o ? d.o(a) : []).map(x => String(x[0])).includes(v))
            return
    } else if (k === 'host' || k === 'fqdn') {
        if (!v) {
            toast('Поле обязательно', d.l || k, 'w');
            return
        }
        if (k === 'host' && S.assets.some(x => x.id !== a.id && String(x.host).toLowerCase() === v.toLowerCase())) {
            toast('Имя узла занято', v + ' уже есть в реестре', 'w');
            return
        }
    }
    const old = fGet(a, k);
    if (String(old == null ? '' : old) === String(v)) {
        S.ed = null;
        main();
        return
    }
    snap();
    fSet(a, k, v);
    if (k === 'ou')
        a.unit = ORG(v) ? ORG(v).n : '';
    if (k === 'org' && !S.orgs.some(x => x.id === a.ou && x.p === v)) {
        /* владелец допустим только из дочерних подразделений организации */
        a.ou = '';
        a.unit = ''
    }
    if (k === 'sub' && v !== 'network_device')
        a.dev = '';
    if (k === 'conn.p' && CONNP[v])
        a.conn.port = CONNP[v].port;
    if (k === 'crit')
        calc();
    save();
    S.ed = null;
    main();
    toast('Сохранено', d.l || k, 's')
}
function edBool(k) {
    const a = A(S.pid);
    if (!a)
        return;
    snap();
    a[k] = !a[k];
    save();
    main()
}
function edKcd(v) {
    const a = A(S.pid)
      , p = String(v).split(':');
    if (!a || !KCDA.some(g => g.k === p[0]) || !KCDL[p[1]])
        return;
    snap();
    a.kcd = a.kcd || {};
    a.kcd[p[0]] = p[1];
    save();
    main()
}
/* ===== Мультизначные поля: ips / macs / dns / tags / groups ===== */
const mvArr = (a, k) => a[k] = Array.isArray(a[k]) ? a[k] : [];
const mvKind = k => k === 'tags' ? 'tag' : k === 'groups' ? 'group' : 'val';
function mvCheck(k, v) {
    if (k === 'ips')
        return IPv4(v) || IPv6(v) ? '' : 'ожидается IPv4 или IPv6';
    if (k === 'macs')
        return MAC(v) ? '' : 'формат AA:BB:CC:DD:EE:FF';
    if (k === 'dns')
        return /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/.test(v) ? '' : 'ожидается доменное имя';
    return ''
}
/* Фокус на поле значения мультизначного поля (вкладка выбрана) */
function focusMv(k) {
    const x = document.querySelector('input[data-mv="' + k + '"]');
    if (!x)
        return;
    x.focus();
    try {
        x.select()
    } catch (e) {}
}
function edMvSel(id) {
    const p = String(id).split(':');
    S.mvi[p[0]] = parseInt(p[1], 10) || 0;
    main()
}
function edMvAdd(k) {
    const a = A(S.pid);
    if (!a)
        return;
    const arr = mvArr(a, k);
    snap();
    arr.push(mvKind(k) === 'tag' ? '' : {
        v: '',
        s: 'manual'
    });
    S.mvi[k] = arr.length - 1;
    save();
    main();
    focusMv(k)
}
function edMvDel(id) {
    const a = A(S.pid)
      , p = String(id).split(':')
      , k = p[0]
      , i = parseInt(p[1], 10) || 0;
    if (!a || !k)
        return;
    const arr = mvArr(a, k);
    if (i < 0 || i >= arr.length)
        return;
    snap();
    arr.splice(i, 1);
    if ((S.mvi[k] | 0) >= arr.length)
        S.mvi[k] = Math.max(0, arr.length - 1);
    save();
    main();
    toast('Удалено', mvKind(k) === 'group' ? 'Группа убрана из устройства' : mvKind(k) === 'tag' ? 'Тег удалён' : 'Значение удалено', 's')
}
function edMvPick(el) {
    const a = A(S.pid)
      , k = el.dataset.mv
      , v = el.value;
    if (!a || !k || !v)
        return;
    const arr = mvArr(a, k);
    if (arr.includes(v))
        return;
    snap();
    arr.push(v);
    S.mvi[k] = arr.length - 1;
    save();
    main();
    toast('Сохранено', 'Группа добавлена: ' + (GRP(v) ? GRP(v).n : v), 's')
}
function edMvSrc(el) {
    const a = A(S.pid)
      , k = el.dataset.mv
      , i = parseInt(el.dataset.i, 10) || 0;
    if (!a || !k)
        return;
    const arr = mvArr(a, k);
    if (!arr[i] || arr[i].s === el.value)
        return;
    snap();
    arr[i].s = el.value;
    save();
    main()
}
function edMvCommit(el) {
    const a = A(S.pid)
      , k = el.dataset.mv
      , i = parseInt(el.dataset.i, 10) || 0;
    if (!a || !k)
        return;
    const arr = mvArr(a, k)
      , v = String(el.value == null ? '' : el.value).trim();
    if (mvKind(k) === 'tag') {
        if (!v) {
            edMvDel(k + ':' + i);
            return
        }
        if (arr.some((x, j) => j !== i && String(x).toLowerCase() === v.toLowerCase())) {
            toast('Тег уже есть', v, 'w');
            return
        }
        if (arr[i] === v)
            return;
        snap();
        arr[i] = v;
        save();
        main();
        toast('Сохранено', 'Теги устройства', 's');
        return
    }
    const err = mvCheck(k, v);
    if (err) {
        toast('Некорректное значение', err, 'w');
        return
    }
    if (!v) {
        edMvDel(k + ':' + i);
        return
    }
    const cur = arr[i] || {
        v: '',
        s: 'manual'
    };
    if (arr.some((x, j) => j !== i && x && String(x.v).toLowerCase() === v.toLowerCase())) {
        toast('Значение уже есть', v, 'w');
        return
    }
    if (cur.v === v)
        return;
    snap();
    cur.v = v;
    arr[i] = cur;
    if (i === 0 && k === 'ips')
        a.ip = v;
    save();
    main();
    toast('Сохранено', k.toUpperCase(), 's')
}
