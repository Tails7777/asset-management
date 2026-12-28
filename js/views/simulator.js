/* ===== Efros AM · views: сбор данных и симулятор =====
   Страница pColl, пулы служб (LPOOL, WPOOL), задания (startJob, finishJob) и тик tick(). */

function pColl() {
    const m = S.sim
      , run = S.jobs.filter(j => j.st === 'running');
    const ctl = (l, v) => '<div class="clb">' + l + '<b>' + v + '</b></div>'
      , rng = (id, a, b, s, v) => '<input type="range" id="' + id + '" min="' + a + '" max="' + b + '" step="' + s + '" value="' + v + '" aria-label="' + id + '" data-tip="' + id + '">';
    const sw = (id, on, l) => '<div class="sw' + (on ? ' on' : '') + '" data-act="sim-sw" data-id="' + id + '" role="switch" tabindex="0" aria-checked="' + on + '"><div class="swt"></div><span>' + H(l) + '</span></div>';
    const st = (id, v) => '<div class="step">' + B({
        act: 'sim-step',
        id: id,
        val: '-1',
        i: 'minus',
        tip: 'Уменьшить',
        v: 'gh',
        sz: 'xs'
    }) + '<b>' + v + '</b>' + B({
        act: 'sim-step',
        id: id,
        val: '1',
        i: 'plus',
        tip: 'Увеличить',
        v: 'gh',
        sz: 'xs'
    }) + '</div>';
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('radar', 20) + 'Сбор данных</h1><p>Одна сессия — весь пакет атрибутов. Rate-лимиты и окна сканирования защищают инфраструктуру от перегрузки.</p></div><div class="sp"></div>' + B({
        act: 'job-run',
        i: 'play',
        tip: 'Запустить задание сбора',
        v: 'pri',
        dis: run.length >= 4
    }) + '</div>' + '<div class="grid" style="grid-template-columns:minmax(0,1fr) 316px;align-items:start"><div><div class="al i">' + ic('term', 16) + '<div><b>Методы сбора</b>Linux: systemctl list-units / show, ss -tulpnH → PID → unit. Windows: Win32_Service, sc qc / sdshow / qfailure, ServiceDll из реестра.</div></div>' + (S.jobs.length ? S.jobs.map(j => {
        const col = j.st === 'running' ? CH.info : j.st === 'done' ? CH.ok : j.st === 'partial' ? CH.warn : CH.bad;
        return '<div class="job">' + (j.st === 'running' ? '<div class="scan"></div>' : '') + '<div style="display:flex;align-items:center;gap:9px;margin-bottom:8px;flex-wrap:wrap"><span style="color:' + col + '">' + ic(j.st === 'running' ? 'refresh' : 'radar', 14) + '</span><b class="mono" style="font-size:12px">' + H(j.id) + '</b>' + chip(j.st === 'running' ? C.info : j.st === 'done' ? C.ok : j.st === 'partial' ? C.warn : C.bad, j.st === 'running' ? 'Выполняется' : j.st === 'done' ? 'Завершено' : j.st === 'partial' ? 'Частично' : 'Сбой') + chip(SRC[j.tr].c, SRC[j.tr].l) + '<span class="dim">' + j.hosts + ' узлов · ' + H(j.os) + '</span><div class="sp"></div><span class="mono" style="font-size:12px;color:' + col + '">' + Math.round(j.p) + '%</span></div><div class="prog"><i style="width:' + j.p + '%;background:' + col + '"></i></div><div class="dim" style="display:flex;gap:13px;margin-top:7px;font-size:11px;flex-wrap:wrap"><span>' + H(j.phase) + '</span><span>Задержка: ' + j.delay + ' мс</span><span>Параллельно: ' + j.par + '</span><span>Таймаут: ' + j.tmo + ' с</span>' + (j.delta ? '<span style="color:var(--ok)">delta-сбор</span>' : '') + (j.found ? '<span style="color:var(--ok)">+' + j.found + ' служб</span>' : '') + (j.failed ? '<span style="color:var(--bad)">' + j.failed + ' узлов не отвечают</span>' : '') + '</div></div>'
    }
    ).join('') : '<div class="pnl"><div class="pnl-b">' + empty('Заданий нет', 'Настройте параметры справа и запустите инвентаризацию') + '</div></div>') + '<div class="pnl"><div class="pnl-h">' + ic('server', 14) + '<h3>Актуальность данных по узлам</h3></div><div class="pnl-b t">' + tbl([{
        l: 'Устройство'
    }, {
        l: 'Транспорт',
        w: 122
    }, {
        l: 'Служб',
        w: 76
    }, {
        l: 'Данные',
        w: 110
    }, {
        l: 'Статус',
        w: 124
    }, {
        l: '',
        w: 44
    }], S.assets.map(a => {
        const h = (Date.now() - new Date(a.seen)) / 36e5
          , s = h < 24 ? {
            c: C.ok,
            l: 'Актуальны'
        } : h < 72 ? {
            c: C.warn,
            l: 'Устаревают'
        } : {
            c: C.bad,
            l: 'Устарели'
        };
        return tr('open-asset', a.id, [LK('asset', a.id, a.host, ''), chip(SRC[a.src].c, SRC[a.src].l), '<span class="mono">' + S.svc.filter(s => s.a === a.id).length + '</span>', rel(a.seen) + ' назад', chip(s.c, s.l), B({
            act: 'job-one',
            id: a.id,
            i: 'refresh',
            tip: 'Собрать данные узла',
            v: 'gh',
            sz: 'sm'
        })])
    }
    )) + '</div></div></div>' + '<div class="pnl sim"><div class="pnl-h"><span style="color:var(--indigo)">' + ic('gear', 14) + '</span><h3>Параметры сбора</h3><div class="sp"></div><span class="chip" style="color:var(--purple);border-color:rgba(139,92,246,.34);background:rgba(139,92,246,.13)">live</span></div><div class="pnl-b" style="max-height:calc(100vh - 180px);overflow-y:auto">' + '<div class="ctl">' + ctl(ic('zap', 12) + ' Скорость', '×' + m.speed.toFixed(2)) + rng('sim-speed', .25, 4, .25, m.speed) + '</div>' + '<div class="ctl">' + ctl(ic('server', 12) + ' Узлов в задании', m.hosts) + rng('sim-hosts', 1, 8, 1, m.hosts) + '</div>' + '<div class="ctl">' + ctl(ic('layers', 12) + ' Служб на узел', m.density) + rng('sim-density', 4, 24, 1, m.density) + '</div>' + '<div class="ctl">' + ctl(ic('clock', 12) + ' Задержка между узлами', m.delay + ' мс') + rng('sim-delay', 0, 2000, 50, m.delay) + '</div>' + '<div class="ctl">' + ctl(ic('branch', 12) + ' Параллельных узлов', '') + st('sim-par', m.par) + '</div>' + '<div class="ctl">' + ctl(ic('clock', 12) + ' Таймаут сессии', '') + st('sim-tmo', m.tmo + ' с') + '</div>' + '<div class="ctl">' + ctl(ic('warn', 12) + ' Доля нарушений', m.viol + '%') + rng('sim-viol', 0, 100, 5, m.viol) + '</div>' + '<div class="ctl"><div class="cl">' + ic('term', 12) + ' Платформа</div><select class="inp" id="sim-os" style="width:100%">' + opt('both', 'Linux + Windows', m.os) + opt('linux', 'Только Linux', m.os) + opt('windows', 'Только Windows', m.os) + '</select></div>' + '<div class="ctl"><div class="cl">' + ic('link', 12) + ' Транспорт</div><select class="inp" id="sim-tr" style="width:100%">' + Object.keys(SRC).map(k => opt(k, SRC[k].l, m.tr)).join('') + '</select></div>' + '<div style="height:1px;background:var(--line);margin:12px 0"></div>' + sw('inject', m.inject, 'Инжект таймаута узла') + sw('delta', m.delta, 'Delta-сбор по хэшу конфигурации') + '<div class="ibgrp" style="margin-top:11px">' + B({
        act: 'sim-pause',
        i: m.paused ? 'play' : 'pause',
        tip: m.paused ? 'Продолжить сбор' : 'Приостановить сбор',
        v: m.paused ? 'pri' : 'gh',
        on: m.paused
    }) + B({
        act: 'sim-rnd',
        i: 'refresh',
        tip: 'Рандомизировать параметры',
        v: 'gh'
    }) + B({
        act: 'export',
        i: 'dl',
        tip: 'Экспорт снимка JSON',
        v: 'gh'
    }) + B({
        act: 'reset',
        i: 'trash',
        tip: 'Сбросить демо-данные',
        v: 'dgr'
    }) + '</div></div></div></div>'
}
const LPOOL = [['rsyslog.service', 'System Logging', 'root', '/usr/sbin/rsyslogd', []], ['chronyd.service', 'NTP client', 'chrony', '/usr/sbin/chronyd', [123]], ['filebeat.service', 'Log shipper', 'root', '/usr/share/filebeat/bin/filebeat', []], ['zabbix-agent2.service', 'Zabbix Agent 2', 'zabbix', '/usr/sbin/zabbix_agent2', [10050]], ['nginx.service', 'Web server', 'www-data', '/usr/sbin/nginx', [80]], ['docker.service', 'Container engine', 'root', '/usr/bin/dockerd', []], ['tmp-cleaner.service', 'Temp cleanup', 'root', '/tmp/cleaner.sh', []], ['auditd.service', 'Audit daemon', 'root', '/sbin/auditd', []], ['node_exporter.service', 'Metrics exporter', 'node_exporter', '/usr/local/bin/node_exporter', [9100]]];
const WPOOL = [['Wuauserv', 'Windows Update', 'LocalSystem', 'C:\\Windows\\System32\\svchost.exe', []], ['LanmanServer', 'Server', 'LocalSystem', 'C:\\Windows\\System32\\svchost.exe', [445]], ['W32Time', 'Windows Time', 'LOCAL SERVICE', 'C:\\Windows\\System32\\svchost.exe', [123]], ['WinRM', 'Remote Management', 'NETWORK SERVICE', 'C:\\Windows\\System32\\svchost.exe', [5985]], ['ZabbixAgent', 'Zabbix Agent', 'LocalSystem', 'C:\\Program Files\\Zabbix Agent\\zabbix_agentd.exe', [10050]], ['SyncHelper', 'File Sync Helper', 'LocalSystem', 'C:\\Users\\Public\\synchelper.exe', []], ['OldAppSvc', 'Legacy Application', 'LocalSystem', 'C:\\Program Files\\Old App\\old app svc.exe', []], ['EventLog', 'Windows Event Log', 'LOCAL SERVICE', 'C:\\Windows\\System32\\svchost.exe', []]];
/* Запуск задания сбора (M12.14b: src — транспорт из вкладки «Сбор данных» карточки;
   без src — источник записи узла / транспорт симулятора) */
