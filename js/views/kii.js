/* ===== Efros AM · views: модель КИИ =====
   Бизнес-процессы (pBps, pBp), объекты КИИ (pOks, pOk), ИС (pIss, pIs). */

function pBps() {
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('bp', 20) + 'Бизнес-процессы</h1><p>Корневая сущность модели: процесс обосновывает категорию значимости ОКИИ.</p></div></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(390px,1fr))">' + BPS.map(b => {
        const ok = okOfBp(b.id)
          , is = ISS.filter(i => ok.some(o => o.id === i.ok))
          , hs = hOfBp(b.id)
          , f = fOf(hs)
          , nets = uniq(hs.map(h => h.net)).map(NT)
          , devs = uniq(hs.map(h => {
            const n = NT(h.net);
            return n ? n.gw : null
        }
        )).map(DV);
        return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-bp" data-id="' + b.id + '"><span style="color:var(--purple)">' + ic('bp', 15) + '</span><h3>' + H(b.n) + '</h3><div class="sp"></div>' + chip(CRIT[b.c].c, CRIT[b.c].l) + B({
            act: 'open-bp',
            id: b.id,
            i: 'eye',
            tip: 'Открыть карточку процесса',
            v: 'gh',
            sz: 'sm'
        }) + '</div><div class="pnl-b">' + desc([row('Описание', H(b.d)), row('Владелец', H(b.o)), lf('ОКИИ', ok.map(o => LK('ok', o.id, o.n, 'КЗ ' + o.cat))), lf('Информационные системы', is.map(i => LK('is', i.id, i.n))), lf('Сети', nets.map(n => LK('net', n.id, n.n, n.cidr))), lf('Сетевое оборудование', devs.map(d => LK('dev', d.id, d.n, d.role))), row('Устройств / нарушений', '<b style="color:' + CH.cyan + '">' + hs.length + '</b> · <b style="color:' + (f.length ? CH.bad : CH.ok) + '">' + f.length + '</b>')]) + '</div></div>'
    }
    ).join('') + '</div>'
}
function pBp() {
    const b = BP(S.pid);
    if (!b)
        return '<div class="ph"><div>' + bc() + '<h1>Не найдено</h1></div></div>';
    const ok = okOfBp(b.id)
      , is = ISS.filter(i => ok.some(o => o.id === i.ok))
      , hs = hOfBp(b.id)
      , f = fOf(hs)
      , nets = uniq(hs.map(h => h.net)).map(NT)
      , devs = uniq(hs.map(h => {
        const n = NT(h.net);
        return n ? n.gw : null
    }
    )).map(DV);
    const T = [{
        k: 'ok',
        l: 'ОКИИ',
        i: 'shield',
        c: ok.length
    }, {
        k: 'is',
        l: 'ИС',
        i: 'is',
        c: is.length
    }, {
        k: 'hosts',
        l: 'Устройства',
        i: 'server',
        c: hs.length
    }, {
        k: 'findings',
        l: 'Нарушения',
        i: 'bug',
        c: f.length
    }];
    const ov = desc([row('Процесс', '<b>' + H(b.n) + '</b>'), row('Описание', H(b.d)), row('Владелец', H(b.o)), row('Критичность', chip(CRIT[b.c].c, CRIT[b.c].l)), lf('ОКИИ', ok.map(o => LK('ok', o.id, o.n, 'КЗ ' + o.cat))), lf('Информационные системы', is.map(i => LK('is', i.id, i.n))), lf('Сети', nets.map(n => LK('net', n.id, n.n, n.cidr))), lf('Сетевое оборудование', devs.map(d => LK('dev', d.id, d.n, d.role))), row('Устройств / нарушений', hs.length + ' / ' + f.length)]);
    let body;
    if (S.tab === 'is')
        body = tbl([{
            l: 'ИС'
        }, {
            l: 'ОКИИ'
        }, {
            l: 'Описание'
        }, {
            l: 'Устройств',
            w: 90
        }], is.map(i => tr('open-is', i.id, [LK('is', i.id, i.n), LK('ok', i.ok, OK(i.ok).n), H(i.d), '<b class="mono" style="color:' + CH.cyan + '">' + hOfIs(i.id).length + '</b>'])));
    else if (S.tab === 'hosts')
        body = hostTbl(hs);
    else if (S.tab === 'findings')
        body = findList(f);
    else
        body = '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(330px,1fr))">' + ok.map(o => {
            const y = hOfOk(o.id);
            return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-ok" data-id="' + o.id + '"><span style="color:var(--purple)">' + ic('shield', 14) + '</span><h3>' + H(o.n) + '</h3><div class="sp"></div>' + chip(C.bad, 'КЗ ' + o.cat) + '</div><div class="pnl-b">' + desc([row('Обоснование КЗ', H(o.j)), lf('ИС', isOfOk(o.id).map(i => LK('is', i.id, i.n))), lf('Сети', uniq(y.map(h => h.net)).map(NT).map(n => LK('net', n.id, n.n, n.cidr))), row('Устройств / нарушений', y.length + ' / ' + fOf(y).length)]) + '</div></div>'
        }
        ).join('') + '</div>';
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('bp', 20) + H(b.n) + '</h1><p>' + H(b.d) + ' · ' + H(b.o) + '</p></div></div><div class="pnl"><div class="pnl-b">' + ov + '</div></div><div class="pnl"><div class="pnl-b">' + tabs(T, S.tab) + body + '</div></div>'
}
function pOks() {
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('shield', 20) + 'Объекты КИИ</h1><p>Категория значимости присвоена по масштабу последствий для связанного бизнес-процесса.</p></div></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(390px,1fr))">' + OKS.map(o => {
        const hs = hOfOk(o.id)
          , f = fOf(hs);
        return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-ok" data-id="' + o.id + '"><span style="color:var(--purple)">' + ic('shield', 15) + '</span><h3>' + H(o.n) + '</h3><div class="sp"></div>' + chip(C.bad, 'КЗ ' + o.cat) + B({
            act: 'open-ok',
            id: o.id,
            i: 'eye',
            tip: 'Открыть карточку ОКИИ',
            v: 'gh',
            sz: 'sm'
        }) + '</div><div class="pnl-b">' + desc([lf('Бизнес-процесс', [LK('bp', o.bp, BP(o.bp).n)]), row('Обоснование категории', H(o.j)), lf('Информационные системы', isOfOk(o.id).map(i => LK('is', i.id, i.n))), lf('Сети', uniq(hs.map(h => h.net)).map(NT).map(n => LK('net', n.id, n.n, n.cidr))), row('Устройств / нарушений', '<b style="color:' + CH.cyan + '">' + hs.length + '</b> · <b style="color:' + (f.length ? CH.bad : CH.ok) + '">' + f.length + '</b>')]) + '</div></div>'
    }
    ).join('') + '</div>'
}
function pOk() {
    const o = OK(S.pid);
    if (!o)
        return '<div class="ph"><div>' + bc() + '<h1>Не найдено</h1></div></div>';
    const is = isOfOk(o.id)
      , hs = hOfOk(o.id)
      , f = fOf(hs);
    const T = [{
        k: 'hosts',
        l: 'Устройства',
        i: 'server',
        c: hs.length
    }, {
        k: 'is',
        l: 'ИС',
        i: 'is',
        c: is.length
    }, {
        k: 'findings',
        l: 'Нарушения',
        i: 'bug',
        c: f.length
    }];
    const ov = desc([row('Объект', '<b>' + H(o.n) + '</b>'), row('Категория значимости', chip(C.bad, 'КЗ ' + o.cat)), lf('Бизнес-процесс', [LK('bp', o.bp, BP(o.bp).n)]), row('Описание', H(o.d)), row('Обоснование КЗ', H(o.j)), lf('Информационные системы', is.map(i => LK('is', i.id, i.n))), lf('Сети', uniq(hs.map(h => h.net)).map(NT).map(n => LK('net', n.id, n.n, n.cidr))), row('Устройств / нарушений', hs.length + ' / ' + f.length)]);
    const body = S.tab === 'is' ? tbl([{
        l: 'ИС'
    }, {
        l: 'Описание'
    }, {
        l: 'Устройств',
        w: 90
    }], is.map(i => tr('open-is', i.id, [LK('is', i.id, i.n), H(i.d), '<b class="mono" style="color:' + CH.cyan + '">' + hOfIs(i.id).length + '</b>']))) : S.tab === 'findings' ? findList(f) : hostTbl(hs);
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('shield', 20) + H(o.n) + '</h1><p>' + H(o.d) + '</p></div></div><div class="pnl"><div class="pnl-b">' + ov + '<div class="al ' + (o.cat === '1' ? 'd' : 'w') + '" style="margin:12px 0 0">' + ic('shield', 16) + '<div><b>Категория ' + o.cat + '</b>' + H(o.j) + '</div></div></div></div><div class="pnl"><div class="pnl-b">' + tabs(T, S.tab) + body + '</div></div>'
}
function pIss() {
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('is', 20) + 'Информационные системы</h1><p>Логический слой между ОКИИ и устройствами. Каждая ИС развёрнута на одном или нескольких узлах.</p></div></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(370px,1fr))">' + ISS.map(i => {
        const o = OK(i.ok)
          , hs = hOfIs(i.id)
          , f = fOf(hs);
        return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-is" data-id="' + i.id + '"><span style="color:var(--info)">' + ic('is', 15) + '</span><h3>' + H(i.n) + '</h3><div class="sp"></div>' + chip(C.pur, 'КЗ ' + o.cat) + B({
            act: 'open-is',
            id: i.id,
            i: 'eye',
            tip: 'Открыть карточку ИС',
            v: 'gh',
            sz: 'sm'
        }) + '</div><div class="pnl-b">' + desc([row('Описание', H(i.d)), lf('ОКИИ', [LK('ok', i.ok, o.n, 'КЗ ' + o.cat)]), lf('Бизнес-процесс', [LK('bp', o.bp, BP(o.bp).n)]), lf('Сети', uniq(hs.map(h => h.net)).map(NT).map(n => LK('net', n.id, n.n, n.cidr))), row('Устройств / нарушений', '<b style="color:' + CH.cyan + '">' + hs.length + '</b> · <b style="color:' + (f.length ? CH.bad : CH.ok) + '">' + f.length + '</b>')]) + '</div></div>'
    }
    ).join('') + '</div>'
}
function pIs() {
    const i = IS(S.pid);
    if (!i)
        return '<div class="ph"><div>' + bc() + '<h1>Не найдено</h1></div></div>';
    const o = OK(i.ok)
      , hs = hOfIs(i.id)
      , f = fOf(hs);
    const T = [{
        k: 'hosts',
        l: 'Устройства',
        i: 'server',
        c: hs.length
    }, {
        k: 'findings',
        l: 'Нарушения',
        i: 'bug',
        c: f.length
    }];
    const ov = desc([row('Система', '<b>' + H(i.n) + '</b>'), row('Описание', H(i.d)), lf('ОКИИ', [LK('ok', i.ok, o.n, 'КЗ ' + o.cat)]), lf('Бизнес-процесс', [LK('bp', o.bp, BP(o.bp).n)]), lf('Сети', uniq(hs.map(h => h.net)).map(NT).map(n => LK('net', n.id, n.n, n.cidr))), lf('Сетевое оборудование', uniq(hs.map(h => {
        const n = NT(h.net);
        return n ? n.gw : null
    }
    )).map(DV).map(d => LK('dev', d.id, d.n, d.role))), row('Устройств / нарушений', hs.length + ' / ' + f.length)]);
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('is', 20) + H(i.n) + '</h1><p>' + H(i.d) + '</p></div></div><div class="pnl"><div class="pnl-b">' + ov + '</div></div><div class="pnl"><div class="pnl-b">' + tabs(T, S.tab) + (S.tab === 'findings' ? findList(f) : hostTbl(hs)) + '</div></div>'
}
