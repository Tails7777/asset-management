/* ===== Efros AM · views: общие UI-хелперы рендера =====
   Кнопки/чипсы/строки деталей/таблицы/табы, графики (ring, donut, stack, bars),
   тосты и undo (toast, snap, doUndo), тултип-портал (place, showTip, hideTip), opt(). */

/* ===== UI ===== */
function B(o) {
    const cls = 'ib' + (o.v ? ' ' + o.v : '') + (o.sz ? ' ' + o.sz : '') + (o.on ? ' on' : '') + (o.busy ? ' busy' : '');
    return '<button type="button" class="' + cls + '" data-act="' + o.act + '"' + (o.id != null ? ' data-id="' + H(o.id) + '"' : '') + (o.list != null ? ' data-list="' + H(o.list) + '"' : '') + (o.val != null ? ' data-val="' + H(o.val) + '"' : '') + ' data-tip="' + H(o.tip) + '"' + (o.key ? ' data-key="' + H(o.key) + '"' : '') + ' aria-label="' + H(o.tip) + '"' + (o.dis ? ' disabled' : '') + '>' + ic(o.i, o.sz === 'xs' ? 13 : o.sz === 'lg' ? 19 : o.sz === 'sm' ? 15 : 16) + (o.cnt ? '<em class="nb">' + o.cnt + '</em>' : '') + '</button>'
}
const chip = (c, t, i) => '<span class="chip" style="color:' + c + ';border-color:' + c + '57;background:' + c + '21">' + (i ? ic(i, 11) : '') + H(t) + '</span>';
/* Чип зоны безопасности сети (M8.1): компактная подпись из справочника ZONES;
   расхождение явной зоны с зоной сегмента — второй чип с ожидаемой зоной сегмента */
