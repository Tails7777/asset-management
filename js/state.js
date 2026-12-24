/* Состояние, localStorage, геттеры */
const DSIM = {
                    speed: 1,
                    hosts: 4,
                    density: 12,
                    delay: 400,
                    par: 2,
                    tmo: 180,
                    viol: 35,
                    os: 'both',
                    tr: 'ssh',
                    inject: false,
                    delta: true,
                    paused: false
                };
                const DNF = {
                    q: '',
                    z: 'ALL',
                    vlan: 'ALL'
                }
                  , DDF = {
                    q: '',
                    v: 'ALL',
                    mg: 'ALL'
                };
                /* Нормализация записи устройства: значения новых полей по умолчанию
                   (подразделение, группы, теги, КЦД, мультизначные IP/MAC/DNS, сбор данных) */
                function astNorm(a) {
                    const host = String(a.host || '')
                      , def = {
                        desc: '',
                        org: '',
                        ou: '',
                        role: '',
                        hostOwn: '',
                        strategic: false,
                        internet: false,
                        invno: '',
                        loc: '',
                        room: '',
                        contract: '',
                        suppEnd: '',
                        fqdn: host,
                        domain: host.indexOf('.') > -1 ? host.split('.').slice(1).join('.') : '',
                        account: '',
                        priv: '',
                        cport: '',
                        agent: '',
                        agentAt: '',
                        col: '',
                        wFrom: '00:00',
                        wTo: '06:00'
                    };
                    Object.keys(def).forEach(k => {
                        if (a[k] === undefined || a[k] === null)
                            a[k] = def[k]
                    }
                    );
                    if (a.ip === undefined || a.ip === null)
                        a.ip = '';
                    if (a.own === undefined || a.own === null)
                        a.own = 'Не назначен';
                    a.groups = Array.isArray(a.groups) ? a.groups.slice() : [];
                    a.tags = Array.isArray(a.tags) ? a.tags.slice() : [];
                    a.kcd = Object.assign({
                        cr: 'X',
                        ir: 'X',
                        ar: 'X'
                    }, a.kcd || {});
                    a.conn = Object.assign({
                        p: 'ssh',
                        port: 22,
                        acc: ''
                    }, a.conn || {});
                    const mv = v => (Array.isArray(v) ? v : []).map(x => typeof x === 'string' ? {
                        v: x,
                        s: 'manual'
                    } : {
                        v: x && x.v != null ? x.v : '',
                        s: x && x.s ? x.s : 'manual'
                    });
                    a.ips = mv(a.ips && a.ips.length ? a.ips : a.ip ? [{
                        v: a.ip,
                        s: 'manual'
                    }] : []);
                    a.macs = mv(a.macs);
                    a.dns = mv(a.dns);
                    if (!a.ip && a.ips.length)
                        a.ip = a.ips[0].v;
                    return a
                }
                let S = {
                    page: 'dash',
                    pid: null,
                    tab: '',
                    vm: {
                        assets: 'table',
                        networks: 'table',
                        netdevices: 'table',
                        services: 'table'
                    },
                    nf: {
                        ...DNF
                    },
                    df: {
                        ...DDF
                    },
                    sort: {
                        k: 'risk',
                        d: -1
                    },
                    sel: [],
                    tl: {},
                    tsel: {},
                    tsort: {},
                    assets: AST.map(x => astNorm({
                        ...x
                    })),
                    orgs: ORGS.map(x => ({
                        ...x
                    })),
                    grps: GRPS.map(x => ({
                        ...x
                    })),
                    svc: seedSvc(),
                    sw: SWS.map(x => ({
                        ...x
                    })),
                    find: [],
                    chk: [],
                    tasks: [],
                    acc: {},
                    exc: {},
                    wl: {},
                    modal: null,
                    rel: null,
                    ed: null,
                    mvi: {},
                    nav: false,
                    sim: {
                        ...DSIM
                    },
                    jobs: [],
                    ev: [],
                    ft: 'sec',
                    cf: {
                        cmp: 'ALL',
                        res: 'ALL',
                        os: 'ALL'
                    },
                    tf: 'ALL',
                    gq: '',
                    res: false,
                    notif: false,
                    seen: 0
                };
                let undo = null
                  , timer = null;
                const KEY = 'efros-am-ds21';
                function save() {
                    try {
                        localStorage.setItem(KEY, JSON.stringify({
                            tasks: S.tasks,
                            acc: S.acc,
                            exc: S.exc,
                            wl: S.wl,
                            assets: S.assets,
                            orgs: S.orgs,
                            grps: S.grps,
                            svc: S.svc,
                            tl: S.tl
                        }))
                    } catch (e) {}
                }
                function load() {
                    try {
                        const p = JSON.parse(localStorage.getItem(KEY) || 'null');
                        if (!p)
                            return;
                        ['tasks', 'acc', 'exc', 'wl'].forEach(k => {
                            if (p[k])
                                S[k] = p[k]
                        }
                        );
                        if (p.assets && p.assets.length) {
                            S.assets = p.assets;
                            /* миграция: устройства прежних версий без подтипа — вывод из имени узла и версии ОС */
                            S.assets.forEach(a => {
                                if (!a.sub)
                                    a.sub = subOf(a);
                                astNorm(a)
                            }
                            )
                        }
                        if (p.orgs && p.orgs.length)
                            S.orgs = p.orgs;
                        if (p.grps && p.grps.length)
                            S.grps = p.grps;
                        if (p.tl && typeof p.tl === 'object')
                            S.tl = p.tl;
                        /* миграция: прежние общие представления (объект фильтров) → теги списка services */
                        if (p.views && p.views.length) {
                            const st = tlState('services');
                            if (!st.views.length)
                                st.views = p.views.map(v => ({
                                    id: v.id,
                                    n: v.n,
                                    q: (v.f && v.f.q) || '',
                                    tags: tlTagsOfF(v.f),
                                    s: v.s || {
                                        k: 'risk',
                                        d: -1
                                    }
                                }))
                        }
                        if (p.svc && p.svc.length) {
                            S.svc = p.svc;
                            SID = Math.max.apply(null, S.svc.map(s => +String(s.id).slice(1) || 0))
                        }
                    } catch (e) {}
                }
                const A = id => S.assets.find(x => x.id === id)
                  , SV = id => S.svc.find(x => x.id === id)
                  , BP = id => BPS.find(x => x.id === id)
                  , OK = id => OKS.find(x => x.id === id)
                  , IS = id => ISS.find(x => x.id === id)
                  , NT = id => NETS.find(x => x.id === id)
                  , DV = id => DEVS.find(x => x.id === id)
                  , ORG = id => S.orgs.find(x => x.id === id)
                  , GRP = id => S.grps.find(x => x.id === id)
                  , COLN = id => COLS.find(x => x.id === id);
                const orgKids = id => S.orgs.filter(x => x.p === id)
                  , orgPath = o => {
                    const out = [];
                    let c = o;
                    while (c) {
                        out.unshift(c.n);
                        c = c.p ? ORG(c.p) : null
                    }
                    return out
                }
                  , hOfOrg = id => S.assets.filter(a => a.org === id || a.ou === id);
                const openF = () => S.find.filter(f => !f.acc && !f.exc);
                const isOfOk = o => ISS.filter(i => i.ok === o)
                  , okOfBp = b => OKS.filter(o => o.bp === b);
                const hOfIs = i => S.assets.filter(a => a.is === i)
                  , hOfOk = o => {
                    const x = isOfOk(o).map(i => i.id);
                    return S.assets.filter(a => x.includes(a.is))
                }
                ;
                const hOfBp = b => {
                    const o = okOfBp(b).map(x => x.id)
                      , i = ISS.filter(y => o.includes(y.ok)).map(y => y.id);
                    return S.assets.filter(a => i.includes(a.is))
                }
                ;
                const hOfNet = n => S.assets.filter(a => a.net === n)
                  , netsOfDev = d => {
                    const x = DV(d);
                    return x ? x.if.map(i => NETS.find(n => n.cidr === i.cidr)).filter(Boolean) : []
                }
                ;
