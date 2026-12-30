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
                /* Нормализация записи устройства (dNorm) — js/schema/validators.js:
                   значения по умолчанию, КЦД, мультизначные IP/MAC/DNS, сбор данных,
                   жизненный цикл, атрибуты, версия схемы и происхождение записи.
                   astNorm — прежнее имя нормализации, сохранено как обёртка над dNorm. */
                let S = {
                    page: 'dash',
                    pid: null,
                    /* M12.1: режим страницы устройства — '' (не устройство) / view / edit / new;
                       form — черновик формы устройства ({id, isNew, v}), сессия, в localStorage не пишется */
                    amode: '',
                    form: null,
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
                    /* вкладка attrs (M7.2): группа-фильтр по источнику и строка в правке —
                       состояние сессии, в localStorage не пишется */
                    atg: 'ALL',
                    ate: null,
                    /* M12.2/M12.15: свёрнутые секции Overview ({ключ: true}; ключи — info, os,
                       rel, sys, tech, collect, sec) — состояние сессии, в localStorage не пишется */
                    dcol: {},
                    /* M12.18: раскрытый конструктор КЦД в строке критичности формы (кнопка
                       data-act="fm-kcd-tog") — состояние сессии, в localStorage не пишется */
                    kcdOpen: false,
                    /* M12.28: активный раздел админки (#/admin): 'risk' | 'profile' | 'about' —
                       состояние сессии, в localStorage не пишется */
                    asec: 'risk',
                    /* M12.30: раскрыт ли выпадающий список разделов админки (#/admin) —
                       состояние сессии, в localStorage не пишется */
                    anav: false,
                    /* M12.25: вкладка «Сбор данных» карточки — состояние сессии, в localStorage
                       не пишется. collectSources — массив источников сбора (null → источники
                       по умолчанию из модели, colSourcesDefault); selectedSources — отмеченные
                       чекбоксами источники ({srcId: true}); editingSchedule — строка таблицы
                       с открытым inline-редактором расписания (null | {sourceIndex: N});
                       connModal — модалка настройки подключения (null | {mode: 'add' | 'edit',
                       sourceIndex, sourceLabel, data}); protoPicker — модалка выбора протокола
                       (null | {}) */
                    collectSources: null,
                    selectedSources: {},
                    editingSchedule: null,
                    connModal: null,
                    protoPicker: null,
                    lastErrors: [],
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
                            schemaVersion: DEVICE_SCHEMA_VERSION,
                            tasks: S.tasks,
                            acc: S.acc,
                            exc: S.exc,
                            wl: S.wl,
                            assets: DeviceRepo.serialize(S.assets),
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
                            /* миграция: подтип, происхождение записи, версия схемы, значения по умолчанию */
                            S.assets = DeviceRepo.migrate(p).devices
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
                const hOfNet = n => S.assets.filter(a => a.net === n || (Array.isArray(a.nets) && a.nets.indexOf(n) > -1))
                  , netsOfDev = d => {
                    const x = DV(d);
                    return x ? x.if.map(i => NETS.find(n => n.cidr === i.cidr)).filter(Boolean) : []
                }
                /* Устройства сети (M8.1, M8.3): шлюз сети, явный список n.devices и оборудование
                   с интерфейсом в этой подсети или с тем же VLAN — без дублей, шлюз первым */
                  , netDevsOf = n => {
                    const ids = []
                      , out = []
                      , push = id => {
                        const x = DV(id);
                        if (x && ids.indexOf(x.id) < 0) {
                            ids.push(x.id);
                            out.push(x)
                        }
                    };
                    if (!n)
                        return out;
                    push(n.gw);
                    (Array.isArray(n.devices) ? n.devices : []).forEach(push);
                    DEVS.forEach(d => {
                        if (d.if.some(i => i.cidr === n.cidr || i.vlan != null && n.vlan != null && +i.vlan === +n.vlan))
                            push(d.id)
                    }
                    );
                    return out
                }
                ;
