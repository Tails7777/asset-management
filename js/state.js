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
                    assets: AST.map(x => ({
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
                            /* миграция: активы прежних версий без подтипа — вывод из имени узла и версии ОС */
                            S.assets.forEach(a => {
                                if (!a.sub)
                                    a.sub = subOf(a)
                            }
                            )
                        }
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
                  , DV = id => DEVS.find(x => x.id === id);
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
