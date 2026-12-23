/* ===== Efros AM · views: табличные списки (единый стандарт DS 4.10) =====
   TL(cfg) — тулбар (колонки, плотность, CSV, создание), выбор строк,
   сортировка в заголовке, настройка колонок (видимость + порядок),
   массовые действия. Строки приходят в cfg.rows уже отфильтрованными
   и отсортированными.
   Состояние: S.tl[id] (колонки), S.dens (плотность), S.tsel/S.tsort — выбор
   и сортировка списков; для services используются S.sel / S.sort. */

const TLC = {};              // cfg отрисованных списков: id → cfg

function tlState(id) {
    if (!S.tl[id])
        S.tl[id] = {
            cols: {},
            order: []
        };
    return S.tl[id]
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
      , keys = cols.map(c => c.k);
    st.order = Array.from(new Set(st.order.filter(k => keys.includes(k)))).concat(keys.filter(k => !st.order.includes(k)));
    return st.order
}
function tlVis(id, cols) {
    const st = tlState(id);
    return tlOrder(id, cols).map(k => cols.find(c => c.k === k)).filter(c => c && (c.req || st.cols[c.k] !== false))
}
function applyDens() {
    const r = document.documentElement.style;
    r.setProperty('--cy', S.dens === 'compact' ? '7px' : '10px');
    r.setProperty('--cx', S.dens === 'compact' ? '9px' : '12px')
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
/* Кнопки тулбара списка (в шапке страницы) */
function tlBar(cfg) {
    const id = cfg.id
      , dn = S.dens !== 'compact';
    return '<div class="ibgrp">' + B({
        act: 'tl-cols',
        id: id,
        list: id,
        i: 'gear',
        tip: 'Настроить колонки',
        v: 'gh'
    }) + '</div><div class="ibgrp">' + B({
        act: 'dens',
        val: 'normal',
        i: 'list',
        tip: 'Обычная плотность',
        v: 'gh',
        on: dn
    }) + B({
        act: 'dens',
        val: 'compact',
        i: 'cols',
        tip: 'Компактная плотность',
        v: 'gh',
        on: !dn
    }) + '</div><div class="ibgrp">' + (cfg.csv ? B({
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
        const on = col.req || st.cols[k] !== false;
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
    S.tl[m.list] = {
        cols: {
            ...m.snap.cols
        },
        order: m.snap.order.slice()
    }
}
