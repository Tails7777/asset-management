/* ===== Efros AM · views: тела вкладок карточки актива =====
   cardCtx(a) — контекст связанных данных карточки (коллекции, сеть, оборудование, дубли);
   ovTab / cfgTab / netTab / svcTab / vulnTab / audTab / relTab / dupTab / attrsTab — тела вкладок
   (разметка перенесена из pAsset() без изменений, M2; dupTab — blueprint §4.8, M6;
   attrsTab — blueprint §4.9, M7/M7.1/M7.2; netTab — §4.3 для всех подтипов, M8, все сети
   узла и справочники ZONES/SEGMENTS — M8.1);
   cardTabs(T, tab, a, c) — диспетчер тела вкладки (все 9 вкладок — явные ветки, M8).
   Зависимости: js/views/card.js, js/schema/render.js, js/views/ui.js,
   js/views/assets.js (relVal, hostTbl), js/views/services.js (findList). */

/* Сеть интерфейса (M8.1): по CIDR, иначе по VLAN; соответствия нет → null */
function netOfIf(i) {
    if (!i)
        return null;
    return NETS.find(x => x.cidr === i.cidr) || NETS.find(x => i.vlan != null && x.vlan === i.vlan) || null
}
/* Сети устройства (M8.1) — объединение без дублей:
   a.nets (канон, иначе [a.net]) → сети интерфейсов устройства (cidr/vlan → NETS) →
   сети, где устройство указано шлюзом (n.gw) или обслуживающим (n.devices).
   Для network_device дополнительно учитывается id записи DEVS (a.dev) */
function devNets(a) {
    const ids = []
      , out = []
      , push = x => {
        if (x && ids.indexOf(x.id) < 0) {
            ids.push(x.id);
            out.push(x)
        }
    };
    (Array.isArray(a.nets) && a.nets.length ? a.nets : a.net ? [a.net] : []).forEach(id => push(NT(id)));
    const netDev = subOf(a) === 'network_device'
      , d = netDev ? DV(a.dev) : null;
    ((d && d.if) || (Array.isArray(a.if) ? a.if : [])).forEach(i => push(netOfIf(i)));
    const own = netDev && a.dev ? [a.id, a.dev] : [a.id];
    NETS.forEach(x => {
        if (own.indexOf(x.gw) > -1 || (Array.isArray(x.devices) && x.devices.some(y => own.indexOf(y) > -1)))
            push(x)
    }
    );
    return out
}

/* Контекст карточки: считается один раз на рендер
   (счётчики вкладок в pAsset + тела вкладок в cardTabs) */
function cardCtx(a) {
    const sub = subOf(a)
      , netDev = sub === 'network_device'
      , sv = S.svc.filter(s => s.a === a.id)
      , sw = S.sw.filter(x => x.a === a.id)
      , f = openF().filter(x => x.a === a.id)
      , chk = S.chk.filter(c => c.a === a.id)
      , vuln = sw.filter(w => w.cve)
      , crit = vuln.filter(w => Number(w.cvss) >= 9)
      , fail = chk.filter(c => c.res === 'fail')
      , dup = dFindDuplicates(a);
    const ports = {};
    sv.forEach(s => s.ports.forEach(p => {
        (ports[p] = ports[p] || []).push(s)
    }
    ));
    const nets = devNets(a)
      , n = NT(a.net)
      , d = netDev ? DV(a.dev) : (n ? devOfNet(n.id) : null)
      , dnIds = d ? uniq(netsOfDev(d.id).map(x => x.id)) : []
      , dh = dnIds.reduce( (acc, id) => acc.concat(hOfNet(id)), []).filter(x => x.id !== a.id);
    return {
        a: a,
        sub: sub,
        sv: sv,
        sw: sw,
        f: f,
        chk: chk,
        vuln: vuln,
        crit: crit,
        fail: fail,
        ports: ports,
        keys: Object.keys(ports).sort( (x, y) => x - y),
        nets: nets,
        n: n,
        d: d,
        dnIds: dnIds,
        dh: dh,
        dup: dup
    }
}

