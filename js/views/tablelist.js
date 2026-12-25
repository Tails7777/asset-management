/* ===== Efros AM · views: табличные списки (единый стандарт DS 4.10) =====
   TL(cfg) — тулбар (колонки, фильтр, CSV, создание), выбор строк,
   сортировка в заголовке, настройка колонок (видимость + порядок),
   массовые действия. Строки приходят в cfg.rows уже отфильтрованными
   и отсортированными.
   Состояние списка: S.tl[id] — колонки (cols, order), поиск q,
   теги фильтров tags, представления views и активное представление av.
   Выбор и сортировка: S.tsel / S.tsort; для services — S.sel / S.sort.
   Плотность фиксированная компактная: --cy / --cx в css/tokens.css. */

const TLC = {};              // cfg отрисованных списков: id → cfg
const tlClip = (t, w, cls) => '<span class="clip' + (cls ? ' ' + cls : '') + '" style="max-width:' + w + 'px">' + t + '</span>';
const tlLk = (kind, id, label) => LK(kind, id, label, null, true);   // ссылка в ячейке реестра — без иконки (DS п.6)

function tlState(id) {
    if (!S.tl[id])
        S.tl[id] = {};
    const st = S.tl[id];
    if (!st.cols)
        st.cols = {};
    if (!st.order)
        st.order = [];
    if (st.q == null)
        st.q = '';
    if (!st.tags)
        st.tags = [];
    if (!st.views)
        st.views = [];
    if (st.av === undefined)
        st.av = null;
    if (st.addingView === undefined)
        st.addingView = false;
    return st
}
function tlSel(id) {
    if (id === 'services')
        return S.sel;
    if (!S.tsel[id])
        S.tsel[id] = [];
    return S.tsel[id]
}
function tlSet(id, arr) {
    if (id === 'services')
        S.sel = arr;
    else
        S.tsel[id] = arr
}
function tlSort(id) {
    if (id === 'services')
        return S.sort;
    if (!S.tsort[id])
        S.tsort[id] = {
            k: '',
            d: -1
        };
    return S.tsort[id]
}
function tlOrder(id, cols) {
    const st = tlState(id)
      , keys = cols.map(c => c.k)
      , act = cols.find(c => c.act);
    st.order = Array.from(new Set(st.order.filter(k => keys.includes(k)))).concat(keys.filter(k => !st.order.includes(k)));
    /* Колонка действий всегда крайняя справа (DS 4.10) */
    if (act && st.order[st.order.length - 1] !== act.k)
        st.order = st.order.filter(k => k !== act.k).concat([act.k]);
    return st.order
}
/* Видимость колонки: req и act — всегда, off — по умолчанию скрыта, иначе включена */
function tlColOn(st, col) {
    if (col.req || col.act)
        return true;
    return st.cols[col.k] !== undefined ? st.cols[col.k] !== false : !col.off
}
function tlVis(id, cols) {
    const st = tlState(id);
    return tlOrder(id, cols).map(k => cols.find(c => c.k === k)).filter(c => c && tlColOn(st, c))
}
function tlSetSort(list, k) {
    const so = tlSort(list)
      , c = TLC[list]
      , col = c && c.cols.find(x => x.s === k);
    if (so.k === k)
        so.d *= -1;
    else {
        so.k = k;
        so.d = col && col.asc ? 1 : -1
    }
}
function tlAll(list) {
    const c = TLC[list];
    if (!c)
        return;
    const cur = tlSel(list)
      , all = c.rows.length > 0 && c.rows.every(r => cur.includes(r.id))
      , keep = cur.filter(i => !c.rows.some(r => r.id === i));
    tlSet(list, all ? keep : keep.concat(c.rows.map(r => r.id)))
}
/* ===== Фильтры: поля, теги, представления ===== */
function tlFld(list, k) {
    const c = TLC[list];
    return c && c.fields ? c.fields.find(f => f.k === k) || null : null
}
function tlValLabel(list, k, v) {
    const f = tlFld(list, k);
    if (!f)
        return String(v);
    const p = f.vals().find(x => String(x[0]) === String(v));
    return p ? p[1] : String(v)
}
/* Фильтрация базовой коллекции списка: поиск (qpred) и теги (fields[].pred) */
function tlFilt(list, rows, fields, qpred) {
    const st = tlState(list);
    let r = rows.slice();
    const q = String(st.q || '').trim().toLowerCase();
    if (q && qpred)
        r = r.filter(x => qpred(x, q));
    st.tags.forEach(t => {
        const f = (fields || []).find(z => z.k === t.field);
        if (f && f.pred)
            r = r.filter(x => f.pred(x, String(t.value)))
    }
    );
    return r
}
/* Добавить тег фильтра: одно поле — один тег, повтор заменяет значение */
function tlAddTag(list, field, value, editId) {
    const st = tlState(list);
    if (editId) {
        const t = st.tags.find(x => x.id === editId);
        if (t) {
            t.field = field;
            t.value = value
        }
    } else {
        const ex = st.tags.find(x => x.field === field);
        if (ex)
            ex.value = value;
        else
            st.tags.push({
                id: uid('F'),
                field: field,
                value: value
            })
    }
    st.av = null;
    st.addingView = false;
    S.modal = null;
    tlSet(list, []);
    save()
}
function tlTagsClear(list) {
    const st = tlState(list);
    st.tags = [];
    st.av = null;
    tlSet(list, []);
    save()
}
/* Перенос старых представлений (объект фильтров S.f) в теги списка */
function tlTagsOfF(f) {
    const out = [];
    Object.keys(f || {}).forEach(k => {
        if (k === 'q')
            return;
        const v = f[k];
        if (v !== 'ALL' && v !== '' && v != null)
            out.push({
                id: uid('F'),
                field: k,
                value: v
            })
    }
    );
    return out
}
function tlViewAdd(list, name) {
    const st = tlState(list)
      , n = String(name || '').trim();
    if (!n)
        return false;
    const v = {
        id: uid('V'),
        n: n,
        q: st.q,
        tags: st.tags.map(x => ({
            id: x.id,
            field: x.field,
            value: x.value
        })),
        s: {
            ...tlSort(list)
        }
    };
    st.views.push(v);
    st.av = v.id;
    st.addingView = false;
    save();
    return true
}
function tlViewApply(list, id) {
    const st = tlState(list)
      , v = st.views.find(x => x.id === id);
    if (!v)
        return false;
    st.q = v.q || '';
    st.tags = (v.tags || []).map(x => ({
        id: x.id,
        field: x.field,
        value: x.value
    }));
    const so = tlSort(list);
    so.k = (v.s && v.s.k) || '';
    so.d = (v.s && v.s.d) || -1;
    st.av = id;
    st.addingView = false;
    tlSet(list, []);
    save();
    return true
}
function tlViewDel(list, id) {
    const st = tlState(list);
    st.views = st.views.filter(x => x.id !== id);
    if (st.av === id)
        st.av = null;
    save()
}
function tlViewOrder(list, from, to) {
    const st = tlState(list)
      , a = st.views.slice()
      , i = a.findIndex(x => x.id === from)
      , j = a.findIndex(x => x.id === to);
    if (i < 0 || j < 0 || i === j)
        return false;
    const m = a.splice(i, 1)[0];
    a.splice(j, 0, m);
    st.views = a;
    save();
    return true
}
/* Кнопки тулбара списка (в шапке страницы): колонки + фильтр | CSV + создание */
function tlBar(cfg) {
    const id = cfg.id
      , st = tlState(id);
    return '<div class="ibgrp">' + B({
        act: 'tl-cols',
        id: id,
        list: id,
        i: 'gear',
        tip: 'Настроить колонки',
        v: 'gh'
    }) + (cfg.fields ? B({
        act: 'tl-filter-open',
        id: id,
        list: id,
        i: 'filter',
        tip: 'Добавить фильтр',
        v: 'gh',
        cnt: st.tags.length || 0
    }) : '') + '</div><div class="ibgrp">' + (cfg.csv ? B({
        act: 'csv',
        id: id,
        i: 'dl',
        tip: 'Экспорт в CSV',
        v: 'gh'
    }) : '') + (cfg.create ? B({
        act: cfg.create.act,
        id: cfg.create.id,
        i: cfg.create.i || 'plus',
        tip: cfg.create.tip,
        v: 'pri',
        key: cfg.create.key
    }) : '') + '</div>'
}
/* Полоса представлений: чипсы .vc с перетаскиванием, удалением и добавлением */
function tlViews(cfg) {
    const id = cfg.id
      , st = tlState(id);
    return '<div class="views"><span class="lbl">Представления</span>' + st.views.map(v => '<span class="vc' + (st.av === v.id ? ' on' : '') + '" draggable="true" data-view="' + H(v.id) + '" data-list="' + id + '"><span style="opacity:.5;display:flex">' + ic('drag', 11) + '</span><span class="nm" data-act="tl-view" data-list="' + id + '" data-id="' + H(v.id) + '">' + H(v.n) + '</span>' + B({
        act: 'tl-view-del',
        id: v.id,
        list: id,
        i: 'x',
        tip: 'Удалить представление',
        v: 'gh',
        sz: 'xs'
    }) + '</span>').join('') + (st.addingView ? '<input class="inp" id="vName" data-list="' + id + '" style="width:196px;height:28px" placeholder="Название представления" aria-label="Название представления" autocomplete="off">' : B({
        act: 'tl-view-add',
        id: id,
        list: id,
        i: 'star',
        tip: 'Сохранить текущее представление',
        v: 'gh',
        sz: 'sm'
    })) + '</div>'
}
/* Панель быстрого поиска со счётчиком «найдено / всего».
   bare = true — без внешней панели .pnl (для вкладок карточки, где .pnl уже есть) */
