/* ===== Efros AM · views: службы ОС =====
   Фильтр fSvc, реестр pSvcs, юнит-файл и конфиг Windows (unitFile, winCfg, hl),
   список нарушений службы (findList) и карточка службы (pSvc). */

function fSvc() {
    const f = S.f;
    let r = S.svc.slice();
    if (f.q) {
        const q = f.q.toLowerCase();
        r = r.filter(s => {
            const a = A(s.a);
            return s.n.toLowerCase().includes(q) || s.d.toLowerCase().includes(q) || s.bin.toLowerCase().includes(q) || s.ac.toLowerCase().includes(q) || (a && a.host.includes(q))
        }
        )
    }
    if (f.os !== 'ALL')
        r = r.filter(s => s.os === f.os);
    if (f.st !== 'ALL')
        r = r.filter(s => s.st === f.st);
    if (f.au !== 'ALL')
        r = r.filter(s => s.au === f.au);
    if (f.ac !== 'ALL')
        r = r.filter(s => f.ac === 'priv' ? PRIV.includes(s.ac) || /Administrator$/i.test(s.ac) : !WL.includes(s.ac));
    if (f.f !== 'ALL')
        r = r.filter(s => {
            const o = s.hits.filter(x => !x.acc && !x.exc);
            return f.f === 'any' ? o.length > 0 : f.f === 'clean' ? o.length === 0 : o.some(x => x.sev === f.f)
        }
        );
    if (f.a !== 'ALL')
        r = r.filter(s => s.a === f.a);
    if (f.src !== 'ALL')
        r = r.filter(s => s.src === f.src);
    if (f.conf !== 'ALL')
        r = r.filter(s => s.conf === f.conf);
    const k = S.sort.k
      , d = S.sort.d;
    r.sort( (x, y) => {
        let a, b;
        if (k === 'risk') {
            a = x.risk;
            b = y.risk
        } else if (k === 'name') {
            a = x.n;
            b = y.n
        } else if (k === 'asset') {
            a = (A(x.a) || {}).host || '';
            b = (A(y.a) || {}).host || ''
        } else if (k === 'hits') {
            a = x.hits.filter(h => !h.acc && !h.exc).length;
            b = y.hits.filter(h => !h.acc && !h.exc).length
        } else if (k === 'ports') {
            a = x.ports.length;
            b = y.ports.length
        } else if (k === 'seen') {
            a = new Date(x.seen);
            b = new Date(y.seen)
        } else {
            a = x[k];
            b = y[k]
        }
        return a < b ? -d : a > b ? d : 0
    }
    );
    return r
}
/* Массовые действия над выбранными службами */
function svcBulk() {
    return B({
        act: 'b-acc',
        i: 'shield',
        tip: 'Принять риск по выбранным',
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'b-task',
        i: 'task',
        tip: 'Создать задачи по выбранным',
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'b-wl',
        i: 'check',
        tip: 'Добавить в whitelist',
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'b-exc',
        i: 'xc',
        tip: 'Исключить из проверок',
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'b-del',
        i: 'trash',
        tip: 'Удалить выбранные службы',
        v: 'dgr',
        sz: 'sm'
    })
}
/* Экспорт отфильтрованного реестра служб в CSV */
function svcCsv() {
    return {
        name: 'efros-services.csv',
        unit: 'служб',
        head: ['service', 'asset', 'ip', 'os', 'state', 'autostart', 'account', 'binary', 'ports', 'risk', 'findings', 'bp', 'okii', 'is', 'network', 'source', 'confidence'],
        rows: () => fSvc(),
        row: s => {
            const a = A(s.a) || {}
              , n = NT(a.net);
            return [s.n, a.host, a.ip, s.os, s.st, s.au, s.ac, s.bin, s.ports.join('|'), s.risk, s.hits.filter(h => !h.acc && !h.exc).map(h => h.rule).join('|'), BP(a.bp) ? BP(a.bp).n : '', OK(a.ok) ? OK(a.ok).n : '', IS(a.is) ? IS(a.is).n : '', n ? n.n : '', s.src, s.conf]
        }
    }
}
/* Колонки реестра служб (DS 4.10: k — ключ, l — заголовок, s — ключ сортировки) */
function svcCols() {
    return [{
        k: 'risk',
        l: 'Risk',
        w: 52,
        s: 'risk',
        cell: s => ring(s.risk, 32)
    }, {
        k: 'svc',
        l: 'Служба',
        s: 'name',
        asc: true,
        req: true,
        cell: s => '<div class="tn mono">' + H(s.n) + (S.exc[s.id] ? ' <span class="dim">' + ic('xc', 11) + '</span>' : '') + '</div><div class="ts">' + osb(s.os) + ' ' + H(s.d) + '</div>'
    }, {
        k: 'asset',
        l: 'Актив',
        w: 136,
        s: 'asset',
        asc: true,
        cell: s => {
            const a = A(s.a);
            return (a ? LK('asset', a.id, a.host.split('.')[0]) : '—') + '<div class="ts">' + (a ? H(CRIT[a.crit].l) : '') + '</div>'
        }
    }, {
        k: 'st',
        l: 'Состояние',
        w: 104,
        cell: s => chip(ST[s.st].c, ST[s.st].l)
    }, {
        k: 'au',
        l: 'Автозапуск',
        w: 104,
        cell: s => chip(AU[s.au].c, AU[s.au].l)
    }, {
        k: 'ac',
        l: 'УЗ',
        w: 130,
        cell: s => {
            const priv = PRIV.includes(s.ac) || /Administrator$/i.test(s.ac);
            return '<span class="mono" style="font-size:11.5px;color:' + (priv ? 'var(--warn)' : 'var(--txt2)') + '">' + H(s.ac) + '</span>'
        }
    }, {
        k: 'bin',
        l: 'Бинарник',
        cell: s => {
            const bad = s.os === 'windows' ? UWIN.test(s.bin) || /\s/.test(s.bin) && !/^"/.test(s.bin) : UNIX.test(s.bin);
            return '<span class="mono trunc" style="font-size:11.5px;color:' + (bad ? 'var(--bad)' : 'var(--txt2)') + '" title="' + H(s.bin) + '">' + (bad ? '⚠ ' : '') + H(s.bin) + '</span>'
        }
    }, {
        k: 'ports',
        l: 'Порты',
        w: 88,
        s: 'ports',
        num: true,
        cell: s => s.ports.length ? s.ports.slice(0, 2).map(p => '<span class="pill">' + p + '</span>').join(' ') + (s.ports.length > 2 ? '<span class="dim"> +' + (s.ports.length - 2) + '</span>' : '') : '<span class="dim">—</span>'
    }, {
        k: 'hits',
        l: 'Наруш.',
        w: 78,
        s: 'hits',
        num: true,
        cell: s => {
            const h = s.hits.filter(x => !x.acc && !x.exc);
            return h.length ? chip(SEV[h[0].sev].c, String(h.length)) : '<span class="dim">0</span>'
        }
    }, {
        k: 'src',
        l: 'Источник',
        w: 112,
        cell: s => chip(SRC[s.src].c, SRC[s.src].l) + '<div class="ts" style="color:' + (s.conf === 'confirmed' ? 'var(--ok)' : 'var(--warn)') + '">' + (s.conf === 'confirmed' ? 'Подтверждено' : 'Предполагается') + '</div>'
    }, {
        k: 'seen',
        l: 'Данные',
        w: 80,
        s: 'seen',
        cell: s => {
            const hr = (Date.now() - new Date(s.seen)) / 36e5;
            return '<span style="font-size:11.5px;color:' + (hr < 24 ? CH.ok : hr < 72 ? CH.warn : CH.bad) + '">' + rel(s.seen) + '</span>'
        }
    }, {
        k: 'act',
        l: '',
        w: 96,
        act: true,
        cell: s => '<div class="ibgrp">' + B({
            act: 'open-svc',
            id: s.id,
            i: 'eye',
            tip: 'Открыть карточку службы',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'edit-svc',
            id: s.id,
            i: 'edit',
            tip: 'Редактировать службу',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'del-svc',
            id: s.id,
            i: 'trash',
            tip: 'Удалить службу',
            v: 'gh',
            sz: 'sm'
        }) + '</div>'
    }]
}
function pSvcs() {
    const rows = fSvc()
      , f = S.f
      , v = S.vm.services
      , cfg = {
        id: 'services',
        cols: svcCols(),
        rows: rows,
        open: 'open-svc',
        bulk: svcBulk,
        csv: svcCsv(),
        create: {
            act: 'new-svc',
            i: 'plus',
            tip: 'Создать службу',
            key: 'N'
        }
    };
    TLC.services = cfg;
    const head = '<div class="ph"><div>' + bc() + '<h1>' + ic('layers', 20) + 'Службы ОС</h1><p>systemd units и службы Windows SCM. Служба связывает бинарник установленного ПО с открытым сетевым портом.</p></div><div class="sp"></div><div class="ibgrp">' + B({
        act: 'vm',
        id: 'services',
        i: 'grid',
        tip: 'Показать карточками',
        v: 'gh',
        on: v === 'cards'
    }) + B({
        act: 'vm',
        id: 'services',
        i: 'list',
        tip: 'Показать таблицей',
        v: 'gh',
        on: v === 'table'
    }) + '</div>' + (v === 'table' ? tlBar(cfg) : '<div class="ibgrp">' + B({
        act: 'csv',
        id: 'services',
        i: 'dl',
        tip: 'Экспорт в CSV',
        v: 'gh'
    }) + B({
        act: 'new-svc',
        i: 'plus',
        tip: 'Создать службу',
        v: 'pri',
        key: 'N'
    }) + '</div>') + '</div>';
    const filt = '<div class="views"><span>Представления</span>' + S.views.map(x => '<span class="vc' + (S.av === x.id ? ' on' : '') + '" draggable="true" data-view="' + x.id + '"><span style="opacity:.5;display:flex">' + ic('drag', 11) + '</span><span class="nm" data-act="view" data-id="' + x.id + '">' + H(x.n) + '</span>' + B({
        act: 'view-del',
        id: x.id,
        i: 'x',
        tip: 'Удалить представление',
        v: 'gh',
        sz: 'xs'
    }) + '</span>').join('') + (S.addingView ? '<input class="inp" id="vName" style="width:184px;height:28px" placeholder="Название представления">' : B({
        act: 'view-add',
        i: 'star',
        tip: 'Сохранить текущее представление',
        v: 'gh',
        sz: 'sm'
    })) + B({
        act: 'reset-f',
        i: 'refresh',
        tip: 'Сбросить фильтры',
        v: 'gh',
        sz: 'sm'
    }) + '</div>' + '<div class="pnl" style="margin-bottom:10px"><div class="fb"><input id="fq" class="inp" style="width:210px;flex:1 1 180px" placeholder="Поиск по имени, пути, УЗ…" value="' + H(f.q) + '"><select class="inp" id="fos" style="width:126px">' + opt('ALL', 'Все платформы', f.os) + opt('linux', 'Linux', f.os) + opt('windows', 'Windows', f.os) + '</select><select class="inp" id="fst" style="width:140px">' + opt('ALL', 'Любое состояние', f.st) + Object.keys(ST).map(k => opt(k, ST[k].l, f.st)).join('') + '</select><select class="inp" id="fau" style="width:144px">' + opt('ALL', 'Любой автозапуск', f.au) + Object.keys(AU).map(k => opt(k, AU[k].l, f.au)).join('') + '</select><select class="inp" id="fac" style="width:162px">' + opt('ALL', 'Любая УЗ', f.ac) + opt('priv', 'Привилегированные', f.ac) + opt('nwl', 'Вне whitelist', f.ac) + '</select><select class="inp" id="ff" style="width:158px">' + opt('ALL', 'Все службы', f.f) + opt('any', 'С нарушениями', f.f) + opt('clean', 'Без нарушений', f.f) + Object.keys(SEV).map(k => opt(k, SEV[k].l, f.f)).join('') + '</select><select class="inp" id="fa" style="width:180px">' + opt('ALL', 'Все активы', f.a) + S.assets.map(a => opt(a.id, a.host, f.a)).join('') + '</select><select class="inp" id="fsrc" style="width:132px">' + opt('ALL', 'Все источники', f.src) + Object.keys(SRC).map(k => opt(k, SRC[k].l, f.src)).join('') + '</select><select class="inp" id="fcf" style="width:152px">' + opt('ALL', 'Любая достоверность', f.conf) + opt('confirmed', 'Подтверждено', f.conf) + opt('presumed', 'Предполагается', f.conf) + '</select><span class="dim mono" style="font-size:11px;margin-left:auto">' + rows.length + ' / ' + S.svc.length + '</span></div></div>';
    const bulk = S.sel.length ? '<div class="bulk">' + chip(C.ind, 'Выбрано: ' + S.sel.length) + '<div class="sp"></div><div class="ibgrp">' + B({
        act: 'b-acc',
        i: 'shield',
        tip: 'Принять риск по выбранным',
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'b-task',
        i: 'task',
        tip: 'Создать задачи по выбранным',
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'b-wl',
        i: 'check',
        tip: 'Добавить в whitelist',
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'b-exc',
        i: 'xc',
        tip: 'Исключить из проверок',
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'b-del',
        i: 'trash',
        tip: 'Удалить выбранные службы',
        v: 'dgr',
        sz: 'sm'
    }) + B({
        act: 'sel-none',
        i: 'x',
        tip: 'Снять выделение',
        v: 'gh',
        sz: 'sm'
    }) + '</div></div>' : '';
    if (v === 'cards')
        return head + filt + bulk + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr))">' + rows.map(s => {
            const a = A(s.a)
              , h = s.hits.filter(x => !x.acc && !x.exc)
              , w = s.sw ? S.sw.find(x => x.id === s.sw) : null
              , n = a ? NT(a.net) : null;
            return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-svc" data-id="' + s.id + '"><span style="color:' + (s.os === 'linux' ? 'var(--ok)' : 'var(--info)') + '">' + ic(s.os === 'linux' ? 'term' : 'win', 14) + '</span><h3 class="mono" style="font-size:12.5px">' + H(s.n) + '</h3><div class="sp"></div>' + ring(s.risk, 34) + '</div><div class="pnl-b">' + desc([lf('Актив', [a ? LK('asset', a.id, a.host, a.ip) : null]), row('Состояние', chip(ST[s.st].c, ST[s.st].l) + ' ' + chip(AU[s.au].c, AU[s.au].l)), row('УЗ запуска', '<span class="mono">' + H(s.ac) + '</span>'), row('Порты', s.ports.length ? s.ports.map(p => '<span class="pill">' + p + '</span>').join(' ') : '<span class="dim">—</span>'), lf('Установленное ПО', [w ? LK('sw', w.id, w.n + ' ' + w.v, w.cve || 'без CVE') : null]), lf('ОКИИ', [a ? LK('ok', a.ok, OK(a.ok).n, 'КЗ ' + OK(a.ok).cat) : null]), lf('Бизнес-процесс', [a ? LK('bp', a.bp, BP(a.bp).n) : null]), lf('Сеть', [n ? LK('net', n.id, n.n, n.cidr) : null]), row('Нарушения', h.length ? chip(SEV[h[0].sev].c, h.length + ' шт.') : chip(C.ok, '0'))]) + '<div class="ibgrp" style="margin-top:10px">' + B({
                act: 'open-svc',
                id: s.id,
                i: 'eye',
                tip: 'Открыть карточку службы',
                v: 'gh',
                sz: 'sm'
            }) + B({
                act: 'edit-svc',
                id: s.id,
                i: 'edit',
                tip: 'Редактировать службу',
                v: 'gh',
                sz: 'sm'
            }) + (h.length ? B({
                act: 'task-one',
                id: h[0].id,
                i: 'task',
                tip: 'Создать задачу на устранение',
                v: 'gh',
                sz: 'sm'
            }) : '') + B({
                act: 'del-svc',
                id: s.id,
                i: 'trash',
                tip: 'Удалить службу',
                v: 'gh',
                sz: 'sm'
            }) + '</div></div></div>'
        }
        ).join('') + '</div>';
    return head + filt + TL(cfg)
}
function unitFile(s) {
    return ['[Unit]', 'Description=' + s.d, 'After=network.target', '', '[Service]', 'Type=' + (s.kind === 'socket' ? 'notify' : 'simple'), 'ExecStart=' + s.bin, 'User=' + s.ac, 'Restart=on-failure', 'NoNewPrivileges=' + s.nnp, 'ProtectSystem=' + s.prot, 'PrivateTmp=' + s.ptmp, '', '[Install]', 'WantedBy=multi-user.target'].join('\n')
}
function winCfg(s) {
    const st = {
        automatic: 'AUTO_START',
        delayed: 'AUTO_START (DELAYED)',
        manual: 'DEMAND_START',
        disabled: 'DISABLED',
        enabled: 'AUTO_START'
    }[s.au] || s.au;
    let o = 'SERVICE_NAME: ' + s.n + '\nDISPLAY_NAME: ' + s.d + '\nTYPE : ' + (s.kind === 'driver' ? '1 KERNEL_DRIVER' : '10 WIN32_OWN_PROCESS') + '\nSTATE : ' + (s.st === 'running' ? '4 RUNNING' : '1 STOPPED') + '\nSTART_TYPE : ' + st + '\nBINARY_PATH_NAME : ' + s.bin + '\nSERVICE_START_NAME: ' + s.ac;
    if (s.dll)
        o += '\nServiceDll : ' + s.dll;
    o += '\n\n--- sc sdshow ' + s.n + ' ---\n' + s.sddl;
    if (s.fail)
        o += '\n\n--- sc qfailure ' + s.n + ' ---\nFAILURE_ACTIONS : ' + s.fail;
    return o
}
const hl = t => H(t).replace(/^(Description|ExecStart|User|Restart|Type|After|WantedBy|SERVICE_NAME|DISPLAY_NAME|TYPE|STATE|START_TYPE|BINARY_PATH_NAME|SERVICE_START_NAME|ServiceDll|FAILURE_ACTIONS)(\s*[:=])/gm, '<span class="k">$1</span>$2').replace(/(NoNewPrivileges=no|ProtectSystem=no|PrivateTmp=no|DISABLED|STOPPED)/g, '<span class="r">$1</span>').replace(/(NoNewPrivileges=yes|ProtectSystem=full|RUNNING)/g, '<span class="g">$1</span>').replace(/^(---.*---)$/gm, '<span class="c">$1</span>').replace(/;;;\((AU|WD|IU|BU)\)/g, ';;;<span class="w">$1</span>)');
function findList(list, detail) {
    if (!list.length)
        return '<div class="al s">' + ic('check', 16) + '<div><b>Нарушений нет</b>Все объекты соответствуют применимым профилям.</div></div>';
    return list.map(f => {
        const s = SV(f.svc)
          , a = A(f.a)
          , st = f.exc ? {
            c: C.dim,
            l: 'Исключено'
        } : f.acc ? {
            c: C.pur,
            l: 'Риск принят'
        } : {
            c: C.bad,
            l: 'Открыто'
        };
        return '<div class="rule ' + (f.acc || f.exc ? 'ok' : 'hit') + '"><div class="rh"><span style="color:' + SEV[f.sev].c + '">' + ic('warn', 15) + '</span><b>' + H(f.n) + '</b><span class="mono" style="font-size:11px;color:var(--label)">' + f.rule + '</span>' + f.mit.map(m => chip(C.pur, m)).join('') + '<div class="sp"></div>' + chip(SEV[f.sev].c, SEV[f.sev].l) + chip(st.c, st.l) + '</div>' + '<div style="font-size:12px;color:var(--txt2)">' + H(f.n) + ' — фактическое значение отличается от ожидаемого.</div>' + '<div class="evi">Ожидалось: <b>' + H(f.exp) + '</b><br>Фактически: <b class="mono" style="color:var(--warn)">' + H(f.val) + '</b></div>' + (detail ? '' : '<div class="lf" style="margin-top:7px">' + (a ? LK('asset', a.id, a.host) : '') + (s ? LK('svc', s.id, s.n) : '') + '</div>') + '<div class="ibgrp" style="margin-top:9px">' + (!f.acc && !f.exc ? B({
            act: 'acc-one',
            id: f.id,
            i: 'shield',
            tip: 'Принять риск',
            v: 'gh',
            sz: 'sm'
        }) : '') + (f.acc ? B({
            act: 'unacc',
            id: f.id,
            i: 'undo',
            tip: 'Вернуть риск в работу',
            v: 'gh',
            sz: 'sm'
        }) : '') + (!f.exc ? B({
            act: 'task-one',
            id: f.id,
            i: 'task',
            tip: 'Создать задачу на устранение',
            v: 'pri',
            sz: 'sm'
        }) : '') + (s ? B({
            act: 'open-svc',
            id: s.id,
            i: 'eye',
            tip: 'Открыть карточку службы',
            v: 'gh',
            sz: 'sm'
        }) : '') + '</div></div>'
    }
    ).join('')
}
function pSvc() {
    const s = SV(S.pid);
    if (!s)
        return '<div class="ph"><div>' + bc() + '<h1>Служба не найдена</h1></div></div>';
    const a = A(s.a)
      , w = s.sw ? S.sw.find(x => x.id === s.sw) : null
      , chk = S.chk.filter(c => c.svc === s.id)
      , n = a ? NT(a.net) : null
      , d = n ? devOfNet(n.id) : null
      , priv = PRIV.includes(s.ac) || /Administrator$/i.test(s.ac);
    const T = [{
        k: 'findings',
        l: 'Нарушения',
        i: 'shield',
        c: s.hits.length
    }, {
        k: 'config',
        l: 'Конфигурация',
        i: 'file'
    }, {
        k: 'compliance',
        l: 'Комплаенс',
        i: 'check',
        c: chk.length
    }, {
        k: 'links',
        l: 'Связи',
        i: 'link'
    }, {
        k: 'history',
        l: 'История',
        i: 'hist'
    }];
    const ov = desc([row('Служба', '<span class="mono">' + H(s.n) + '</span> <span class="dim">· ' + H(s.d) + '</span>'), lf('Актив', [a ? LK('asset', a.id, a.host, a.ip) : null]), row('Платформа', osb(s.os) + ' ' + (a ? H(a.osn) : '')), row('Тип', H(s.kind === 'socket' ? 'socket unit' : s.kind === 'driver' ? 'драйвер ядра' : 'служба')), row('Состояние', chip(ST[s.st].c, ST[s.st].l) + ' ' + chip(AU[s.au].c, 'автозапуск: ' + AU[s.au].l)), row('УЗ запуска', '<span class="mono">' + H(s.ac) + '</span> ' + (priv ? chip(C.warn, 'привилегированная', 'warn') : chip(C.ok, 'ограниченная'))), row('Бинарник', '<span class="mono">' + H(s.bin) + '</span>'), s.dll ? row('ServiceDll', '<span class="mono" style="color:var(--warn)">' + H(s.dll) + '</span>') : null, row('Сетевые порты', s.ports.length ? s.ports.map(p => '<span class="pill">' + p + '/TCP</span>').join(' ') : '<span class="dim">не слушает сеть</span>'), lf('Установленное ПО', [w ? LK('sw', w.id, w.n + ' ' + w.v, w.cve || 'без CVE') : null]), lf('Информационная система', [a ? LK('is', a.is, IS(a.is).n) : null]), lf('ОКИИ', [a ? LK('ok', a.ok, OK(a.ok).n, 'КЗ ' + OK(a.ok).cat) : null]), lf('Бизнес-процесс', [a ? LK('bp', a.bp, BP(a.bp).n) : null]), lf('Сеть', [n ? LK('net', n.id, n.n, n.cidr) : null]), lf('Шлюз / устройство', [d ? LK('dev', d.id, d.n, d.role) : null]), row('Источник данных', chip(SRC[s.src].c, SRC[s.src].l) + ' ' + chip(s.conf === 'confirmed' ? C.ok : C.warn, s.conf === 'confirmed' ? 'Подтверждено' : 'Предполагается')), row('Актуальность', rel(s.seen) + ' назад · ' + dt(s.seen))]) + (s.cveR ? '<div class="sect">Цепочка риска AM → VM</div><div class="al ' + (s.cveR.ex ? 'd' : 'w') + '">' + ic('bug', 16) + '<div><b>' + LK('cve', s.cveR.cve, s.cveR.cve) + ' · ' + H(s.cveR.sw) + '</b>CVSS ' + s.cveR.cvss + ' · EPSS ' + s.cveR.epss + ' · критичность актива «' + (a ? CRIT[a.crit].l : '—') + '». ' + (s.cveR.ex ? 'Служба слушает порт — уязвимость эксплуатируема удалённо.' : 'Служба не слушает сеть — эксплуатация локальная.') + '</div></div>' : '');
    let body;
    if (S.tab === 'config')
        body = '<div class="al i">' + ic('file', 16) + '<div><b>' + (s.os === 'linux' ? 'Unit-файл systemd' : 'Конфигурация SCM') + '</b>Снимок конфигурации на момент сбора. Значения секретов не выгружаются.</div></div><pre class="code">' + hl(s.os === 'linux' ? unitFile(s) : winCfg(s)) + '</pre><div style="margin-top:10px">' + B({
            act: 'cp-cfg',
            id: s.id,
            i: 'copy',
            tip: 'Копировать конфигурацию',
            v: 'gh',
            sz: 'sm'
        }) + '</div>';
    else if (S.tab === 'compliance') {
        const R = {
            pass: {
                c: C.ok,
                l: 'Соответствует'
            },
            fail: {
                c: C.bad,
                l: 'Нарушено'
            },
            acc: {
                c: C.pur,
                l: 'Риск принят'
            }
        };
        body = chk.length ? tbl([{
            l: 'Профиль',
            w: 88
        }, {
            l: 'Требование'
        }, {
            l: 'Результат',
            w: 128
        }, {
            l: 'Норматив',
            w: 180
        }], chk.map(c => tr('', '', ['<span class="mono" style="font-size:11px;color:var(--link)">' + c.cmp + '</span>', H(c.n) + (c.res === 'fail' ? '<div class="ts mono" style="color:var(--warn)">' + H(String(c.val).slice(0, 58)) + '</div>' : ''), chip(R[c.res].c, R[c.res].l), '<span class="dim">' + H(c.norm) + '</span>']))) : empty('Проверки не применимы')
    } else if (S.tab === 'links')
        body = '<div class="al i">' + ic('link', 16) + '<div><b>Цепочка сущностей</b>БП → ОКИИ → ИС → Актив → Служба → ПО → CVE, и вниз до сети и устройства.</div></div><div class="tree">' + (a ? '<div class="tn2">' + LK('bp', a.bp, BP(a.bp).n) + '</div><div class="tn2" style="padding-left:18px"><u></u>' + LK('ok', a.ok, OK(a.ok).n, 'КЗ ' + OK(a.ok).cat) + '</div><div class="tn2" style="padding-left:36px"><u></u>' + LK('is', a.is, IS(a.is).n) + '</div><div class="tn2" style="padding-left:54px"><u></u>' + LK('asset', a.id, a.host, a.ip) + '</div>' : '') + '<div class="tn2" style="padding-left:72px"><u></u><span class="mono" style="color:var(--txt)">' + H(s.n) + '</span>' + chip(C.ind, 'текущая служба') + '</div>' + (w ? '<div class="tn2" style="padding-left:90px"><u></u>' + LK('sw', w.id, w.n + ' ' + w.v, w.cve || 'без CVE') + '</div>' : '') + (n ? '<div class="tn2" style="padding-left:72px"><u></u>' + LK('net', n.id, n.n, n.cidr) + '</div>' : '') + (d ? '<div class="tn2" style="padding-left:90px"><u></u>' + LK('dev', d.id, d.n, d.role) + '</div>' : '') + '</div>' + '<div class="sect">Сетевые порты</div>' + (s.ports.length ? tbl([{
            l: 'Порт',
            w: 84
        }, {
            l: 'Протокол',
            w: 92
        }, {
            l: 'Состояние',
            w: 104
        }, {
            l: 'Доступ'
        }, {
            l: 'Достоверность',
            w: 140
        }], s.ports.map(p => tr('', '', ['<span class="pill">' + p + '</span>', '<span class="mono">TCP</span>', chip(C.ok, 'Open'), a && a.net === 'n1' ? chip(C.bad, 'Из DMZ — доступен') : chip(C.warn, 'Внутренний сегмент'), chip(s.conf === 'confirmed' ? C.ok : C.warn, s.conf === 'confirmed' ? 'Подтверждено' : 'По баннеру')]))) : '<div class="al s">' + ic('check', 15) + '<div>Служба не открывает сетевых портов.</div></div>');
    else if (S.tab === 'history') {
        const it = [{
            t: s.first,
            l: 'Первичное обнаружение',
            d: 'Источник: ' + SRC[s.src].l,
            c: CH.ind
        }, {
            t: s.seen,
            l: 'Последний успешный сбор',
            d: 'Обновлены состояние и конфигурация · ' + rel(s.seen) + ' назад',
            c: CH.cyan
        }];
        if (s.hits.length)
            it.push({
                t: s.seen,
                l: 'Сработали эвристики',
                d: s.hits.map(h => h.rule).join(', '),
                c: CH.warn
            });
        Object.keys(S.acc).filter(k => k.startsWith(s.id + '|')).forEach(k => it.push({
            t: S.acc[k].at,
            l: 'Риск принят',
            d: S.acc[k].reason,
            c: CH.pur
        }));
        S.tasks.filter(t => t.svc === s.id).forEach(t => it.push({
            t: t.created,
            l: 'Создана задача ' + t.id,
            d: t.title + ' · ' + t.asg,
            c: CH.ind
        }));
        it.sort( (x, y) => new Date(y.t) - new Date(x.t));
        body = '<div class="al i">' + ic('hist', 16) + '<div><b>История изменений</b>Неудачная инвентаризация не засчитывается как отсутствие службы.</div></div>' + it.map(x => '<div style="display:flex;gap:11px;padding:9px 0;border-bottom:1px solid var(--line3)"><i style="width:7px;height:7px;border-radius:50%;background:' + x.c + ';margin-top:6px;flex:none"></i><div style="flex:1"><div style="font-weight:600;font-size:12.5px">' + H(x.l) + '</div><div style="font-size:12px;color:var(--txt2)">' + H(x.d) + '</div></div><div class="mono dim" style="font-size:11px;white-space:nowrap">' + dt(x.t) + '</div></div>').join('')
    } else
        body = findList(s.hits, true);
    const oh = s.hits.filter(h => !h.acc && !h.exc);
    return '<div class="ph"><div>' + bc() + '<h1>' + osb(s.os) + '<span class="mono">' + H(s.n) + '</span></h1><p>' + H(s.d) + (a ? ' · ' + H(a.host) : '') + '</p></div><div class="sp"></div><div style="display:flex;align-items:center;gap:9px">' + ring(s.risk, 44) + '</div><div style="width:100%;margin-top:9px"><div class="ibgrp">' + (oh.length ? B({
        act: 'task-one',
        id: oh[0].id,
        i: 'task',
        tip: 'Создать задачу на устранение',
        v: 'pri'
    }) + B({
        act: 'acc-svc',
        id: s.id,
        i: 'shield',
        tip: 'Принять риск по службе',
        v: 'gh'
    }) : '') + B({
        act: 'edit-svc',
        id: s.id,
        i: 'edit',
        tip: 'Редактировать службу',
        v: 'gh',
        key: 'E'
    }) + B({
        act: 'wl',
        id: s.id,
        i: 'check',
        tip: S.wl[s.id] ? 'Убрать из whitelist' : 'Добавить в whitelist',
        v: 'gh',
        on: !!S.wl[s.id]
    }) + B({
        act: 'exc',
        id: s.id,
        i: 'xc',
        tip: S.exc[s.id] ? 'Вернуть в проверки' : 'Исключить из проверок',
        v: 'gh',
        on: !!S.exc[s.id]
    }) + B({
        act: 'cp-svc',
        id: s.id,
        i: 'copy',
        tip: 'Скопировать JSON службы',
        v: 'gh'
    }) + B({
        act: 'del-svc',
        id: s.id,
        i: 'trash',
        tip: 'Удалить службу',
        v: 'dgr',
        key: 'Del'
    }) + '</div></div></div><div class="pnl"><div class="pnl-b">' + ov + '</div></div><div class="pnl"><div class="pnl-b">' + tabs(T, S.tab) + body + '</div></div>'
}
