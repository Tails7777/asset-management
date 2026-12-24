/* ===== Efros AM · views: карточка устройства (конструктор критичности) =====
   Ячейки полей fcell/fgrid, инлайн-редактирование (edStart/edCommit/edCancel),
   сегментированный КЦД (kcdUI), мультизначные поля вкладками слева (mvt)
   с источником значения. Зависимости: constants.js, utils.js, state.js, ui.js. */

/* Режимы инлайн-редактирования строятся из схемы устройства (js/schema/device-schema.js,
   js/schema/render.js): t — текст, a — многострочный, n — число, d — дата,
   tm — время ЧЧ:ММ, s — выбор из справочника (o — список [значение, подпись]) */
const EDF = {};
DEVICE_FIELDS.forEach(f => {
    if (f.sys || f.comp === 'ro')
        return;
    const s = dEditSpec(f.k);
    if (s)
        EDF[f.k] = s
}
);
/* Чтение и запись значения поля устройства, в т.ч. вложенного (conn.p) */
const fGet = dGet;
function fSet(a, k, v) {
    dSet(a, k, v)
}
const dmy = t => t ? new Date(t).toLocaleDateString('ru-RU') : '';
/* Форматы значений — единая точка в js/schema/validators.js */
const IPv4 = vIp4
  , IPv6 = vIp6
  , MAC = vMac;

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

/* ===== Атрибуты устройства (kv-editor): пары «ключ — значение» =====
   Вкладки ключей слева внутри ячейки, поля ключа и значения справа;
   изменение значения сохраняется по blur/Enter, ключ переименовывается */
const kvRows = a => Object.keys(a && a.attrs && typeof a.attrs === 'object' ? a.attrs : {}).map(k => ({
    k: k,
    v: a.attrs[k]
}));
function kvt(a, f) {
    const rows = kvRows(a)
      , n = rows.length
      , i = clamp(S.mvi.attrs | 0, 0, Math.max(0, n - 1))
      , cur = rows[i] || {
            k: '',
            v: ''
        }
      , tabs = rows.map((x, j) => '<button type="button" class="mv-b' + (j === i ? ' on' : '') + '" data-act="ed-kv" data-id="' + j + '" role="tab" aria-selected="' + (j === i) + '"><span>' + H(x.k || '—') + '</span></button>').join('')
      , del = '<button type="button" class="ib gh sm" data-act="ed-kv-del" data-id="' + i + '" data-tip="Удалить атрибут" aria-label="Удалить атрибут">' + ic('x', 15) + '</button>'
      , add = '<button type="button" class="mv-add" data-act="ed-kv-add">' + ic('plus', 12) + '<span>Добавить</span></button>'
      , ctl = (n ? '<input class="inp" data-kv="attrs" data-i="' + i + '" data-kvf="k" value="' + H(cur.k) + '" placeholder="Ключ" aria-label="' + H(f.l) + ': ключ" autocomplete="off">'
            + '<input class="inp" data-kv="attrs" data-i="' + i + '" data-kvf="v" value="' + H(cur.v) + '" placeholder="Значение" aria-label="' + H(f.l) + ': значение" autocomplete="off">' + del : '') + add;
    /* f.noEmpty — не выводить .mv-e «Атрибуты не заданы» (вкладка attrs, M7: пустое состояние даёт empty()) */
    return '<div class="mvt">' + (n ? '<div class="mv-t" role="tablist" aria-label="' + H(f.l) + '">' + tabs + '</div>' : '') + '<div class="mv-c">' + ctl + '</div></div>'
        + (n || f.noEmpty ? '' : '<div class="mv-e" style="margin-top:6px">Атрибуты не заданы</div>')
}
const kvCell = (a, f) => '<div class="fc full"><div class="fc-h"><span class="fk"' + (f.tip ? ' data-tip="' + H(f.tip) + '"' : '') + '>' + H(f.l) + '</span></div>' + kvt(a, f) + '</div>';
/* Фокус на поле ключа/значения атрибута */
function focusKv(kvf) {
    const x = document.querySelector('input[data-kv="attrs"][data-kvf="' + (kvf || 'k') + '"]');
    if (!x)
        return;
    x.focus();
    try {
        x.select()
    } catch (e) {}
}
function edKvSel(i) {
    S.mvi.attrs = parseInt(i, 10) || 0;
    main()
}
function edKvAdd() {
    const a = A(S.pid);
    if (!a)
        return;
    const rows = kvRows(a);
    let k = 'Атрибут ' + (rows.length + 1);
    while (rows.some(x => x.k === k))
        k += '_';
    snap();
    a.attrs = Object.assign({}, a.attrs, {
        [k]: ''
    });
    S.mvi.attrs = Object.keys(a.attrs).length - 1;
    save();
    main();
    focusKv('k');
    toast('Атрибут добавлен', k, 's')
}
function edKvDel(i) {
    const a = A(S.pid)
      , rows = kvRows(a)
      , row = rows[parseInt(i, 10) || 0];
    if (!a || !row)
        return;
    snap();
    const o = Object.assign({}, a.attrs);
    delete o[row.k];
    a.attrs = o;
    if ((S.mvi.attrs | 0) >= Object.keys(o).length)
        S.mvi.attrs = Math.max(0, Object.keys(o).length - 1);
    save();
    main();
    toast('Удалено', 'Атрибут «' + row.k + '» удалён', 's')
}
/* Сохранение атрибута: переименование ключа, смена значения, защита от дублей */
function edKvCommit(el) {
    const a = A(S.pid);
    if (!a)
        return;
    const rows = kvRows(a)
      , i = parseInt(el.dataset.i, 10) || 0
      , row = rows[i];
    if (!row)
        return;
    const val = String(el.value == null ? '' : el.value).trim()
      , nk = el.dataset.kvf === 'k' ? val : row.k
      , nv = el.dataset.kvf === 'v' ? val : row.v;
    if (!nk) {
        toast('Укажите ключ атрибута', '', 'w');
        return
    }
    if (nk !== row.k && rows.some((x, j) => j !== i && x.k.toLowerCase() === nk.toLowerCase())) {
        toast('Атрибут уже есть', nk, 'w');
        return
    }
    if (nk === row.k && nv === row.v)
        return;
    snap();
    const o = {};
    rows.forEach((x, j) => {
        const kk = j === i ? nk : x.k
          , vv = j === i ? nv : x.v;
        if (kk)
            o[kk] = vv
    }
    );
    a.attrs = o;
    save();
    main();
    toast('Сохранено', 'Атрибуты устройства', 's')
}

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
    /* Проверка значения по схеме поля (js/schema/validators.js): формат, диапазон,
       справочник, обязательность, уникальность имени узла */
    if (d.m === 'n' || d.m === 'd' || d.m === 'tm' || k === 'host' || k === 'fqdn') {
        const err = validateField(k, v, a);
        if (err) {
            toast(d.m === 'n' ? 'Некорректное значение' : d.m === 'd' ? 'Некорректная дата' : d.m === 'tm' ? 'Некорректное время' : (d.l || k) + ': проверьте значение', err, 'w');
            return
        }
        if (d.m === 'n')
            v = parseInt(v, 10);
        if (d.m === 'd' && v)
            v = new Date(v).toISOString()
    } else if (d.m === 's') {
        if (!(d.o ? d.o(a) : []).map(x => String(x[0])).includes(v))
            return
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
/* Проверка значения мультизначного поля по схеме (fmts: ip / mac / dns) */
function mvCheck(k, v) {
    if (!String(v == null ? '' : v).trim())
        return '';
    const err = dCheckMv(k, v);
    return err === 'значение не заполнено' ? '' : err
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