/* Вкладка «Общая информация»: поля по схеме устройства + плитки KPI */
function ovTab(c) {
    const a = c.a
      , crit = c.crit
      , fail = c.fail
      , sv = c.sv
      , f = c.f;
    return dForm('ov', a)
        + '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">'
        + [['Критических CVE', crit.length, crit.length ? CH.bad : CH.ok],
           ['Провалено проверок', fail.length, fail.length ? CH.warn : CH.ok],
           ['Служб запущено', sv.filter(s => s.st === 'running').length + ' / ' + sv.length, CH.ind],
           ['Нарушений', f.length, f.length ? CH.bad : CH.ok]]
            .map(k => '<div class="kpi"><div class="kl">' + k[0] + '</div><div class="kv" style="color:' + k[2] + ';font-size:22px">' + k[1] + '</div></div>').join('')
        + '</div>'
}

/* Вкладка «Конфигурация»: до M15 — только .al (таблицы ушли: порты — на svc в M4,
   установленное ПО — на vuln в M5; профиль сбора (секция collect) по blueprint §4.2 — M15) */
function cfgTab(c) {
    return '<div class="al i">' + ic('gear', 16) + '<div><b>Конфигурация устройства</b>Порт — сетевой эндпоинт, предоставляемый конкретной службой; CVE сопоставляется с версией установленного пакета. Достоверность определяется источником сбора.</div></div>';
}

/* Вкладка «Сеть» (blueprint §4.3; M8 — для всех подтипов, M8.1 — все сети узла):
   .al → «Сети и сегменты устройства» (таблица по объединению a.nets / сетей интерфейсов /
   сетей шлюза) → «Собственное сетевое оборудование» (network_device) или «Сетевое
   оборудование обслуживаемых сетей» (primary — описанием, остальные — ссылками) →
   «Интерфейсы устройства» (tbl: Сеть / Сегмент / Зона / Шлюз вычисляются по CIDR/VLAN) →
   «Другие устройства в обслуживаемых сетях» (hostTbl / empty).
   Данные — из cardCtx (c.nets — все сети узла, c.n — первичная сеть, c.d — оборудование,
   c.dnIds — обслуживаемые сети, c.dh — другие устройства), повторных выборок нет.
   Счётчик вкладки net = c.d.if.length (CNT, js/views/assets.js), 0 → скрыт: это число
   интерфейсов первичного оборудования, не число строк таблицы сетей (§8 PROJECT_STATE). */