function startJob(one, src) {
    const m = S.sim;
    let pool = one ? [A(one)].filter(Boolean) : S.assets.filter(a => m.os === 'both' || a.os === m.os).slice(0, m.hosts);
    if (!pool.length) {
        toast('Нет подходящих узлов', 'Измените платформу или число узлов', 'w');
        return
    }
    const j = {
        id: uid('J-'),
        st: 'running',
        p: 0,
        phase: 'Подключение к узлам',
        hosts: pool.length,
        targets: pool.map(a => a.id),
        tr: src && SRC[src] ? src : (one ? A(one).src : m.tr),
        os: one ? A(one).os : m.os,
        delay: m.delay,
        par: m.par,
        tmo: m.tmo,
        delta: m.delta,
        found: 0,
        failed: 0,
        density: m.density,
        viol: m.viol,
        inject: m.inject
    };
    S.jobs.unshift(j);
    S.jobs = S.jobs.slice(0, 8);
    ev('scan', 'i', 'Задание <b>' + j.id + '</b> запущено · ' + j.hosts + ' узлов');
    toast('Задание запущено', j.id + ' · ' + j.hosts + ' узлов', 's');
    S.page = 'collection';
    render()
}
function finishJob(j) {
    let add = 0
      , fail = 0;
    j.targets.forEach(id => {
        const a = A(id);
        if (!a)
            return;
        if (j.inject && Math.random() < .4) {
            fail++;
            ev('scan', 'd', 'Узел <b>' + H(a.host) + '</b>: таймаут');
            return
        }
        a.seen = now();
        a.src = j.tr;
        S.svc.filter(s => s.a === id).forEach(s => {
            s.seen = now();
            s.src = j.tr;
            s.conf = 'confirmed'
        }
        );
        const pool = a.os === 'linux' ? LPOOL : WPOOL
          , want = Math.max(1, Math.round(j.density / 3));
        for (let i = 0; i < want; i++) {
            const p = pool[Math.floor(Math.random() * pool.length)];
            if (S.svc.some(s => s.a === id && s.n === p[0]))
                continue;
            const bad = Math.random() * 100 < j.viol;
            const s = mk(id, a.os, p[0], p[1], 'running', bad && Math.random() < .3 ? (a.os === 'windows' ? 'disabled' : 'masked') : (a.os === 'windows' ? 'automatic' : 'enabled'), bad && Math.random() < .4 ? (a.os === 'windows' ? 'LocalSystem' : 'root') : p[2], bad && Math.random() < .35 ? (a.os === 'windows' ? 'C:\\Users\\Public\\' + p[0].toLowerCase() + '.exe' : '/tmp/' + p[0].replace(/\.service$/, '') + '.sh') : p[3], p[4], {
                app: true,
                src: j.tr,
                conf: j.tr === 'ssh' ? 'presumed' : 'confirmed',
                sddl: a.os === 'windows' && bad && Math.random() < .3 ? 'D:(A;;CCLCSWRPWPDTLOCRSDRCWDWO;;;AU)(A;;CCLCSWRPWPDTLOCRRC;;;SY)' : undefined
            });
            s.first = now();
            s.seen = now();
            S.svc.push(s);
            add++
        }
    }
    );
    j.found = add;
    j.failed = fail;
    j.p = 100;
    j.st = fail ? 'partial' : 'done';
    j.phase = fail ? 'Частичный сбор' : 'Завершено';
    calc();
    save();
    ev('scan', fail ? 'w' : 's', 'Задание <b>' + j.id + '</b> завершено: +' + add + ' служб');
    toast(fail ? 'Сбор завершён частично' : 'Сбор завершён', j.id + ': +' + add + ' служб', fail ? 'w' : 's');
    render()
}
function tick() {
    if (S.sim.paused)
        return;
    let ch = false
      , fin = false;
    S.jobs.forEach(j => {
        if (j.st !== 'running')
            return;
        ch = true;
        j.p = Math.min(100, j.p + (100 / (18 + j.hosts * 3)) * S.sim.speed);
        j.phase = j.p < 20 ? 'Подключение к узлам' : j.p < 48 ? 'Сбор конфигурации служб' : j.p < 72 ? 'Маппинг портов и процессов' : j.p < 92 ? 'Сопоставление с ПО' : 'Нормализация и дедупликация';
        if (j.p >= 100) {
            finishJob(j);
            fin = true
        }
    }
    );
    if (!ch || fin)
        return;
    const ae = document.activeElement;
    if (ae && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName))
        return;
    if (S.page === 'collection' || S.page === 'dash')
        main()
}
