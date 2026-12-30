/* ===== Efros AM · views: карточка устройства (конструктор критичности) =====
   Ячейки полей fcell/fgrid, инлайн-редактирование (edStart/edCommit/edCancel),
   компактный сегментированный КЦД (kcdUI), мультизначные поля чипсами и строками
   «значение + источник» (mvt). Зависимости: constants.js, utils.js, state.js, ui.js. */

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
/* Ячейка поля: подпись сверху, значение (клик → редактирование) снизу.
   Read-only по политике (M11.1): o.ro + причина o.roWhy; поля сбора (не o.roSys) —
   кнопка «Изменить вручную» (data-act="ro-m"), системные — только тултип */
function fcell(a, o) {
    const editing = !!(S.ed && S.ed.a === a.id && S.ed.f === o.k)
      , can = !o.ro && !!o.k
      , unlock = o.ro && !o.roSys && !!o.k && !!o.roWhy
      , tip = o.ro ? (o.roSys ? o.roWhy || o.tip : (o.roWhy || o.tip) + ' · Изменить вручную') : o.tip
      , val = o.v === '' || o.v == null ? '<span class="nonev">не задано</span>' : o.v;
    return '<div class="fc' + (o.full ? ' full' : '') + (o.plain ? ' plain' : '') + (editing ? ' ed' : '') + (can && !editing ? ' clk' : '') + '">'
        + '<div class="fc-h"><span class="fk"' + (tip ? ' data-tip="' + H(tip) + '"' : '') + '>' + H(o.l) + '</span>'
        + (unlock ? B({
            act: 'ro-m',
            id: o.k,
            i: 'edit',
            tip: tip,
            v: 'gh',
            sz: 'sm'
        }) : can && !editing ? '<span class="fe">' + ic('edit', 11) + '</span>' : '') + '</div>'
        + '<div class="fv' + (o.mono ? ' mono' : '') + (can && !editing ? ' clk' : '') + '"'
        + (can && !editing ? ' data-act="ed" data-id="' + H(o.k) + '" role="button" tabindex="0"' : '') + '>'
        + (editing ? fEdit(a, o.k) : val) + '</div></div>'
}
const fgrid = arr => '<div class="fgrid">' + arr.filter(Boolean).join('') + '</div>';
/* Ячейка-переключатель (стратегическое устройство, интернет, EDR) */
const boolCell = (a, k, l, tip) => '<div class="fc"><div class="fc-h"><span class="fk"' + (tip ? ' data-tip="' + H(tip) + '"' : '') + '>' + H(l) + '</span></div>'
    + '<div class="fv"><button type="button" class="sw' + (a[k] ? ' on' : '') + '" data-act="ed-bool" data-id="' + k + '" aria-pressed="' + !!a[k] + '">'
    + '<span class="swt"></span><span>' + (a[k] ? 'Да' : 'Нет') + '</span></button></div></div>';
/* Конструктор КЦД (M12.3): компактные сегменты — строка на требование (CR/IR/AR),
   кнопки X/L/M/H; полные подписи требований и уровней — в тултипах */
function kcdUI(a) {
    const k = a.kcd || {};
    return '<div class="kcd">' + KCDA.map(g => '<div class="kcd-r"><div class="kcd-l" data-tip="' + H(g.l + ' — ' + g.t) + '">' + H(g.k.toUpperCase()) + '</div>'
        + '<div class="seg" role="group" aria-label="' + H(g.l) + '">'
        + Object.keys(KCDL).map(v => '<button type="button" class="sg' + (k[g.k] === v ? ' on' : '') + '" data-act="ed-kcd" data-id="' + g.k + ':' + v + '" aria-pressed="' + (k[g.k] === v) + '" data-tip="' + H(KCDL[v].l) + '">' + H(v) + '</button>').join('')
        + '</div></div>').join('') + '</div>'
}
const kcdCell = a => '<div class="fc full"><div class="fc-h"><span class="fk" data-tip="КЦД — конструктор определения критичности: требования к конфиденциальности (CR), целостности (IR) и доступности (AR)">КЦД</span></div>' + kcdUI(a) + '</div>';

/* Мультизначное поле в карточке (M12.3; M12.13 — просмотр read-only): компактные чипсы
   и строки вместо вкладок. o.kind: val — строка «значение + источник» (FQDN, домен, IP,
   MAC, DNS); group / tag — компактные чипсы без контролов (правка набора — в форме
   устройства: мультиселект-список, js/schema/render.js: dModalGroups / dModalTags).
   Значение внешнего источника (mvLock) — только просмотр */