function netTab(c) {
    const a = c.a
      , netDev = c.sub === 'network_device'
      , nets = c.nets || []
      , d = c.d
      , dh = c.dh;
    const al = netDev ? '<div class="al i">' + ic('rtr', 16) + '<div><b>Сетевое оборудование устройства</b>Устройство привязано к оборудованию явно (поле «Сетевое оборудование»): ниже — все сети узла, собственное оборудование, его роль и границы зон.</div></div>' : '<div class="al i">' + ic('net', 16) + '<div><b>Сеть и шлюз узла</b>Узел подключён к сети (поле «Сеть») и выходит из неё через шлюз — сетевое оборудование сети. Ниже — все сети и сегменты узла, обслуживающее их оборудование и интерфейсы.</div></div>';
    /* Таблица «Сети и сегменты устройства»: сеть · сегмент · зона (чип) · VLAN · CIDR ·
       шлюз · сетевое оборудование (0 → «—», 1 → LK, 2+ → .cntb → #rel, DS 4.8) · хостов */
    const netRows = nets.map(x => {
        const nd = netDevsOf(x)
          , g = DV(x.gw);
        return tr('open-net', x.id, [LK('net', x.id, x.n, x.cidr), H(segLabel(x.seg)), zoneChip(x), '<span class="mono">' + x.vlan + '</span>', '<span class="mono">' + H(x.cidr) + '</span>', g ? LK('dev', g.id, g.n, g.role) : '<span class="dim">—</span>', nd.length === 0 ? '<span class="dim">—</span>' : nd.length === 1 ? LK('dev', nd[0].id, nd[0].n) : cntBtn('dev', nd.map(y => y.id)), '<b class="mono" style="color:' + CH.cyan + '">' + hOfNet(x.id).length + '</b>'])
    }
    );
    const netSect = '<div class="sect">Сети и сегменты устройства</div>' + (nets.length ? tbl([{
        l: 'Сеть'
    }, {
        l: 'Сегмент',
        w: 96
    }, {
        l: 'Зона',
        w: 108
    }, {
        l: 'VLAN',
        w: 62
    }, {
        l: 'CIDR',
        w: 126
    }, {
        l: 'Шлюз',
        w: 150
    }, {
        l: 'Сетевое оборудование',
        w: 132
    }, {
        l: 'Хостов',
        w: 74
    }], netRows) : empty('Сети не указаны', 'Укажите сеть в карточке устройства (кнопка «Редактировать»)'));
    /* Обслуживающее оборудование: сети → netDevsOf (шлюз, n.devices, интерфейсы в подсети).
       Для network_device собственная запись DEVS (selfId) не дублируется как «другое» */
    const serves = []
      , selfId = netDev && a.dev ? a.dev : '';
    nets.forEach(x => netDevsOf(x).forEach(y => {
        if (!serves.some(s => s.id === y.id))
            serves.push(y)
    }
    ));
    const zonesHTML = list => {
        const z = [];
        list.forEach(x => {
            const q = netZone(x);
            if (q.id && !z.some(y => y.id === q.id))
                z.push(q)
        }
        );
        return z.length ? z.map(q => chip(q.c, q.s)).join(' ') : '<span class="dim">—</span>'
    };
    const devDesc = x => desc([row('Устройство', LK('dev', x.id, x.n, x.role)), row('Модель', H(x.v) + ' ' + H(x.m)), row('ОС / прошивка', '<span class="mono">' + H(x.os) + '</span>'), row('IP управления', '<span class="mono">' + H(x.ip) + '</span>'), row('Сегмент', H(segLabel(x.seg))), row('Метод управления', '<span class="mono">' + H(String(x.mg || '').toUpperCase()) + '</span>'), lf('Обслуживаемые сети', netsOfDev(x.id).map(y => LK('net', y.id, y.n, y.cidr))), row('Границы зон', zonesHTML(netsOfDev(x.id)))]);
    const others = serves.filter(y => y.id !== selfId)
      , rest = serves.slice(1);
    const devSect = netDev ? '<div class="sect">Собственное сетевое оборудование</div>' + (d ? devDesc(d) : empty('Запись оборудования не найдена', 'Проверьте поле «Сетевое оборудование» в карточке устройства')) + (others.length ? '<div class="sect">Другое оборудование обслуживаемых сетей</div>' + others.map(devDesc).join('') : '') : '<div class="sect">Сетевое оборудование обслуживаемых сетей</div>' + (serves.length ? devDesc(serves[0]) + (rest.length ? desc([lf('Другое оборудование сетей', rest.map(y => LK('dev', y.id, y.n, y.role)))]) : '') : empty('Сетевое оборудование не определено', 'Укажите сетевое оборудование в карточке устройства (кнопка «Редактировать»)'));
    /* Интерфейсы первичного оборудования: Сеть / Сегмент / Шлюз — по CIDR/VLAN → NETS,
       зона — из интерфейса (i.z), иначе зона найденной сети */
    const ifRows = (d && d.if ? d.if : []).map(i => {
        const x = netOfIf(i)
          , g = x ? DV(x.gw) : null
          , iz = zoneOf(i.z);
        return tr(x ? 'open-net' : '', x ? x.id : '', ['<span class="mono">' + H(i.n) + '</span>', '<span class="mono">' + H(i.ip) + '</span>', '<span class="mono">' + H(i.cidr) + '</span>', '<span class="mono">' + i.vlan + '</span>', x ? LK('net', x.id, x.n) : '<span class="dim">—</span>', x ? H(segLabel(x.seg)) : '<span class="dim">—</span>', iz ? chip(iz.c, iz.s) : x ? zoneChip(x) : '<span class="dim">—</span>', g ? LK('dev', g.id, g.n, g.role) : '<span class="dim">—</span>', '<span class="st" style="background:' + (i.st === 'up' ? C.ok : C.bad) + '"></span>' + H(i.st), '<b class="mono" style="color:' + CH.cyan + '">' + (x ? hOfNet(x.id).length : 0) + '</b>'])
    }
    );
    const ifSect = '<div class="sect">Интерфейсы устройства</div>' + (ifRows.length ? tbl([{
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
        l: 'Сеть',
        w: 140
    }, {
        l: 'Сегмент',
        w: 92
    }, {
        l: 'Зона',
        w: 104
    }, {
        l: 'Шлюз',
        w: 130
    }, {
        l: 'Статус',
        w: 84
    }, {
        l: 'Хостов',
        w: 74
    }], ifRows) : empty('Интерфейсы не обнаружены'));
    return al + netSect + devSect + ifSect + '<div class="sect">Другие устройства в обслуживаемых сетях</div>' + (dh.length ? hostTbl(dh) : empty('Других устройств в сети нет'));
}

