/* ===== Efros AM · views: устройства =====
   Фильтр fAst, таблица узлов hostTbl, реестр pAssets и карточка pAsset. */

/* Поля фильтров реестра устройств (DS 4.10): поле → значения → предикат */
function astFields() {
    return [{
        k: 'sub',
        l: 'Тип устройства',
        vals: () => Object.keys(SUBS).map(k => [k, SUBS[k].l]),
        pred: (a, v) => subOf(a) === v
    }, {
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
        k: 'org',
        l: 'Организация',
        vals: () => S.orgs.filter(x => (x.t || 'org') === 'org').map(x => [x.id, x.n]),
        pred: (a, v) => a.org === v
    }, {
        k: 'ou',
        l: 'Подразделение-владелец',
        vals: () => S.orgs.filter(x => x.t === 'unit').map(x => [x.id, x.n]),
        pred: (a, v) => a.ou === v
    }, {
        k: 'grp',
        l: 'Группа устройств',
        vals: () => S.grps.map(g => [g.id, g.n]),
        pred: (a, v) => (a.groups || []).includes(v)
    }, {
        k: 'tag',
        l: 'Тег',
        vals: () => uniq(S.assets.reduce( (acc, a) => acc.concat(a.tags || []), [])).map(t => [t, t]),
        pred: (a, v) => (a.tags || []).includes(v)
    }, {
        k: 'col',
        l: 'Узел сбора',
        vals: () => COLS.map(c => [c.id, c.n]),
        pred: (a, v) => a.col === v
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
    return tlFilt('assets', S.assets, astFields(), (a, q) => {
        const o = ORG(a.org)
          , u = ORG(a.ou)
          , gs = (a.groups || []).map(g => GRP(g) ? GRP(g).n : '').join(' ');
        return String(a.host).toLowerCase().includes(q)
            || String(a.ip).includes(q)
            || (a.ips || []).some(x => String(x && x.v || '').includes(q))
            || String(a.own || '').toLowerCase().includes(q)
            || String(a.unit || '').toLowerCase().includes(q)
            || !!(o && String(o.n).toLowerCase().includes(q))
            || !!(u && String(u.n).toLowerCase().includes(q))
            || (a.tags || []).join(' ').toLowerCase().includes(q)
            || gs.toLowerCase().includes(q)
    })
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
            tip: 'Открыть карточку устройства',
            v: 'gh',
            sz: 'sm'
        })])
    }
    ))
}
/* Строки реестра устройств: счётчики служб/нарушений и сортировка S.tsort.assets */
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
        if (k === 'sub')
            return SUBS[subOf(a)].l;
        if (k === 'os')
            return a.os;
        if (k === 'crit')
            return Object.keys(CRIT).indexOf(a.crit);
        if (k === 'ou')
            return ORG(a.ou) ? ORG(a.ou).n : String(a.unit || '');
        if (k === 'grp')
            return (a.groups || []).length;
        if (k === 'tags')
            return (a.tags || []).join(',');
        if (k === 'col')
            return COLN(a.col) ? COLN(a.col).n : '';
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
/* Экспорт отфильтрованного реестра устройств в CSV */
function assetCsv() {
    return {
        name: 'efros-assets.csv',
        unit: 'устройств',
        head: ['host', 'subtype', 'ip', 'os', 'criticality', 'owner', 'organization', 'subdivision', 'groups', 'tags', 'collector', 'protocol', 'network', 'services', 'findings', 'bp', 'okii', 'is', 'edr', 'source', 'seen'],
        rows: () => astRows(),
        row: r => {
            const a = r.a
              , n = NT(a.net)
              , o = ORG(a.org)
              , u = ORG(a.ou)
              , c = COLN(a.col);
            return [a.host, SUBS[subOf(a)].l, a.ip, a.os, CRIT[a.crit].l, a.own, o ? o.n : '', u ? u.n : a.unit, (a.groups || []).map(g => GRP(g) ? GRP(g).n : g).join('; '), (a.tags || []).join('; '), c ? c.n : '', (CONNP[a.conn.p] || {}).l || '', n ? n.n : '', r.sv.length, r.f.length, BP(a.bp).n, OK(a.ok).n, IS(a.is).n, a.edr ? 'yes' : 'no', SRC[a.src].l, a.seen]
        }
    }
}
/* Колонки реестра устройств (DS 4.10, эталон asset.html): одна колонка — одна сущность */
function assetCols() {
    return [{
        k: 'host',
        l: 'Хост',
        w: 224,
        s: 'host',
        asc: true,
        req: true,
        cell: r => tlClip(tlLk('asset', r.a.id, r.a.host), 214) + tlClip(H(r.a.own), 214, 'ts')
    }, {
        k: 'ip',
        l: 'IP',
        w: 118,
        s: 'ip',
        cell: r => '<span class="mono">' + H(r.a.ip) + '</span>'
    }, {
        k: 'sub',
        l: 'Тип устройства',
        w: 150,
        s: 'sub',
        cell: r => chip(SUB(r.a).c, SUB(r.a).l, SUB(r.a).i)
    }, {
        k: 'os',
        l: 'ОС',
        w: 80,
        s: 'os',
        cell: r => osbOf(r.a)
    }, {
        k: 'crit',
        l: 'Критичность',
        w: 132,
        s: 'crit',
        cell: r => chip(CRIT[r.a.crit].c, CRIT[r.a.crit].l)
    }, {
        k: 'ou',
        l: 'Подразделение-владелец',
        w: 190,
        s: 'ou',
        cell: r => {
            const u = ORG(r.a.ou);
            return u ? tlClip(H(u.n), 180) : '<span class="dim">' + H(r.a.unit || '—') + '</span>'
        }
    }, {
        k: 'grp',
        l: 'Группы',
        w: 170,
        s: 'grp',
        cell: r => {
            const g = (r.a.groups || []).map(x => GRP(x) ? GRP(x).n : x);
            return g.length ? chip(C.ind, g.length > 1 ? g.length + ' группы' : g[0]) : '<span class="dim">—</span>'
        }
    }, {
        k: 'tags',
        l: 'Теги',
        w: 150,
        off: true,
        s: 'tags',
        cell: r => (r.a.tags || []).length ? (r.a.tags || []).map(t => '<span class="pill">' + H(t) + '</span>').join(' ') : '<span class="dim">—</span>'
    }, {
        k: 'col',
        l: 'Узел сбора',
        w: 150,
        off: true,
        s: 'col',
        cell: r => {
            const c = COLN(r.a.col);
            return c ? tlClip(H(c.n), 140) : '<span class="dim">—</span>'
        }
    }, {
        k: 'bp',
        l: 'Бизнес-процессы',
        w: 132,
        cell: r => tlLk('bp', r.a.bp, BP(r.a.bp).n)
    }, {
        k: 'ok',
        l: 'ОКИИ',
        w: 130,
        cell: r => tlLk('ok', r.a.ok, OK(r.a.ok).n.replace('ОКИИ ', ''))
    }, {
        k: 'is',
        l: 'Информационные системы',
        w: 150,
        off: true,
        cell: r => tlLk('is', r.a.is, IS(r.a.is).n)
    }, {
        k: 'net',
        l: 'Сети',
        w: 150,
        s: 'net',
        cell: r => {
            const n = NT(r.a.net);
            return n ? tlLk('net', n.id, n.n) : '<span class="dim">—</span>'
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
        w: 112,
        s: 'fnd',
        num: true,
        cell: r => cntSev(r.f, {
            a: r.a.id
        })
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
            tip: 'Открыть карточку устройства',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'edit-asset',
            id: r.a.id,
            i: 'edit',
            tip: 'Редактировать устройство',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'del-asset',
            id: r.a.id,
            i: 'trash',
            tip: 'Удалить устройство',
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
            tip: 'Создать устройство',
            key: 'N'
        }
    };
    TLC.assets = cfg;
    const head = '<div class="ph"><div>' + bc() + '<h1>' + ic('server', 20) + 'Устройства</h1><p>Узел — точка сборки контекста: модель КИИ сверху, службы и ПО внутри, сеть и устройство снизу.</p></div><div class="sp"></div><div class="ibgrp">' + B({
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
    }) + '</div>' + (v === 'table' ? tlBar(cfg) : '<div class="ibgrp">' + B({
        act: 'new-asset',
        i: 'plus',
        tip: 'Создать устройство',
        v: 'pri',
        key: 'N'
    }) + '</div>') + '</div>';
    const filt = tlViews(cfg) + tlSearch(cfg, rows.length, S.assets.length) + tlTags(cfg);
    if (v === 'table')
        return head + filt + TL(cfg);
    return head + filt + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(370px,1fr))">' + rows.map(r => {
        const a = r.a
          , n = NT(a.net)
          , d = n ? devOfNet(n.id) : null
          , fr = r.h < 24 ? C.ok : r.h < 72 ? C.warn : C.bad;
        return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-asset" data-id="' + a.id + '">' + osbOf(a) + '<h3 class="mono" style="font-size:13px">' + H(a.host) + '</h3><div class="sp"></div>' + chip(CRIT[a.crit].c, CRIT[a.crit].l) + '</div><div class="pnl-b">' + '<div style="display:flex;gap:15px;margin-bottom:11px;flex-wrap:wrap"><div><div class="kl">Службы</div><div style="font-size:20px;font-weight:700;color:' + CH.ind + '">' + r.sv.length + '</div></div><div><div class="kl">Запущено</div><div style="font-size:20px;font-weight:700;color:' + CH.ok + '">' + r.sv.filter(s => s.st === 'running').length + '</div></div><div><div class="kl">Нарушения</div><div style="font-size:20px;font-weight:700;color:' + (r.f.length ? CH.bad : CH.ok) + '">' + r.f.length + '</div></div><div style="flex:1"></div><div style="text-align:right"><div class="kl">Макс. риск</div>' + ring(Math.max.apply(null, r.sv.map(s => s.risk).concat([0])), 40) + '</div></div>' + desc([row('Тип устройства', chip(SUB(a).c, SUB(a).l, SUB(a).i)), row('Адрес / ОС', '<span class="mono">' + H(a.ip) + '</span> · ' + H(a.osn)), row('Владелец', H(a.own) + ' <span class="dim">· ' + H(a.unit) + '</span>'), lf('Бизнес-процесс', [LK('bp', a.bp, BP(a.bp).n)]), lf('ОКИИ', [LK('ok', a.ok, OK(a.ok).n, 'КЗ ' + OK(a.ok).cat)]), lf('Информационная система', [LK('is', a.is, IS(a.is).n)]), lf('Сеть', [n ? LK('net', n.id, n.n, n.cidr) : null]), lf('Шлюз / устройство', [d ? LK('dev', d.id, d.n, d.role) : null]), row('Покрытие EDR', a.edr ? chip(C.ok, 'Агент активен', 'check') : chip(C.bad, 'Не покрыт', 'warn')), row('Актуальность', chip(fr, rel(a.seen) + ' назад', 'clock') + ' <span class="dim">' + H(SRC[a.src].l) + '</span>')]) + '<div class="ibgrp" style="margin-top:11px">' + B({
            act: 'open-asset',
            id: a.id,
            i: 'eye',
            tip: 'Открыть карточку устройства',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'edit-asset',
            id: a.id,
            i: 'edit',
            tip: 'Редактировать устройство',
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
            tip: 'Удалить устройство',
            v: 'gh',
            sz: 'sm'
        }) + '</div></div></div>'
    }
    ).join('') + '</div>'
}
/* Бейдж платформы: у сетевого оборудования платформа не применима — выводится «NOS» */
const osbOf = a => subOf(a) === 'network_device' ? chip(C.cyan, 'NOS') : osb(a.os);
/* Значение связи в карточке (DS 4.8): нет значений — «—», одно — ссылка, 2+ — счётчик .cntb */
function relVal(kind, ids, o) {
    const l = (ids || []).filter(Boolean)
      , m = RELK[kind];
    if (!l.length)
        return '<span class="dim">—</span>';
    if (l.length > 1)
        return cntBtn(kind, l, o);
    const x = m && m.get(l[0]);
    return x ? LK(kind, l[0], m.nm(x), m.sub(x)) : '<span class="dim">—</span>'
}
function pAsset() {
    const a = A(S.pid);
    if (!a)
        return '<div class="ph"><div>' + bc() + '<h1>Устройство не найдено</h1></div></div>';
    const sub = subOf(a)
      , SB = SUB(a)
      , netDev = sub === 'network_device'
      , sv = S.svc.filter(s => s.a === a.id)
      , sw = S.sw.filter(x => x.a === a.id)
      , f = openF().filter(x => x.a === a.id)
      , chk = S.chk.filter(c => c.a === a.id)
      , vuln = sw.filter(w => w.cve)
      , crit = vuln.filter(w => Number(w.cvss) >= 9)
      , fail = chk.filter(c => c.res === 'fail');
    const ports = {};
    sv.forEach(s => s.ports.forEach(p => {
        (ports[p] = ports[p] || []).push(s)
    }
    ));
    const n = NT(a.net)
      , d = netDev ? DV(a.dev) : (n ? devOfNet(n.id) : null)
      , dnIds = d ? uniq(netsOfDev(d.id).map(x => x.id)) : []
      , dh = dnIds.reduce( (acc, id) => acc.concat(hOfNet(id)), []).filter(x => x.id !== a.id)
      , h = (Date.now() - new Date(a.seen)) / 36e5;
    /* Вкладки карточки: «Сеть» — только для подтипа network_device */
    const T = [{
        k: 'ov',
        l: 'Общая информация',
        i: 'server'
    }, {
        k: 'cfg',
        l: 'Конфигурация',
        i: 'gear',
        c: sw.length + Object.keys(ports).length
    }].concat(netDev ? [{
        k: 'net',
        l: 'Сеть',
        i: 'net',
        c: d ? d.if.length : 0
    }] : []).concat([{
        k: 'svc',
        l: 'Службы',
        i: 'layers',
        c: sv.length
    }, {
        k: 'vuln',
        l: 'Уязвимости',
        i: 'bug',
        c: vuln.length
    }, {
        k: 'aud',
        l: 'Аудит соответствия',
        i: 'shield',
        c: fail.length
    }, {
        k: 'rel',
        l: 'Связи',
        i: 'link'
    }]);
    const tab = T.some(x => x.k === S.tab) ? S.tab : 'ov';
    const org = ORG(a.org)
      , ou = ORG(a.ou)
      , col = a.col ? COLN(a.col) : null
      , cp = CONNP[a.conn.p] || CONNP.ssh
      , fsec = (t, i, cells) => '<div class="sect">' + ic(i, 13) + '<span>' + t + '</span></div>' + fgrid(cells);
    /* Общая информация: блоки полей с инлайн-редактированием (конструктор критичности) */
    const ov = fsec('Идентификация и классификация', 'server', [
        fcell(a, {
            k: 'host',
            l: 'Имя узла',
            v: '<span class="mono">' + H(a.host) + '</span>',
            tip: 'Сетевое имя устройства в реестре'
        }),
        fcell(a, {
            k: 'fqdn',
            l: 'FQDN',
            v: H(a.fqdn || '')
        }),
        fcell(a, {
            k: 'domain',
            l: 'Домен',
            v: H(a.domain || '')
        }),
        fcell(a, {
            k: 'sub',
            l: 'Тип устройства',
            v: chip(SB.c, SB.l, SB.i)
        }),
        fcell(a, {
            k: 'crit',
            l: 'Критичность',
            v: chip(CRIT[a.crit].c, CRIT[a.crit].l)
        }),
        fcell(a, {
            k: 'os',
            l: 'Платформа',
            v: osbOf(a) + ' ' + H(a.osn)
        }),
        fcell(a, {
            k: 'osn',
            l: 'Версия ОС',
            v: H(a.osn || '')
        }),
        fcell(a, {
            k: 'own',
            l: 'Владелец',
            v: H(a.own)
        }),
        fcell(a, {
            k: 'hostOwn',
            l: 'Владелец хоста',
            v: H(a.hostOwn || '')
        }),
        fcell(a, {
            k: 'role',
            l: 'Роль устройства',
            v: H(a.role || '')
        }),
        boolCell(a, 'strategic', 'Стратегическое устройство', 'Устройство критично для достижения целей организации'),
        boolCell(a, 'internet', 'Доступ из интернета', 'Устройство опубликовано во внешнем периметре'),
        fcell(a, {
            k: 'desc',
            l: 'Описание',
            v: H(a.desc || ''),
            full: true
        })
    ]) + fsec('Организация-владелец, группы и теги', 'org', [
        fcell(a, {
            k: 'org',
            l: 'Организация',
            v: org ? H(org.n) : ''
        }),
        fcell(a, {
            k: 'ou',
            l: 'Подразделение-владелец',
            v: ou ? H(ou.n) : '',
            tip: 'Владелец выбирается только из дочерних подразделений организации'
        }),
        mvCell(a, 'groups', {
            l: 'Группы',
            kind: 'group',
            tip: 'Логические группы устройств с общим контуром контроля'
        }),
        mvCell(a, 'tags', {
            l: 'Теги',
            kind: 'tag',
            ph: 'Например: ПРОД',
            tip: 'Свободные метки для быстрых выборок в реестре'
        }),
        fcell(a, {
            k: 'invno',
            l: 'Инвентарный номер',
            v: '<span class="mono">' + H(a.invno || '') + '</span>',
            mono: true
        }),
        fcell(a, {
            k: 'loc',
            l: 'Расположение',
            v: H(a.loc || '')
        }),
        fcell(a, {
            k: 'room',
            l: 'Помещение',
            v: H(a.room || '')
        }),
        fcell(a, {
            k: 'contract',
            l: 'Контракт на поддержку',
            v: H(a.contract || '')
        }),
        fcell(a, {
            k: 'suppEnd',
            l: 'Окончание поддержки',
            v: H(dmy(a.suppEnd))
        }),
        kcdCell(a)
    ]) + fsec('Сетевая идентификация', 'net', [
        mvCell(a, 'ips', {
            l: 'IP-адреса',
            kind: 'val',
            ph: '10.24.8.115',
            tip: 'Вкладка слева — значение, справа источник: сканирование, DHCP, агент, вручную'
        }),
        mvCell(a, 'macs', {
            l: 'MAC-адреса',
            kind: 'val',
            ph: '00:1B:44:11:3A:B7',
            tip: 'Вкладка слева — значение, справа источник'
        }),
        mvCell(a, 'dns', {
            l: 'DNS-имена',
            kind: 'val',
            ph: 'host.corp.local',
            tip: 'Вкладка слева — значение, справа источник'
        })
    ]) + fsec('Инвентаризация и сбор данных', 'radar', [
        fcell(a, {
            k: 'col',
            l: 'Узел сбора',
            v: col ? H(col.n) + ' · ' + H(col.ip) : ''
        }),
        fcell(a, {
            k: 'conn.p',
            l: 'Протокол подключения',
            v: a.conn.p ? chip(C.ind, cp.l) : ''
        }),
        fcell(a, {
            k: 'conn.port',
            l: 'Порт подключения',
            v: '<span class="mono">' + H(a.conn.port) + '</span>',
            mono: true
        }),
        fcell(a, {
            k: 'conn.acc',
            l: 'Учётная запись подключения',
            v: H(a.conn.acc || '')
        }),
        fcell(a, {
            k: 'priv',
            l: 'Повышение привилегий',
            v: a.priv ? H((PRIVL[a.priv] || {}).l || a.priv) : ''
        }),
        fcell(a, {
            k: 'cport',
            l: 'Порт агента',
            v: '<span class="mono">' + H(a.cport || '') + '</span>',
            mono: true
        }),
        fcell(a, {
            k: 'agent',
            l: 'Агент',
            v: H(a.agent || '')
        }),
        fcell(a, {
            k: 'agentAt',
            l: 'Агент установлен',
            v: H(dmy(a.agentAt))
        }),
        fcell(a, {
            k: 'wFrom',
            l: 'Окно сканирования: начало',
            v: '<span class="mono">' + H(a.wFrom || '') + '</span>',
            mono: true
        }),
        fcell(a, {
            k: 'wTo',
            l: 'Окно сканирования: окончание',
            v: '<span class="mono">' + H(a.wTo || '') + '</span>',
            mono: true
        }),
        fcell(a, {
            k: 'src',
            l: 'Источник данных',
            v: chip(SRC[a.src].c, SRC[a.src].l)
        }),
        fcell(a, {
            k: 'invAt',
            l: 'Последняя инвентаризация',
            v: dmy(a.invAt) ? H(dmy(a.invAt)) + ' <span class="dim">· ' + rel(a.seen) + ' назад</span>' : ''
        })
    ]) + '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">' + [['Критических CVE', crit.length, crit.length ? CH.bad : CH.ok], ['Провалено проверок', fail.length, fail.length ? CH.warn : CH.ok], ['Служб запущено', sv.filter(s => s.st === 'running').length + ' / ' + sv.length, CH.ind], ['Нарушений', f.length, f.length ? CH.bad : CH.ok]].map(k => '<div class="kpi"><div class="kl">' + k[0] + '</div><div class="kv" style="color:' + k[2] + ';font-size:22px">' + k[1] + '</div></div>').join('') + '</div>';
    const keys = Object.keys(ports).sort( (x, y) => x - y);
    let body;
    if (tab === 'ov')
        body = ov;
    else if (tab === 'cfg')
        body = '<div class="al i">' + ic('gear', 16) + '<div><b>Конфигурация устройства</b>Порт — сетевой эндпоинт, предоставляемый конкретной службой; CVE сопоставляется с версией установленного пакета. Достоверность определяется источником сбора.</div></div>' + '<div class="sect">Сетевые порты</div>' + (keys.length ? tbl([{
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
        )) : empty('Открытых портов нет')) + '<div class="sect">Установленное ПО</div>' + (sw.length ? tbl([{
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
        )) : empty('ПО не сопоставлено'));
    else if (tab === 'net')
        body = d ? '<div class="al i">' + ic('rtr', 16) + '<div><b>Сетевое оборудование устройства</b>Устройство привязано к оборудованию явно (поле «Сетевое оборудование»): интерфейсы и сети, которые оно обслуживает.</div></div>' + desc([row('Устройство', LK('dev', d.id, d.n, d.role)), row('Модель', H(d.v) + ' ' + H(d.m)), row('ОС / прошивка', '<span class="mono">' + H(d.os) + '</span>'), row('IP управления', '<span class="mono">' + H(d.ip) + '</span>'), row('Сегмент', H(d.seg)), row('Метод управления', '<span class="mono">' + H(d.mg.toUpperCase()) + '</span>'), row('Обслуживаемые сети', dnIds.length ? dnIds.map(x => LK('net', x, NT(x).n, NT(x).cidr)).join(' ') : '<span class="dim">—</span>')]) + '<div class="sect">Интерфейсы устройства</div>' + tbl([{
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
            const x = NETS.find(z => z.cidr === i.cidr);
            return tr(x ? 'open-net' : '', x ? x.id : '', ['<span class="mono">' + H(i.n) + '</span>', '<span class="mono">' + H(i.ip) + '</span>', '<span class="mono">' + H(i.cidr) + '</span>', '<span class="mono">' + i.vlan + '</span>', chip(zc(i.z), i.z), '<span class="st" style="background:' + (i.st === 'up' ? C.ok : C.bad) + '"></span>' + H(i.st), '<b class="mono" style="color:' + CH.cyan + '">' + (x ? hOfNet(x.id).length : 0) + '</b>'])
        }
        )) + '<div class="sect">Другие устройства в обслуживаемых сетях</div>' + (dh.length ? hostTbl(dh) : empty('Устройство не обслуживает сети')) : empty('Устройство не привязано', 'Укажите сетевое оборудование в карточке устройства (кнопка «Редактировать»)');
    else if (tab === 'svc')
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
    else if (tab === 'vuln')
        body = '<div class="al ' + (crit.length ? 'd' : 'i') + '">' + ic('bug', 16) + '<div><b>Уязвимость привязана к версии ПО, а не к открытому порту</b>CVE сопоставляется с установленным пакетом конкретной версии. Критических (CVSS ≥ 9.0): ' + crit.length + ' из ' + vuln.length + '.</div></div>' + (vuln.length ? tbl([{
            l: 'Уязвимость',
            w: 174
        }, {
            l: 'CVSS',
            w: 74
        }, {
            l: 'EPSS',
            w: 74
        }, {
            l: 'Пакет'
        }, {
            l: 'Версия',
            w: 120
        }, {
            l: 'Служба'
        }], vuln.slice().sort( (x, y) => y.cvss - x.cvss).map(w => {
            const s = S.svc.find(z => z.sw === w.id);
            return tr(s ? 'open-svc' : '', s ? s.id : '', [LK('cve', w.cve, w.cve), '<b class="mono" style="color:' + (w.cvss >= 9 ? C.bad : w.cvss >= 7 ? C.orange : C.yellow) + '">' + Number(w.cvss).toFixed(1) + '</b>', '<span class="mono">' + Number(w.epss).toFixed(2) + '</span>', '<span class="mono">' + H(w.n) + '</span>', '<span class="mono">' + H(w.v) + '</span>', s ? LK('svc', s.id, s.n) : '<span class="dim">не запущено</span>'])
        }
        )) : empty('Уязвимостей не найдено', 'Для установленного ПО CVE не сопоставлены'));
    else if (tab === 'aud') {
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
        body = (agg.length ? agg.map(x => '<div class="rule ' + (x.bad ? 'hit' : 'ok') + '"><div class="rh"><span style="color:' + (x.bad ? C.bad : C.ok) + '">' + ic(x.bad ? 'xc' : 'check', 15) + '</span><b>' + H(x.c.n) + '</b><span class="mono" style="font-size:11px;color:var(--link)">' + x.c.id + '</span><div class="sp"></div>' + chip(x.bad ? C.bad : C.ok, x.bad ? x.bad + ' наруш.' : 'OK') + '</div><div style="font-size:11px;color:var(--label)">' + H(x.c.norm) + ' · проверено объектов: ' + x.t + '</div></div>').join('') : empty('Проверки не применимы')) + '<div class="sect">Нарушения по устройству</div>' + findList(f)
    }
    else {
        const b = BP(a.bp)
          , o = OK(a.ok)
          , i = IS(a.is);
        body = '<div class="al i">' + ic('link', 16) + '<div><b>Связи устройства</b>Модель КИИ, сетевой контекст, установленное ПО и результаты проверок. Связь с несколькими значениями раскрывается счётчиком в список с поиском.</div></div>' + desc([row('Бизнес-процесс', relVal('bp', [a.bp])), row('Объект КИИ', relVal('ok', [a.ok])), row('Информационная система', relVal('is', [a.is])), row('Сеть', relVal('net', [a.net])), row('Сетевое оборудование', relVal('dev', [netDev ? a.dev : (d ? d.id : null)])), row('Установленное ПО', relVal('sw', sw.map(w => w.id))), row('Уязвимости', relVal('cve', uniq(vuln.map(w => w.cve)))), row('Службы ОС', relVal('svc', sv.map(s => s.id))), row('Нарушения', relVal('fnd', f.map(x => x.id)))]) + '<div class="sect">Положение в модели КИИ</div><div class="tree">' + '<div class="tn2">' + LK('bp', b.id, b.n, b.o) + '</div><div class="tn2" style="padding-left:18px"><u></u>' + LK('ok', o.id, o.n, 'КЗ ' + o.cat) + '</div><div class="tn2" style="padding-left:36px"><u></u>' + LK('is', i.id, i.n, i.d) + '</div><div class="tn2" style="padding-left:54px"><u></u><span class="mono" style="color:var(--txt)">' + H(a.host) + '</span>' + chip(C.ind, 'текущий узел') + '</div>' + (n ? '<div class="tn2" style="padding-left:72px"><u></u>' + LK('net', n.id, n.n, n.cidr) + '</div>' : '') + (d ? '<div class="tn2" style="padding-left:90px"><u></u>' + LK('dev', d.id, d.n, d.role) + '</div>' : '') + '</div>' + '<div class="sect">Обоснование категории значимости</div><div class="al ' + (o.cat === '1' ? 'd' : 'w') + '">' + ic('shield', 16) + '<div><b>' + H(o.n) + ' · категория ' + o.cat + '</b>' + H(o.j) + '</div></div>' + '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:12px">' + [['Нарушений в БП', fOf(hOfBp(b.id)).length, CH.pur], ['Нарушений в ОКИИ', fOf(hOfOk(o.id)).length, CH.ind], ['Устройств в ИС', hOfIs(i.id).length, CH.info]].map(k => '<div class="kpi"><div class="kl">' + k[0] + '</div><div class="kv" style="color:' + k[2] + ';font-size:22px">' + k[1] + '</div></div>').join('') + '</div>'
    }
    return '<div class="ph"><div>' + bc() + '<h1 style="gap:8px">' + ic(SB.i, 20) + '<span class="mono">' + H(a.host) + '</span>' + chip(SB.c, SB.l, SB.i) + '</h1><p>' + H(a.ip) + ' · ' + H(a.osn) + ' · ' + H(ou ? ou.n : a.own) + (org ? ' · ' + H(org.n) : '') + '</p></div><div class="sp"></div><div class="ibgrp">' + B({
        act: 'edit-asset',
        id: a.id,
        i: 'edit',
        tip: 'Редактировать устройство',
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
        tip: 'Удалить устройство',
        v: 'dgr',
        key: 'Del'
    }) + '</div></div><div class="pnl"><div class="pnl-b">' + tabs(T, tab) + body + '</div></div>'
}
