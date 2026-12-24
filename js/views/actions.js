/* ===== Efros AM · views: действия над записями реестра =====
   Выбор selT, принятие риска accept, исключения excl/wl,
   задачи mkTasks/verify и удаление записей delRec. */

function selT(id) {
    const i = S.sel.indexOf(id);
    i >= 0 ? S.sel.splice(i, 1) : S.sel.push(id);
    main()
}
function accept(ids, reason, days, ap) {
    snap();
    ids.forEach(i => S.acc[i] = {
        reason: reason,
        days: days,
        ap: ap,
        at: now()
    });
    calc();
    save();
    ev('risk', 'w', 'Принят риск по <b>' + ids.length + '</b> нарушениям');
    toast('Риск принят', ids.length + ' нарушений скрыты из активных отчётов', 's', true);
    S.modal = null;
    render()
}
function excl(ids, on) {
    snap();
    ids.forEach(i => on ? S.exc[i] = true : delete S.exc[i]);
    calc();
    save();
    toast(on ? 'Службы исключены' : 'Службы возвращены', ids.length + ' записей', 's', true);
    render()
}
function wl(ids, on) {
    snap();
    ids.forEach(i => on ? S.wl[i] = true : delete S.wl[i]);
    calc();
    save();
    toast(on ? 'Добавлено в whitelist' : 'Удалено из whitelist', ids.length + ' служб', 's', true);
    render()
}
function mkTasks(ids, title, asg, sla, cm) {
    snap();
    let n = 0;
    ids.forEach(id => {
        const f = S.find.find(x => x.id === id);
        if (!f)
            return;
        const s = SV(f.svc)
          , a = A(f.a);
        if (S.tasks.some(t => t.svc === f.svc && t.rule === f.rule && t.st !== 'closed'))
            return;
        S.tasks.unshift({
            id: uid('T-'),
            svc: f.svc,
            rule: f.rule,
            title: title || f.n + ' · ' + (s ? s.n : ''),
            asg: asg || (a ? a.own : 'Служба ИБ'),
            sla: sla,
            st: 'open',
            created: now(),
            cm: cm
        });
        n++
    }
    );
    calc();
    save();
    ev('task', 's', 'Создано задач: <b>' + n + '</b>');
    toast('Задачи созданы', n + ' задач с SLA ' + sla + ' дн.', 's', true);
    S.modal = null;
    S.page = 'tasks';
    render()
}
function verify(id) {
    const t = S.tasks.find(x => x.id === id);
    if (!t)
        return;
    snap();
    const s = SV(t.svc);
    if (s) {
        if (t.rule === 'SEC-001')
            s.bin = '"' + s.bin + '"';
        if (t.rule === 'SEC-002')
            s.sddl = 'D:(A;;CCLCSWRPWPDTLOCRRC;;;SY)(A;;CCLCSWLOCRRC;;;BA)';
        if (t.rule === 'SEC-003') {
            s.bin = s.os === 'windows' ? 'C:\\Windows\\System32\\svchost.exe' : '/usr/local/sbin/' + s.n.replace(/\.service$/, '');
            s.dll = null
        }
        if (t.rule === 'SEC-004') {
            s.st = 'running';
            s.au = s.os === 'windows' ? 'automatic' : 'enabled'
        }
        if (t.rule === 'SEC-005')
            s.ac = s.os === 'windows' ? 'CORP\\svc-sql' : 'svc-' + s.n.replace(/\.service$/, '').slice(0, 8);
        if (t.rule === 'SEC-006' || t.rule === 'SEC-010') {
            s.st = 'stopped';
            s.au = 'disabled'
        }
        if (t.rule === 'SEC-007')
            s.fail = 'restart 60s';
        if (t.rule === 'SEC-008') {
            s.nnp = 'yes';
            s.prot = 'full';
            s.ptmp = 'yes'
        }
        s.seen = now()
    }
    t.st = 'closed';
    t.closed = now();
    calc();
    save();
    if (S.find.some(f => f.svc === t.svc && f.rule === t.rule && !f.acc && !f.exc)) {
        t.st = 'progress';
        toast('Верификация не пройдена', 'Нарушение сохраняется. Задача переоткрыта.', 'd', true)
    } else {
        ev('task', 's', 'Задача <b>' + t.id + '</b> закрыта');
        toast('Устранение подтверждено', 'Повторная проверка прошла успешно', 's', true)
    }
    render()
}
function delRec(m) {
    snap();
    if (m.kind === 'asset') {
        S.svc = S.svc.filter(s => s.a !== m.id);
        S.sw = S.sw.filter(w => w.a !== m.id);
        S.assets = S.assets.filter(a => a.id !== m.id);
        if (S.page === 'asset-detail') {
            S.page = 'assets';
            S.pid = null
        }
    } else if (m.kind === 'svc') {
        S.svc = S.svc.filter(s => s.id !== m.id);
        if (S.page === 'svc-detail') {
            S.page = 'services';
            S.pid = null
        }
    } else if (m.kind === 'bulk') {
        S.svc = S.svc.filter(s => !m.ids.includes(s.id));
        S.sel = []
    } else if (m.kind === 'task') {
        S.tasks = S.tasks.filter(x => x.id !== m.id)
    } else if (m.kind === 'org') {
        const o = ORG(m.id);
        if (o)
            S.orgs.forEach(x => {
                if (x.p === m.id)
                    x.p = o.p || null
            }
            );
        S.assets.forEach(a => {
            if (a.org === m.id)
                a.org = null;
            if (a.ou === m.id)
                a.ou = null
        }
        );
        S.orgs = S.orgs.filter(x => x.id !== m.id)
    } else if (m.kind === 'grp') {
        S.assets.forEach(a => {
            if (a.groups)
                a.groups = a.groups.filter(g => g !== m.id)
        }
        );
        S.grps = S.grps.filter(x => x.id !== m.id)
    }
    calc();
    save();
    S.modal = null;
    render();
    toast('Удалено', 'Записи удалены из реестра', 'd', true)
}