function mvt(a, k, o) {
    const arr = a[k] || []
      , kind = o.kind || mvKind(k)
      , lab = x => kind === 'group' ? GRP(x) ? GRP(x).n : x : x && x.v != null ? x.v : x || ''
      , del = (j, tip) => '<button type="button" class="ib gh xs" data-act="ed-mv-del" data-id="' + k + ':' + j + '" data-tip="' + H(tip) + '" aria-label="' + H(tip) + '">' + ic('x', 13) + '</button>'
      , none = '<span class="dim">не задано</span>';
    if (kind === 'group' || kind === 'tag')
        return '<div class="mvc">' + (arr.length ? arr.map(x => '<span class="tag"><b>' + H(lab(x)) + '</b></span>').join('') : none) + '</div>';
    /* M12.16: список ОС — строки «платформа · версия» + чип источника; в просмотре
       карточки только чтение (правка — в форме устройства: dModalList) */
    if (kind === 'os')
        return '<div class="mvl">' + (arr.length ? arr.map(x => {
            const sc = SRC[x && x.s] || SRC.manual
              , t = osLabel(x && x.v);
            return '<div class="mv-c"><span class="mono">' + H(t || '—') + '</span>' + chip(sc.c, sc.l) + '</div>'
        }).join('') : none) + '</div>';
    /* kind === 'val' */
    return '<div class="mvl">' + arr.map((x, j) => {
        const lock = mvLock(k, x)
          , why = lock ? 'Заполнено автоматически: ' + ((SRC[x.s] || {}).l || x.s) : ''
          , sc = SRC[x && x.s] || SRC.manual;
        return '<div class="mv-c">'
            + '<input class="inp" data-mv="' + k + '" data-i="' + j + '" value="' + H(lab(x)) + '" placeholder="' + H(o.ph || '') + '" aria-label="' + H(o.l) + '" autocomplete="off"' + (lock ? ' readonly data-tip="' + H(why) + '"' : '') + '>'
            + (lock ? chip(sc.c, sc.l, 'lock')
                : '<select class="inp mv-src" data-mv="' + k + '" data-src="1" data-i="' + j + '" aria-label="Источник значения">' + Object.keys(SRC).map(y => opt(y, SRC[y].l, x && x.s ? x.s : 'manual')).join('') + '</select>' + del(j, 'Удалить значение'))
            + '</div>'
    }).join('')
    + '<button type="button" class="mv-add" data-act="ed-mv-add" data-id="' + k + '">' + ic('plus', 12) + '<span>Добавить</span></button></div>'
}
/* Переключатель в просмотре (M12.18): только чтение — чип «Да» или «Нет», без
   кнопки-переключателя (data-act="ed-bool" остался у карточки-конструктора) */
const boolRO = (a, f) => '<div class="fc plain"><div class="fc-h"><span class="fk"' + (f.tip ? ' data-tip="' + H(f.tip) + '"' : '') + '>' + H(f.l) + '</span></div>'
    + '<div class="fv">' + (a[f.k] ? chip(CH.ok, 'Да', 'check') : '<span class="dim">Нет</span>') + '</div></div>';
/* Мультизначное поле в просмотре (M12.18): только чтение — чипсы «Группы»/«Теги» и строки
   «значение + чип источника»; ввод, селект источника, «Удалить» и «Добавить» — только
   в форме устройства (dModalList / dModalOsList, js/schema/render.js) */
function mvRO(a, f) {
    const arr = a[f.k] || []
      , kind = f.kind || mvKind(f.k)
      , lab = x => kind === 'group' ? GRP(x) ? GRP(x).n : x : x && x.v != null ? x.v : x || ''
      , none = '<span class="dim">не задано</span>'
      , sub = x => kind === 'cpu' ? (x && x.ramGb != null && x.ramGb !== '' ? ' <span class="dim">· RAM ' + H(x.ramGb) + ' ГБ</span>' : '') : kind === 'disk' ? (x && x.sizeGb != null && x.sizeGb !== '' ? ' <span class="dim">· ' + H(x.sizeGb) + ' ГБ</span>' : '') : ''
      , body = (kind === 'group' || kind === 'tag')
        ? '<div class="mvc">' + (arr.length ? arr.map(x => '<span class="tag"><b>' + H(lab(x)) + '</b></span>').join('') : none) + '</div>'
        : '<div class="mvl">' + (arr.length ? arr.map(x => {
            const sc = SRC[x && x.s] || SRC.manual
              , t = kind === 'os' ? osLabel(x && x.v) : lab(x);
            return '<div class="mv-c"><span class="mono">' + H(t || '—') + '</span>' + sub(x) + chip(sc.c, sc.l) + '</div>'
        }).join('') : none) + '</div>';
    return '<div class="fc plain"><div class="fc-h"><span class="fk"' + (f.tip ? ' data-tip="' + H(f.tip) + '"' : '') + '>' + H(f.l) + '</span></div>' + body + '</div>'
}
/* Ячейка мультизначного поля */
const mvCell = (a, k, o) => '<div class="fc"><div class="fc-h"><span class="fk"' + (o.tip ? ' data-tip="' + H(o.tip) + '"' : '') + '>' + H(o.l) + '</span></div>' + mvt(a, k, o) + '</div>';