function zoneChip(n) {
    const z = netZone(n);
    return chip(z.c, z.s) + (z.conflict ? ' ' + chip(C.warn, '≠ ' + z.expected) : '')
}
const osb = o => '<span class="osb ' + o + '">' + (o === 'linux' ? 'LINUX' : 'WIN') + '</span>';
const row = (k, v, s) => '<div class="dr"><div class="dk">' + H(k) + '</div><div class="dv">' + v + (s ? '<span class="s">' + H(s) + '</span>' : '') + '</div></div>';
const desc = r => '<div class="desc">' + r.filter(Boolean).join('') + '</div>';
const LK = (kind, id, label, sub, plain) => {
    const m = {
        bp: 'bp',
        ok: 'shield',
        is: 'is',
        asset: 'server',
        net: 'net',
        dev: 'rtr',
        svc: 'layers',
        sw: 'db',
        cve: 'bug'
    };
    return id ? '<span class="lk" data-nav="' + kind + ':' + H(id) + '" role="link" tabindex="0">' + (plain ? '' : ic(m[kind] || 'link', 12)) + H(label) + (sub ? '<em>' + H(sub) + '</em>' : '') + '</span>' : '<span class="dim">не определено</span>'
}
;
const lf = (k, arr) => row(k, '<div class="lf">' + (arr.filter(Boolean).length ? arr.filter(Boolean).join('') : '<span class="dim">—</span>') + '</div>');
/* cls — необязательный класс таблицы (напр. 'fx' — фиксированные ширины колонок, css/views.css) */
function tbl(head, rows, cls) {
    return '<div class="tw"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + head.map(h => '<th' + (h.w ? ' style="width:' + h.w + 'px"' : '') + '><span class="th">' + H(h.l) + (h.s ? B({
        act: 'sort',
        id: h.s,
        i: S.sort.k === h.s ? (S.sort.d > 0 ? 'sortA' : 'sortD') : 'sortD',
        tip: 'Сортировать: ' + h.l.toLowerCase(),
        v: 'gh',
        sz: 'xs',
        on: S.sort.k === h.s
    }) : '') + '</span></th>').join('') + '</tr></thead><tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + head.length + '">' + empty('Нет записей', 'Измените фильтры или создайте запись') + '</td></tr>') + '</tbody></table></div>'
}
/* tr: at — дополнительные атрибуты строки (напр. data-i канонического индекса, M7.2) */
const tr = (act, id, cells, sel, at) => '<tr class="' + (act ? 'cl' : '') + (sel ? ' sel' : '') + '"' + (act ? ' data-act="' + act + '" data-id="' + H(id) + '"' : '') + (at ? ' ' + at : '') + '>' + cells.map(c => '<td>' + c + '</td>').join('') + '</tr>';
const tabs = (l, cur, act) => '<div class="tabs" role="tablist">' + l.map(t => '<button type="button" class="tab' + (cur === t.k ? ' on' : '') + '" data-act="' + (act || 'tab') + '" data-id="' + t.k + '" role="tab" aria-selected="' + (cur === t.k) + '">' + (t.i ? ic(t.i, 12) : '') + H(t.l) + (t.c != null ? '<u>' + t.c + '</u>' : '') + '</button>').join('') + '</div>';
const empty = (t, h) => '<div class="empty">' + ic('radar', 26) + '<b>' + H(t) + '</b>' + (h ? '<div style="font-size:11px;margin-top:4px">' + H(h) + '</div>' : '') + '</div>';
function ring(v, sz) {
    sz = sz || 34;
    const r = sz / 2 - 3
      , c = 2 * Math.PI * r
      , col = rc(v);
    return '<svg width="' + sz + '" height="' + sz + '" role="img" aria-label="Risk ' + v + '"><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" fill="none" stroke="var(--surface2)" stroke-width="3.5"/><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="' + (v / 100 * c).toFixed(1) + ' ' + c + '" transform="rotate(-90 ' + sz / 2 + ' ' + sz / 2 + ')"/><text x="' + sz / 2 + '" y="' + (sz / 2 + 4) + '" text-anchor="middle" fill="' + col + '" font-size="11" font-weight="700" font-family="var(--mono)">' + v + '</text></svg>'
}
function donut(d, lab, sub) {
    const tot = d.reduce( (s, x) => s + x.v, 0) || 1
      , r = 64
      , cx = 82
      , cy = 82
      , c = 2 * Math.PI * r;
    let off = 0
      , arcs = '';
    d.forEach( (x, i) => {
        const l = x.v / tot * c;
        if (x.v > 0) {
            arcs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + x.c + '" stroke-width="11" stroke-dasharray="' + l.toFixed(1) + ' ' + (c - l).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
            if (i % 2)
                arcs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="rgba(11,13,20,.36)" stroke-width="11" stroke-dasharray="2 5" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>'
        }
        off += l
    }
    );
    return '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg width="164" height="164" style="flex:none" role="img" aria-label="' + H(sub) + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="var(--surface2)" stroke-width="11"/>' + arcs + '<text x="' + cx + '" y="' + (cy - 1) + '" text-anchor="middle" fill="var(--txt)" font-size="24" font-weight="700">' + lab + '</text><text x="' + cx + '" y="' + (cy + 15) + '" text-anchor="middle" fill="var(--label)" font-size="11">' + H(sub) + '</text></svg><div class="lg" style="flex:1;min-width:150px">' + d.map( (x, i) => '<div class="lgi"><i class="' + (i % 2 ? 'p' : '') + '" style="background:' + x.c + '"></i><span>' + H(x.n) + '</span><b style="color:' + x.c + '">' + x.v + '</b><u>' + Math.round(x.v / tot * 100) + '%</u></div>').join('') + '</div></div>'
}
function stack(d) {
    const tot = d.reduce( (s, x) => s + x.v, 0) || 1;
    return '<div class="stack">' + d.map( (x, i) => x.v > 0 ? '<div class="' + (i % 2 ? 'p' : '') + '" style="flex:' + x.v + ';background:' + x.c + '" title="' + H(x.n) + ': ' + x.v + '">' + (x.v / tot >= .12 ? '<span>' + x.v + '</span>' : '') + '</div>' : '').join('') + '</div><div class="lg" style="margin-top:10px">' + d.map( (x, i) => '<div class="lgi"><i class="' + (i % 2 ? 'p' : '') + '" style="background:' + x.c + '"></i><span>' + H(x.n) + '</span><b style="color:' + x.c + '">' + x.v + '</b><u>' + Math.round(x.v / tot * 100) + '%</u></div>').join('') + '</div>'
}
const bars = rows => '<div class="bars">' + rows.map( (p, i) => '<div class="bar"><span class="mono" style="color:var(--label)">' + H(p[0]) + '</span><span class="t"><i class="' + (i % 2 ? 'p' : '') + '" style="width:' + p[1] + '%;background:' + p[2] + '"></i></span><b class="mono" style="color:' + p[2] + ';text-align:right">' + p[1] + '%</b></div>').join('') + '</div>';
const evr = e => '<div class="ev"><u>' + hm(e.ts) + '</u><i style="background:' + (e.l === 's' ? CH.ok : e.l === 'w' ? CH.warn : e.l === 'd' ? CH.bad : CH.info) + '"></i><span>' + e.t + '</span></div>';
function toast(t, d, k, u) {
    const id = uid('T')
      , col = k === 'd' ? C.bad : k === 'w' ? C.warn : k === 's' ? C.ok : C.info
      , e = document.createElement('div');
    e.className = 'toast';
    e.id = id;
    e.innerHTML = '<span style="color:' + col + ';flex:none;margin-top:1px">' + ic(k === 'd' ? 'warn' : k === 's' ? 'check' : 'zap', 16) + '</span><div style="flex:1;min-width:0"><b>' + H(t) + '</b><span>' + H(d) + '</span></div>' + (u ? B({
        act: 'undo',
        i: 'undo',
        tip: 'Отменить изменение',
        v: 'gh',
        sz: 'sm'
    }) : '') + B({
        act: 'tclose',
        id: id,
        i: 'x',
        tip: 'Закрыть уведомление',
        v: 'gh',
        sz: 'sm'
    });
    $('#toasts').appendChild(e);
    setTimeout( () => {
        const x = document.getElementById(id);
        if (x) {
            x.style.transition = 'opacity .2s';
            x.style.opacity = '0';
            setTimeout( () => x.remove(), 220)
        }
    }
    , u ? 9000 : 3600)
}
function snap() {
    undo = JSON.stringify({
        acc: S.acc,
        exc: S.exc,
        wl: S.wl,
        tasks: S.tasks,
        svc: S.svc,
        assets: S.assets,
        sw: S.sw
    })
}
function doUndo() {
    if (!undo)
        return;
    Object.assign(S, JSON.parse(undo));
    undo = null;
    calc();
    save();
    render();
    toast('Отменено', 'Состояние восстановлено', 's')
}
/* ===== tooltip portal ===== */
const tip = $('#tip');
let tipT = null
  , tipCur = null;
