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
                const DF = {
                    q: '',
                    os: 'ALL',
                    st: 'ALL',
                    au: 'ALL',
                    ac: 'ALL',
                    f: 'ALL',
                    a: 'ALL',
                    src: 'ALL',
                    conf: 'ALL'
                };
                const DAF = {
                    q: '',
                    os: 'ALL',
                    crit: 'ALL',
                    edr: 'ALL',
                    net: 'ALL'
                }
                  , DNF = {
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
                        assets: 'cards',
                        networks: 'cards',
                        netdevices: 'cards',
                        services: 'table'
                    },
                    af: {
                        ...DAF
                    },
                    nf: {
                        ...DNF
                    },
                    df: {
                        ...DDF
                    },
                    f: {
                        ...DF
                    },
                    sort: {
                        k: 'risk',
                        d: -1
                    },
                    sel: [],
                    tl: {},
                    tsel: {},
                    tsort: {},
                    dens: 'normal',
                    views: [],
                    av: null,
                    addingView: false,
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
                            views: S.views,
                            assets: S.assets,
                            svc: S.svc,
                            tl: S.tl,
                            dens: S.dens
                        }))
                    } catch (e) {}
                }
                function load() {
                    try {
                        const p = JSON.parse(localStorage.getItem(KEY) || 'null');
                        if (!p)
                            return;
                        ['tasks', 'acc', 'exc', 'wl', 'views'].forEach(k => {
                            if (p[k])
                                S[k] = p[k]
                        }
                        );
                        if (p.assets && p.assets.length)
                            S.assets = p.assets;
                        if (p.tl && typeof p.tl === 'object')
                            S.tl = p.tl;
                        if (p.dens)
                            S.dens = p.dens;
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
