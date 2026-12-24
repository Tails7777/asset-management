/* ===== Efros AM · views: сети и сетевое оборудование =====
   Фильтры fNet/fDev, сети (pNets, pNet), устройства (pDevs, pDev). */

function fNet() {
    const f = S.nf;
    let r = NETS.slice();
    if (f.q) {
        const q = f.q.toLowerCase();
        r = r.filter(n => (n.n + n.cidr + n.seg).toLowerCase().includes(q))
    }
    if (f.z !== 'ALL')
        r = r.filter(n => n.z === f.z);
    if (f.vlan !== 'ALL')
        r = r.filter(n => n.vlan === +f.vlan);
    return r
}
function fDev() {
    const f = S.df;
    let r = DEVS.slice();
    if (f.q) {
        const q = f.q.toLowerCase();
        r = r.filter(d => (d.n + d.v + d.m + d.role).toLowerCase().includes(q))
    }
    if (f.v !== 'ALL')
        r = r.filter(d => d.v === f.v);
    if (f.mg !== 'ALL')
        r = r.filter(d => d.mg === f.mg);
    return r
}
function pNets() {
    const f = S.nf
      , rows = fNet().map(n => {
        const hs = hOfNet(n.id);
        return {
            n: n,
            hs: hs,
            d: devOfNet(n.id),
            ok: uniq(hs.map(h => h.ok)).map(OK),
            bp: uniq(hs.map(h => h.bp)).map(BP),
            is: uniq(hs.map(h => h.is)).map(IS),
            crit: hs.length ? hs.reduce( (m, h) => CRIT[h.crit].w > m.w ? CRIT[h.crit] : m, CRIT.low) : null
        }
    }
    )
      , v = S.vm.networks;
    const head = '<div class="ph"><div>' + bc() + '<h1>' + ic('net', 20) + 'Сети</h1><p>Сегмент — контейнер устройств и точка применения правил межсетевого экранирования.</p></div><div class="sp"></div><div class="ibgrp">' + B({
        act: 'vm',
        id: 'networks',
        i: 'grid',
        tip: 'Показать карточками',
        v: 'gh',
        on: v === 'cards'
    }) + B({
        act: 'vm',
        id: 'networks',
        i: 'list',
        tip: 'Показать таблицей',
        v: 'gh',
        on: v === 'table'
    }) + '</div></div>' + '<div class="pnl" style="margin-bottom:10px"><div class="fb"><input id="nfq" class="inp" style="width:210px;flex:1 1 180px" placeholder="Поиск: имя, CIDR, сегмент…" value="' + H(f.q) + '"><select class="inp" id="nfz" style="width:146px">' + opt('ALL', 'Все зоны', f.z) + uniq(NETS.map(n => n.z)).map(z => opt(z, zoneOf(z) ? zoneOf(z).s : z, f.z)).join('') + '</select><select class="inp" id="nfv" style="width:126px">' + opt('ALL', 'Все VLAN', f.vlan) + uniq(NETS.map(n => n.vlan)).map(x => opt(String(x), String(x), f.vlan)).join('') + '</select><span class="dim mono" style="font-size:11px;margin-left:auto">' + rows.length + ' / ' + NETS.length + '</span></div></div>';
    if (v === 'table')
        return head + '<div class="pnl"><div class="pnl-b t">' + tbl([{
            l: 'Сеть'
        }, {
            l: 'CIDR',
            w: 126
        }, {
            l: 'VLAN',
            w: 66
        }, {
            l: 'Зона',
            w: 112
        }, {
            l: 'Шлюз'
        }, {
            l: 'ОКИИ'
        }, {
            l: 'Хостов',
            w: 74
        }, {
            l: 'Критичность',
            w: 120
        }], rows.map(r => tr('open-net', r.n.id, [LK('net', r.n.id, r.n.n, segLabel(r.n.seg)), '<span class="mono">' + H(r.n.cidr) + '</span>', '<span class="mono">' + r.n.vlan + '</span>', zoneChip(r.n), r.d ? LK('dev', r.d.id, r.d.n) : '—', '<div class="lf">' + r.ok.map(o => LK('ok', o.id, o.n.replace('ОКИИ ', ''))).join('') + '</div>', '<b class="mono" style="color:' + CH.cyan + '">' + r.hs.length + '</b>', r.crit ? chip(r.crit.c, r.crit.l) : '—']))) + '</div></div>';
    return head + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(370px,1fr))">' + rows.map(r => '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-net" data-id="' + r.n.id + '"><span style="color:var(--cyan)">' + ic('net', 15) + '</span><h3 class="mono" style="font-size:13px">' + H(r.n.n) + '</h3><div class="sp"></div>' + chip(C.ind, 'VLAN ' + r.n.vlan) + '</div><div class="pnl-b">' + '<div style="display:flex;gap:15px;margin-bottom:11px"><div><div class="kl">Хостов</div><div style="font-size:20px;font-weight:700;color:' + CH.cyan + '">' + r.hs.length + '</div></div><div><div class="kl">ОКИИ</div><div style="font-size:20px;font-weight:700;color:' + CH.pur + '">' + r.ok.length + '</div></div><div><div class="kl">БП</div><div style="font-size:20px;font-weight:700;color:' + CH.ind + '">' + r.bp.length + '</div></div><div style="flex:1"></div><div style="text-align:right"><div class="kl">Макс. критичность</div>' + (r.crit ? chip(r.crit.c, r.crit.l) : '—') + '</div></div>' + desc([row('CIDR', '<span class="mono">' + H(r.n.cidr) + '</span>'), row('Зона безопасности', zoneChip(r.n)), row('Сегмент', H(segLabel(r.n.seg))), lf('Шлюз / устройство', [r.d ? LK('dev', r.d.id, r.d.n, r.d.role) : null]), lf('ОКИИ в сегменте', r.ok.map(o => LK('ok', o.id, o.n, 'КЗ ' + o.cat))), lf('Бизнес-процессы', r.bp.map(b => LK('bp', b.id, b.n))), lf('Информационные системы', r.is.map(i => LK('is', i.id, i.n)))]) + '</div></div>').join('') + '</div>'
}
function pNet() {
    const n = NT(S.pid);
    if (!n)
        return '<div class="ph"><div>' + bc() + '<h1>Сеть не найдена</h1></div></div>';
    const hs = hOfNet(n.id)
      , d = devOfNet(n.id)
      , iface = d ? ifOf(d.id, n.id) : null
      , ok = uniq(hs.map(h => h.ok)).map(OK)
      , bp = uniq(hs.map(h => h.bp)).map(BP)
      , is = uniq(hs.map(h => h.is)).map(IS);
    const crit = hs.length ? hs.reduce( (m, h) => CRIT[h.crit].w > m.w ? CRIT[h.crit] : m, CRIT.low) : null;
    const T = [{
        k: 'hosts',
        l: 'Хосты',
        i: 'server',
        c: hs.length
    }, {
        k: 'about',
        l: 'О сети',
        i: 'net'
    }];
    const ov = desc([row('Сеть', '<b class="mono">' + H(n.n) + '</b>'), row('CIDR', '<span class="mono">' + H(n.cidr) + '</span>'), row('VLAN', '<span class="mono">' + n.vlan + '</span>'), row('Зона безопасности', zoneChip(n)), row('Сегмент', H(segLabel(n.seg))), lf('Шлюз / устройство', [d ? LK('dev', d.id, d.n, d.role) : null]), row('Интерфейс шлюза', iface ? '<span class="mono">' + H(iface.n) + '</span> · <span class="mono">' + H(iface.ip) + '</span> <span class="st" style="background:' + (iface.st === 'up' ? C.ok : C.bad) + '"></span>' + H(iface.st) : '—'), lf('ОКИИ в сегменте', ok.map(o => LK('ok', o.id, o.n, 'КЗ ' + o.cat))), lf('Бизнес-процессы', bp.map(b => LK('bp', b.id, b.n))), lf('Информационные системы', is.map(i => LK('is', i.id, i.n))), row('Хостов / нарушений', hs.length + ' / ' + fOf(hs).length)]);
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('net', 20) + '<span class="mono">' + H(n.n) + '</span></h1><p>' + H(n.cidr) + ' · VLAN ' + n.vlan + ' · ' + H(netZone(n).l) + '</p></div></div><div class="pnl"><div class="pnl-b">' + ov + '</div></div><div class="pnl"><div class="pnl-b">' + tabs(T, S.tab) + (S.tab === 'about' ? '<div class="al i">' + ic('net', 16) + '<div><b>Роль в инфраструктуре</b>Сеть — логический контейнер устройств. Вектор атаки: достижение сегмента, затем через шлюз — переход к другим сетям и узлам.</div></div>' : hostTbl(hs)) + '</div></div>'
}
function pDevs() {
    const f = S.df
      , rows = fDev().map(d => {
        const nets = netsOfDev(d.id)
          , hs = nets.reduce( (r, n) => r.concat(hOfNet(n.id)), []);
        return {
            d: d,
            nets: nets,
            hs: hs,
            ok: uniq(hs.map(h => h.ok)).map(OK),
            bp: uniq(hs.map(h => h.bp)).map(BP)
        }
    }
    )
      , v = S.vm.netdevices;
    const head = '<div class="ph"><div>' + bc() + '<h1>' + ic('rtr', 20) + 'Сетевое оборудование</h1><p>Узлы маршрутизации и фильтрации трафика — точки контроля между сегментами.</p></div><div class="sp"></div><div class="ibgrp">' + B({
        act: 'vm',
        id: 'netdevices',
        i: 'grid',
        tip: 'Показать карточками',
        v: 'gh',
        on: v === 'cards'
    }) + B({
        act: 'vm',
        id: 'netdevices',
        i: 'list',
        tip: 'Показать таблицей',
        v: 'gh',
        on: v === 'table'
    }) + '</div></div>' + '<div class="pnl" style="margin-bottom:10px"><div class="fb"><input id="dfq" class="inp" style="width:210px;flex:1 1 180px" placeholder="Поиск: имя, вендор, роль…" value="' + H(f.q) + '"><select class="inp" id="dfv" style="width:150px">' + opt('ALL', 'Все вендоры', f.v) + uniq(DEVS.map(d => d.v)).map(x => opt(x, x, f.v)).join('') + '</select><select class="inp" id="dfm" style="width:140px">' + opt('ALL', 'Все методы', f.mg) + uniq(DEVS.map(d => d.mg)).map(x => opt(x, x.toUpperCase(), f.mg)).join('') + '</select><span class="dim mono" style="font-size:11px;margin-left:auto">' + rows.length + ' / ' + DEVS.length + '</span></div></div>';
    if (v === 'table')
        return head + '<div class="pnl"><div class="pnl-b t">' + tbl([{
            l: 'Устройство'
        }, {
            l: 'Вендор / модель'
        }, {
            l: 'IP управления',
            w: 112
        }, {
            l: 'Роль'
        }, {
            l: 'Сети'
        }, {
            l: 'Хостов',
            w: 74
        }], rows.map(r => tr('open-dev', r.d.id, [LK('dev', r.d.id, r.d.n, r.d.seg), H(r.d.v) + ' ' + H(r.d.m), '<span class="mono">' + H(r.d.ip) + '</span>', H(r.d.role), '<div class="lf">' + r.nets.map(n => LK('net', n.id, n.n)).join('') + '</div>', '<b class="mono" style="color:' + CH.ok + '">' + r.hs.length + '</b>']))) + '</div></div>';
    return head + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(380px,1fr))">' + rows.map(r => '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-dev" data-id="' + r.d.id + '"><span style="color:var(--warn)">' + ic('rtr', 15) + '</span><h3 class="mono" style="font-size:13px">' + H(r.d.n) + '</h3><div class="sp"></div>' + chip(C.warn, r.d.v) + '</div><div class="pnl-b">' + '<div style="display:flex;gap:15px;margin-bottom:11px"><div><div class="kl">Интерфейсов</div><div style="font-size:20px;font-weight:700;color:' + CH.cyan + '">' + r.d.if.length + '</div></div><div><div class="kl">Сетей</div><div style="font-size:20px;font-weight:700;color:' + CH.pur + '">' + r.nets.length + '</div></div><div><div class="kl">Хостов</div><div style="font-size:20px;font-weight:700;color:' + CH.ok + '">' + r.hs.length + '</div></div><div style="flex:1"></div><div style="text-align:right"><div class="kl">Управление</div><span class="mono" style="font-size:12px;color:' + CH.ok + '">' + H(r.d.mg.toUpperCase()) + '</span></div></div>' + desc([row('Модель', '<span class="mono">' + H(r.d.v) + ' ' + H(r.d.m) + '</span>'), row('IP управления', '<span class="mono">' + H(r.d.ip) + '</span>'), row('Роль', H(r.d.role)), row('ОС / прошивка', H(r.d.os)), lf('Маршрутизируемые сети', r.nets.map(n => LK('net', n.id, n.n, n.cidr))), lf('ОКИИ за устройством', r.ok.map(o => LK('ok', o.id, o.n, 'КЗ ' + o.cat))), lf('Бизнес-процессы', r.bp.map(b => LK('bp', b.id, b.n)))]) + '</div></div>').join('') + '</div>'
}
function pDev() {
    const d = DV(S.pid);
    if (!d)
        return '<div class="ph"><div>' + bc() + '<h1>Устройство не найдено</h1></div></div>';
    const nets = netsOfDev(d.id)
      , hs = nets.reduce( (r, n) => r.concat(hOfNet(n.id)), []);
    const T = [{
        k: 'if',
        l: 'Интерфейсы',
        i: 'net',
        c: d.if.length
    }, {
        k: 'hosts',
        l: 'Хосты за устройством',
        i: 'server',
        c: hs.length
    }, {
        k: 'about',
        l: 'О устройстве',
        i: 'rtr'
    }];
    const ov = desc([row('Устройство', '<b class="mono">' + H(d.n) + '</b>'), row('Вендор / модель', H(d.v) + ' · ' + H(d.m)), row('IP управления', '<span class="mono">' + H(d.ip) + '</span>'), row('Роль', H(d.role)), row('ОС / прошивка', H(d.os)), row('Метод управления', '<span class="mono">' + H(d.mg.toUpperCase()) + '</span>'), row('Сегмент', H(segLabel(d.seg))), lf('Маршрутизируемые сети', nets.map(n => LK('net', n.id, n.n, n.cidr))), lf('ОКИИ за устройством', uniq(hs.map(h => h.ok)).map(OK).map(o => LK('ok', o.id, o.n, 'КЗ ' + o.cat))), lf('Бизнес-процессы', uniq(hs.map(h => h.bp)).map(BP).map(b => LK('bp', b.id, b.n)))]);
    let body;
    if (S.tab === 'hosts')
        body = hostTbl(hs);
    else if (S.tab === 'about')
        body = '<div class="al w">' + ic('rtr', 16) + '<div><b>Роль в векторах атак</b>Правила ACL на интерфейсах этого устройства — ключевой фактор приоритизации реагирования для всех узлов за ним.</div></div>';
    else
        body = tbl([{
            l: 'Интерфейс'
        }, {
            l: 'IP',
            w: 112
        }, {
            l: 'CIDR',
            w: 126
        }, {
            l: 'VLAN',
            w: 62
        }, {
            l: 'Зона',
            w: 110
        }, {
            l: 'Статус',
            w: 84
        }, {
            l: 'Хостов',
            w: 74
        }], d.if.map(i => {
            const n = NETS.find(x => x.cidr === i.cidr);
            return tr(n ? 'open-net' : '', n ? n.id : '', ['<span class="mono">' + H(i.n) + '</span>', '<span class="mono">' + H(i.ip) + '</span>', '<span class="mono">' + H(i.cidr) + '</span>', '<span class="mono">' + i.vlan + '</span>', chip(zc(i.z), i.z), '<span class="st" style="background:' + (i.st === 'up' ? C.ok : C.bad) + '"></span>' + H(i.st), '<b class="mono" style="color:' + CH.cyan + '">' + (n ? hOfNet(n.id).length : 0) + '</b>'])
        }
        ));
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('rtr', 20) + '<span class="mono">' + H(d.n) + '</span></h1><p>' + H(d.v) + ' ' + H(d.m) + ' · ' + H(d.role) + '</p></div></div><div class="pnl"><div class="pnl-b">' + ov + '</div></div><div class="pnl"><div class="pnl-b">' + tabs(T, S.tab) + body + '</div></div>'
}