function place(el) {
    const r = el.getBoundingClientRect();
    tip.style.visibility = 'hidden';
    tip.classList.add('on');
    const tw = tip.offsetWidth
      , th = tip.offsetHeight
      , gap = 9;
    let side = r.top - th - gap < 6 ? 'bottom' : 'top';
    const x = clamp(r.left + r.width / 2 - tw / 2, 8, innerWidth - tw - 8)
      , y = clamp(side === 'top' ? r.top - th - gap : r.bottom + gap, 6, innerHeight - th - 6);
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    tip.style.visibility = '';
    let a = tip.querySelector('.arw');
    if (!a) {
        a = document.createElement('span');
        a.className = 'arw';
        tip.appendChild(a)
    }
    a.style.left = (clamp(r.left + r.width / 2 - x, 10, tw - 10) - 3.5) + 'px';
    if (side === 'top') {
        a.style.bottom = '-4px';
        a.style.top = '';
        a.style.borderRight = '1px solid var(--line2)';
        a.style.borderBottom = '1px solid var(--line2)';
        a.style.borderLeft = 'none';
        a.style.borderTop = 'none'
    } else {
        a.style.top = '-4px';
        a.style.bottom = '';
        a.style.borderLeft = '1px solid var(--line2)';
        a.style.borderTop = '1px solid var(--line2)';
        a.style.borderRight = 'none';
        a.style.borderBottom = 'none'
    }
}
function showTip(el, inst) {
    const l = el.getAttribute('data-tip');
    if (!l)
        return;
    hideTip();
    tipCur = el;
    const k = el.getAttribute('data-key');
    tip.innerHTML = H(l) + (k ? '<span style="font-family:var(--mono);font-size:11px;color:var(--label);margin-left:7px;padding-left:7px;border-left:1px solid var(--line2)">' + H(k) + '</span>' : '');
    tip.setAttribute('aria-hidden', 'false');
    const run = () => {
        if (tipCur === el)
            place(el)
    }
    ;
    inst ? run() : tipT = setTimeout(run, 120)
}
function hideTip() {
    clearTimeout(tipT);
    tipT = null;
    tipCur = null;
    tip.classList.remove('on');
    tip.setAttribute('aria-hidden', 'true')
}
document.addEventListener('mouseover', e => {
    const el = e.target.closest('[data-tip]');
    if (el && el !== tipCur)
        showTip(el, false)
}
);
document.addEventListener('mouseout', e => {
    const el = e.target.closest('[data-tip]');
    if (el && el === tipCur)
        hideTip()
}
);
document.addEventListener('focusin', e => {
    const el = e.target.closest('[data-tip]');
    if (el)
        showTip(el, true)
}
);
document.addEventListener('focusout', e => {
    if (e.target.closest('[data-tip]'))
        hideTip()
}
);
document.addEventListener('scroll', hideTip, true);
window.addEventListener('resize', hideTip);
const opt = (v, l, c) => '<option value="' + H(v) + '"' + (c === v ? ' selected' : '') + '>' + H(l) + '</option>';

