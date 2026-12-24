/* ===== Efros AM · views: дашборд =====
   pDash() — KPI, топ рисков, профили проверок. */

function pDash() {
    const of = openF()
      , crit = of.filter(f => f.sev === 'critical').length
      , run = S.svc.filter(s => s.st === 'running').length
      , noE = S.assets.filter(a => !a.edr).length;
    const fail = S.chk.filter(c => c.res === 'fail').length
      , pass = S.chk.filter(c => c.res === 'pass').length;
    const k = [{
        l: 'Модель КИИ',
        v: BPS.length + ' / ' + OKS.length + ' / ' + ISS.length,
        d: 'БП · ОКИИ · ИС',
        c: CH.pur,
        i: 'bp',
        g: 'bp-list'
    }, {
        l: 'Устройства',
        v: S.assets.length,
        d: noE + ' без EDR',
        c: CH.cyan,
        i: 'server',
        g: 'assets'
    }, {
        l: 'Сети / Устройства',
        v: NETS.length + ' / ' + DEVS.length,
        d: DEVS.reduce( (s, d) => s + d.if.length, 0) + ' интерфейсов',
        c: CH.info,
        i: 'net',
        g: 'networks'
    }, {
        l: 'Службы ОС',
        v: S.svc.length,
        d: run + ' запущено',
        c: CH.ind,
        i: 'layers',
        g: 'services'
    }, {
        l: 'Нарушения',
        v: of.length,
        d: crit + ' критических',
        c: CH.bad,
        i: 'warn',
        g: 'findings'
    }];
    const top = S.svc.slice().sort( (a, b) => b.risk - a.risk).slice(0, 7);
    const roll = CMPS.map(c => {
        const all = S.chk.filter(x => x.cmp === c.id)
          , bad = all.filter(x => x.res === 'fail').length;
        return {
            c: c,
            t: all.length,
            bad: bad,
            p: all.length ? Math.round((all.length - bad) / all.length * 100) : 100
        }
    }
    );
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('grid', 20) + 'Обзор защищённости</h1><p>Модель КИИ, инфраструктура и комплаенс в едином представлении. Все действия — иконочные, подпись по наведению.</p></div><div class="sp"></div><div class="ibgrp">' + B({
        act: 'page',
        id: 'collection',
        i: 'radar',
        tip: 'Открыть сбор данных',
        v: 'gh'
    }) + B({
        act: 'page',
        id: 'findings',
        i: 'shield',
        tip: 'Перейти к нарушениям',
        v: 'pri'
    }) + '</div></div>' + '<div class="grid kpis" style="margin-bottom:12px">' + k.map(x => '<div class="kpi" data-act="page" data-id="' + x.g + '" role="button" tabindex="0" style="cursor:pointer"><div class="kl"><span style="color:' + x.c + '">' + ic(x.i, 12) + '</span>' + H(x.l) + '</div><div class="kv" style="color:' + x.c + '">' + x.v + '</div><div class="kd">' + H(x.d) + '</div></div>').join('') + '</div>' + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(310px,1fr))"><div class="pnl"><div class="pnl-h">' + ic('fire', 14) + '<h3>Нарушения по критичности</h3></div><div class="pnl-b">' + stack(['critical', 'high', 'medium', 'low'].map(x => ({
        n: SEV[x].l,
        v: of.filter(f => f.sev === x).length,
        c: SEV[x].ch
    }))) + '<div class="sect" style="margin-bottom:6px">Службы по платформе</div>' + stack([{
        n: 'Linux · systemd',
        v: S.svc.filter(s => s.os === 'linux').length,
        c: CH.ok
    }, {
        n: 'Windows · SCM',
        v: S.svc.filter(s => s.os === 'windows').length,
        c: CH.cyan
    }]) + '</div></div>' + '<div class="pnl"><div class="pnl-h">' + ic('check', 14) + '<h3>Соответствие профилям</h3></div><div class="pnl-b">' + donut([{
        n: 'Соответствует',
        v: pass,
        c: CH.ok
    }, {
        n: 'Нарушено',
        v: fail,
        c: CH.bad
    }, {
        n: 'Риск принят',
        v: S.chk.filter(c => c.res === 'acc').length,
        c: CH.pur
    }], String(pass + fail), 'ПРОВЕРОК') + '</div></div>' + '<div class="pnl"><div class="pnl-h">' + ic('hist', 14) + '<h3>Лента событий</h3></div><div class="pnl-b t"><div class="feed">' + (S.ev.length ? S.ev.slice(0, 18).map(evr).join('') : empty('Событий нет')) + '</div></div></div></div>' + '<div class="grid" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)"><div class="pnl"><div class="pnl-h">' + ic('layers', 14) + '<h3>Службы с наибольшим риском</h3><div class="sp"></div>' + B({
        act: 'page',
        id: 'services',
        i: 'arrow',
        tip: 'Показать все службы',
        v: 'gh',
        sz: 'sm'
    }) + '</div><div class="pnl-b t">' + tbl([{
        l: 'Risk',
        w: 52
    }, {
        l: 'Служба'
    }, {
        l: 'Устройство'
    }, {
        l: 'ОКИИ / БП'
    }, {
        l: 'Наруш.',
        w: 84
    }, {
        l: '',
        w: 40
    }], top.map(s => {
        const a = A(s.a)
          , h = s.hits.filter(x => !x.acc && !x.exc);
        return tr('open-svc', s.id, [ring(s.risk, 32), '<div class="tn mono">' + H(s.n) + '</div><div class="ts">' + osb(s.os) + ' ' + H(s.d) + '</div>', a ? LK('asset', a.id, a.host.split('.')[0]) : '—', a ? '<div class="lf">' + LK('ok', a.ok, OK(a.ok).n.replace('ОКИИ ', '')) + LK('bp', a.bp, BP(a.bp).n) + '</div>' : '—', h.length ? chip(SEV[h[0].sev].c, h.length + ' шт.', 'warn') : '<span class="dim">—</span>', B({
            act: 'open-svc',
            id: s.id,
            i: 'eye',
            tip: 'Открыть карточку службы',
            v: 'gh',
            sz: 'sm'
        })])
    }
    )) + '</div></div>' + '<div class="pnl"><div class="pnl-h">' + ic('shield', 14) + '<h3>Профили проверок</h3></div><div class="pnl-b">' + bars(roll.map(r => [r.c.id, r.p, r.p >= 90 ? CH.ok : r.p >= 60 ? CH.warn : CH.bad])) + '<div style="margin-top:12px">' + roll.map(r => '<div style="font-size:11px;color:var(--label);margin-bottom:4px"><span class="mono" style="color:var(--link)">' + r.c.id + '</span> · ' + H(r.c.n) + ' · ' + r.bad + ' наруш. из ' + r.t + '</div>').join('') + '</div></div></div></div>'
}
