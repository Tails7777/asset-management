/* ===== Efros AM · views: каркас приложения =====
   render() — shell с навигацией, a11y(), глобальный поиск search(),
   роутер страниц page() по S.page, main() и layers() (лента событий). */

function render() {
    const run = S.jobs.filter(j => j.st === 'running').length
      , nf = openF().length
      , nt = S.tasks.filter(t => t.st !== 'closed').length;
    const nav = [{
        g: 'Аналитика'
    }, {
        k: 'dash',
        i: 'grid',
        l: 'Обзор'
    }, {
        g: 'Модель КИИ'
    }, {
        k: 'bp-list',
        i: 'bp',
        l: 'Бизнес-процессы',
        b: BPS.length
    }, {
        k: 'ok-list',
        i: 'shield',
        l: 'Объекты КИИ',
        b: OKS.length
    }, {
        k: 'is-list',
        i: 'is',
        l: 'Информационные системы',
        b: ISS.length
    }, {
        g: 'Инфраструктура'
    }, {
        k: 'assets',
        i: 'server',
        l: 'Устройства',
        b: S.assets.length
    }, {
        k: 'networks',
        i: 'net',
        l: 'Сети',
        b: NETS.length
    }, {
        k: 'netdevices',
        i: 'rtr',
        l: 'Сетевое оборудование',
        b: DEVS.length
    }, {
        k: 'services',
        i: 'layers',
        l: 'Службы ОС',
        b: S.svc.length
    }, {
        k: 'orgs',
        i: 'org',
        l: 'Организации',
        b: S.orgs.length
    }, {
        k: 'grps',
        i: 'grp',
        l: 'Группы устройств',
        b: S.grps.length
    }, {
        g: 'Инвентаризация'
    }, {
        k: 'collection',
        i: 'radar',
        l: 'Сбор данных',
        b: run
    }, {
        g: 'Защита'
    }, {
        k: 'findings',
        i: 'warn',
        l: 'Нарушения',
        b: nf
    }, {
        k: 'tasks',
        i: 'task',
        l: 'Задачи',
        b: nt
    }];
    const T = {
        dash: ['Обзор защищённости', 'Устройства, КИИ, конфигурации и комплаенс'],
        'bp-list': ['Бизнес-процессы', 'Корневые процессы модели КИИ'],
        'bp-detail': ['Бизнес-процесс', 'ОКИИ, ИС и устройства процесса'],
        'ok-list': ['Объекты КИИ', 'Категории значимости и обоснование'],
        'ok-detail': ['Объект КИИ', 'Состав и размещения'],
        'is-list': ['Информационные системы', 'Логический слой над устройствами'],
        'is-detail': ['Информационная система', 'Устройства и нарушения'],
        assets: ['Устройства', 'Единый реестр узлов'],
        'asset-detail': ['Карточка устройства', 'Сводка, службы, связи'],
        networks: ['Сети', 'Сегменты и зоны безопасности'],
        'net-detail': ['Карточка сети', 'Хосты и шлюз'],
        netdevices: ['Сетевое оборудование', 'Точки контроля сегментов'],
        'dev-detail': ['Карточка устройства', 'Интерфейсы и сети'],
        services: ['Службы ОС', 'systemd и Windows SCM'],
        'svc-detail': ['Карточка службы', 'Конфигурация и нарушения'],
        orgs: ['Организации', 'Иерархия владения устройствами'],
        grps: ['Группы устройств', 'Логические объединения устройств'],
        collection: ['Сбор данных', 'Задания инвентаризации'],
        findings: ['Нарушения', 'Эвристики и комплаенс'],
        tasks: ['Задачи', 'Ремедиация и контроль'],
        admin: ['Администрирование', 'Веса и пороги оценки риска']
    };
    /* M12.1: заголовок каркаса для страницы устройства зависит от режима (правка/создание) */
    const t = S.page === 'asset-detail' && S.amode === 'new' ? ['Новое устройство', 'Создание записи реестра устройств'] : S.page === 'asset-detail' && S.amode === 'edit' ? ['Редактирование устройства', 'Схема полей, read-only по источнику данных'] : (T[S.page] || ['', '']);
    $('#app').innerHTML = '<div class="shell"><header class="head">' + B({
        act: 'nav',
        i: S.nav ? 'x' : 'menu',
        tip: S.nav ? 'Закрыть меню' : 'Открыть меню',
        v: 'gh',
        sz: 'sm'
    }) + (S.page.endsWith('-detail') ? B({
        act: 'back',
        i: 'back',
        tip: 'Назад к списку',
        v: 'gh',
        sz: 'sm'
    }) : '') + '<div class="mark">' + ic('shield', 16) + '</div><div><div class="ht">' + H(t[0]) + '</div><div class="hs">' + H(t[1]) + '</div></div><div class="sp"></div><div class="gs"><i>' + ic('search', 14) + '</i><input id="gq" placeholder="Поиск: устройство, служба, CVE…" value="' + H(S.gq) + '" autocomplete="off" aria-label="Глобальный поиск"/>' + (S.res && S.gq ? search() : '') + '</div><div class="live"><span class="dot' + (run ? '' : ' off') + '"></span>' + (run ? run + ' задание' : 'Канал активен') + '</div><div class="ibgrp">' + B({
        act: 'notif',
        i: 'bell',
        tip: 'Лента событий' + (S.ev.length - S.seen > 0 ? ' (' + Math.min(99, S.ev.length - S.seen) + ' новых)' : ''),
        v: 'gh',
        sz: 'sm'
    }) + B({
        act: 'export',
        i: 'dl',
        tip: 'Экспорт снимка JSON',
        v: 'gh',
        sz: 'sm'
    }) + '<div class="admin-nav">' + '<button type="button" class="admin-user-btn' + (S.anav ? ' on' : '') + '" data-act="anav-tog"'
        + ' aria-haspopup="listbox" aria-expanded="' + (S.anav ? 'true' : 'false') + '" data-tip="Администрирование' + (S.anav ? ' — список разделов' : '') + '">'
        + ic('user', 15) + '<span class="admin-user-name">УЗ ' + H(adminUserName()) + '</span>'
        + ic('chev', 13) + '</button>'
        + (S.anav ? adminNavListHTML() : '') + '</div>' + '</div></header><div class="body"><aside class="side' + (S.nav ? ' open' : '') + '"><div class="brand"><div class="mark">' + ic('shield', 16) + '</div><div><b>Efros AM</b><span>DS v2.1</span></div></div><nav class="nav" aria-label="Основная навигация">' + nav.map(n => n.g ? '<div class="ng">' + H(n.g) + '</div>' : '<div class="ni' + (S.page === n.k ? ' on' : '') + '" data-act="page" data-id="' + n.k + '" role="button" tabindex="0"><i>' + ic(n.i, 15) + '</i><span>' + H(n.l) + '</span>' + (n.b ? '<em>' + n.b + '</em>' : '') + '</div>').join('') + '</nav><div class="sf"><div style="display:flex;align-items:center;gap:6px;margin-bottom:4px"><span class="dot"></span>SSoT · реестр устройств</div><div class="mono" style="font-size:11px">БП → ОКИИ → ИС → Устройство → Сеть</div></div></aside>' + (S.nav ? '<div class="scrim" data-act="nav" style="z-index:70"></div>' : '') + '<main class="main"><div class="page" id="page">' + page() + '</div></main></div></div>';
    layers();
    a11y($('#app'))
}
function a11y(root) {
    if (!root)
        return;
    root.querySelectorAll('[data-act],[data-nav]').forEach(e => {
        if (['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A'].includes(e.tagName))
            return;
        if (!e.hasAttribute('tabindex'))
            e.setAttribute('tabindex', '0');
        if (!e.hasAttribute('role'))
            e.setAttribute('role', 'button')
    }
    )
}
function search() {
    const q = S.gq.toLowerCase();
    const a = S.assets.filter(x => x.host.includes(q) || x.ip.includes(q)).slice(0, 4)
      , s = S.svc.filter(x => x.n.toLowerCase().includes(q) || x.bin.toLowerCase().includes(q)).slice(0, 5)
      , w = uniq(S.sw.filter(x => x.cve && x.cve.toLowerCase().includes(q)).map(x => x.cve)).slice(0, 3)
      , o = OKS.filter(x => x.n.toLowerCase().includes(q)).slice(0, 3);
    if (!a.length && !s.length && !w.length && !o.length)
        return '<div class="sres">' + empty('Ничего не найдено') + '</div>';
    let h = '<div class="sres">';
    if (o.length)
        h += '<b>Объекты КИИ</b>' + o.map(x => '<a data-act="open-ok" data-id="' + x.id + '">' + ic('shield', 13) + H(x.n) + '</a>').join('');
    if (a.length)
        h += '<b>Устройства</b>' + a.map(x => '<a data-act="open-asset" data-id="' + x.id + '">' + ic('server', 13) + '<span class="mono">' + H(x.host) + '</span><span class="dim mono" style="margin-left:auto;font-size:11px">' + H(x.ip) + '</span></a>').join('');
    if (s.length)
        h += '<b>Службы</b>' + s.map(x => '<a data-act="open-svc" data-id="' + x.id + '">' + ic(x.os === 'linux' ? 'term' : 'win', 13) + '<span class="mono">' + H(x.n) + '</span></a>').join('');
    if (w.length)
        h += '<b>Уязвимости</b>' + w.map(c => '<a data-act="open-cve" data-id="' + c + '">' + ic('bug', 13) + '<span class="mono">' + H(c) + '</span></a>').join('');
    return h + '</div>'
}
function page() {
    switch (S.page) {
    case 'dash':
        return pDash();
    case 'bp-list':
        return pBps();
    case 'bp-detail':
        return pBp();
    case 'ok-list':
        return pOks();
    case 'ok-detail':
        return pOk();
    case 'is-list':
        return pIss();
    case 'is-detail':
        return pIs();
    case 'assets':
        return pAssets();
    case 'asset-detail':
        return pDevPage();
    case 'networks':
        return pNets();
    case 'net-detail':
        return pNet();
    case 'netdevices':
        return pDevs();
    case 'dev-detail':
        return pDev();
    case 'services':
        return pSvcs();
    case 'svc-detail':
        return pSvc();
    case 'findings':
        return pFind();
    case 'tasks':
        return pTasks();
    case 'collection':
        return pColl();
    case 'orgs':
        return pOrgs();
    case 'grps':
        return pGrps()
    case 'admin':
        return pAdmin()
    }
    return ''
}
function main() {
    const ae = document.activeElement
      , id = ae && ae.id
      , ss = ae && ae.selectionStart
      , p = $('#page');
    if (!p)
        return;
    p.innerHTML = page();
    a11y(p);
    if (id) {
        const e = document.getElementById(id);
        if (e) {
            e.focus();
            try {
                if (ss != null && e.setSelectionRange)
                    e.setSelectionRange(ss, ss)
            } catch (x) {}
        }
    }
}
function layers() {
    let h = '';
    closeRel();
    if (S.modal)
        h += '<div class="scrim" data-act="mclose" style="z-index:85"></div><div class="mw">' + modal() + '</div>';
    if (S.notif)
        h += '<div class="scrim" data-act="notif" style="background:transparent"></div><div class="pnl" style="position:fixed;top:66px;right:14px;width:min(390px,calc(100vw - 28px));z-index:82;margin:0"><div class="pnl-h">' + ic('bell', 14) + '<h3>Лента событий</h3><div class="sp"></div>' + B({
            act: 'evclear',
            i: 'trash',
            tip: 'Очистить ленту',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'notif',
            i: 'x',
            tip: 'Закрыть ленту',
            v: 'gh',
            sz: 'sm'
        }) + '</div><div class="pnl-b t"><div class="feed">' + (S.ev.length ? S.ev.slice(0, 40).map(evr).join('') : empty('Событий нет')) + '</div></div></div>';
    /* M12.25: модалки вкладки «Сбор данных» карточки (colModalHTML — js/views/card-tabs.js):
       настройка подключения (S.connModal) и выбор протокола (S.protoPicker) */
    if (typeof colModalHTML === 'function' && (S.connModal || S.protoPicker))
        h += colModalHTML(A(S.pid) ? cardCtx(A(S.pid)) : null);
    $('#lay').innerHTML = h;
    a11y($('#lay'))
}