/* ===== Мультиселект-список значений (M12.13) =====
   Выпадающий список <details> с чекбоксами (множественный выбор): в summary — подпись
   и счётчик выбранных, под списком — чипсы выбранных (read-only). o: {k — ключ поля
   (data-ms), l — подпись (aria-label), sl — текст в summary (по умолчанию
   «Выбрать значение»), opt: [{v, l, on}] — значения списка, chips: [подписи
   выбранных], add — подсказка поля «добавить значение» (data-msnew, необязательно)}.
   Значения правятся обработчиком change (js/views/events.js: fmMsToggle) без
   перерисовки — список остаётся раскрытым, счётчик и чипсы обновляются точечно */
const msChips = arr => arr.length ? arr.map(x => '<span class="tag"><b>' + H(x) + '</b></span>').join('') : '<span class="dim">не задано</span>';
function msel(o) {
    const n = o.opt.filter(x => x.on).length;
    return '<div class="msel-w"><details class="msel"><summary class="inp msel-s" aria-label="' + H(o.l) + '">'
        + ic('chev', 12) + '<span class="msel-t">' + H(o.sl || 'Выбрать значение') + '</span><b class="msel-n mono">' + n + '</b><span class="dim">из ' + o.opt.length + '</span></summary>'
        + '<div class="msel-p">'
        + (o.opt.length ? o.opt.map(x => '<label class="msel-i"><input type="checkbox" data-ms="' + H(o.k) + '" value="' + H(x.v) + '"' + (x.on ? ' checked' : '') + '><span>' + H(x.l) + '</span></label>').join('')
            : '<div class="msel-e">Значений нет</div>')
        + (o.add ? '<input class="inp mv-new" data-msnew="' + H(o.k) + '" placeholder="' + H(o.add) + '" aria-label="' + H(o.l) + ': добавить значение" autocomplete="off">' : '')
        + '</div></details>'
        + '<div class="mvc msel-v" data-msv="' + H(o.k) + '">' + msChips(o.chips || []) + '</div></div>'
}