/* Вкладка «Службы и порты»: сетевые порты сверху, службы ОС ниже (blueprint §4.4) */
function svcTab(c) {
    const sv = c.sv
      , keys = c.keys
      , ports = c.ports;
    /* Протокол в данных не хранится (blueprint, Приложение Б1) — как в as-is, зашит TCP */
    return '<div class="sect">Сетевые порты</div>' + (keys.length ? tbl([{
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
    )) : empty('Открытых портов нет')) + '<div class="sect">Службы ОС</div>' + (sv.length ? tbl([{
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
        return tr('open-svc', s.id, [ring(s.risk, 32), '<div class="tn mono">' + H(s.n) + '</div><div class="ts">' + H(s.d) + '</div>', chip((ST[s.st] || {}).c || C.dim, (ST[s.st] || {}).l || s.st || '—'), chip((AU[s.au] || {}).c || C.dim, (AU[s.au] || {}).l || s.au || '—'), '<span class="mono" style="font-size:11.5px">' + H(s.ac) + '</span>', hh.length ? chip((SEV[hh[0].sev] || {}).c || C.dim, String(hh.length)) : '<span class="dim">0</span>', B({
            act: 'open-svc',
            id: s.id,
            i: 'eye',
            tip: 'Открыть карточку службы',
            v: 'gh',
            sz: 'sm'
        })])
    }
    )) : empty('Службы не обнаружены', 'Запустите сбор данных узла'));
}

/* Вкладка «Уязвимости и ПО»: .al → «Уязвимости (CVE)» → «Установленное ПО» (blueprint §4.5) */
function vulnTab(c) {
    const vuln = c.vuln
      , crit = c.crit
      , sw = c.sw;
    return '<div class="al ' + (crit.length ? 'd' : 'i') + '">' + ic('bug', 16) + '<div><b>Уязвимость привязана к версии ПО, а не к открытому порту</b>CVE сопоставляется с установленным пакетом конкретной версии. Критических (CVSS ≥ 9.0): ' + crit.length + ' из ' + vuln.length + '.</div></div>' + '<div class="sect">Уязвимости (CVE)</div>' + (vuln.length ? tbl([{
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
    )) : empty('Уязвимостей не найдено', 'Для установленного ПО CVE не сопоставлены')) + '<div class="sect">Установленное ПО</div>' + (sw.length ? tbl([{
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
}

/* Вкладка «Аудит соответствия»: параметр назван x — внутри CMPS.map используется имя c */
function audTab(x) {
    const chk = x.chk
      , f = x.f;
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
    return (agg.length ? agg.map(x => '<div class="rule ' + (x.bad ? 'hit' : 'ok') + '"><div class="rh"><span style="color:' + (x.bad ? C.bad : C.ok) + '">' + ic(x.bad ? 'xc' : 'check', 15) + '</span><b>' + H(x.c.n) + '</b><span class="mono" style="font-size:11px;color:var(--link)">' + x.c.id + '</span><div class="sp"></div>' + chip(x.bad ? C.bad : C.ok, x.bad ? x.bad + ' наруш.' : 'OK') + '</div><div style="font-size:11px;color:var(--label)">' + H(x.c.norm) + ' · проверено объектов: ' + x.t + '</div></div>').join('') : empty('Проверки не применимы')) + '<div class="sect">Нарушения по устройству</div>' + findList(f)
}

/* Вкладка «Связи» (blueprint §4.7) */
function relTab(c) {
    const a = c.a
      , sw = c.sw
      , vuln = c.vuln
      , f = c.f
      , sv = c.sv
      , n = c.n
      , d = c.d;
    const b = BP(a.bp)
      , o = OK(a.ok)
      , i = IS(a.is);
    const dup = c.dup;
    return '<div class="al i">' + ic('link', 16) + '<div><b>Связи устройства</b>Модель КИИ, сетевой контекст, установленное ПО и результаты проверок. Связь с несколькими значениями раскрывается счётчиком в список с поиском.</div></div>' + desc(dRefRows(a).concat([row('Установленное ПО', relVal('sw', sw.map(w => w.id))), row('Уязвимости', relVal('cve', uniq(vuln.map(w => w.cve)))), row('Службы ОС', relVal('svc', sv.map(s => s.id))), row('Нарушения', relVal('fnd', f.map(x => x.id))), row('Дубликаты в реестре', dup.length ? '<span class="lk" data-act="tab" data-id="dup" role="link" tabindex="0">Совпадения: ' + dup.length + '</span>' : '<span class="dim">—</span>', dup.length ? 'совпадения по имени узла, адресам или инвентарному номеру' : '')])) + '<div class="sect">Положение в модели КИИ</div><div class="tree">' + '<div class="tn2">' + LK('bp', b.id, b.n, b.o) + '</div><div class="tn2" style="padding-left:18px"><u></u>' + LK('ok', o.id, o.n, 'КЗ ' + o.cat) + '</div><div class="tn2" style="padding-left:36px"><u></u>' + LK('is', i.id, i.n, i.d) + '</div><div class="tn2" style="padding-left:54px"><u></u><span class="mono" style="color:var(--txt)">' + H(a.host) + '</span>' + chip(C.ind, 'текущий узел') + '</div>' + (n ? '<div class="tn2" style="padding-left:72px"><u></u>' + LK('net', n.id, n.n, n.cidr) + '</div>' : '') + (d ? '<div class="tn2" style="padding-left:90px"><u></u>' + LK('dev', d.id, d.n, d.role) + '</div>' : '') + '</div>' + '<div class="sect">Обоснование категории значимости</div><div class="al ' + (o.cat === '1' ? 'd' : 'w') + '">' + ic('shield', 16) + '<div><b>' + H(o.n) + ' · категория ' + o.cat + '</b>' + H(o.j) + '</div></div>' + '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:12px">' + [['Нарушений в БП', fOf(hOfBp(b.id)).length, CH.pur], ['Нарушений в ОКИИ', fOf(hOfOk(o.id)).length, CH.ind], ['Устройств в ИС', hOfIs(i.id).length, CH.info]].map(k => '<div class="kpi"><div class="kl">' + k[0] + '</div><div class="kv" style="color:' + k[2] + ';font-size:22px">' + k[1] + '</div></div>').join('') + '</div>'
}

/* Подписи основания совпадения (kind из dFindDuplicates, js/schema/validators.js) */
const DUPK = {
    host: 'Имя узла',
    fqdn: 'FQDN',
    ip: 'IP-адрес',
    invno: 'Инвентарный номер',
    mac: 'MAC-адрес'
};
/* Вкладка «Дубликаты» (blueprint §4.8): .al w → «Совпадения» → таблица групп совпадений.
   Колонка «Записи» — по DS 4.8: 0 → «—», 1 → ссылка LK('asset'), 2+ → счётчик .cntb (панель #rel).
   Кнопки «объединить» нет: DeviceRepo.merge / ignore отсутствуют (blueprint, Приложение Б3). */
function dupTab(c) {
    const dup = c.dup;
    if (!dup.length)
        return empty('Дубликатов не найдено', 'Совпадений по имени узла, адресам и инвентарному номеру нет');
    return '<div class="al w">' + ic('copy', 16) + '<div><b>Возможен дубль в реестре</b>Записи совпадают по имени узла, адресам или инвентарному номеру — проверьте основание совпадения. Автоматическое объединение записей не поддерживается.</div></div>' + '<div class="sect">Совпадения</div>' + tbl([{
        l: 'Основание',
        w: 150
    }, {
        l: 'Значение'
    }, {
        l: 'Записи',
        w: 170
    }], dup.map(x => tr(x.ids.length === 1 ? 'open-asset' : '', x.ids.length === 1 ? x.ids[0] : '', [DUPK[x.kind] || x.kind, '<span class="mono">' + H(x.v) + '</span>', relVal('asset', x.ids)])))
}

/* Вкладка «Атрибуты» (blueprint §4.9; M7.2 — образец runZero Attributes):
   слева группы по источнику с количеством (S.atg — фильтр сессии, по умолчанию 'ALL'),
   справа плотная таблица «Ключ — Значение — Источник — действия» (js/views/card.js: kvRows,
   a.attrs = [{k, v, s}], источник из ATTR_SRC).
   Правка/удаление адресуются каноническим data-i (индекс в kvRows(a)); фильтр и сортировка
   по ключу применяются только на выводе. Копирование (M7.3) — одна кнопка cp-kv с val='kv'
   (ключ и значение сразу, «key: value»; пустое значение → «key»). Строки источника 'manual'
   правятся (at-ed) и удаляются (ed-kv-del, иконка trash, класс dgr), внешние
   (ssh/snmp/agent/collector/scanner) — только копируются.
   Полностью пустой a.attrs → empty() + «Добавить»; пустой отфильтрованный список →
   empty() только в правой колонке, группы слева остаются. */
function attrsView(a) {
    const rows = kvRows(a)
      , n = rows.length;
    if (!n)
        return {
            n: 0,
            g: 'ALL',
            ed: null,
            groups: '',
            body: ''
        };
    const g = S.atg === 'ALL' || ATTR_SRC[S.atg] ? S.atg : 'ALL'
      , cnt = s => rows.filter(x => x.s === s).length
      , list = rows.map( (x, j) => ({
            x: x,
            j: j
        })).filter(o => g === 'ALL' || o.x.s === g).sort( (p, q) => p.x.k.localeCompare(q.x.k, 'ru'))
      , ed = S.ate != null && rows[S.ate] && (g === 'ALL' || rows[S.ate].s === g) ? +S.ate : null
      , gb = (k, l, c) => '<button type="button" class="att-gb' + (g === k ? ' on' : '') + '" data-act="atg" data-id="' + k + '" role="tab" aria-selected="' + (g === k) + '"><span>' + H(l) + '</span><b class="mono">' + c + '</b></button>'
      , groups = gb('ALL', 'Все', n) + Object.keys(ATTR_SRC).filter(k => cnt(k) || k === g).map(k => gb(k, ATTR_SRC[k].l, cnt(k))).join('')
      , opts = s => Object.keys(ATTR_SRC).map(k => opt(k, ATTR_SRC[k].l, s)).join('')
      , acts = o => B({
            act: 'cp-kv',
            id: o.j,
            val: 'kv',
            i: 'copy',
            tip: 'Скопировать ключ и значение',
            v: 'gh',
            sz: 'sm'
        }) + (o.x.s === 'manual' ? B({
            act: 'at-ed',
            id: o.j,
            i: 'edit',
            tip: 'Изменить атрибут',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'ed-kv-del',
            id: o.j,
            i: 'trash',
            tip: 'Удалить атрибут',
            v: 'dgr',
            sz: 'sm'
        }) : '')
      , add = '<div class="att-f"><button type="button" class="mv-add" data-act="ed-kv-add">' + ic('plus', 12) + '<span>Добавить</span></button></div>'
      , table = tbl([{
            l: 'Ключ'
        }, {
            l: 'Значение'
        }, {
            l: 'Источник',
            w: 116
        }, {
            l: '',
            w: 132
        }], list.map(o => tr('', '', ed === o.j ? ['<input class="inp att-inp" data-kv="attrs" data-i="' + o.j + '" data-kvf="k" value="' + H(o.x.k) + '" placeholder="Ключ" aria-label="Атрибут: ключ" autocomplete="off">', '<input class="inp att-inp" data-kv="attrs" data-i="' + o.j + '" data-kvf="v" value="' + H(o.x.v) + '" placeholder="Значение" aria-label="Атрибут: значение" autocomplete="off">', '<select class="inp att-sel" data-kvsrc="attrs" data-i="' + o.j + '" aria-label="Атрибут: источник">' + opts(o.x.s) + '</select>', '<div class="att-a">' + B({
            act: 'at-ed',
            id: o.j,
            i: 'check',
            tip: 'Готово',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'ed-kv-del',
            id: o.j,
            i: 'trash',
            tip: 'Удалить атрибут',
            v: 'dgr',
            sz: 'sm'
        }) + '</div>'] : ['<span class="mono">' + H(o.x.k) + '</span>', o.x.v ? '<span class="mono">' + H(o.x.v) + '</span>' : '<span class="dim">—</span>', '<span class="att-s">' + H(ATTR_SRC[o.x.s].l) + '</span>', '<div class="att-a">' + acts(o) + '</div>'], null, 'data-i="' + o.j + '"')))
      , body = add + (list.length ? table : empty('Атрибутов источника нет', 'В источнике «' + ATTR_SRC[g].l + '» записей нет — выберите другую группу'));
    return {
        n: n,
        g: g,
        ed: ed,
        groups: groups,
        body: body
    }
}
/* Перерисовка вкладки attrs без полного main(): all — пересобрать и группы
   (счётчики изменились), иначе только правая колонка и .on у групп.
   false — вкладка в DOM не отрисована или строк не осталось → вызывающий делает main(). */
function attrsRedraw(all) {
    const a = A(S.pid)
      , r = document.getElementById('attR');
    if (!a || !r)
        return false;
    const v = attrsView(a);
    if (!v.n)
        return false;
    const b = document.getElementById('attG');
    if (b) {
        if (all)
            b.innerHTML = v.groups;
        else
            b.querySelectorAll('.att-gb').forEach(x => {
                const on = x.dataset.id === v.g;
                x.classList.toggle('on', on);
                x.setAttribute('aria-selected', on)
            }
            )
    }
    r.innerHTML = v.body;
    S.atg = v.g;
    S.ate = v.ed;
    return true
}
function attrsTab(c) {
    const a = c.a
      , v = attrsView(a);
    if (!v.n)
        return empty('Атрибутов нет', 'Добавьте пару: например, «Договор» — «№ 42-2026»') + '<div class="att-f"><button type="button" class="mv-add" data-act="ed-kv-add">' + ic('plus', 12) + '<span>Добавить</span></button></div>';
    return '<div class="sect">Атрибуты</div><div class="att"><div class="att-g" id="attG" role="tablist" aria-label="Источники атрибутов">' + v.groups + '</div><div class="att-b" id="attR">' + v.body + '</div></div>'
}

/* Диспетчер тела вкладки: c — контекст карточки (cardCtx), необязателен.
   Все 9 вкладок DEVICE_TABS имеют явные ветки; допустимость tab проверяет pAsset()
   (js/views/assets.js: const tab = T.some(x => x.k === S.tab) ? S.tab : 'ov'),
   поэтому fallback на relTab не нужен (M8). */
function cardTabs(T, tab, a, c) {
    const x = c || cardCtx(a);
    if (tab === 'ov')
        return ovTab(x);
    if (tab === 'cfg')
        return cfgTab(x);
    if (tab === 'net')
        return netTab(x);
    if (tab === 'svc')
        return svcTab(x);
    if (tab === 'vuln')
        return vulnTab(x);
    if (tab === 'aud')
        return audTab(x);
    if (tab === 'rel')
        return relTab(x);
    if (tab === 'dup')
        return dupTab(x);
    if (tab === 'attrs')
        return attrsTab(x);
    return ''
}