/* ===== Атрибуты устройства (kv-editor): плоские строки «ключ — значение — источник» =====
   Строки — массив a.attrs [{k, v, s}] (dKv, validators.js); legacy-объект {k: v}
   читается как s: 'manual'. Источник — селект из ATTR_SRC (js/constants.js).
   Значение сохраняется по blur/Enter, ключ переименовывается. M7.1: левой колонки
   вкладок-ключей больше нет, все пары видны строками */
const kvRows = a => {
    const v = a && a.attrs;
    if (Array.isArray(v))
        return v.filter(x => x && typeof x === 'object').map(x => ({
            k: String(x.k == null ? '' : x.k),
            v: String(x.v == null ? '' : x.v),
            s: ATTR_SRC[x.s] ? x.s : 'manual'
        }));
    if (v && typeof v === 'object')
        return Object.keys(v).map(k => ({
            k: k,
            v: String(v[k] == null ? '' : v[k]),
            s: 'manual'
        }));
    return []
};
function kvt(a, f) {
    const rows = kvRows(a)
      , n = rows.length
      , opts = s => Object.keys(ATTR_SRC).map(x => opt(x, ATTR_SRC[x].l, s)).join('')
      , row = (x, j) => '<div class="mv-c">' + '<input class="inp" data-kv="attrs" data-i="' + j + '" data-kvf="k" value="' + H(x.k) + '" placeholder="Ключ" aria-label="' + H(f.l) + ': ключ" autocomplete="off">'
            + '<input class="inp" data-kv="attrs" data-i="' + j + '" data-kvf="v" value="' + H(x.v) + '" placeholder="Значение" aria-label="' + H(f.l) + ': значение" autocomplete="off">'
            + '<select class="inp mv-src" data-kvsrc="attrs" data-i="' + j + '" aria-label="' + H(f.l) + ': источник">' + opts(x.s) + '</select>'
            + '<button type="button" class="ib gh sm" data-act="ed-kv-del" data-id="' + j + '" data-tip="Удалить атрибут" aria-label="Удалить атрибут">' + ic('x', 15) + '</button>'
            + '</div>'
      , add = '<div><button type="button" class="mv-add" data-act="ed-kv-add">' + ic('plus', 12) + '<span>Добавить</span></button></div>';
    /* f.noEmpty — не выводить .mv-e «Атрибуты не заданы» (вкладка attrs: пустое состояние даёт empty()) */
    return '<div class="lf">' + rows.map(row).join('') + add + '</div>'
        + (n || f.noEmpty ? '' : '<div class="mv-e" style="margin-top:6px">Атрибуты не заданы</div>')
}
/* Ячейка атрибутов: заголовок поля не выводится — секцию «Атрибуты» даёт вкладка (M7.1) */
const kvCell = (a, f) => '<div class="fc full">' + kvt(a, f) + '</div>';
/* Фокус на поле ключа/значения атрибута (i — номер строки, необязателен) */
function focusKv(kvf, i) {
    const x = document.querySelector('input[data-kv="attrs"]' + (i == null ? '' : '[data-i="' + (i | 0) + '"]') + '[data-kvf="' + (kvf || 'k') + '"]');
    if (!x)
        return;
    x.focus();
    try {
        x.select()
    } catch (e) {}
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
    rows.push({
        k: k,
        v: '',
        s: 'manual'
    });
    a.attrs = rows;
    save();
    /* M7.2: новая строка видна всегда — фильтр сбрасывается на «Все», строка открывается в правке */
    S.atg = 'ALL';
    S.ate = rows.length - 1;
    if (!attrsRedraw())
        main();
    focusKv('k', rows.length - 1);
    toast('Атрибут добавлен', k, 's')
}
function edKvDel(i) {
    const a = A(S.pid)
      , rows = kvRows(a)
      , j = parseInt(i, 10) || 0
      , row = rows[j];
    if (!a || !row)
        return;
    snap();
    rows.splice(j, 1);
    a.attrs = rows;
    save();
    /* M7.2: индексы строк сместились — правка закрывается, перерисовывается вкладка attrs */
    S.ate = null;
    if (!attrsRedraw(true))
        main();
    toast('Удалено', 'Атрибут «' + row.k + '» удалён', 's')
}
/* Смена источника атрибута: ATTR_SRC (js/constants.js), неизвестный → «Ручной ввод» */
function edKvSrc(el) {
    const a = A(S.pid);
    if (!a)
        return;
    const rows = kvRows(a)
      , i = parseInt(el.dataset.i, 10) || 0
      , row = rows[i]
      , s = ATTR_SRC[el.value] ? el.value : 'manual';
    if (!row || row.s === s)
        return;
    snap();
    row.s = s;
    a.attrs = rows;
    save();
    /* M7.2: смена источника меняет группы и право правки — перерисовать вкладку attrs целиком */
    S.ate = null;
    if (!attrsRedraw(true))
        main()
}
/* Сохранение атрибута: переименование ключа, смена значения, защита от дублей; источник сохраняется */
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
    rows[i] = {
        k: nk,
        v: nv,
        s: row.s
    };
    const saved = rows.filter(x => x.k);
    a.attrs = saved;
    save();
    /* M7.2: в таблице вкладки attrs значение уже в инпуте — main() не нужен (фокус остаётся);
       полный рендер — только если поле вне #attR (модальное окно) или сместились индексы */
    if (!(el.closest && el.closest('#attR')) || saved.length !== rows.length)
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
/* ===== Read-only политика карточки (M11.1) =====
   Тост-предупреждение о невозможности правки поля: системное — только просмотр,
   поле сбора — измените источник или нажмите «Изменить вручную» */
