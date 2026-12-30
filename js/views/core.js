/* ===== Efros AM · views: ядро расчётов =====
   Производные хелперы (devOfNet, ifOf, fOf), движок проверок calc(),
   шкала риска (rc, zc) и журнал событий ev().
   Зависимости: constants.js, utils.js, data/rules.js, data/seed.js, state.js. */

const devOfNet = n => {
    const x = NT(n);
    return x ? DV(x.gw) : null
}
  , ifOf = (d, n) => {
    const x = DV(d);
    return x ? x.if.find(i => {
        const y = NETS.find(z => z.cidr === i.cidr);
        return y && y.id === n
    }
    ) : null
}
;
const fOf = hs => {
    const ids = hs.map(h => h.id);
    return openF().filter(f => ids.includes(f.a))
}
;
function calc() {
    S.find = [];
    S.chk = [];
    S.svc.forEach(s => {
        s.hits = [];
        RULES.forEach(r => {
            if (r.os && r.os !== s.os)
                return;
            if (S.wl[s.id] && ['SEC-005', 'SEC-008', 'SEC-010'].includes(r.id))
                return;
            let hit = false;
            try {
                hit = !!r.t(s)
            } catch (e) {}
            if (!hit)
                return;
            const k = s.id + '|' + r.id
              , f = {
                id: k,
                svc: s.id,
                a: s.a,
                rule: r.id,
                n: r.n,
                sev: r.sev,
                mit: r.mit,
                cmp: r.cmp,
                exp: r.e,
                val: r.v(s),
                os: s.os,
                acc: !!S.acc[k],
                exc: !!S.exc[s.id]
            };
            s.hits.push(f);
            S.find.push(f)
        }
        );
        const a = A(s.a)
          , w = s.sw ? S.sw.find(x => x.id === s.sw) : null;
        let risk = 0;
        s.hits.forEach(f => {
            if (!f.acc && !f.exc)
                risk += SEV[f.sev].w * 7
        }
        );
        if (w && w.cve) {
            const ex = s.ports.length > 0 && s.st === 'running';
            risk = Math.max(risk, Math.round(w.cvss * 4.2 * (.55 + (a ? CRIT[a.crit].w : .5) * .45) + w.epss * 22 + (ex ? 12 : 0)));
            s.cveR = {
                cve: w.cve,
                cvss: w.cvss,
                epss: w.epss,
                ex: ex,
                sw: w.n + ' ' + w.v
            }
        } else
            s.cveR = null;
        s.risk = clamp(Math.round(risk), 0, 100);
        CMPS.forEach(c => {
            const rl = s.hits.filter(f => c.r.includes(f.rule));
            if ((c.id === 'CMP-06' && s.os === 'windows') || (c.id === 'CMP-04' && s.os === 'linux'))
                return;
            if (c.id === 'CMP-06' && !s.app)
                return;
            const bad = rl.filter(f => !f.acc && !f.exc);
            S.chk.push({
                id: s.id + '|' + c.id,
                svc: s.id,
                a: s.a,
                cmp: c.id,
                n: c.n,
                norm: c.norm,
                os: s.os,
                res: bad.length ? 'fail' : rl.length ? 'acc' : 'pass',
                val: bad.length ? bad.map(f => f.val).join('; ') : 'соответствует'
            })
        }
        )
    }
    )
}
const rc = v => v >= 75 ? CH.bad : v >= 45 ? CH.warn : v >= 20 ? CH.info : CH.ok;
/* Цвет зоны по справочнику ZONES (M8.1); неизвестное значение — приглушённый */
const zc = z => {
    const x = zoneOf(z);
    return x ? x.c : C.dim
};
function ev(k, l, t) {
    S.ev.unshift({
        id: uid('E'),
        ts: now(),
        k: k,
        l: l,
        t: t
    });
    S.ev = S.ev.slice(0, 80)
}
