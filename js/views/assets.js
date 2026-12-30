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
        return tr('open-asset', h.id, [LK('asset', h.id, h.host, ''), '<span class="mono">' + H(h.ip) + '</span>', osb(h.os), chip((CRIT[h.crit] || {}).c || C.dim, (CRIT[h.crit] || {}).l || h.crit || '—'), LK('is', h.is, IS(h.is).n), n ? LK('net', n.id, n.n) : '—', f ? chip(C.bad, String(f)) : chip(C.ok, '0'), B({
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
            return SUB(a).l;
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
            return [a.host, SUB(a).l, a.ip, a.os, (CRIT[a.crit] || {}).l || a.crit || '', a.own, o ? o.n : '', u ? u.n : a.unit, (a.groups || []).map(g => GRP(g) ? GRP(g).n : g).join('; '), (a.tags || []).join('; '), c ? c.n : '', (CONNP[a.conn.p] || {}).l || '', n ? n.n : '', r.sv.length, r.f.length, BP(a.bp).n, OK(a.ok).n, IS(a.is).n, a.edr ? 'yes' : 'no', (SRC[a.src] || {}).l || a.src || '', a.seen]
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
        cell: r => chip((CRIT[r.a.crit] || {}).c || C.dim, (CRIT[r.a.crit] || {}).l || r.a.crit || '—')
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
        return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-asset" data-id="' + a.id + '">' + osbOf(a) + '<h3 class="mono" style="font-size:13px">' + H(a.host) + '</h3><div class="sp"></div>' + chip((CRIT[a.crit] || {}).c || C.dim, (CRIT[a.crit] || {}).l || a.crit || '—') + '</div><div class="pnl-b">' + '<div style="display:flex;gap:15px;margin-bottom:11px;flex-wrap:wrap"><div><div class="kl">Службы</div><div style="font-size:20px;font-weight:700;color:' + CH.ind + '">' + r.sv.length + '</div></div><div><div class="kl">Запущено</div><div style="font-size:20px;font-weight:700;color:' + CH.ok + '">' + r.sv.filter(s => s.st === 'running').length + '</div></div><div><div class="kl">Нарушения</div><div style="font-size:20px;font-weight:700;color:' + (r.f.length ? CH.bad : CH.ok) + '">' + r.f.length + '</div></div><div style="flex:1"></div><div style="text-align:right"><div class="kl">Макс. риск</div>' + ring(Math.max.apply(null, r.sv.map(s => s.risk).concat([0])), 40) + '</div></div>' + desc([row('Тип устройства', chip(SUB(a).c, SUB(a).l, SUB(a).i)), row('Адрес / ОС', '<span class="mono">' + H(a.ip) + '</span> · ' + H(a.osn)), row('Владелец', H(a.own) + ' <span class="dim">· ' + H(a.unit) + '</span>'), lf('Бизнес-процесс', [LK('bp', a.bp, BP(a.bp).n)]), lf('ОКИИ', [LK('ok', a.ok, OK(a.ok).n, 'КЗ ' + OK(a.ok).cat)]), lf('Информационная система', [LK('is', a.is, IS(a.is).n)]), lf('Сеть', [n ? LK('net', n.id, n.n, n.cidr) : null]), lf('Шлюз / устройство', [d ? LK('dev', d.id, d.n, d.role) : null]), row('Покрытие EDR', a.edr ? chip(C.ok, 'Агент активен', 'check') : chip(C.bad, 'Не покрыт', 'warn')), row('Актуальность', chip(fr, rel(a.seen) + ' назад', 'clock') + ' <span class="dim">' + H((SRC[a.src] || {}).l || a.src || '—') + '</span>')]) + '<div class="ibgrp" style="margin-top:11px">' + B({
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
    /* Данные карточки (связанные коллекции, сеть, оборудование) — js/views/card-tabs.js (cardCtx) */
    const c = cardCtx(a)
      , sub = c.sub
      , SB = SUB(a);
    /* Вкладки карточки: состав, подписи и применимость по подтипу — из схемы устройства
       (DEVICE_TABS); счётчики вкладок — по blueprint §4, считаются в одном месте — здесь.
       Счётчик выводится только при c != null (tabs в js/views/ui.js): у net 0 → скрыт.
       Правила: net = сети устройства (devNets, M8.2 — строки вкладки «Сети»); svc = службы + уникальные порты;
       vuln = число CVE; aud = проваленные проверки; dup = группы совпадений в реестре
       (dFindDuplicates считается один раз в cardCtx → c.dup, blueprint R7);
       attrs = пары «ключ — значение» (kvRows, js/views/card.js). У ov / cfg / collect / rel счётчика нет. */
    const CNT = {
        net: c.nets.length ? c.nets.length : null,
        svc: c.sv.length + c.keys.length,
        vuln: c.vuln.length,
        /* TODO: уточнить у заказчика — образец показывает total (35) проверок,
           а не число проваленных; сейчас в счётчике вкладки — проваленные (c.fail.length),
           в плитке «Аудит» — «провалено из всего» (c.fail.length / c.chk.length) */
        aud: c.fail.length,
        dup: c.dup.length,
        attrs: kvRows(a).length,
        /* M12.25: счётчик вкладки = число строк таблицы источников (colSources —
           сессионные источники или источники из модели), совпадает с «N источн.» тулбара */
        collect: colSources(a, c).length
    };
    const T = DEVICE_TABS.filter(x => !x.sub || x.sub.indexOf(sub) > -1).map(x => CNT[x.k] != null ? Object.assign({}, x, {
        c: CNT[x.k]
    }) : Object.assign({}, x));
    const tab = T.some(x => x.k === S.tab) ? S.tab : 'ov';
    const org = ORG(a.org)
      , ou = ORG(a.ou)
      /* M12.13: «Последнее обновление» — в шапке страницы устройства (в обзоре не дублируется).
         Время — последняя инвентаризация (invAt), иначе последний ответ агента (seen);
         источник — поле src записи (SRC, js/constants.js).
         M12.14b: в шапке — тег жизненного цикла (LIFE) и время первого обнаружения
         (discoveredAt), кнопки смены стадии — data-act="lc-set" (подтверждение — модалка
         'life', запись — DeviceRepo.update, js/views/events.js) */
      , upT = a.invAt || a.seen || ''
      , upS = SRC[a.src] || SRC.manual
      , LC = LIFE[a.lifecycle] || LIFE.active;
    /* Тело вкладки — js/views/card-tabs.js (cardTabs): ov/cfg/collect/net/svc/vuln/aud/rel/dup/attrs */
    const body = cardTabs(T, tab, a, c);
    return '<div class="ph"><div>' + bc() + '<h1 style="gap:8px">' + ic(SB.i, 20) + '<span class="mono">' + H(a.host) + '</span>' + chip(SB.c, SB.l, SB.i) + chip((CRIT[a.crit] || {}).c || C.dim, (CRIT[a.crit] || {}).l || a.crit || '—') + chip(LC.c, LC.l, 'hist') + '</h1><p>' + H(a.ip) + ' · ' + H(a.osn) + (ou ? ' · ' + H(ou.n) : '') + (org ? ' · ' + H(org.n) : '') + ' · Последнее обновление: <span class="mono">' + H(dt(upT)) + '</span>' + (upT ? ' ' + chip(upS.c, upS.l) : '') + (a.discoveredAt ? ' · Обнаружено: <span class="mono">' + H(dt(a.discoveredAt)) + '</span>' : '') + '</p></div><div class="sp"></div><div class="ibgrp">' + (a.lifecycle !== 'active' ? B({
        act: 'lc-set',
        id: 'active',
        i: 'check',
        tip: 'Подтвердить актив',
        v: 'gh'
    }) : '') + (a.lifecycle !== 'maintenance' ? B({
        act: 'lc-set',
        id: 'maintenance',
        i: 'gear',
        tip: 'В ремонт',
        v: 'gh'
    }) : '') + (a.lifecycle !== 'retired' ? B({
        act: 'lc-set',
        id: 'retired',
        i: 'xc',
        tip: 'Списать',
        v: 'gh'
    }) : '') + B({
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
    }) + '</div></div>' + '<div class="ovk">' + ovKpi(c) + '</div>' + '<div class="pnl"><div class="pnl-b">' + tabs(T, tab) + body + '</div></div>'
}