function roToast(f, why) {
    const l = f ? f.l + ': ' : '';
    if (isSysField(f))
        toast('Системное поле', l + 'только просмотр', 'w');
    else
        toast('Поле заполнено автоматически', l + String(why || '').replace(DRO_AUTO, '') + ' — доступно «Изменить вручную»', 'w')
}
/* Намеренная разблокировка auto-поля: подтверждение (S.modal.t = 'rounlock') → src «вручную».
   Из формы устройства черновик и активная вкладка сохраняются в подтверждении,
   из карточки — подтверждение ведёт к src записи «вручную» и открытию редактора поля */
function roUnlock(id) {
    const fd = dField(id)
      , m = S.modal;
    if (!fd || isSysField(fd))
        return;
    /* M12.1: форма устройства живёт на странице (черновик S.form), а не в модальном окне */
    const f = S.form;
    if (f && f.v) {
        const why = dRoReason(fd, f.v, true);
        if (!why)
            return;
        S.modal = {
            t: 'rounlock',
            k: fd.k,
            l: fd.l,
            why: why,
            aid: f.id,
            draft: f.v,
            mtab: S.tab
        };
        layers();
        return
    }
    const a = S.pid ? A(S.pid) : null
      , why = a ? dRoReason(fd, a, true) : '';
    if (!a || !why || S.modal)
        return;
    S.modal = {
        t: 'rounlock',
        k: fd.k,
        l: fd.l,
        why: why,
        aid: a.id
    };
    layers()
}
function edStart(f) {
    if (!S.pid || !EDF[f] || !A(S.pid))
        return;
    const a = A(S.pid)
      , fd = dField(f)
      , why = fd ? dRoReason(fd, a, true) : '';
    if (why) {
        roToast(fd, why);
        return
    }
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
    /* M11.1: гард read-only политики — правка системных и auto-полей из внешнего источника запрещена */
    const fd = dField(k)
      , why = fd ? dRoReason(fd, a, true) : '';
    if (why) {
        S.ed = null;
        roToast(fd, why);
        main();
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
    /* M11.1: ручной ввод в auto-поле делает источник записи «вручную» */
    if (fd && fd.auto && !dRoBlank(v))
        a.src = 'manual';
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
const mvKind = k => {
    const f = dField(k);
    if (f && f.kind)
        return f.kind;
    return k === 'tags' ? 'tag' : k === 'groups' ? 'group' : k === 'oses' ? 'os' : 'val'
};
/* M11.1: значение мультизначного поля из внешнего источника — только просмотр
   (без удаления и смены источника; правка — после ручного ввода) */
const mvLock = (k, x) => mvKind(k) !== 'tag' && mvKind(k) !== 'group' && !!x && typeof x === 'object' && !!x.s && x.s !== 'manual';
function mvRoToast(k, x) {
    toast('Поле заполнено автоматически', k.toUpperCase() + ' · ' + ((SRC[x && x.s] || {}).l || '') + ' — правка недоступна', 'w')
}
/* Проверка значения мультизначного поля по схеме (fmts: ip / mac / dns) */
function mvCheck(k, v) {
    if (!String(v == null ? '' : v).trim())
        return '';
    const err = dCheckMv(k, v);
    return err === 'значение не заполнено' ? '' : err
}
/* Фокус на поле значения мультизначного поля (строка i списка; M12.3) */
function focusMv(k, i) {
    const x = document.querySelector('input[data-mv="' + k + '"][data-i="' + (i == null ? 0 : i) + '"]') || document.querySelector('input[data-mv="' + k + '"]');
    if (!x)
        return;
    x.focus();
    try {
        x.select()
    } catch (e) {}
}
/* Скалярные «основные» значения, производные от первой строки списка (M12.3):
   ip ← ips[0], fqdn ← fqdns[0], domain ← domains[0] (как в dNorm);
   M12.16: os / osn ← oses[0] ({platform, version}) */
function mvSync(a, k) {
    const arr = a[k] || []
      , x = arr.length && arr[0] ? arr[0].v : '';
    if (k === 'oses') {
        const o = x && typeof x === 'object' ? x : {};
        a.os = String(o.platform == null ? '' : o.platform);
        a.osn = String(o.version == null ? '' : o.version);
        return
    }
    /* M12.24: суммы технических параметров — производные скаляры */
    if (k === 'cpus') {
        a.ramGb = arr.reduce((s, y) => s + (Number(y && y.ramGb) || 0), 0) || '';
        return
    }
    if (k === 'hdds') {
        a.diskGb = arr.reduce((s, y) => s + (Number(y && y.sizeGb) || 0), 0) || '';
        return
    }
    const v = x == null ? '' : String(x);
    if (k === 'ips' && v)
        a.ip = v;
    if (k === 'fqdns')
        a.fqdn = v;
    if (k === 'domains')
        a.domain = v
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
    arr.push(mvKind(k) === 'tag' ? '' : mvKind(k) === 'os' ? {
        v: {
            platform: '',
            version: ''
        },
        s: 'manual'
    } : {
        v: '',
        s: 'manual'
    });
    S.mvi[k] = arr.length - 1;
    save();
    main();
    focusMv(k, arr.length - 1)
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
    const item = arr[i];
    if (mvLock(k, item)) {
        mvRoToast(k, item);
        return
    }
    snap();
    arr.splice(i, 1);
    mvSync(a, k);
    if ((S.mvi[k] | 0) >= arr.length)
        S.mvi[k] = Math.max(0, arr.length - 1);
    save();
    main();
    toast('Удалено', mvKind(k) === 'group' ? 'Группа убрана из устройства' : mvKind(k) === 'tag' ? 'Тег удалён' : 'Значение удалено', 's')
}
/* Добавление тега из поля ввода карточки (data-mvnew, M12.3): чипсы вместо вкладок */
function edMvTag(el) {
    const a = A(S.pid)
      , k = el.dataset.mvnew
      , v = String(el.value == null ? '' : el.value).trim();
    if (!a || !k || !v)
        return;
    const arr = mvArr(a, k);
    if (arr.some(x => String(x).toLowerCase() === v.toLowerCase())) {
        toast('Тег уже есть', v, 'w');
        el.value = '';
        return
    }
    snap();
    arr.push(v);
    S.mvi[k] = arr.length - 1;
    save();
    main();
    toast('Сохранено', 'Теги устройства', 's')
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
    /* M11.1: гард — значение из внешнего источника не перезаписывается */
    if (mvLock(k, cur)) {
        mvRoToast(k, cur);
        return
    }
    if (arr.some((x, j) => j !== i && x && String(x.v).toLowerCase() === v.toLowerCase())) {
        toast('Значение уже есть', v, 'w');
        return
    }
    if (cur.v === v)
        return;
    snap();
    cur.v = v;
    arr[i] = cur;
    mvSync(a, k);
    save();
    main();
    toast('Сохранено', k.toUpperCase(), 's')
}
