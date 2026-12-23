/* ===== Efros AM · views: активы =====
   Фильтр fAst, таблица узлов hostTbl, реестр pAssets и карточка pAsset. */

/* Поля фильтров реестра активов (DS 4.10): поле → значения → предикат */
function astFields() {
    return [{
        k: 'os',
        l: 'Платформа',
        vals: () => [['linux', 'Linux'], ['windows', 'Windows']],
        pred: (a, v) => a.os === v
    }, {
        k: 'crit',
        l: 'Критичность',
        vals: () => Object.keys(CRIT).map(k => [k, CRIT[k].l]),
        pred: (a, v) => a.crit === v
    }, {
        k: 'edr',
        l: 'Покрытие EDR',
        vals: () => [['y', 'Агент активен'], ['n', 'Без EDR']],
        pred: (a, v) => v === 'y' ? !!a.edr : !a.edr
    }, {
        k: 'net',
        l: 'Сеть',
        vals: () => NETS.map(n => [n.id, n.n]),
        pred: (a, v) => a.net === v
    }, {
        k: 'bp',
        l: 'Бизнес-процесс',
        vals: () => BPS.map(b => [b.id, b.n]),
        pred: (a, v) => a.bp === v
    }, {
        k: 'ok',
        l: 'ОКИИ',
        vals: () => OKS.map(o => [o.id, o.n]),
        pred: (a, v) => a.ok === v
    }, {
        k: 'is',
        l: 'Информационная система',
        vals: () => ISS.map(i => [i.id, i.n]),
        pred: (a, v) => a.is === v
    }, {
        k: 'src',
        l: 'Источник данных',
        vals: () => Object.keys(SRC).map(k => [k, SRC[k].l]),
        pred: (a, v) => a.src === v
    }, {
        k: 'own',
        l: 'Владелец',
        vals: () => uniq(S.assets.map(a => a.own)).map(v => [v, v]),
        pred: (a, v) => a.own === v
    }, {
        k: 'unit',
        l: 'Подразделение',
        vals: () => uniq(S.assets.map(a => a.unit)).map(v => [v, v]),
        pred: (a, v) => a.unit === v
    }]
}
function fAst() {
    return tlFilt('assets', S.assets, astFields(), (a, q) => a.host.toLowerCase().includes(q) || a.ip.includes(q) || a.own.toLowerCase().includes(q) || a.unit.toLowerCase().includes(q))
}
function hostTbl(hs) {
    return tbl([{
        l: 'Хост'
    }, {
        l: 'IP',
        w: 110
    }, {
        l: 'ОС',
        w: 80
    }, {
        l: 'Критичность',
        w: 120
    }, {
        l: 'ИС'
    }, {
        l: 'Сеть'
    }, {
        l: 'Наруш.',
        w: 80
    }, {
        l: '',
        w: 40
    }], hs.map(h => {
        const n = NT(h.net)
          , f = openF().filter(x => x.a === h.id).length;
        return tr('open-asset', h.id, [LK('asset', h.id, h.host, ''), '<span class="mono">' + H(h.ip) + '</span>', osb(h.os), chip(CRIT[h.crit].c, CRIT[h.crit].l), LK('is', h.is, IS(h.is).n), n ? LK('net', n.id, n.n) : '—', f ? chip(C.bad, String(f)) : chip(C.ok, '0'), B({
            act: 'open-asset',
            id: h.id,
            i: 'eye',
            tip: 'Открыть карточку актива',
            v: 'gh',
            sz: 'sm'
        })])
    }
    ))
}
/* Строки реестра активов: счётчики служб/нарушений и сортировка S.tsort.assets */
function astRows() {
    const rs = fAst().map(a => ({
        id: a.id,
        a: a,
        sv: S.svc.filter(s => s.a === a.id),
        f: openF().filter(x => x.a === a.id),
        h: (Date.now() - new Date(a.seen)) / 36e5
    }))
      , so = tlSort('assets')
      , k = so.k
      , d = so.d;
    if (!k)
        return rs;
    const v = r => {
        const a = r.a
          , n = NT(a.net);
        if (k === 'host')
            return a.host;
        if (k === 'ip')
            return a.ip;
        if (k === 'os')
            return a.os;
        if (k === 'crit')
            return Object.keys(CRIT).indexOf(a.crit);
        if (k === 'bp')
            return BP(a.bp) ? BP(a.bp).n : '';
        if (k === 'ok')
            return OK(a.ok) ? OK(a.ok).n : '';
        if (k === 'is')
            return IS(a.is) ? IS(a.is).n : '';
        if (k === 'net')
            return n ? n.n : '';
        if (k === 'svc')
            return r.sv.length;
        if (k === 'fnd')
            return r.f.length;
        return new Date(a.seen).getTime()
    };
    return rs.sort( (x, y) => {
        const a = v(x)
          , b = v(y);
        return a < b ? -d : a > b ? d : 0
    }
    )
}
/* Экспорт отфильтрованного реестра активов в CSV */
function assetCsv() {
    return {
        name: 'efros-assets.csv',
        unit: 'активов',
        head: ['host', 'ip', 'os', 'criticality', 'owner', 'unit', 'network', 'services', 'findings', 'bp', 'okii', 'is', 'edr', 'source', 'seen'],
        rows: () => astRows(),
        row: r => {
            const a = r.a
              , n = NT(a.net);
            return [a.host, a.ip, a.os, CRIT[a.crit].l, a.own, a.unit, n ? n.n : '', r.sv.length, r.f.length, BP(a.bp).n, OK(a.ok).n, IS(a.is).n, a.edr ? 'yes' : 'no', SRC[a.src].l, a.seen]
        }
    }
}
/* Колонки реестра активов (DS 4.10, эталон asset.html): одна колонка — одна сущность */
function assetCols() {
    return [{
        k: 'host',
        l: 'Хост',
        w: 224,
        s: 'host',
        asc: true,
        req: true,
        cell: r => tlClip(LK('asset', r.a.id, r.a.host), 214) + tlClip(H(r.a.own), 214, 'ts')
    }, {
        k: 'ip',
        l: 'IP',
        w: 118,
        s: 'ip',
        cell: r => '<span class="mono">' + H(r.a.ip) + '</span>'
    }, {
        k: 'os',
        l: 'ОС',
        w: 80,
        s: 'os',
        cell: r => osb(r.a.os)
    }, {
        k: 'crit',
        l: 'Критичность',
        w: 132,
        s: 'crit',
        cell: r => chip(CRIT[r.a.crit].c, CRIT[r.a.crit].l)
    }, {
        k: 'bp',
        l: 'Бизнес-процессы',
        w: 132,
        cell: r => LK('bp', r.a.bp, BP(r.a.bp).n)
    }, {
        k: 'ok',
        l: 'ОКИИ',
        w: 118,
        cell: r => LK('ok', r.a.ok, OK(r.a.ok).n.replace('ОКИИ ', ''), 'КЗ ' + OK(r.a.ok).cat)
    }, {
        k: 'is',
        l: 'Информационные системы',
        w: 150,
        off: true,
        cell: r => LK('is', r.a.is, IS(r.a.is).n)
    }, {
        k: 'net',
        l: 'Сети',
        w: 150,
        s: 'net',
        cell: r => {
            const n = NT(r.a.net);
            return n ? LK('net', n.id, n.n) : '<span class="dim">—</span>'
        }
    }, {
        k: 'svc',
        l: 'Служб',
        w: 78,
        s: 'svc',
        num: true,
        cell: r => cntBtn('svc', r.sv.map(s => s.id), {
            a: r.a.id
        })
    }, {
        k: 'fnd',
        l: 'Наруш.',
        w: 88,
        s: 'fnd',
        num: true,
        cell: r => {
            const ms = r.f.reduce( (m, f) => !m || SEV[f.sev].w > SEV[m.sev].w ? f : m, null);
            return cntBtn('fnd', r.f.map(f => f.id), {
                color: ms ? SEV[ms.sev].c : null,
                a: r.a.id
            })
        }
    }, {
        k: 'seen',
        l: 'Данные',
        w: 106,
        s: 'seen',
        off: true,
        cell: r => '<span style="font-size:11.5px;color:' + (r.h < 24 ? CH.ok : r.h < 72 ? CH.warn : CH.bad) + '">' + rel(r.a.seen) + '</span>'
    }, {
        k: 'act',
        l: 'Действия',
        w: 112,
        req: true,
        act: true,
        cell: r => '<div class="ibgrp">' + B({
            act: 'open-asset',
            id: r.a.id,
            i: 'eye',
            tip: 'Открыть карточку актива',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'edit-asset',
            id: r.a.id,
            i: 'edit',
            tip: 'Редактировать актив',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'del-asset',
            id: r.a.id,
            i: 'trash',
            tip: 'Удалить актив',
            v: 'gh',
            sz: 'sm'
        }) + '</div>'
    }]
}
function pAssets() {
    const rows = astRows()
      , v = S.vm.assets
      , cfg = {
        id: 'assets',
        cols: assetCols(),
        fields: astFields(),
        rows: rows,
        open: 'open-asset',
        ph: 'Поиск: хост, IP, владелец…',
        csv: assetCsv(),
        create: {
            act: 'new-asset',
            i: 'plus',
            tip: 'Создать актив',
            key: 'N'
        }
    };
    TLC.assets = cfg;
    const head = '<div class="ph"><div>' + bc() + '<h1>' + ic('server', 20) + 'Активы</h1><p>Узел — точка сборки контекста: модель КИИ сверху, службы и ПО внутри, сеть и устройство снизу.</p></div><div class="sp"></div><div class="ibgrp">' + B({
        act: 'vm',
        id: 'assets',
        i: 'grid',
        tip: 'Показать карточками',
        v: 'gh',
        on: v === 'cards'
    }) + B({
        act: 'vm',
        id: 'assets',
        i: 'list',
        tip: 'Показать таблицей',
        v: 'gh',
        on: v === 'table'
    }) + (v === 'table' ? tlBar(cfg) : B({
        act: 'new-asset',
        i: 'plus',
        tip: 'Создать актив',
        v: 'pri',
        key: 'N'
    })) + '</div></div>';
    const filt = tlViews(cfg) + tlSearch(cfg, rows.length, S.assets.length) + tlTags(cfg);
    if (v === 'table')
        return head + filt + TL(cfg);
    return head + filt + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(370px,1fr))">' + rows.map(r => {
        const a = r.a
          , n = NT(a.net)
          , d = n ? devOfNet(n.id) : null
          , fr = r.h < 24 ? C.ok : r.h < 72 ? C.warn : C.bad;
        return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-asset" data-id="' + a.id + '">' + osb(a.os) + '<h3 class="mono" style="font-size:13px">' + H(a.host) + '</h3><div class="sp"></div>' + chip(CRIT[a.crit].c, CRIT[a.crit].l) + '</div><div class="pnl-b">' + '<div style="display:flex;gap:15px;margin-bottom:11px;flex-wrap:wrap"><div><div class="kl">Службы</div><div style="font-size:20px;font-weight:700;color:' + CH.ind + '">' + r.sv.length + '</div></div><div><div class="kl">Запущено</div><div style="font-size:20px;font-weight:700;color:' + CH.ok + '">' + r.sv.filter(s => s.st === 'running').length + '</div></div><div><div class="kl">Нарушения</div><div style="font-size:20px;font-weight:700;color:' + (r.f.length ? CH.bad : CH.ok) + '">' + r.f.length + '</div></div><div style="flex:1"></div><div style="text-align:right"><div class="kl">Макс. риск</div>' + ring(Math.max.apply(null, r.sv.map(s => s.risk).concat([0])), 40) + '</div></div>' + desc([row('Адрес / ОС', '<span class="mono">' + H(a.ip) + '</span> · ' + H(a.osn)), row('Владелец', H(a.own) + ' <span class="dim">· ' + H(a.unit) + '</span>'), lf('Бизнес-процесс', [LK('bp', a.bp, BP(a.bp).n)]), lf('ОКИИ', [LK('ok', a.ok, OK(a.ok).n, 'КЗ ' + OK(a.ok).cat)]), lf('Информационная система', [LK('is', a.is, IS(a.is).n)]), lf('Сеть', [n ? LK('net', n.id, n.n, n.cidr) : null]), lf('Шлюз / устройство', [d ? LK('dev', d.id, d.n, d.role) : null]), row('Покрытие EDR', a.edr ? chip(C.ok, 'Агент активен', 'check') : chip(C.bad, 'Не покрыт', 'warn')), row('Актуальность', chip(fr, rel(a.seen) + ' назад', 'clock') + ' <span class="dim">' + H(SRC[a.src].l) + '</span>')]) + '<div class="ibgrp" style="margin-top:11px">' + B({
            act: 'open-asset',
            id: a.id,
            i: 'eye',
            tip: 'Открыть карточку актива',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'edit-asset',
            id: a.id,
            i: 'edit',
            tip: 'Редактировать актив',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'filter-asset',
            id: a.id,
            i: 'layers',
            tip: 'Показать службы узла',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'job-one',
            id: a.id,
            i: 'refresh',
            tip: 'Собрать данные узла',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'del-asset',
            id: a.id,
            i: 'trash',
            tip: 'Удалить актив',
            v: 'gh',
            sz: 'sm'
        }) + '</div></div></div>'
    }
    ).join('') + '</div>'
}
function pAsset() {
    const a = A(S.pid);
    if (!a)
        return '<div class="ph"><div>' + bc() + '<h1>Актив не найден</h1></div></div>';
    const sv = S.svc.filter(s => s.a === a.id)
      , sw = S.sw.filter(x => x.a === a.id)
      , f = openF().filter(x => x.a === a.id)
      , chk = S.chk.filter(c => c.a === a.id);
    const ports = {};
    sv.forEach(s => s.ports.forEach(p => {
        (ports[p] = ports[p] || []).push(s)
    }
    ));
    const n = NT(a.net)
      , d = n ? devOfNet(n.id) : null
      , iface = d && n ? ifOf(d.id, n.id) : null
      , h = (Date.now() - new Date(a.seen)) / 36e5;
    const T = [{
        k: 'services',
        l: 'Службы ОС',
        i: 'layers',
        c: sv.length
    }, {
        k: 'ports',
        l: 'Сетевые службы',
        i: 'port',
        c: Object.keys(ports).length
    }, {
        k: 'software',
        l: 'ПО',
        i: 'db',
        c: sw.length
    }, {
        k: 'findings',
        l: 'Нарушения',
        i: 'shield',
        c: f.length
    }, {
        k: 'compliance',
        l: 'Комплаенс',
        i: 'check'
    }, {
        k: 'network',
        l: 'Сетевой контекст',
        i: 'net'
    }, {
        k: 'kii',
        l: 'Модель КИИ',
        i: 'branch'
    }];
    const ov = desc([row('Имя узла', '<span class="mono">' + H(a.host) + '</span>'), row('IP-адрес', '<span class="mono">' + H(a.ip) + '</span>'), row('Платформа', osb(a.os) + ' ' + H(a.osn)), row('Критичность', chip(CRIT[a.crit].c, CRIT[a.crit].l)), row('Владелец', H(a.own) + ' · ' + H(a.unit)), lf('Бизнес-процесс', [LK('bp', a.bp, BP(a.bp).n)]), lf('ОКИИ', [LK('ok', a.ok, OK(a.ok).n, 'КЗ ' + OK(a.ok).cat)]), lf('Информационная система', [LK('is', a.is, IS(a.is).n)]), lf('Сеть', [n ? LK('net', n.id, n.n, n.cidr) : null]), lf('Шлюз / устройство', [d ? LK('dev', d.id, d.n, d.role) : null]), row('Покрытие EDR', a.edr ? chip(C.ok, 'Агент активен', 'check') : chip(C.bad, 'Не покрыт', 'warn')), row('Источник / актуальность', chip(SRC[a.src].c, SRC[a.src].l) + ' ' + chip(h < 24 ? C.ok : h < 72 ? C.warn : C.bad, rel(a.seen) + ' назад'))]) + '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">' + [['Служб', sv.length, CH.ind], ['Запущено', sv.filter(s => s.st === 'running').length, CH.ok], ['Портов', Object.keys(ports).length, CH.cyan], ['Нарушений', f.length, f.length ? CH.bad : CH.ok]].map(k => '<div class="kpi"><div class="kl">' + k[0] + '</div><div class="kv" style="color:' + k[2] + ';font-size:22px">' + k[1] + '</div></div>').join('') + '</div>';
    let body;
    if (S.tab === 'ports') {
        const keys = Object.keys(ports).sort( (x, y) => x - y);
        body = '<div class="al i">' + ic('port', 16) + '<div><b>Сетевая служба ≠ служба ОС</b>Порт — сетевой эндпоинт, предоставляемый конкретной службой. Достоверность определяется источником сбора.</div></div>' + (keys.length ? tbl([{
            l: 'Порт',
            w: 84
        }, {
            l: 'Протокол',
            w: 88
        }, {
            l: 'Предоставляется службой'
        }, {
            l: 'Бинарник'
        }, {
            l: 'Достоверность',
            w: 136
        }], keys.map(p => {
            const s = ports[p][0];
            return tr('open-svc', s.id, ['<span class="pill">' + p + '</span>', '<span class="mono">TCP</span>', LK('svc', s.id, s.n), '<span class="mono trunc">' + H(s.bin.split('/').pop().split('\\').pop()) + '</span>', chip(s.conf === 'confirmed' ? C.ok : C.warn, s.conf === 'confirmed' ? 'Подтверждено' : 'По баннеру')])
        }
        )) : empty('Открытых портов нет'))
    } else if (S.tab === 'software')
        body = sw.length ? tbl([{
            l: 'Пакет'
        }, {
            l: 'Версия',
            w: 110
        }, {
            l: 'Издатель',
            w: 140
        }, {
            l: 'CVE',
            w: 170
        }, {
            l: 'CVSS',
            w: 70
        }, {
            l: 'Служба'
        }], sw.map(w => {
            const s = S.svc.find(z => z.sw === w.id);
            return tr(s ? 'open-svc' : '', s ? s.id : '', ['<span class="mono">' + H(w.n) + '</span>', '<span class="mono">' + H(w.v) + '</span>', H(w.vd), w.cve ? LK('cve', w.cve, w.cve) : '<span class="dim">—</span>', '<span class="mono">' + (w.cvss || '—') + '</span>', s ? LK('svc', s.id, s.n) : '<span class="dim">не запущено</span>'])
        }
        )) : empty('ПО не сопоставлено');
    else if (S.tab === 'findings')
        body = findList(f);
    else if (S.tab === 'compliance') {
        const agg = CMPS.map(c => {
            const all = chk.filter(z => z.cmp === c.id)
              , bad = all.filter(z => z.res === 'fail').length;
            return {
                c: c,
                t: all.length,
                bad: bad
            }
        }
        ).filter(x => x.t);
        body = agg.length ? agg.map(x => '<div class="rule ' + (x.bad ? 'hit' : 'ok') + '"><div class="rh"><span style="color:' + (x.bad ? C.bad : C.ok) + '">' + ic(x.bad ? 'xc' : 'check', 15) + '</span><b>' + H(x.c.n) + '</b><span class="mono" style="font-size:11px;color:var(--link)">' + x.c.id + '</span><div class="sp"></div>' + chip(x.bad ? C.bad : C.ok, x.bad ? x.bad + ' наруш.' : 'OK') + '</div><div style="font-size:11px;color:var(--label)">' + H(x.c.norm) + ' · проверено объектов: ' + x.t + '</div></div>').join('') : empty('Проверки не применимы')
    } else if (S.tab === 'network')
        body = '<div class="al i">' + ic('net', 16) + '<div><b>Сетевой контекст актива</b>Узел размещён в сети, которая маршрутизируется сетевым устройством.</div></div>' + desc([lf('Сеть', [n ? LK('net', n.id, n.n, n.cidr) : null]), lf('Шлюз / устройство', [d ? LK('dev', d.id, d.n, d.role) : null]), row('Интерфейс устройства', iface ? '<span class="mono">' + H(iface.n) + '</span> · <span class="mono">' + H(iface.ip) + '</span> <span class="st" style="background:' + (iface.st === 'up' ? C.ok : C.bad) + '"></span>' + H(iface.st) : '—'), row('Зона безопасности', n ? chip(zc(n.z), n.z) : '—'), row('IP узла', '<span class="mono">' + H(a.ip) + '</span>')]) + '<div class="sect">Другие узлы в этой сети</div>' + (n ? hostTbl(hOfNet(n.id).filter(x => x.id !== a.id)) : empty('Сеть не определена'));
    else if (S.tab === 'kii') {
        const b = BP(a.bp)
          , o = OK(a.ok)
          , i = IS(a.is);
        body = '<div class="al i">' + ic('branch', 16) + '<div><b>Положение в модели КИИ</b>Иерархия связей от бизнес-процесса до сетевого устройства.</div></div><div class="tree">' + '<div class="tn2">' + LK('bp', b.id, b.n, b.o) + '</div><div class="tn2" style="padding-left:18px"><u></u>' + LK('ok', o.id, o.n, 'КЗ ' + o.cat) + '</div><div class="tn2" style="padding-left:36px"><u></u>' + LK('is', i.id, i.n, i.d) + '</div><div class="tn2" style="padding-left:54px"><u></u><span class="mono" style="color:var(--txt)">' + H(a.host) + '</span>' + chip(C.ind, 'текущий узел') + '</div>' + (n ? '<div class="tn2" style="padding-left:72px"><u></u>' + LK('net', n.id, n.n, n.cidr) + '</div>' : '') + (d ? '<div class="tn2" style="padding-left:90px"><u></u>' + LK('dev', d.id, d.n, d.role) + '</div>' : '') + '</div>' + '<div class="sect">Обоснование категории значимости</div><div class="al ' + (o.cat === '1' ? 'd' : 'w') + '">' + ic('shield', 16) + '<div><b>' + H(o.n) + ' · категория ' + o.cat + '</b>' + H(o.j) + '</div></div>' + '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:12px">' + [['Нарушений в БП', fOf(hOfBp(b.id)).length, CH.pur], ['Нарушений в ОКИИ', fOf(hOfOk(o.id)).length, CH.ind], ['Активов в ИС', hOfIs(i.id).length, CH.info]].map(k => '<div class="kpi"><div class="kl">' + k[0] + '</div><div class="kv" style="color:' + k[2] + ';font-size:22px">' + k[1] + '</div></div>').join('') + '</div>'
    } else
        body = tbl([{
            l: 'Risk',
            w: 52
        }, {
            l: 'Служба'
        }, {
            l: 'Состояние',
            w: 104
        }, {
            l: 'Автозапуск',
            w: 108
        }, {
            l: 'УЗ',
            w: 130
        }, {
            l: 'Наруш.',
            w: 76
        }, {
            l: '',
            w: 40
        }], sv.slice().sort( (x, y) => y.risk - x.risk).map(s => {
            const hh = s.hits.filter(z => !z.acc && !z.exc);
            return tr('open-svc', s.id, [ring(s.risk, 32), '<div class="tn mono">' + H(s.n) + '</div><div class="ts">' + H(s.d) + '</div>', chip(ST[s.st].c, ST[s.st].l), chip(AU[s.au].c, AU[s.au].l), '<span class="mono" style="font-size:11.5px">' + H(s.ac) + '</span>', hh.length ? chip(SEV[hh[0].sev].c, String(hh.length)) : '<span class="dim">0</span>', B({
                act: 'open-svc',
                id: s.id,
                i: 'eye',
                tip: 'Открыть карточку службы',
                v: 'gh',
                sz: 'sm'
            })])
        }
        ));
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('server', 20) + '<span class="mono">' + H(a.host) + '</span></h1><p>' + H(a.ip) + ' · ' + H(a.osn) + ' · ' + H(a.own) + '</p></div><div class="sp"></div><div class="ibgrp">' + B({
        act: 'edit-asset',
        id: a.id,
        i: 'edit',
        tip: 'Редактировать актив',
        v: 'gh',
        key: 'E'
    }) + B({
        act: 'new-svc',
        id: a.id,
        i: 'plus',
        tip: 'Создать службу на узле',
        v: 'gh'
    }) + B({
        act: 'filter-asset',
        id: a.id,
        i: 'filter',
        tip: 'Фильтр служб по узлу',
        v: 'gh'
    }) + B({
        act: 'job-one',
        id: a.id,
        i: 'refresh',
        tip: 'Собрать данные узла',
        v: 'pri'
    }) + B({
        act: 'del-asset',
        id: a.id,
        i: 'trash',
        tip: 'Удалить актив',
        v: 'dgr',
        key: 'Del'
    }) + '</div></div><div class="pnl"><div class="pnl-b">' + ov + '</div></div><div class="pnl"><div class="pnl-b">' + tabs(T, S.tab) + body + '</div></div>'
}