function tlSearch(cfg, n, total, bare) {
    const st = tlState(cfg.id)
      , fb = '<div class="fb' + (bare ? '" style="padding:0 0 10px' : '') + '"><div class="srch"><i>' + ic('search', 14) + '</i><input class="inp" id="tlq" data-list="' + cfg.id + '" placeholder="' + H(cfg.ph || 'Поиск…') + '" value="' + H(st.q) + '" aria-label="Быстрый поиск" autocomplete="off"></div><span class="dim mono" style="font-size:11px;margin-left:auto">' + n + ' / ' + total + '</span></div>';
    return bare ? fb : '<div class="pnl">' + fb + '</div>'
}
/* Полоса тегов активных фильтров: «Поле: Значение» + правка/удаление/сброс */
function tlTags(cfg) {
    const id = cfg.id
      , st = tlState(id);
    if (!st.tags.length)
        return '';
    return '<div class="tags">' + '<span class="lbl">Фильтры</span>' + st.tags.map(t => {
        const f = tlFld(id, t.field);
        return '<span class="tag"><u>' + H(f ? f.l : t.field) + ':</u> <b>' + H(tlValLabel(id, t.field, t.value)) + '</b>' + B({
            act: 'tl-tag-edit',
            id: t.id,
            list: id,
            i: 'edit',
            tip: 'Изменить фильтр',
            v: 'gh',
            sz: 'xs'
        }) + B({
            act: 'tl-tag-del',
            id: t.id,
            list: id,
            i: 'x',
            tip: 'Удалить фильтр',
            v: 'gh',
            sz: 'xs'
        }) + '</span>'
    }
    ).join('') + B({
        act: 'tl-tags-clear',
        id: id,
        list: id,
        i: 'refresh',
        tip: 'Сбросить все фильтры',
        v: 'gh',
        sz: 'sm'
    }) + '</div>'
}
/* Модалка фильтра: поле → значение → предпросмотр тега */
function tlFilterOpen(list) {
    const c = TLC[list]
      , f = c && c.fields ? c.fields[0] : null;
    if (!f)
        return;
    S.modal = {
        t: 'filter',
        list: list,
        field: f.k,
        value: f.vals()[0][0],
        editId: null
    }
}
function tlFilterEdit(list, id) {
    const st = tlState(list)
      , tg = st.tags.find(x => x.id === id);
    if (!tg)
        return;
    S.modal = {
        t: 'filter',
        list: list,
        field: tg.field,
        value: tg.value,
        editId: id
    }
}
function tlFilterHTML(m) {
    const c = TLC[m.list];
    if (!c || !c.fields || !c.fields.length)
        return '';
    let f = c.fields.find(x => x.k === m.field);
    if (!f) {
        f = c.fields[0];
        m.field = f.k
    }
    const vals = f.vals();
    if (!vals.some(v => String(v[0]) === String(m.value)))
        m.value = vals[0][0];
    return '<div class="mdl" role="dialog" aria-modal="true" style="width:min(420px,100%)"><div class="mdl-h"><span style="color:' + C.ind + '">' + ic('filter', 16) + '</span><h3>' + (m.editId ? 'Изменение фильтра' : 'Новый фильтр') + '</h3><div class="sp"></div>' + B({
        act: 'mclose',
        i: 'x',
        tip: 'Закрыть',
        v: 'gh',
        sz: 'sm',
        key: 'Esc'
    }) + '</div><div class="mdl-b"><div style="margin-bottom:12px"><label class="fl">Поле</label><select class="inp" id="tlFField" style="width:100%">' + c.fields.map(x => opt(x.k, x.l, m.field)).join('') + '</select></div><div style="margin-bottom:12px"><label class="fl">Значение</label><select class="inp" id="tlFValue" style="width:100%">' + vals.map(v => opt(v[0], v[1], m.value)).join('') + '</select></div><div style="display:flex;flex-wrap:wrap;gap:6px"><span class="tag"><u>' + H(f.l) + ':</u> <b>' + H(tlValLabel(m.list, m.field, m.value)) + '</b></span></div></div><div class="mdl-f">' + B({
        act: 'mclose',
        i: 'x',
        tip: 'Отмена',
        v: 'gh'
    }) + B({
        act: 'tl-filter-apply',
        id: m.list,
        list: m.list,
        i: 'check',
        tip: 'Применить фильтр',
        v: 'pri'
    }) + '</div></div>'
}
/* Таблица: шапка с выбором и сортировкой, строки с чекбоксами, массовые действия */
function TL(cfg) {
    const id = cfg.id;
    TLC[id] = cfg;
    const vis = tlVis(id, cfg.cols)
      , sel = tlSel(id)
      , so = tlSort(id)
      , rows = cfg.rows || []
      , all = rows.length > 0 && rows.every(r => sel.includes(r.id))
      , min = vis.reduce( (s, c) => s + (c.w || 150), 0) + 44;
    const th = '<th style="width:36px"><input type="checkbox" data-act="tl-all" data-list="' + id + '"' + (all ? ' checked' : '') + ' aria-label="Выбрать все строки"></th>' + vis.map(c => '<th' + (c.num ? ' class="num"' : '') + (c.w ? ' style="width:' + c.w + 'px"' : '') + '><span class="th">' + H(c.l || '') + (c.s ? B({
        act: 'sort',
        id: c.s,
        list: id,
        i: so.k === c.s ? so.d > 0 ? 'sortA' : 'sortD' : 'sortD',
        tip: 'Сортировать: ' + (c.l || '').toLowerCase(),
        v: 'gh',
        sz: 'xs',
        on: so.k === c.s
    }) : '') + '</span></th>').join('');
    const tb = rows.length ? rows.map(r => '<tr class="' + (cfg.open ? 'cl' : '') + (sel.includes(r.id) ? ' sel' : '') + '"' + (cfg.open ? ' data-act="' + cfg.open + '" data-id="' + H(r.id) + '"' : '') + '><td><input type="checkbox" data-act="tl-sel" data-list="' + id + '" data-id="' + H(r.id) + '"' + (sel.includes(r.id) ? ' checked' : '') + ' aria-label="Выбрать строку"></td>' + vis.map(c => '<td' + (c.num ? ' class="num"' : c.act ? ' class="act"' : '') + '>' + c.cell(r) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + (vis.length + 1) + '">' + empty('Ничего не найдено', 'Измените фильтры или сбросьте представление') + '</td></tr>';
    const bulk = sel.length ? '<div class="bulk">' + chip(C.ind, 'Выбрано: ' + sel.length) + '<div class="sp"></div><div class="ibgrp">' + (cfg.bulk ? cfg.bulk() : '') + B({
        act: 'tl-none',
        id: id,
        i: 'x',
        tip: 'Снять выделение',
        v: 'gh',
        sz: 'sm'
    }) + '</div></div>' : '';
    return bulk + '<div class="pnl"><div class="pnl-b t"><div class="tw"><table class="tbl" style="min-width:' + min + 'px"><thead><tr>' + th + '</tr></thead><tbody>' + tb + '</tbody></table></div></div></div>'
}
/* Настройка колонок: список в модальном окне */
function colListHTML(id) {
    const c = TLC[id];
    if (!c)
        return '';
    const st = tlState(id);
    return tlOrder(id, c.cols).map(k => {
        const col = c.cols.find(x => x.k === k);
        if (!col)
            return '';
        const on = tlColOn(st, col);
        /* Колонка действий закреплена справа: не перетаскивается и не скрывается */
        if (col.act)
            return '<div class="colrow lock" data-col="' + H(k) + '"><span class="grip" style="opacity:.25">' + ic('drag', 13) + '</span><input type="checkbox" checked disabled aria-label="Колонка действий всегда справа"><span class="nm">' + H(col.l || 'Действия') + '</span><span class="rq">всегда справа</span></div>';
        return '<div class="colrow" draggable="true" data-col="' + H(k) + '"><span class="grip">' + ic('drag', 13) + '</span><input type="checkbox" data-colchk="' + H(k) + '"' + (on ? ' checked' : '') + (col.req ? ' disabled' : '') + ' aria-label="Показывать колонку ' + H(col.l) + '"><span class="nm">' + H(col.l || 'Действия') + '</span><span class="rq">' + (col.req ? 'обязательная' : col.w ? col.w + 'px' : '') + '</span></div>'
    }
    ).join('')
}
function tlColsOpen(id) {
    const st = tlState(id);
    S.modal = {
        t: 'cols',
        list: id,
        snap: {
            cols: {
                ...st.cols
            },
            order: st.order.slice()
        }
    }
}
function tlColsRestore(m) {
    if (!m || !m.snap)
        return;
    const st = S.tl[m.list] || {};
    st.cols = {
        ...m.snap.cols
    };
    st.order = m.snap.order.slice();
    S.tl[m.list] = st
}
