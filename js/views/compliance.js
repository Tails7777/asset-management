/* ===== Efros AM · views: нарушения и задачи =====
   Заголовок списка fHead, нарушения pFind, задачи pTasks. */

function fHead() {
    const of = openF();
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('shield', 20) + 'Нарушения</h1><p>ИБ-эвристики с привязкой к MITRE ATT&CK и проверки соответствия профилям ФСТЭК / CIS.</p></div><div class="sp"></div>' + chip(C.bad, of.filter(f => f.sev === 'critical').length + ' критических') + chip(C.orange, of.filter(f => f.sev === 'high').length + ' высоких') + '</div>' + '<div class="tabs" role="tablist"><button type="button" class="tab' + (S.ft === 'sec' ? ' on' : '') + '" data-act="ft" data-id="sec" role="tab">' + ic('shield', 12) + 'ИБ-эвристики<u>' + S.find.length + '</u></button><button type="button" class="tab' + (S.ft === 'cmp' ? ' on' : '') + '" data-act="ft" data-id="cmp" role="tab">' + ic('check', 12) + 'Комплаенс<u>' + S.chk.length + '</u></button></div>'
}
function pFind() {
    if (S.ft === 'cmp') {
        const cf = S.cf;
        let r = S.chk.slice();
        if (cf.cmp !== 'ALL')
            r = r.filter(c => c.cmp === cf.cmp);
        if (cf.res !== 'ALL')
            r = r.filter(c => c.res === cf.res);
        if (cf.os !== 'ALL')
            r = r.filter(c => c.os === cf.os);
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
        return fHead() + '<div class="pnl" style="margin-bottom:10px"><div class="fb"><select class="inp" id="ccmp" style="width:280px">' + opt('ALL', 'Все профили проверок', cf.cmp) + CMPS.map(c => opt(c.id, c.id + ' · ' + c.n, cf.cmp)).join('') + '</select><select class="inp" id="cres" style="width:174px">' + opt('ALL', 'Любой результат', cf.res) + Object.keys(R).map(k => opt(k, R[k].l, cf.res)).join('') + '</select><select class="inp" id="cos" style="width:140px">' + opt('ALL', 'Все платформы', cf.os) + opt('linux', 'Linux', cf.os) + opt('windows', 'Windows', cf.os) + '</select><span class="dim mono" style="font-size:11px;margin-left:auto">' + r.length + ' проверок</span></div></div>' + '<div class="pnl"><div class="pnl-b t">' + tbl([{
            l: 'Профиль',
            w: 88
        }, {
            l: 'Требование'
        }, {
            l: 'Устройство / служба',
            w: 170
        }, {
            l: 'Результат',
            w: 128
        }, {
            l: 'Фактически'
        }, {
            l: 'Норматив',
            w: 186
        }], r.slice(0, 300).map(c => {
            const s = SV(c.svc)
              , a = A(c.a);
            return tr('open-svc', c.svc, ['<span class="mono" style="font-size:11px;color:var(--link)">' + c.cmp + '</span>', H(c.n), (a ? LK('asset', a.id, a.host.split('.')[0]) : '—') + '<div class="ts mono">' + H(s ? s.n : '') + '</div>', chip(R[c.res].c, R[c.res].l), '<span class="mono" style="font-size:11.5px;color:' + (c.res === 'fail' ? 'var(--bad)' : 'var(--txt2)') + '">' + H(String(c.val).slice(0, 56)) + '</span>', '<span class="dim">' + H(c.norm) + '</span>'])
        }
        )) + '</div></div>'
    }
    const of = S.find.slice().sort( (a, b) => SEV[b.sev].w - SEV[a.sev].w || b.svc.localeCompare(a.svc));
    const g = RULES.map(r => {
        const all = of.filter(f => f.rule === r.id);
        return {
            r: r,
            all: all,
            open: all.filter(f => !f.acc && !f.exc)
        }
    }
    ).filter(x => x.all.length);
    return fHead() + '<div class="al i">' + ic('zap', 16) + '<div><b>Эвристики работают на собранных атрибутах</b>Каждое нарушение вычисляется из конфигурации службы. Принятие риска и whitelist меняют вердикт немедленно.</div></div>' + (g.length ? g.map(x => '<div class="pnl"><div class="pnl-h"><span style="color:' + SEV[x.r.sev].c + '">' + ic('warn', 14) + '</span><h3>' + H(x.r.n) + '</h3><span class="mono" style="font-size:11px;color:var(--label)">' + x.r.id + '</span>' + x.r.mit.map(m => chip(C.pur, m)).join('') + '<div class="sp"></div>' + chip(SEV[x.r.sev].c, SEV[x.r.sev].l) + chip(x.open.length ? C.bad : C.ok, x.open.length + ' открытых') + '</div><div class="pnl-b t">' + tbl([{
        l: 'Устройство',
        w: 170
    }, {
        l: 'Служба',
        w: 190
    }, {
        l: 'Фактическое значение'
    }, {
        l: 'Ожидаемое',
        w: 180
    }, {
        l: 'Статус',
        w: 140
    }, {
        l: '',
        w: 40
    }], x.all.map(f => {
        const s = SV(f.svc)
          , a = A(f.a);
        return tr('open-svc', f.svc, [a ? LK('asset', a.id, a.host.split('.')[0], '') : '—', '<span class="mono">' + H(s ? s.n : '') + '</span><div class="ts">' + (s ? osb(s.os) : '') + '</div>', '<span class="mono" style="font-size:11.5px;color:var(--warn)">' + H(String(f.val).slice(0, 68)) + '</span>', '<span class="mut">' + H(f.exp) + '</span>', f.exc ? chip(C.dim, 'Исключено') : f.acc ? chip(C.pur, 'Риск принят') : chip(C.bad, 'Открыто'), B({
            act: 'open-svc',
            id: f.svc,
            i: 'eye',
            tip: 'Открыть карточку службы',
            v: 'gh',
            sz: 'sm'
        })])
    }
    )) + '</div></div>').join('') : empty('Нарушений не обнаружено', 'Все службы соответствуют действующим профилям'))
}
function pTasks() {
    const T = {
        open: {
            c: C.ind,
            l: 'Открыта'
        },
        progress: {
            c: C.warn,
            l: 'В работе'
        },
        verify: {
            c: C.info,
            l: 'Верификация'
        },
        closed: {
            c: C.ok,
            l: 'Устранена'
        }
    };
    let r = S.tasks.slice();
    if (S.tf !== 'ALL')
        r = r.filter(t => t.st === S.tf);
    r.sort( (a, b) => new Date(b.created) - new Date(a.created));
    const over = S.tasks.filter(t => t.st !== 'closed' && t.sla < 0).length;
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('task', 20) + 'Задачи на устранение</h1><p>Замкнутый процесс: нарушение → задача → устранение → повторная проверка конфигурации.</p></div><div class="sp"></div>' + B({
        act: 'task-new',
        i: 'plus',
        tip: 'Создать задачу',
        v: 'pri',
        key: 'N'
    }) + '</div>' + '<div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">' + [['Всего задач', S.tasks.length, CH.ind], ['В работе', S.tasks.filter(t => t.st === 'progress').length, CH.warn], ['Просрочено', over, CH.bad], ['Устранено', S.tasks.filter(t => t.st === 'closed').length, CH.ok]].map(k => '<div class="kpi"><div class="kl">' + k[0] + '</div><div class="kv" style="color:' + k[2] + '">' + k[1] + '</div></div>').join('') + '</div>' + '<div class="tabs" role="tablist">' + ['ALL', 'open', 'progress', 'verify', 'closed'].map(k => '<button type="button" class="tab' + (S.tf === k ? ' on' : '') + '" data-act="tf" data-id="' + k + '" role="tab">' + (k === 'ALL' ? 'Все' : T[k].l) + '<u>' + (k === 'ALL' ? S.tasks.length : S.tasks.filter(t => t.st === k).length) + '</u></button>').join('') + '</div>' + (r.length ? '<div class="pnl"><div class="pnl-b t">' + tbl([{
        l: 'Задача',
        w: 96
    }, {
        l: 'Нарушение'
    }, {
        l: 'Устройство / служба',
        w: 176
    }, {
        l: 'Ответственный',
        w: 150
    }, {
        l: 'Статус',
        w: 120
    }, {
        l: 'SLA',
        w: 116
    }, {
        l: 'Действия',
        w: 150
    }], r.map(t => {
        const s = SV(t.svc)
          , a = s ? A(s.a) : null;
        return tr('', '', ['<span class="mono" style="font-size:11px;color:var(--link)">' + H(t.id) + '</span><div class="ts">' + dt(t.created) + '</div>', '<div class="tn">' + H(t.title) + '</div><div class="ts mono">' + H(t.rule || 'ручная задача') + '</div>', a ? LK('asset', a.id, a.host.split('.')[0], '') + '<div class="ts mono">' + H(s.n) + '</div>' : '—', H(t.asg), chip(T[t.st].c, T[t.st].l), t.st === 'closed' ? '<span class="dim">закрыта</span>' : t.sla < 0 ? chip(C.bad, 'просрочено ' + Math.abs(t.sla) + ' дн') : chip(C.ok, t.sla + ' дн'), '<div class="ibgrp">' + (t.st === 'open' ? B({
            act: 't-st',
            id: t.id,
            val: 'progress',
            i: 'play',
            tip: 'Взять в работу',
            v: 'gh',
            sz: 'sm'
        }) : '') + (t.st === 'progress' ? B({
            act: 't-st',
            id: t.id,
            val: 'verify',
            i: 'arrow',
            tip: 'Отправить на проверку',
            v: 'gh',
            sz: 'sm'
        }) : '') + (t.st === 'verify' ? B({
            act: 't-verify',
            id: t.id,
            i: 'check',
            tip: 'Верифицировать устранение',
            v: 'pri',
            sz: 'sm'
        }) : '') + (t.st !== 'closed' ? B({
            act: 't-del',
            id: t.id,
            i: 'trash',
            tip: 'Удалить задачу',
            v: 'gh',
            sz: 'sm'
        }) : '') + (s ? B({
            act: 'open-svc',
            id: s.id,
            i: 'eye',
            tip: 'Открыть карточку службы',
            v: 'gh',
            sz: 'sm'
        }) : '') + '</div>'])
    }
    )) + '</div></div>' : '<div class="pnl"><div class="pnl-b">' + empty('Задач пока нет', 'Создайте задачу из нарушения или массовым действием по службам') + '</div></div>')
}
