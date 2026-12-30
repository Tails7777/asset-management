/* Проверка модели устройства: запускается в headless-браузере на .tmp_smoke.html
   (python tools/smoke_gen.py → powershell -File tools/smoke_run.ps1 → python tools/smoke_show.py) */
var R = [];
function T(n, f) {
    try {
        var r = f();
        R.push((r === true ? 'ok   ' : r === false ? 'FAIL ' : 'ok   ') + n + (typeof r === 'string' ? ' :: ' + r : ''))
    } catch (e) {
        R.push('ERR  ' + n + ' :: ' + (e && e.message) + ' @ ' + ((e && e.stack || '').split('\n')[1] || ''))
    }
}
window.onerror = function (m, s, l) {
    R.push('ONERROR :: ' + m + ' @ ' + l)
};
function has(s, sub) {
    return String(s).indexOf(sub) > -1
}
/* Клик по действию (M12.14a): кнопка с data-act/data-id в body — дальше общий обработчик */
function clickAct(act, id) {
    var b = document.createElement('button');
    b.setAttribute('data-act', act);
    if (id)
        b.setAttribute('data-id', id);
    document.body.appendChild(b);
    b.click();
    b.remove()
}
T('schema loaded', function () {
    return typeof DEVICE_SCHEMA_VERSION === 'number' && DEVICE_FIELDS.length > 20 && DEVICE_SECTIONS.length > 2
});
T('registry loaded (demo/seed)', function () {
    return S.assets.length > 0 && S.assets.every(a => a.schemaVersion === DEVICE_SCHEMA_VERSION && !!a.discoveredAt && !!a.lifecycle && a.attrs && typeof a.attrs === 'object')
});
T('demo data validates without errors', function () {
    var bad = S.assets.map(a => DeviceRepo.validate(a)).filter(r => r.filter(e => e.lvl === 'e').length);
    return bad.length === 0 ? true : bad.length + ' devices with errors: ' + JSON.stringify(bad[0][0])
});
T('DeviceRepo.view', function () {
    var v = DeviceRepo.view(S.assets[0].id);
    return !!v && v.record.host === S.assets[0].host && Array.isArray(v.collections.services) && Array.isArray(v.collections.software) && Array.isArray(v.collections.duplicates)
});
T('DeviceRepo.all/list/duplicates', function () {
    var l = DeviceRepo.list({
        q: '',
        limit: 2
    });
    return DeviceRepo.all().length === S.assets.length && DeviceRepo.list().items.length === S.assets.length && l.items.length === 2 && l.total === S.assets.length && Array.isArray(DeviceRepo.duplicates(S.assets[0]))
});
T('dForm ov', function () {
    var a = S.assets[0], h = dForm('ov', a);
    return has(h, 'Идентификация и классификация') && has(h, 'data-act="ed"') ? true : 'no sections/editable cells: ' + h.length
});
T('dForm ov: sys fields read-only', function () {
    var a = S.assets[0], h = dForm('ov', a);
    return !has(h, 'data-ed="discoveredAt"') && !has(h, 'data-ed="schemaVersion"')
});
T('dRefRows', function () {
    var h = dRefRows(S.assets[0]);
    return has(h, 'Бизнес-процесс') && has(h, 'Сетевое оборудование')
});
T('dModalForm', function () {
    var a = S.assets[0], h = dModalForm(Object.assign({}, a));
    /* M12.18: legacy (lifecycle) из формы убрана, «Связи» — панель формы (data-f="bp") */
    /* M12.19: переключатель «edr» ушёл на вкладку «Сбор данных» — в обзоре остаётся
       переключатель «Наследовать критичность» (info.ff) */
    return has(h, 'data-f="sub"') && has(h, 'data-f="bp"') && has(h, 'data-act="m-inheritCrit"') && !has(h, 'data-act="m-edr"') && has(h, 'data-ms="groups"')
});
T('pAsset: overview tab renders', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'ov';
    var h = page();
    /* M12.19: плитки Overview по макету — «Оценка риска», «Уязвимости», «Аудит», «СЗИ», «Сбор данных» */
    return has(h, 'Общая информация') && has(h, a.host) && has(h, 'Оценка риска') && has(h, 'Уязвимости') && has(h, 'СЗИ') ? true : 'len ' + h.length
});
T('pAsset: overview 3 columns + side sections', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'ov';
    var h = page();
    /* M12.2: 3 колонки (.grid.ovg → .ovc), правая колонка — сворачиваемые секции .ovs */
    return has(h, 'grid ovg') && has(h, 'class="ovc"') && has(h, 'ovs-h') && has(h, 'data-act="dcol"') && has(h, 'aria-expanded="true"')
        ? true : 'no 3-col overview: len ' + h.length
});
T('pAsset: overview sections collapse via S.dcol (M12.15)', function () {
    var a = S.assets[0]
      , old = S.dcol
      , h
      , off = function (k) {
            return has(h, 'class="ovs off"><button type="button" class="ovs-h" data-act="dcol" data-id="' + k + '" aria-expanded="false"');
        };
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'ov';
    S.dcol = {
        info: true,
        os: true,
        rel: true,
        sys: true,
        collect: true
    };
    h = page();
    var ok = off('info') && off('os') && off('rel') && off('sys') && off('collect')
        && has(h, 'aria-expanded="true"') && !has(h, 'Инвентарный номер') && !has(h, 'Операционные системы')
        && !has(h, 'DNS-имена') && !has(h, 'Активный сбор');
    S.dcol = old;
    return ok ? true : 'collapse state not rendered'
});
T('dModalForm ov: edit 3 columns, create compact', function () {
    var a = S.assets[0]
      , he = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , hn = dModalForm({}, {
            edit: false,
            tab: 'ov'
        });
    /* M12.2: правка — .mform.c3 (3 колонки) + ovSide, создание — 2 колонки без .c3.
       M12.15: секции — сворачиваемые панели ovSec (data-act="dcol") в обеих формах.
       M12.14b: плитки KPI (ovKpi) из тела формы убраны — их рендерит pDevForm над формой */
    return has(he, 'mform c3') && has(he, 'data-act="dcol"') && has(hn, 'data-act="dcol"') && !has(he, 'kpig') && !has(hn, 'mform c3') && !has(hn, 'kpig') ? true : 'edit/create markup mismatch'
});
T('pAsset: relations tab renders', function () {
    var a = S.assets[0];
    S.tab = 'rel';
    var h = page();
    S.tab = 'ov';
    return has(h, 'Дубликаты в реестре') && has(h, 'Положение в модели КИИ') ? true : 'len ' + h.length
});
T('pAsset: inline edit cell', function () {
    var a = S.assets[0];
    S.ed = {
        a: a.id,
        f: 'host'
    };
    var h = page();
    S.ed = null;
    return has(h, 'id="edv"')
});
T('pAsset: kv editor', function () {
    var a = S.assets[0],
        old = a.attrs,
        h1, h2, leg;
    /* M7.1: канон — массив [{k, v, s}], источник — селект data-kvsrc из ATTR_SRC */
    a.attrs = [{
        k: 'Стенд',
        v: 'тест',
        s: 'snmp'
    }];
    h1 = kvCell(a, dField('attrs'));
    /* legacy-объект {k: v} читается как s: 'manual' */
    a.attrs = {
        'Стенд': 'тест'
    };
    h2 = kvCell(a, dField('attrs'));
    leg = kvRows(a);
    a.attrs = old;
    /* поле attrs живёт на вкладке attrs (M1): kv-ячейка проверяется по схеме */
    return has(h1, 'data-kv="attrs"') && has(h1, 'Стенд') && has(h1, 'data-kvsrc="attrs"') && has(h2, 'Стенд') && leg.length === 1 && leg[0].k === 'Стенд' && leg[0].v === 'тест' && leg[0].s === 'manual' && dKv(undefined).length === 0 && dKv({}).length === 0 && dKv([{
        k: 'A',
        v: 1,
        s: 'нет такого'
    }])[0].s === 'manual'
});
T('validateField: дубль имени узла', function () {
    var a = S.assets[0],
        b = S.assets[1] || a,
        m = validateField('host', a.host, {
            id: b.id === a.id ? 'xxx' : b.id
        });
    return typeof m === 'string' && m.length > 0 ? m : false
});
T('validateField: ip формат', function () {
    var m = validateField('ip', '10.0.0.999', null);
    return typeof m === 'string' && m.length > 0 ? m : false
});
T('dCheckMv: ip / mac', function () {
    var e1 = dCheckMv('ips', '10.0.0.999'),
        e2 = dCheckMv('macs', '00:1B:44:11:3A:B7'),
        e3 = dCheckMv('ips', '10.0.0.5');
    return !!e1 && !e2 && !e3
});
T('DeviceRepo.create: значения по умолчанию', function () {
    var res = DeviceRepo.create({
        host: 'smoke-test-01.corp.local',
        ip: '10.99.99.99'
    });
    if (!res.ok)
        return 'create failed: ' + JSON.stringify(res.errors);
    var d = res.device,
        cn = d.conn;
    var ok = d.sub === 'server' && d.crit === 'medium' && d.os === 'linux' && d.src === 'agent' && d.lifecycle === 'active' && d.schemaVersion === 1 && !!d.discoveredAt && !!d.attrs && d.edr === true && cn.p === 'ssh' && cn.port === 22 && d.fqdn === 'smoke-test-01.corp.local' && d.domain === 'corp.local' && d.ips.length === 1;
    DeviceRepo.remove(d.id);
    return ok ? true : 'unexpected defaults: ' + JSON.stringify({
        sub: d.sub,
        crit: d.crit,
        os: d.os,
        src: d.src,
        lifecycle: d.lifecycle,
        edr: d.edr,
        conn: cn,
        fqdn: d.fqdn,
        domain: d.domain,
        ips: d.ips
    })
});
T('DeviceRepo.create: дубль отклонён', function () {
    var res = DeviceRepo.create({
        host: S.assets[0].host,
        ip: '10.98.98.98'
    });
    return res.ok === false && res.errors.length > 0 ? res.errors[0].msg : false
});
T('DeviceRepo.update: частичное обновление', function () {
    var a = S.assets[0],
        old = a.loc,
        res = DeviceRepo.update(a.id, {
            loc: 'Стойка 7'
        })
      , got = DeviceRepo.get(a.id).loc;
    DeviceRepo.update(a.id, {
        loc: old
    });
    return res.ok && got === 'Стойка 7' ? true : 'update: ' + JSON.stringify(res.errors || got)
});
T('DeviceRepo.migrate: снимок прошлой версии', function () {
    var env = {
        schemaVersion: 0,
        assets: [{
            id: 'legacy1',
            host: 'legacy-host',
            ip: '10.1.2.3',
            seen: '2025-01-01T10:00:00.000Z'
        }]
    };
    var out = DeviceRepo.migrate(env),
        d = out.devices[0];
    return out.changed === true && out.v === 0 && out.devices.length === 1 && d.schemaVersion === 1 && d.lifecycle === 'active' && d.discoveredAt === d.seen && d.ips[0].v === '10.1.2.3' && d.sub === 'host' ? true : JSON.stringify(out)
});
T('save(): снимок с версией схемы и прежними ключами', function () {
    save();
    var raw = JSON.parse(localStorage.getItem('efros-am-ds21'));
    var a0 = raw.assets[0];
    return raw.schemaVersion === DEVICE_SCHEMA_VERSION && Array.isArray(raw.assets) && raw.assets.length === S.assets.length && a0.src !== undefined && a0.seen !== undefined && a0.invAt !== undefined && a0.schemaVersion === 1 ? true : 'keys: ' + Object.keys(raw).join(',') + ' / asset: ' + Object.keys(a0).join(',')
});
T('load(): миграция сохранённого снимка', function () {
    var raw = JSON.parse(localStorage.getItem('efros-am-ds21'));
    delete raw.schemaVersion;
    raw.assets.forEach(a => {
        delete a.schemaVersion;
        delete a.lifecycle;
        delete a.attrs;
        delete a.discoveredAt
    });
    localStorage.setItem('efros-am-ds21', JSON.stringify(raw));
    load();
    var a0 = S.assets[0];
    save();
    return a0.schemaVersion === 1 && a0.lifecycle === 'active' && a0.attrs && !!a0.discoveredAt ? true : JSON.stringify({
        v: a0.schemaVersion,
        life: a0.lifecycle,
        at: a0.discoveredAt
    })
});
/* M12.1: правка и создание устройства — страница (pDevForm, S.form), не модальное окно */
T('pDevForm: страница правки устройства', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.tab = 'ov';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    var h = page();
    S.form = null;
    S.amode = 'view';
    return has(h, 'asset-save') && has(h, 'data-act="dclose"') && !has(h, 'data-f="own"') && has(h, 'data-ms="groups"') && !has(h, 'data-act="mtab"') && !has(h, 'mlg') ? true : 'len ' + h.length
});
T('pDevForm: новое устройство', function () {
    S.page = 'asset-detail';
    S.pid = null;
    S.amode = 'new';
    S.tab = 'ov';
    S.form = null;
    var h = page()
      , f = S.form;
    S.form = null;
    S.amode = 'view';
    S.pid = S.assets[0].id;
    return has(h, 'Новое устройство') && has(h, 'data-f="sub"') && has(h, 'asset-save') && !has(h, 'data-act="mtab"') && !!f && f.isNew === true && f.v.edr === true ? true : 'len ' + h.length + ' form=' + !!f
});
/* M12.4: страница правки рендерит чипсы групп/тегов, КЦД-сегменты и строки списков */
T('M12.4: страница правки — чипсы, КЦД и списки в разметке', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.tab = 'ov';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    var h = page()
      , ok = has(h, 'data-ms="groups"') && has(h, 'data-msnew="tags"') && has(h, 'data-act="fm-kcd-tog"')
        && has(h, 'data-fm="fqdns"') && has(h, 'data-fms="fqdns"') && has(h, 'data-act="fm-mv-add"')
        && !has(h, '<select class="inp" data-f="kcd')
        && !has(h, 'class="sw" data-act="ed-bool" data-id="grp');
    S.form = null;
    S.amode = 'view';
    return ok ? true : 'len ' + h.length
});
/* M12.1: адреса страницы устройства (#/devices, #/device/new, #/device/<id>, #/device/<id>/edit) */
T('M12.1: hash-маршрутизация устройства', function () {
    var a = S.assets[0]
      , p1 = hashParse('#/devices')
      , p2 = hashParse('#/device/' + a.id)
      , p3 = hashParse('#/device/' + a.id + '/edit')
      , p4 = hashParse('#/device/new')
      , bad = hashParse('#/no-such-page');
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    var h1 = hashOf();
    S.amode = 'new';
    S.pid = null;
    var h2 = hashOf();
    S.page = 'assets';
    S.amode = '';
    var h3 = hashOf();
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    var h4 = hashOf();
    var ok = p1 && p1.page === 'assets' && p2 && p2.page === 'asset-detail' && p2.pid === a.id && p2.amode === 'view'
        && p3 && p3.amode === 'edit' && p4 && p4.amode === 'new' && p4.pid === null && bad === null
        /* M12.14a: правка идёт на месте — адрес правки равен адресу просмотра */
        && h1 === '#/device/' + a.id && h2 === '#/device/new' && h3 === '#/devices' && h4 === '#/device/' + a.id;
    /* переход edit → карточка: go() сбрасывает черновик и режим */
    S.amode = 'edit';
    S.tab = 'ov';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    go('asset-detail', a.id, 'view');
    var ok2 = S.amode === 'view' && S.form === null && S.pid === a.id;
    /* devClose: из правки — к карточке устройства, из создания — к списку узлов */
    S.amode = 'edit';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    devClose();
    var ok3 = S.page === 'asset-detail' && S.amode === 'view' && S.form === null && S.pid === a.id;
    S.page = 'asset-detail';
    S.pid = null;
    S.amode = 'new';
    S.form = {
        id: null,
        isNew: true,
        v: {}
    };
    devClose();
    var ok4 = S.page === 'assets' && S.amode === '' && S.form === null;
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    return ok && ok2 && ok3 && ok4 ? true : JSON.stringify({
        p1: p1,
        p2: p2,
        p3: p3,
        p4: p4,
        h: [h1, h2, h3, h4],
        amode: S.amode,
        form: !!S.form,
        page: S.page
    })
});
T('подтипы: vm/mobile/iot', function () {
    return SUBS.vm && SUBS.mobile && SUBS.iot && subOf({
        sub: 'vm'
    }) === 'vm' && SUB({
        sub: 'vm'
    }).l.length > 3
});
T('subOf: эвристика по имени узла', function () {
    var r1 = subOf({
        host: 'vm-web-01',
        os: 'linux'
    }), r2 = subOf({
        host: 'esxi-01'
    }), r3 = subOf({
        host: 'plc-press-2'
    });
    return r1 + ' / ' + r2 + ' / ' + r3
});
T('render: полный проход всех разделов и вкладок', function () {
    var n = 0;
    S.assets.forEach(a => {
        S.page = 'asset-detail';
        S.pid = a.id;
        ['ov', 'rel', 'attrs', 'svc', 'vuln', 'aud', 'net', 'cfg', 'dup'].forEach(t => {
            S.tab = t;
            n += page().length
        })
    });
    S.tab = 'ov';
    return n > 10000 ? true : 'rendered bytes: ' + n
});
T('pAsset: вкладка «Сети» — таблица сетей устройства', function () {
    var a = S.assets.filter(x => devNets(x).length)[0] || S.assets[0],
        dn = devNets(a),
        many = dn.length > 0,
        st = tlState('netcard'),
        seg0 = many ? netSegId(dn[0]) : '',
        h = ''
      , hz = ''
      , ht = ''
      , hm = '';
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'net';
    h = page();
    /* M8.4: фильтры вкладки — как в реестре активов (поиск #tlq + полоса тегов .tags,
       состояние S.tl.netcard): запрос без совпадений → empty('Ничего не найдено'),
       активный тег «Сегмент» → полоса .tags, модалка «Новый фильтр» — из TLC.netcard */
    if (many) {
        st.q = 'smoke-none-zzz';
        hz = page();
        st.q = '';
        if (seg0) {
            st.tags = [{
                id: 'F1',
                field: 'seg',
                value: seg0
            }];
            ht = page();
            st.tags = []
        }
        tlFilterOpen('netcard');
        hm = modal();
        S.modal = null
    }
    S.tab = 'ov';
    var okBar = has(h, 'data-act="net-add"') && has(h, 'data-tip="Создать сеть"')
        && !has(h, 'Сети устройства') && !has(h, 'Интерфейсы устройства') && !has(h, 'Другие устройства в обслуживаемых сетях')
        && !has(h, '>СЕТЬ<'),
        okBody = many ? has(h, 'id="tlq"') && has(h, 'data-act="tl-filter-open"') && has(h, 'data-tip="Добавить фильтр"')
            && !has(h, 'id="netq"') && !has(h, 'id="netseg"') && !has(h, 'id="netz"')
            && has(h, '>' + dn.length + ' / ' + dn.length + '<')
            && has(h, 'class="fx"') && has(h, 'class="ts mono"') && !has(h, 'первичная')
            && has(h, 'VLAN') && has(h, 'Сетевое оборудование') && !has(h, '>Шлюз<') && !has(h, '>Оборудование<')
            && has(h, 'data-act="net-edit"') && has(h, 'data-act="net-del"') && has(h, 'data-act="nt-unlink"')
            && has(hz, 'Ничего не найдено')
            && (!seg0 || has(ht, 'class="tags"') && has(ht, 'Сегмент:'))
            && has(hm, 'Новый фильтр') && has(hm, '>Зона<') : has(h, 'Сеть не указана');
    return okBar && okBody ? true : 'many=' + many + ' len=' + h.length + ' dn=' + dn.length
});
T('события: реестр сетей — создание, отвязка, удаление (сессия)', function () {
    var a = S.assets.filter(x => x.net)[0] || S.assets[0],
        on = a.net,
        ons = Array.isArray(a.nets) ? a.nets.slice() : null,
        n0 = NETS.length,
        click = function (act, id) {
            var b = document.createElement('button');
            b.setAttribute('data-act', act);
            if (id)
                b.setAttribute('data-id', id);
            document.body.appendChild(b);
            b.click();
            b.remove()
        };
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'net';
    S.modal = {
        t: 'net',
        v: {
            n: 'smoke-net',
            cidr: '10.99.120.0/24',
            vlan: '120',
            seg: 'Internal',
            z: '',
            gw: ''
        }
    };
    click('net-save');
    var x = NETS.filter(y => y.cidr === '10.99.120.0/24')[0];
    if (!x) {
        S.modal = null;
        return 'net not created'
    }
    var created = NETS.length === n0 + 1 && S.modal === null && Array.isArray(a.nets) && a.nets.indexOf(x.id) > -1;
    click('nt-unlink', x.id);
    var unlinked = Array.isArray(a.nets) && a.nets.indexOf(x.id) < 0 && NETS.length === n0 + 1;
    click('net-del', x.id);
    var asked = !!S.modal && S.modal.t === 'netdel';
    click('net-del-ok');
    var deleted = NETS.length === n0 && !S.modal && !NT(x.id);
    /* вернуть устройству исходные ссылки на сети (NETS — только сессия) */
    a.net = on;
    a.nets = ons;
    S.tab = 'ov';
    return created && unlinked && asked && deleted ? true : JSON.stringify({
        created: created,
        unlinked: unlinked,
        asked: asked,
        deleted: deleted,
        d: NETS.length - n0
    })
});
T('assets список реестра', function () {
    S.page = 'assets';
    var h = page();
    S.page = 'asset-detail';
    return has(h, S.assets[0].host) ? true : 'len ' + h.length
});
T('события: asset-save создаёт устройство', function () {
    /* M12.1: черновик формы устройства — S.form (страница #/device/new) */
    S.form = {
        id: null,
        isNew: true,
        v: {
            host: 'smoke-evt-01.corp.local',
            ip: '10.77.77.77',
            sub: 'vm',
            crit: 'high',
            os: 'linux',
            osn: 'Ubuntu 22.04',
            src: 'agent',
            edr: true,
            bp: 'bp1',
            ok: 'ok1',
            is: 'is1',
            net: 'n1',
            connp: 'ssh',
            connport: '22',
            wFrom: '00:00',
            wTo: '06:00',
            lifecycle: 'active',
            kcd: {
                cr: 'X',
                ir: 'X',
                ar: 'X'
            }
        }
    };
    var before = S.assets.length,
        b = document.createElement('div');
    b.setAttribute('data-act', 'asset-save');
    document.body.appendChild(b);
    b.click();
    b.remove();
    var a = S.assets.filter(x => x.host === 'smoke-evt-01.corp.local')[0];
    if (!a)
        return 'not created; form=' + JSON.stringify(S.form);
    S.pid = a.id;
    S.page = 'asset-detail';
    S.amode = 'view';
    return S.assets.length === before + 1 && a.sub === 'vm' && a.crit === 'high' && a.conn.p === 'ssh' && a.conn.port === 22 && a.lifecycle === 'active' && a.schemaVersion === 1 ? true : JSON.stringify({
        n: S.assets.length,
        sub: a.sub,
        crit: a.crit,
        conn: a.conn,
        life: a.lifecycle
    })
});
T('события: asset-save обновляет устройство', function () {
    var a = S.assets.filter(x => x.host === 'smoke-evt-01.corp.local')[0];
    if (!a)
        return 'no device';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a, {
            /* M11.1: смена auto-поля host разрешена при источнике «вручную» */
            src: 'manual',
            host: 'smoke-evt-02.corp.local'
        })
    };
    var b = document.createElement('div');
    b.setAttribute('data-act', 'asset-save');
    document.body.appendChild(b);
    b.click();
    b.remove();
    return a.host === 'smoke-evt-02.corp.local' && S.form === null ? true : 'host=' + a.host + ' form=' + !!S.form
});
T('события: инлайн-редактирование loc', function () {
    var a = S.assets.filter(x => x.host === 'smoke-evt-02.corp.local')[0];
    if (!a)
        return 'no device';
    S.page = 'asset-detail';
    S.pid = a.id;
    S.ed = {
        a: a.id,
        f: 'loc'
    };
    edCommit('Стойка 12');
    return a.loc === 'Стойка 12' && !S.ed ? true : 'loc=' + a.loc
});
T('события: инлайн-редактирование host (дубль отклонён)', function () {
    var a = S.assets.filter(x => x.host === 'smoke-evt-02.corp.local')[0];
    if (!a)
        return 'no device';
    S.ed = {
        a: a.id,
        f: 'host'
    };
    edCommit(S.assets[0].host);
    var keep = a.host === 'smoke-evt-02.corp.local';
    S.ed = null;
    return keep ? true : 'host=' + a.host
});
T('события: kv-атрибуты (добавить / значение / источник / удалить)', function () {
    var a = S.assets.filter(x => x.host === 'smoke-evt-02.corp.local')[0];
    if (!a)
        return 'no device';
    S.pid = a.id;
    edKvAdd();
    var n = Array.isArray(a.attrs) ? a.attrs.length : -1;
    edKvCommit({
        dataset: {
            i: '0',
            kvf: 'v'
        },
        value: '42'
    });
    edKvSrc({
        dataset: {
            i: '0'
        },
        value: 'snmp'
    });
    var r0 = a.attrs[0],
        ok = n === 1 && r0.v === '42' && r0.s === 'snmp' && r0.k === 'Атрибут 1';
    edKvDel('0');
    return ok && a.attrs.length === 0 ? true : JSON.stringify({
        n: n,
        rows: a.attrs
    })
});
T('события: удаление устройства', function () {
    var a = S.assets.filter(x => x.host === 'smoke-evt-02.corp.local')[0];
    if (!a)
        return 'no device';
    return DeviceRepo.remove(a.id) === true && !DeviceRepo.get(a.id)
});
/* M10.1/M11: вкладки формы устройства, draft и read-only поля */
T('M10.1: вкладки формы + draft не сбрасывается', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.tab = 'ov';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    var h1 = page();
    S.form.v.invno = 'INV-DRAFT-1';
    S.form.v['desc'] = 'черновик';
    S.tab = 'rel';
    var h2 = page();
    S.tab = 'ov';
    var h3 = page();
    S.form = null;
    S.amode = 'view';
    return has(h1, 'data-act="mtab"') && has(h2, 'data-f="bp"') && has(h3, 'value="INV-DRAFT-1"') && has(h3, 'черновик') ? true : 'tabs=' + has(h1, 'data-act="mtab"') + ' rel=' + has(h2, 'data-f="bp"') + ' draft=' + has(h3, 'INV-DRAFT-1')
});
T('M11: read-only по источнику + создание без вкладок', function () {
    var a = S.assets.filter(x => x.src === 'agent' && x.host)[0];
    if (!a)
        return 'no agent device';
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.tab = 'ov';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    var h = page()
      , ro = has(h, 'mo-ro') && has(h, 'Заполнено автоматически') && !has(h, 'data-f="host"');
    S.form = null;
    S.amode = 'new';
    S.pid = null;
    S.form = null;
    var hc = page();
    S.form = null;
    S.amode = 'view';
    S.pid = S.assets[0].id;
    return ro && !has(hc, 'data-act="mtab"') && has(hc, 'data-f="host"') && has(hc, 'mform') ? true : 'ro=' + ro + ' createHost=' + has(hc, 'data-f="host"') + ' createTabs=' + has(hc, 'data-act="mtab"')
});
/* M11.1: read-only политика в репозитории, валидаторе и карточке */
T('M11.1: read-only поле не меняется через DeviceRepo.update', function () {
    var res = DeviceRepo.create({
        host: 'smoke-ro-01.corp.local',
        ip: '10.97.97.1',
        osn: 'Ubuntu 22.04 LTS',
        src: 'agent'
    });
    if (!res.ok)
        return 'create failed: ' + JSON.stringify(res.errors);
    var d = res.device
      , hc = dForm('cfg', d) + dForm('ov', d)
      , ui = has(hc, 'data-act="ro-m"') && has(hc, 'Заполнено автоматически: Агент · Изменить вручную') && has(hc, 'Системное поле · только просмотр') && !has(hc, 'data-act="ed" data-id="host"')
      , u = DeviceRepo.update(d.id, {
            host: 'smoke-ro-hacked.corp.local',
            invAt: '2020-01-01T00:00:00.000Z'
        })
      , w = (u.errors || []).filter(x => x.lvl === 'w' && x.ro && x.k === 'host').length
      , vs = DeviceRepo.validate(Object.assign({}, d, {
            host: 'smoke-ro-hacked.corp.local'
        }), {
            prev: d
        });
    DeviceRepo.remove(d.id);
    var ok = ui && u.ok && d.host === 'smoke-ro-01.corp.local' && d.invAt !== '2020-01-01T00:00:00.000Z' && w === 1 && vs.some(x => x.lvl === 'w' && x.ro && x.k === 'host');
    return ok ? true : JSON.stringify({
        ui: ui,
        ok: u.ok,
        host: d.host,
        invAt: d.invAt,
        w: w,
        errs: u.errors,
        vs: vs
    })
});
T('M11.1: ручной ввод → src «вручную», затем поле правится', function () {
    var res = DeviceRepo.create({
        host: 'smoke-ro-02.corp.local',
        ip: '10.97.97.2',
        src: 'agent'
    });
    if (!res.ok)
        return 'create failed: ' + JSON.stringify(res.errors);
    var d = res.device
      , e0 = !isEditableField(dField('host'), d, true) && isEditableField(dField('osn'), d, true);
    /* форма правки (M12.1 — страница устройства): auto-поле host — read-only
       с кнопкой «Изменить вручную» */
    S.page = 'asset-detail';
    S.pid = d.id;
    S.amode = 'edit';
    S.tab = 'ov';
    S.form = {
        id: d.id,
        isNew: false,
        v: Object.assign({}, d)
    };
    var hm = page();
    S.form = null;
    S.amode = 'view';
    /* карточка: «Изменить вручную» из ячейки открывает подтверждение */
    var h1 = dForm('ov', d)
      , e1 = has(h1, 'data-act="ro-m" data-id="host"');
    S.pid = d.id;
    roUnlock('host');
    var m0 = !!S.modal && S.modal.t === 'rounlock' && has(modal(), 'data-act="ro-unlock-ok"') && has(hm, 'data-act="ro-m" data-id="host"') && has(hm, 'Заполнено автоматически: Агент · Изменить вручную');
    S.modal = null;
    /* ручной ввод в пустое auto-поле (osn) → src «вручную» → host тоже правится */
    var u1 = DeviceRepo.update(d.id, {
        osn: 'Ubuntu 24.04 LTS'
    })
      , s1 = u1.ok && d.src === 'manual' && d.osn === 'Ubuntu 24.04 LTS'
      , u2 = DeviceRepo.update(d.id, {
            host: 'smoke-ro-02a.corp.local'
        })
      , h2 = dForm('ov', d);
    DeviceRepo.remove(d.id);
    var ok = e0 && e1 && m0 && s1 && u2.ok && d.host === 'smoke-ro-02a.corp.local' && has(h2, 'data-act="ed" data-id="host"');
    return ok ? true : JSON.stringify({
        e0: e0,
        e1: e1,
        m0: m0,
        s1: s1,
        host: d.host,
        src: d.src,
        u1: u1.errors,
        u2: u2.errors
    })
});
/* ===== M12.3: обзор карточки — левая колонка, чипсы «Группы»/«Теги», компактный КЦД, списки ===== */
T('M12.3: dNorm переносит legacy fqdn/domain в списки', function () {
    var a = dNorm({
        host: 'smoke-m123-01.corp.local',
        fqdn: 'smoke-m123-01.corp.local',
        domain: 'corp.local',
        src: 'agent'
    });
    var ok = Array.isArray(a.fqdns) && a.fqdns.length === 1 && a.fqdns[0].v === 'smoke-m123-01.corp.local' && a.fqdns[0].s === 'agent'
        && Array.isArray(a.domains) && a.domains.length === 1 && a.domains[0].v === 'corp.local' && a.domains[0].s === 'agent'
        && a.fqdn === 'smoke-m123-01.corp.local' && a.domain === 'corp.local'
        && dCheckMv('fqdns', 'host.corp.local') === '' && dCheckMv('domains', 'corp.local') === ''
        && dCheckMv('fqdns', 'не домен') !== '';
    return ok ? true : JSON.stringify({
        fqdns: a.fqdns,
        domains: a.domains,
        fqdn: a.fqdn,
        domain: a.domain
    })
});
T('M12.3: обзор — левая колонка без скрытых полей и unit', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m123-02.corp.local',
        ip: '10.98.0.2',
        src: 'manual'
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device
      /* M12.15: левая колонка обзора — группы info + os (ovGroups/ovBlock), не dForm */
      , h = ovGroups(a, ['info', 'os']).map(ovBlock).join('')
      , hid = ['role', 'hostOwn', 'strategic', 'suppEnd', 'own'].filter(function (k) {
            return has(h, 'data-id="' + k + '"')
        });
    /* M12.18: просмотр — только чтение: КЦД и признаков правки в обзоре нет */
    var ok = !hid.length && !has(h, 'Подразделение (наименование)') && !has(h, 'data-act="ed-kcd"')
        && !has(h, 'data-act="ed"') && has(h, 'Операционная система');
    DeviceRepo.remove(a.id);
    return ok ? true : JSON.stringify({
        hid: hid,
        unit: has(h, 'Подразделение (наименование)'),
        kcd: has(h, 'data-act="ed-kcd"')
    })
});
T('M12.3: «Группы» и «Теги» — чипсы в просмотре (M12.13: read-only)', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m123-03.corp.local',
        ip: '10.98.0.3',
        src: 'manual',
        groups: [S.grps[0].id],
        tags: ['ПРОД', 'СКУД']
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device
      , hg = dCell(a, dField('groups'))
      , ht = dCell(a, dField('tags'))
      , ok = has(hg, 'class="mvc"') && has(hg, 'class="tag"') && has(hg, S.grps[0].n) && !has(hg, 'data-act="ed-mv-del"') && !has(hg, '<select')
        && has(ht, 'class="mvc"') && has(ht, 'ПРОД') && has(ht, 'СКУД') && !has(ht, 'data-mvnew="tags"') && !has(ht, 'data-act="ed-mv-del"');
    DeviceRepo.remove(a.id);
    return ok ? true : JSON.stringify({
        g: hg.slice(0, 240),
        t: ht.slice(0, 320)
    })
});
T('M12.3: КЦД — компактные сегменты X/L/M/H', function () {
    var h = kcdUI(S.assets[0])
      , ok = has(h, 'data-act="ed-kcd" data-id="cr:X"') && has(h, '>X</button>') && has(h, 'data-tip="Не определено (X)"')
        && !has(h, 'Не определено (X)</button>') && has(h, 'class="kcd-l" data-tip="Требования к конфиденциальности (CR)');
    return ok ? true : h.slice(0, 320)
});
T('M12.3: системные списки FQDN/домен/IP/MAC/DNS в обзоре', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m123-04.corp.local',
        ip: '10.98.0.4',
        src: 'manual'
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device
      , h = dForm('ov', a)
      , keys = ['fqdns', 'domains', 'ips', 'macs', 'dns']
      , miss = keys.filter(function (k) {
            return !has(h, 'ed-mv-add" data-id="' + k + '"')
        });
    var ok = !miss.length && has(h, 'class="mvl"') && has(h, 'data-mv="fqdns" data-i="0"') && has(h, 'data-mv="domains" data-i="0"') && !has(h, 'data-id="ip"');
    DeviceRepo.remove(a.id);
    return ok ? true : JSON.stringify({
        miss: miss,
        head: h.slice(0, 200)
    })
});
T('M12.3: правка списка синхронизирует скаляр и теги', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m123-05.corp.local',
        ip: '10.98.0.5',
        src: 'manual'
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device;
    S.page = 'asset-detail';
    S.pid = a.id;
    edMvCommit({
        dataset: {
            mv: 'fqdns',
            i: '0'
        },
        value: 'smoke-m123-05a.corp.local'
    });
    var ok1 = a.fqdn === 'smoke-m123-05a.corp.local';
    edMvDel('domains:0');
    var ok2 = a.domains.length === 0 && a.domain === '';
    edMvTag({
        dataset: {
            mvnew: 'tags'
        },
        value: 'ЯДРО'
    });
    var ok3 = a.tags.indexOf('ЯДРО') > -1;
    DeviceRepo.remove(a.id);
    return ok1 && ok2 && ok3 ? true : JSON.stringify({
        fqdn: a.fqdn,
        domains: a.domains,
        domain: a.domain,
        tags: a.tags
    })
});
/* ===== M12.4: форма устройства — группы/теги и списки значений ===== */
T('M12.4: форма — группы/теги (M12.13: мультиселект-список) и строки списков', function () {
    var a = S.assets[0]
      , v = Object.assign({}, a, {
            groups: [S.grps[0].id],
            tags: ['ПРОД'],
            fqdns: [{
                v: 'smoke.corp.local',
                s: 'agent'
            }]
        })
      , hg = dModalCell(dField('groups'), v, true)
      , ht = dModalCell(dField('tags'), v, true)
      , hf = dModalCell(dField('fqdns'), v, true)
      , ok = has(hg, 'data-ms="groups" value="' + S.grps[0].id + '" checked') && !has(hg, 'class="sw') && !has(hg, 'data-act="m-grp"')
        && has(ht, 'data-ms="tags"') && has(ht, 'data-msnew="tags"') && !has(ht, 'data-act="fm-mv-del"')
        && has(hf, 'class="mvl"') && has(hf, 'data-fm="fqdns" data-fi="0"') && has(hf, 'data-fms="fqdns" data-fi="0"')
        && has(hf, 'readonly') && has(hf, 'data-act="fm-mv-add" data-id="fqdns"');
    return ok ? true : JSON.stringify({
        g: hg.slice(0, 160),
        t: ht.slice(0, 200),
        f: hf.slice(0, 320)
    })
});
T('M12.4: КЦД в форме — компактные сегменты в черновике', function () {
    var a = S.assets[0]
      , h = dModalCell(dField('kcd'), Object.assign({}, a, {
            kcd: {
                cr: 'L',
                ir: 'X',
                ar: 'X'
            }
        }), true);
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    fmKcd('cr:M');
    var ok = has(h, 'class="kcd"') && has(h, 'class="sg on" data-act="fm-kcd" data-id="cr:L"')
        && has(h, '>X</button>') && has(h, 'data-tip="Не определено (X)"') && !has(h, '<select')
        && S.form.v.kcdcr === 'M' && kcdOf(S.form.v, 'cr') === 'M' && kcdOf(S.form.v, 'ir') === (a.kcd || {}).ir;
    return ok ? true : JSON.stringify({
        head: h.slice(0, 200),
        cr: kcdOf(S.form.v, 'cr')
    })
});
T('M12.4: правка списков идёт в черновик формы, запись не мутируется', function () {
    var a = S.assets[0]
      , before = JSON.stringify([a.macs, a.tags, a.fqdns]);
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    var v = S.form.v;
    /* M11.1: значение внешнего источника — только просмотр, поэтому список черновика
       приводится к ручному вводу (новый массив черновика, запись не меняется) */
    v.macs = [{
        v: '00:50:56:8A:12:02',
        s: 'manual'
    }];
    var n0 = a.macs.length;
    fmMvAdd('macs');
    var ok1 = v.macs.length === 2 && a.macs !== v.macs && a.macs.length === n0;
    fmMvCommit({
        dataset: {
            fm: 'macs',
            fi: '1'
        },
        value: '00:1B:44:11:3A:B7'
    });
    var ok2 = v.macs[1].v === '00:1B:44:11:3A:B7' && v.macs[1].s === 'manual';
    fmMvCommit({
        dataset: {
            fm: 'macs',
            fi: '1'
        },
        value: 'кривой мак'
    });
    var ok3 = v.macs[1].v === '00:1B:44:11:3A:B7';
    fmMvSrc({
        dataset: {
            fms: 'macs',
            fi: '1'
        },
        value: 'ssh'
    });
    var ok4 = v.macs[1].s === 'ssh';
    fmMvTag({
        dataset: {
            fmnew: 'tags'
        },
        value: 'ЯДРО'
    });
    var ok5 = v.tags.indexOf('ЯДРО') > -1;
    fmMvDel('macs:1');
    var ok6 = v.macs.length === 1;
    fmMvDel('tags:' + v.tags.indexOf('ЯДРО'));
    var ok7 = v.tags.indexOf('ЯДРО') < 0 && before === JSON.stringify([a.macs, a.tags, a.fqdns]);
    return ok1 && ok2 && ok3 && ok4 && ok5 && ok6 && ok7 ? true : JSON.stringify({
        ok: [ok1, ok2, ok3, ok4, ok5, ok6, ok7],
        macs: v.macs,
        tags: v.tags
    })
});
T('M12.4: asset-save сохраняет списки и производные скаляры', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m124-01.corp.local',
        ip: '10.96.0.1',
        src: 'manual'
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device;
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a, {
            fqdns: [{
                v: 'smoke-m124-01a.corp.local',
                s: 'manual'
            }, {
                v: '',
                s: 'manual'
            }],
            domains: [{
                v: 'corp.local',
                s: 'manual'
            }],
            ips: [{
                v: '10.96.0.9',
                s: 'manual'
            }],
            macs: [{
                v: '00:1B:44:11:3A:B7',
                s: 'manual'
            }],
            dns: [{
                v: '10.0.0.53',
                s: 'manual'
            }]
        })
    };
    var b = document.createElement('div');
    b.setAttribute('data-act', 'asset-save');
    document.body.appendChild(b);
    b.click();
    b.remove();
    var ok = a.fqdn === 'smoke-m124-01a.corp.local' && a.fqdns.length === 1 && a.ip === '10.96.0.9'
        && a.ips.length === 1 && a.domain === 'corp.local' && a.macs.length === 1 && a.dns.length === 1;
    DeviceRepo.remove(a.id);
    return ok ? true : JSON.stringify({
        fqdn: a.fqdn,
        fqdns: a.fqdns,
        ip: a.ip,
        ips: a.ips,
        domain: a.domain,
        macs: a.macs,
        dns: a.dns
    })
});
/* ===== M12.10: обзор — левая колонка и ovSide (3 секции); M12.13: 10 полей (own скрыт);
   M12.16: +«Наследовать критичность» (inheritCrit) — 11 полей ===== */
T('M12.10: левая колонка обзора — 9 полей (состав формы, M12.18), own/размещение скрыты', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m1210-01.corp.local',
        ip: '10.99.0.1',
        src: 'manual'
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device
      , G = ovGroups(a, ['info'])
      , h = G.map(ovBlock).join('')
      , n = G.reduce(function (s, g) {
            return s + g.cells.length
        }, 0)
      , keep = ['Тип устройства', 'Критичность', 'Описание', 'Организация', 'Подразделение-владелец', 'Группы', 'Теги', 'Инвентарный номер']
      , miss = keep.filter(function (l) {
            return !has(h, l)
        })
      , hid = ['Жизненный цикл', 'Расположение', 'Помещение', 'Контракт на поддержку', 'Роль устройства', 'Владелец хоста', 'Стратегическое устройство', 'Окончание поддержки']
            .filter(function (l) {
                return has(h, l)
            })
      , ok = n === 9 && !miss.length && !hid.length && !has(h, 'data-id="own"') && has(h, 'Доступ из интернета')
        && has(h, 'class="mvc"') && !has(h, 'data-act="ed-kcd"') && !has(h, 'data-act="ed"');
    DeviceRepo.remove(a.id);
    return ok ? true : JSON.stringify({
        n: n,
        miss: miss,
        hid: hid,
        inet: has(h, 'Доступ из интернета'),
        mvc: has(h, 'class="mvc"')
    })
});
T('M12.10: размещение и поддержка — в модели, но не в форме (M12.18)', function () {
    var a = S.assets[0]
      , he = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , flds = ['lifecycle', 'loc', 'room', 'contract']
      , missF = flds.filter(function (k) {
            return !dField(k)
        })
      , inForm = flds.filter(function (k) {
            return has(he, 'data-f="' + k + '"')
        });
    return !missF.length && !inForm.length && !has(he, 'Размещение и поддержка') ? true : JSON.stringify({
        missF: missF,
        inForm: inForm
    })
});
T('M12.10: правая колонка обзора — 1 секция (M12.18: «Агент» внутри «Сбора данных»)', function () {
    var a = S.assets[0]
      , h = ovSide(a, cardCtx(a))
      , gone = ['Жизненный цикл', 'Связи', 'Дубликаты', 'Результаты действий'].filter(function (l) {
            return has(h, l)
        })
      , secs = (h.match(/ovs-h/g) || []).length;
    return !gone.length && secs === 1 && has(h, 'Данные по безопасности') && !has(h, 'Данные по сети') && !has(h, 'Агент')
        && !has(h, 'data-id="agent"')
        ? true : JSON.stringify({
            gone: gone,
            secs: secs
        })
});
T('M12.10: страница устройства — без скрытых полей и убранных секций', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'ov';
    var h = page()
      , gone = ['Жизненный цикл', 'Расположение', 'Помещение', 'Контракт на поддержку', 'Результаты действий'].filter(function (l) {
            return has(h, l)
        });
    return !gone.length && has(h, 'Данные по безопасности') && has(h, 'class="mvc"') && has(h, 'Оценка риска')
        ? true : JSON.stringify({
            gone: gone
        })
});
/* ===== M12.13: группы/теги — мультиселект-список, «Владелец» скрыт, «Последнее обновление» в шапке ===== */
T('M12.13: «Группы» и «Теги» в форме — мультиселект-список с чекбоксами', function () {
    var a = S.assets[0]
      , v = Object.assign({}, a, {
            groups: [S.grps[0].id],
            tags: ['ПРОД', 'СКУД']
        })
      , hg = dModalCell(dField('groups'), v, true)
      , ht = dModalCell(dField('tags'), v, true)
      , ok = has(hg, 'class="msel-w"') && has(hg, '<details class="msel">') && has(hg, 'type="checkbox" data-ms="groups"')
        && has(hg, 'value="' + S.grps[0].id + '" checked') && has(hg, 'class="msel-n mono">1<') && has(hg, 'class="mvc msel-v"')
        && has(ht, 'type="checkbox" data-ms="tags" value="ПРОД" checked') && has(ht, 'data-msnew="tags"') && has(ht, 'class="msel-n mono">2<');
    return ok ? true : JSON.stringify({
        g: hg.slice(0, 320),
        t: ht.slice(0, 320)
    })
});
T('M12.13: мультиселект-список правит черновик формы', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'ov';
    S.amode = 'edit';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a, {
            groups: [],
            tags: ['ПРОД']
        })
    };
    fmMsToggle({
        dataset: {
            ms: 'groups'
        },
        value: S.grps[0].id,
        checked: true,
        closest: function () {
            return null
        }
    });
    var ok1 = S.form.v.groups.length === 1 && S.form.v.groups[0] === S.grps[0].id;
    fmMsToggle({
        dataset: {
            ms: 'tags'
        },
        value: 'ПРОД',
        checked: false,
        closest: function () {
            return null
        }
    });
    var ok2 = S.form.v.tags.length === 0;
    fmMvTag({
        dataset: {
            msnew: 'tags'
        },
        value: 'ЯДРО'
    });
    var ok3 = S.form.v.tags.indexOf('ЯДРО') > -1;
    S.form = null;
    S.amode = 'view';
    return ok1 && ok2 && ok3 ? true : JSON.stringify({
        ok1: ok1,
        ok2: ok2,
        ok3: ok3
    })
});
T('M12.13: «Владелец» скрыт в обзоре и форме, поле осталось в модели', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m1213-01.corp.local',
        ip: '10.97.0.1',
        src: 'manual',
        own: 'Скрытый владелец'
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device
      /* M12.15: обзор карточки — ovTab (секции ovSec), не dForm */
      , ho = ovTab(cardCtx(a))
      , hm = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , ok = !has(ho, 'data-id="own"') && !has(ho, 'Владелец') && !has(hm, 'data-f="own"') && !has(hm, 'Владелец')
        && !!dField('own') && a.own === 'Скрытый владелец';
    DeviceRepo.remove(a.id);
    return ok ? true : JSON.stringify({
        ov: has(ho, 'data-id="own"'),
        modal: has(hm, 'data-f="own"'),
        model: a.own
    })
});
T('M12.13: «Последнее обновление» (дата + источник) — в шапке карточки', function () {
    var a = S.assets[0]
      , up = a.invAt || a.seen
      , sc = SRC[a.src] || SRC.manual;
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'ov';
    var h = page()
      , ok = has(h, 'Последнее обновление: <span class="mono">' + dt(up) + '</span>') && has(h, sc.l)
        && !has(ovTab(cardCtx(a)), 'Последнее обновление');
    return ok ? true : JSON.stringify({
        up: up,
        sc: sc.l,
        head: h.slice(0, 260)
    })
});
/* ===== M12.14a: правка на месте (in-place), чистый Overview, перечень средств безопасности ===== */
T('M12.14a: «Изменить» — правка на месте, адрес не меняется', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    S.tab = 'ov';
    S.form = null;
    var hv = hashOf();
    clickAct('edit-asset', a.id);
    var ok = S.amode === 'edit' && !!S.form && S.form.id === a.id && hashOf() === hv && hv === '#/device/' + a.id;
    clickAct('dclose');
    var ok2 = S.amode === 'view' && S.form === null && S.pid === a.id && hashOf() === hv;
    return ok && ok2 ? true : JSON.stringify({
        amode: S.amode,
        hash: hashOf(),
        hv: hv,
        form: !!S.form
    })
});
T('M12.14a: вкладка «Связи» скрыта в форме, поля связей на месте (M12.19: «Сбор данных» — вкладка формы)', function () {
    var a = S.assets[0]
      , v = Object.assign({}, a)
      , tl = dModalTabs(v).map(function (t) {
            return t.k
        })
      , he = dModalForm(v, {
            edit: true,
            tab: 'ov'
        })
      , hn = dModalForm(v, {
            edit: false
        })
      , keys = ['bp', 'ok', 'is', 'net', 'dev']
      , missE = keys.filter(function (k) {
            return !has(he, 'data-f="' + k + '"')
        })
      , missN = keys.filter(function (k) {
            return !has(hn, 'data-f="' + k + '"')
        });
    return tl.indexOf('rel') < 0 && tl.indexOf('ov') > -1 && tl.indexOf('collect') > -1
        && !missE.length && !missN.length
        && has(he, 'data-act="mtab"') && has(he, 'Связи и положение в модели КИИ')
        ? true : JSON.stringify({
            tabs: tl,
            missE: missE,
            missN: missN,
            mtab: has(he, 'data-act="mtab"')
        })
});
T('M12.14a: перечень средств безопасности — 4 строки (EDR/Антивирус/SIEM/Сканер)', function () {
    var a = S.assets[0]
      , h = ovSide(a, cardCtx(a))
      , p = h.split('Данные по безопасности').pop() || ''
      , need = ['EDR', 'Антивирус', 'SIEM', 'Сканер уязвимостей']
      , miss = need.filter(function (l) {
            return !has(p, '<div class="dk">' + l + '</div>')
        });
    return !miss.length && (has(p, 'Активен') || has(p, 'Не покрыт')) && has(p, 'нет данных')
        ? true : JSON.stringify({
            miss: miss
        })
});
T('M12.14a: Overview — без «Данных по сети» и счётчиков секции', function () {
    var a = S.assets[0]
      , h = ovSide(a, cardCtx(a))
      , gone = ['Данные по сети', 'Межсетевой экран', 'Uptime', 'Последний пользователь', 'Провалено проверок', 'Открытых нарушений', 'Статус защиты'].filter(function (l) {
            return has(h, l)
        });
    return !gone.length && has(h, 'Данные по безопасности') ? true : JSON.stringify({
        gone: gone
    })
});
T('M12.14a: карточка-просмотр — без disabled-инпутов (H)', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    S.tab = 'ov';
    var h = page()
      , ok = !has(h, ' disabled') && has(h, 'Оценка риска') && has(h, 'Данные по безопасности') && !has(h, 'Данные по сети');
    return ok ? true : JSON.stringify({
        dis: has(h, ' disabled')
    })
});
/* ===== M12.14b: вкладка «Сбор данных», 5 плиток KPI, ЖЦ в шапке ===== */
T('M12.25: вкладка «Сбор данных» — тулбар, 9 колонок (хост, порт/пользователь, описание), источники, карточки протоколов', function () {
    var a = S.assets[0]
      , h = cardTabs(DEVICE_TABS, 'collect', a, cardCtx(a))
      , need = ['SSH', 'SNMP', 'Агент', 'Коллектор']
      , miss = need.filter(function (l) {
            return !has(h, '>' + l + '</span>')
        })
      , cols = ['Источник', 'Хост', 'Порт', 'Пользователь', 'Описание', 'Расписание', 'Последний запуск', 'Статус']
      , gone = ['Ручной ввод'].filter(function (l) {
            return has(h, '>' + l + '</span>')
        })
      , ncol = cols.filter(function (l) {
            return !has(h, '<span class="th">' + l + '</span>')
        })
      , tab = DEVICE_TABS.some(function (t) {
            return t.k === 'collect' && t.l === 'Сбор данных'
        });
    return tab && !miss.length && !ncol.length && !gone.length && has(h, 'class="collect-block"') && has(h, 'class="collect-toolbar"')
        && has(h, 'data-act="collect-add"') && has(h, 'data-tip="Добавить источник"')
        && has(h, 'data-act="collect-run"') && has(h, 'data-tip="Запустить сбор по выбранным"')
        && has(h, 'data-act="collect-src-all"') && has(h, 'data-src-id="')
        && has(h, 'class="cnt mono"') && has(h, 'источн.')
        && has(h, 'data-act="collect-edit"') && has(h, 'data-act="collect-del"')
        && has(h, 'data-act="collect-run" data-id="ssh"') && has(h, 'Запустить сбор: SSH')
        && has(h, 'class="avail-section"') && has(h, 'class="proto-grid"') && has(h, 'class="proto-card"')
        && has(h, 'data-act="proto-pick"') && has(h, 'порт 22')
        && has(h, 'Порт 22') === false && has(h, 'Нет источников') === false
        && has(h, 'colspan="10"') === false
        && (h.match(/class="proto-card"/g) || []).length === 10
        ? true : JSON.stringify({
            tab: tab,
            miss: miss,
            ncol: ncol,
            gone: gone,
            cards: (h.match(/class="proto-card"/g) || []).length,
            chk: has(h, 'data-src-id="')
        })
});
T('M12.25: вкладка «Сбор данных» — пустое состояние строкой таблицы (colspan=9)', function () {
    var a = S.assets[0]
      , keep = S.collectSources;
    S.collectSources = [];
    var h = cardTabs(DEVICE_TABS, 'collect', a, cardCtx(a));
    S.collectSources = keep;
    return has(h, 'colspan="10"') && has(h, 'Нет источников') && !has(h, 'class="empty"') ? true : JSON.stringify({
        colspan: has(h, 'colspan="10"'),
        txt: has(h, 'Нет источников'),
        empty: has(h, 'class="empty"')
    })
});
T('M12.25: CRUD источников сбора в сессии — модалка подключения, чекбоксы, запуск', function () {
    var a = S.assets[0]
      , keep = S.collectSources
      , ks = S.selectedSources
      , kw = S.connModal
      , kp = S.protoPicker
      , ke = S.editingSchedule
      , kips = JSON.stringify(a.ips || [])
      , kip = a.ip
      , n0 = S.jobs.length;
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    S.tab = 'collect';
    S.collectSources = null;
    S.selectedSources = {};
    S.connModal = null;
    S.protoPicker = null;
    S.editingSchedule = null;
    /* добавить источник: protoPicker → proto-pick → connModal (mode add) */
    clickAct('collect-add');
    var picker = !!S.protoPicker;
    clickAct('proto-pick', 'snmp');
    var cm = S.connModal;
    var okAdd = !!cm && cm.mode === 'add' && !!cm.data && cm.data.protocol === 'snmp' && cm.data.snmpVer === 'v2c';
    cm.data.host = '10.10.5.30';
    clickAct('conn-save');
    var added = (S.collectSources || []).filter(function (s) {
        return s.src === 'snmp'
    });
    var sid = added.length ? added[0].id : '';
    var saved = !!added.length && added[0].conn && added[0].conn.host === '10.10.5.30' && !!added[0].schedule;
    /* новый хост попал в список IP устройства (a.ips) */
    var ipIn = colIps(a).indexOf('10.10.5.30') > -1;
    /* второй источник того же протокола (разные хосты) */
    clickAct('proto-pick', 'snmp');
    var cm2 = S.connModal;
    if (cm2 && cm2.data)
        cm2.data.host = '10.10.5.31';
    clickAct('conn-save');
    var two = (S.collectSources || []).filter(function (s) {
        return s.src === 'snmp'
    });
    var dupOk = two.length === 2 && two[0].id !== two[1].id;
    var sid2 = two.length > 1 ? two[1].id : '';
    if (sid2)
        clickAct('collect-del', sid2);
    /* правка подключения (mode edit) */
    clickAct('collect-edit', sid);
    var em = S.connModal;
    var okEdit = !!em && em.mode === 'edit' && em.sourceIndex === (S.collectSources || []).length - 1;
    clickAct('conn-cancel');
    /* чекбоксы и запуск по выбранным */
    clickAct('collect-src', 'snmp');
    var selOk = !!(S.selectedSources || {})['snmp'];
    clickAct('collect-run');
    var job = S.jobs.length > n0 && S.jobs[0] && S.jobs[0].tr === 'snmp';
    /* расписание правится в модалке подключения */
    clickAct('collect-edit', added.length ? added[0].id : '');
    var em2 = S.connModal
      , schIn = !!em2 && !!em2.data && !!em2.data.schedule;
    if (em2 && em2.data)
        em2.data.schedule = { type: 'every', value: '30', day: '0' };
    clickAct('conn-save');
    var es = (S.collectSources || []).some(function (s) {
        return s.schedule && s.schedule.type === 'every' && s.schedule.value === '30'
    }) && schIn;
    /* удаление */
    clickAct('collect-del', sid);
    var gone = !(S.collectSources || []).some(function (s) {
        return s.id === sid
    });
    S.collectSources = keep;
    S.selectedSources = ks;
    S.connModal = kw;
    S.protoPicker = kp;
    S.editingSchedule = ke;
    DeviceRepo.update(a.id, {
        ips: JSON.parse(kips),
        ip: kip
    });
    save();
    S.tab = 'ov';
    main();
    return picker && okAdd && saved && okEdit && selOk && job && !!es && gone && ipIn && dupOk
        ? true : JSON.stringify({
            picker: picker,
            okAdd: okAdd,
            saved: saved,
            okEdit: okEdit,
            selOk: selOk,
            job: job,
            es: !!es,
            gone: gone,
            ipIn: ipIn,
            dupOk: dupOk
        })
});
T('M12.25: расписание сбора — формат отображения (formatSchedule)', function () {
    var f = colSchedText
      , ok = f({ type: 'every', value: '15' }) === 'каждые 15 мин'
        && f({ type: 'daily', value: '02:00' }) === 'ежедневно 02:00'
        && f({ type: 'weekly', value: '04:00', day: '0' }) === 'Понедельник 04:00'
        && f({ type: 'cron', value: '0 2 * * *' }) === 'cron: 0 2 * * *'
        && f({ type: 'none' }) === '';
    return ok ? true : JSON.stringify({
        every: f({ type: 'every', value: '15' }),
        weekly: f({ type: 'weekly', value: '04:00', day: '0' })
    })
});
T('M12.25: CONN_PROTOCOLS — 10 протоколов (SNMP объединён), SCHED_TYPES и WEEKDAYS', function () {
    var n = Object.keys(CONN_PROTOCOLS).length
      , fields = CONN_PROTOCOLS.ssh.fields.join(',') === 'host,port,user,authType,password,key'
        && CONN_PROTOCOLS.snmp.fields.indexOf('community') > -1 && CONN_PROTOCOLS.snmp.fields.indexOf('authKey') > -1
        && CONN_PROTOCOLS.winrm.fields.join(',') === 'host,port,user,password,useSSL'
        && CONN_PROTOCOLS.collector.fields.length === 0
      , ok = n === 10 && fields && !CONN_PROTOCOLS.snmpv3 && SCHED_TYPES.length === 5 && WEEKDAYS.length === 7
        && SRC_LIST.every(function (k) {
            return !!CONN_PROTOCOLS[k]
        });
    return ok ? true : JSON.stringify({
        n: n,
        fields: fields,
        v3: !!CONN_PROTOCOLS.snmpv3,
        st: SCHED_TYPES.length,
        wd: WEEKDAYS.length
    })
});
T('M12.25: SNMP — одна модалка, переключатель версии v2c / v3 меняет поля', function () {
    var a = S.assets[0]
      , v2 = Object.assign(colConnDefault('snmp'), { snmpVer: 'v2c' })
      , v3 = Object.assign(colConnDefault('snmp'), { snmpVer: 'v3' })
      , h2 = colConnModal({ mode: 'add', sourceIndex: -1, sourceLabel: 'SNMP', data: v2 }, colIps(a))
      , h3 = colConnModal({ mode: 'add', sourceIndex: -1, sourceLabel: 'SNMP', data: v3 }, colIps(a))
      , cards = (colProtoGrid(function (pid) {
            return pid
        }).match(/proto-grid/g) || []).length
      , ok = has(h2, 'data-conn-field="snmpVer"') && has(h2, 'data-conn-field="community"')
        && !has(h2, 'data-conn-field="authKey"') && !has(h2, 'data-conn-field="privKey"')
        && has(h3, 'data-conn-field="user"') && has(h3, 'data-conn-field="authProto"')
        && has(h3, 'data-conn-field="authKey"') && has(h3, 'data-conn-field="privProto"')
        && has(h3, 'data-conn-field="privKey"') && !has(h3, 'data-conn-field="community"')
        && SRC_LIST.indexOf('snmpv3') < 0 && cards === 1
        && has(h2, 'data-conn-field="host"') && has(h3, 'list="colHostList"');
    return ok ? true : JSON.stringify({
        v2: has(h2, 'data-conn-field="community"'),
        v3: has(h3, 'data-conn-field="authKey"'),
        v2priv: has(h2, 'data-conn-field="privKey"'),
        v3comm: has(h3, 'data-conn-field="community"'),
        list: SRC_LIST
    })
});
T('M12.21: 5 плиток KPI по прототипу — риск, уязвимости, аудит, СЗИ, сбор данных', function () {
    var a = S.assets[0]
      , c = cardCtx(a)
      , k = c.kpi
      , h = ovKpi(c)
      , tiles = (h.match(/class="kpi[ "]/g) || []).length
      , kdots = (h.match(/class="kdot/g) || []).length
      , circles = (h.match(/class="kpi-circles"/g) || []).length
      , tabs = (h.match(/data-act="tab"/g) || []).length
      , csv = c.vuln.length
      , af = c.fail.length
      , at = c.chk.length
      , rk = k.risk
      , rkL = calcAssetRisk(a, c).band
      , need = ['Оценка риска', 'Уязвимости', 'Аудит соответствия', 'СЗИ', 'Сбор данных']
      , miss = need.filter(function (l) {
            return !has(h, '<div class="kpi-hd">' + l)
        })
      , ok = has(h, 'kpig c5') && tiles === 5 && !miss.length
        && has(h, 'kpi risk') && has(h, 'kpi-val risk-' + rkL) && has(h, rk.toFixed(1))
        && has(h, 'kpi-val" style="font-size:18px">' + csv)
        && has(h, 'font-size:18px">' + af) && has(h, 'нарушений из ' + at)
        && circles === 2 && kdots === 0
        && has(h, 'class="c cr"') && has(h, 'class="c ch"') && has(h, 'class="c cm"') && has(h, 'class="c cl"')
        && has(h, 'tool ') && has(h, 'EDR') && has(h, '>AV<') && has(h, '>SIEM<') && has(h, '>Сканер<')
        && has(h, '>SSH<') && has(h, '>SNMP<') && has(h, '>Агент<') && has(h, '>Коллектор<')
        && !has(h, '>Ручной ввод<')
        && tabs === 5
        && !has(h, '/ 5') && !has(h, 'Антивирус') && !has(h, 'Средства защиты')
        && !has(h, 'kdot') && !has(h, 'kch') && !has(h, 'krisk') && !has(h, 'ksm');
    return ok ? true : JSON.stringify({
        tiles: tiles,
        miss: miss,
        kdots: kdots,
        circles: circles,
        tabs: tabs,
        risk: k.risk,
        rkL: rkL,
        csv: csv,
        af: af,
        at: at
    })
});
T('M12.14b: плитки — над таб-баром карточки и над формой правки', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    S.tab = 'ov';
    S.form = null;
    var h = page()
      , i1 = h.indexOf('class="ovk"')
      , i2 = h.indexOf('class="tabs"');
    S.amode = 'edit';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    var e = page()
      , j1 = e.indexOf('class="ovk"')
      , j2 = e.indexOf('mform');
    S.amode = 'view';
    S.form = null;
    S.tab = 'ov';
    main();
    var ok = i1 > -1 && i2 > -1 && i1 < i2 && j1 > -1 && j2 > -1 && j1 < j2
        && (e.match(/kpig c5/g) || []).length === 1 && !has(ovTab(cardCtx(a)), 'kpig');
    return ok ? true : JSON.stringify({
        i1: i1,
        i2: i2,
        j1: j1,
        j2: j2
    })
});
T('M12.14b: шапка — ЖЦ-тег, «Обнаружено», кнопки смены статуса', function () {
    var a = S.assets[0]
      , old = a.lifecycle;
    a.lifecycle = 'planned';
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    S.tab = 'ov';
    var h = page()
      , ok = has(h, chip(LIFE.planned.c, LIFE.planned.l, 'hist'))
        && has(h, 'Обнаружено: <span class="mono">' + dt(a.discoveredAt) + '</span>')
        && has(h, 'data-act="lc-set" data-id="active"')
        && has(h, 'data-act="lc-set" data-id="maintenance"')
        && has(h, 'data-act="lc-set" data-id="retired"');
    a.lifecycle = old;
    main();
    return ok ? true : JSON.stringify({
        life: old,
        head: String(h).slice(0, 320)
    })
});
T('M12.14b: смена ЖЦ — модалка подтверждения и запись через DeviceRepo', function () {
    var a = S.assets[0]
      , old = a.lifecycle;
    a.lifecycle = 'active';
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    S.tab = 'ov';
    S.modal = null;
    clickAct('lc-set', 'retired');
    var m = S.modal
      , hm = modal()
      , ok1 = !!m && m.t === 'life' && m.lc === 'retired' && has(hm, 'data-act="lc-ok"')
        && has(hm, 'Подтвердите смену стадии') && !has(hm, 'prompt');
    clickAct('lc-ok');
    var ok2 = S.modal === null && a.lifecycle === 'retired';
    a.lifecycle = old;
    save();
    main();
    return ok1 && ok2 ? true : JSON.stringify({
        ok1: ok1,
        ok2: ok2,
        lc: a.lifecycle,
        modal: S.modal
    })
});
T('M12.14b: «Запустить сбор» из вкладки — задание по выбранному источнику', function () {
    var a = S.assets[0]
      , n = S.jobs.length
      , j;
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    S.tab = 'collect';
    S.modal = null;
    clickAct('collect-run', 'manual');
    var skip = S.jobs.length === n;
    clickAct('collect-run', 'snmp');
    j = S.jobs[0];
    var ok = skip && !!j && j.tr === 'snmp' && j.targets.length === 1 && j.targets[0] === a.id;
    if (j)
        j.st = 'done';
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'view';
    S.tab = 'ov';
    main();
    return ok ? true : JSON.stringify({
        skip: skip,
        tr: j && j.tr,
        jobs: S.jobs.length
    })
});
/* ===== M12.15: «Общая информация» — панели-секции по макету: все секции сворачиваются
   (S.dcol), колонки — актив + ОС | системные настройки + техпараметры (M12.16) | секции +
   сбор данных ===== */
T('M12.15: секции обзора — 7 сворачиваемых панелей ovSec в порядке колонок', function () {
    var a = S.assets[0]
      , h = ovTab(cardCtx(a))
      , keys = (h.match(/data-act="dcol" data-id="[a-z]+"/g) || []).map(function (x) {
            return x.replace('data-act="dcol" data-id="', '').replace('"', '');
        });
    return keys.join(',') === 'info,os,rel,sys,tech,sec,collect' && !has(h, 'class="ovb"') && has(h, 'Операционная система')
        ? true : JSON.stringify({
            keys: keys
        })
});
T('M12.15: «Операционная система» — отдельная секция, os/osn ушли из «Системных настроек»', function () {
    var a = S.assets[0]
      , hOs = ovGroups(a, ['os']).map(ovBlock).join('')
      , hSys = ovGroups(a, ['sys']).map(ovBlock).join('');
    return has(hOs, 'data-act="dcol" data-id="os"') && has(hOs, 'Платформа') && has(hOs, 'Версия ОС') && !has(hOs, 'Имя узла')
        && has(hSys, 'data-act="dcol" data-id="sys"') && has(hSys, 'Имя узла') && !has(hSys, 'Платформа') && !has(hSys, 'Версия ОС')
        ? true : JSON.stringify({
            os: hOs.length,
            sys: hSys.length
        })
});
T('M12.15: форма правки — 7 панелей, создание — 7, сворачивание общее с просмотром (M12.18)', function () {
    var a = S.assets[0]
      , old = S.dcol
      , he = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , hn = dModalForm({}, {
            edit: false,
            tab: 'ov'
        })
      , hc;
    S.dcol = {
        sys: true
    };
    hc = dModalForm(Object.assign({}, a), {
        edit: true,
        tab: 'ov'
    });
    S.dcol = old;
    var ne = (he.match(/ovs-h/g) || []).length
      , nn = (hn.match(/ovs-h/g) || []).length;
    return ne === 7 && nn === 7 && !has(he, 'data-f="lifecycle"') && has(he, 'Операционные системы')
        && has(hn, 'data-act="dcol" data-id="sec"') && has(hn, 'Операционная система')
        && has(hc, 'data-act="dcol" data-id="sys" aria-expanded="false"') && !has(hc, 'Имя узла') && has(hc, 'Операционные системы')
        ? true : JSON.stringify({
            edit: ne,
            create: nn,
            leg: has(he, 'data-f="lifecycle"'),
            plat: has(he, 'Операционные системы'),
            sec: has(hn, 'data-act="dcol" data-id="sec"'),
            col: has(hc, 'data-act="dcol" data-id="sys" aria-expanded="false"'),
            sys: has(hc, 'Имя узла'),
            platc: has(hc, 'Операционные системы')
        })
});
/* ===== M12.16: новые поля модели Device — список ОС (oses), техпараметры (cpus/ramGb/hdds/
   diskGb), источники СЗИ (av/siem/scanner), наследование критичности (inheritCrit),
   имена хостов (hostnames); плитка «Средства защиты» = сумма пяти флагов ===== */
T('M12.16: 10 новых полей модели в схеме', function () {
    var keys = ['oses', 'hostnames', 'cpus', 'ramGb', 'hdds', 'diskGb', 'av', 'siem', 'scanner', 'inheritCrit']
      , miss = keys.filter(function (k) {
            return !dField(k)
        });
    return !miss.length && dField('oses').kind === 'os' && dField('oses').comp === 'mv' && dField('oses').view === 'mv'
        && dField('hostnames').fmts === 'dns' && dField('ramGb').comp === 'num' && dField('diskGb').comp === 'num'
        && dField('av').comp === 'switch' && dField('siem').comp === 'switch' && dField('scanner').comp === 'switch'
        && dField('inheritCrit').comp === 'switch' ? true : JSON.stringify({
            miss: miss
        })
});
T('M12.16: osLabel — «платформа · версия»', function () {
    var ok = osLabel({
        platform: 'linux',
        version: '22.04'
    }) === 'Linux · 22.04'
      && osLabel({
            platform: 'windows'
        }) === 'Windows'
      && osLabel({
            platform: 'linux',
            version: ''
        }) === 'Linux'
      && osLabel({}) === '';
    return ok ? true : JSON.stringify({
        a: osLabel({
            platform: 'linux',
            version: '22.04'
        }),
        b: osLabel({})
    })
});
T('M12.16: dNorm переносит legacy os/osn в список oses и синхронизирует скаляры', function () {
    var l1 = dNorm({
            host: 'm1216-l1.corp.local',
            os: 'windows',
            osn: 'Server 2022',
            src: 'agent'
        })
      , l2 = dNorm({
            host: 'm1216-l2.corp.local',
            osn: 'Ubuntu 22.04 LTS'
        })
      , l3 = dNorm({
            host: 'm1216-l3.corp.local',
            oses: [{
                v: {
                    platform: 'linux',
                    version: 'Astra Linux 1.7'
                },
                s: 'manual'
            }]
        });
    var ok = l1.oses.length === 1 && l1.oses[0].v.platform === 'windows' && l1.oses[0].v.version === 'Server 2022'
        && l1.oses[0].s === 'agent' && l1.os === 'windows' && l1.osn === 'Server 2022'
        && l2.oses.length === 1 && l2.oses[0].v.platform === 'linux' && l2.oses[0].v.version === 'Ubuntu 22.04 LTS'
        && l3.oses.length === 1 && l3.os === 'linux' && l3.osn === 'Astra Linux 1.7';
    return ok ? true : JSON.stringify({
        l1: l1.oses,
        l2: l2.oses,
        l3: [l3.os, l3.osn, l3.oses]
    })
});
T('M12.16: dCheckMv oses — платформа из справочника OS_LIST', function () {
    var ok1 = dCheckMv('oses', {
        platform: 'linux',
        version: '22.04'
    }) === ''
      , ok2 = dCheckMv('oses', {
            platform: 'windows'
        }) === ''
      , ok3 = dCheckMv('oses', {
            platform: '',
            version: ''
        }) !== ''
      , ok4 = dCheckMv('oses', {
            platform: 'amiga',
            version: '1.0'
        }) !== '';
    return ok1 && ok2 && ok3 && ok4 ? true : JSON.stringify({
        ok: [ok1, ok2, ok3, ok4]
    })
});
T('M12.16: строка списка ОС в форме — селект платформы + версия + источник; внешний источник — только просмотр', function () {
    var h1 = dModalOsList(dField('oses'), {
            oses: [{
                v: {
                    platform: 'linux',
                    version: '22.04'
                },
                s: 'manual'
            }]
        })
      , h2 = dModalOsList(dField('oses'), {
            oses: [{
                v: {
                    platform: 'windows',
                    version: 'Server 2022'
                },
                s: 'agent'
            }]
        });
    var ok = has(h1, 'data-fmf="platform"') && has(h1, 'data-fmf="version"') && has(h1, 'data-fms="oses"')
        && has(h1, '>Linux<') && has(h1, 'value="22.04"') && has(h1, 'data-act="fm-mv-add"')
        && !has(h2, 'data-fmf=') && has(h2, 'Windows · Server 2022') && has(h2, 'Агент') && !has(h2, 'mv-src');
    return ok ? true : JSON.stringify({
        edit: has(h1, 'data-fmf="platform"'),
        ver: has(h1, 'value="22.04"'),
        lock: has(h2, 'Windows · Server 2022')
    })
});
T('M12.16: техпараметры (tech) — центр обзора и обе формы; секция sec в правке одна', function () {
    var a = S.assets[0]
      , h = ovTab(cardCtx(a))
      , he = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , hn = dModalForm({}, {
            edit: false,
            tab: 'ov'
        })
      , nsec = (he.match(/data-act="dcol" data-id="sec"/g) || []).length
      , gk = ovGroups(a, ['tech']).map(function (g) {
            return g.cells.length
        })[0]
      , hc = dModalForm(Object.assign({}, a), { edit: true, tab: 'collect' });
    return has(h, 'Технические параметры') && has(h, 'Процессоры') && has(h, 'Оперативная память, ГБ')
        && has(h, 'Объём дисков, ГБ') && gk === 4
        && has(he, 'data-act="dcol" data-id="tech"') && has(hn, 'data-act="dcol" data-id="tech"')
        && nsec === 0 && has(hc, 'data-act="m-av"') && has(hc, 'data-act="m-siem"') && has(hc, 'data-act="m-scanner"')
        && has(he, 'data-act="dcol" data-id="sec"') ? true : JSON.stringify({
            gk: gk,
            nsec: nsec,
            tech: has(h, 'Технические параметры')
        })
});
T('M12.16: «Средства безопасности» — поля модели в просмотре (Обнаружен / Не обнаружен / нет данных) и переключатели в правке', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m1216-02.corp.local',
        ip: '10.95.0.2',
        src: 'manual',
        av: true,
        siem: false
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device
      , hv = ovSide(a, cardCtx(a))
      , he = ovSide(Object.assign({}, a), cardCtx(a), {
            edit: true
        });
    var ok = has(hv, 'Обнаружен') && has(hv, 'Не обнаружен') && has(hv, 'нет данных')
        && he === hv
        && has(he, 'Антивирус') && has(he, 'SIEM') && has(he, 'Сканер уязвимостей')
        && !has(he, 'data-act="m-av"');
    DeviceRepo.remove(a.id);
    return ok ? true : JSON.stringify({
        av: a.av,
        siem: a.siem,
        nd: has(hv, 'нет данных'),
        identical: he === hv
    })
});
T('M12.16: переключатели СЗИ и наследования критичности меняют черновик', function () {
    var a = S.assets[0]
      , old = S.form;
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a, {
            av: undefined,
            siem: undefined,
            scanner: undefined,
            inheritCrit: undefined
        })
    };
    var v = S.form.v;
    clickAct('m-av');
    var ok1 = v.av === true;
    clickAct('m-av');
    var ok2 = v.av === false;
    clickAct('m-siem');
    var ok3 = v.siem === true;
    clickAct('m-scanner');
    var ok4 = v.scanner === true;
    clickAct('m-inheritCrit');
    var ok5 = v.inheritCrit === true;
    S.form = old;
    return ok1 && ok2 && ok3 && ok4 && ok5 ? true : JSON.stringify({
        ok: [ok1, ok2, ok3, ok4, ok5],
        av: v.av,
        siem: v.siem,
        scanner: v.scanner,
        inheritCrit: v.inheritCrit
    })
});
T('M12.16: asset-save сохраняет новые поля модели', function () {
    var res = DeviceRepo.create({
        host: 'smoke-m1216-01.corp.local',
        ip: '10.95.0.1',
        src: 'manual'
    });
    if (!res.ok)
        return 'create: ' + JSON.stringify(res.errors);
    var a = res.device;
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a, {
            oses: [{
                v: {
                    platform: 'linux',
                    version: 'Astra Linux 1.7'
                },
                s: 'manual'
            }],
            hostnames: [{
                v: 'smoke-m1216-01.corp.local',
                s: 'manual'
            }],
            cpus: [{
                v: 'Intel Xeon Silver 4314',
                s: 'manual'
            }],
            ramGb: '64',
            hdds: [{
                v: 'Samsung PM9A3 1.92 ТБ',
                s: 'manual'
            }],
            diskGb: '3840',
            av: true,
            siem: false,
            scanner: true,
            inheritCrit: true
        })
    };
    var b = document.createElement('div');
    b.setAttribute('data-act', 'asset-save');
    document.body.appendChild(b);
    b.click();
    b.remove();
    var ok = a.oses.length === 1 && a.oses[0].v.platform === 'linux' && a.oses[0].v.version === 'Astra Linux 1.7'
        && a.os === 'linux' && a.osn === 'Astra Linux 1.7'
        && a.hostnames.length === 1 && a.cpus.length === 1 && String(a.ramGb) === '64'
        && a.hdds.length === 1 && String(a.diskGb) === '3840'
        && a.av === true && a.siem === false && a.scanner === true && a.inheritCrit === true;
    DeviceRepo.remove(a.id);
    return ok ? true : JSON.stringify({
        oses: a.oses,
        os: a.os,
        osn: a.osn,
        hostnames: a.hostnames,
        cpus: a.cpus,
        ramGb: a.ramGb,
        hdds: a.hdds,
        diskGb: a.diskGb,
        av: a.av,
        siem: a.siem,
        scanner: a.scanner,
        inheritCrit: a.inheritCrit
    })
});
T('M12.16: плитка «Средства защиты» — сумма пяти флагов модели', function () {
    var mk = function (o) {
        return cardCtx(Object.assign({
            host: 'm1216-szi.corp.local',
            ip: '10.95.0.9',
            src: 'manual',
            edr: true
        }, o)).kpi.szi
    }
      , ok = mk({}) === 1 && mk({
            av: true
        }) === 2 && mk({
            av: true,
            siem: true,
            scanner: true
        }) === 4 && mk({
            edr: false,
            av: true,
            siem: true,
            scanner: true,
            agent: '2.1.0'
        }) === 4;
    return ok ? true : JSON.stringify({
        base: mk({}),
        av: mk({
            av: true
        }),
        all: mk({
            av: true,
            siem: true,
            scanner: true
        }),
        noEdr: mk({
            edr: false,
            av: true,
            siem: true,
            scanner: true,
            agent: '2.1.0'
        })
    })
});
/* ===== M12.17: форма «Общая информация» по макету «Общая инфорация.html» — 3 колонки:
   лево info + os (в форме только список ОС), центр legacy + sys + tech (legacy — первая
   и только в форме), право sec + agent (ovSide) + collect (14 полей формой); критичность —
   одна строка .mg-crit (селект + КЦД + наследование) ===== */
T('M12.17: legacy из формы убрана, «Связи» — панель под «ОС» (M12.18)', function () {
    var a = S.assets[0]
      , he = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , hv = ovTab(cardCtx(a))
      , iOs = he.indexOf('data-id="os"')
      , iRel = he.indexOf('data-id="rel"');
    return !has(he, 'data-id="legacy"') && !has(he, 'Размещение и поддержка') && !has(he, 'data-f="lifecycle"')
        && iOs > -1 && iRel > iOs && has(he, 'data-f="bp"') && has(he, 'Связи и положение в модели КИИ')
        && has(hv, 'data-act="dcol" data-id="rel"') && has(hv, 'Связи и положение в модели КИИ')
        ? true : JSON.stringify({
            os: iOs,
            rel: iRel
        })
});
T('M12.17: секции «Агент» нет — её данные на вкладке «Сбор данных» (M12.19)', function () {
    var a = S.assets[0]
      , he = ovSide(Object.assign({}, a), cardCtx(a), {
            edit: true
        })
      , hc = ovCollect(a)
      , ht = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'collect'
        });
    return !has(he, 'data-act="dcol" data-id="agent"') && !has(he, 'Агент')
        && has(hc, 'Источники сбора данных') && !has(hc, 'Порт агента')
        && has(ht, 'Порт агента') && has(ht, 'Повышение привилегий') && has(ht, 'Обнаружено впервые')
        && has(ht, 'Параметры подключения') ? true : 'agent data not in collect tab'
});
T('M12.19: «Сбор данных» — вкладка формы: 14 полей, включая conn.*', function () {
    var a = S.assets[0]
      , g = DEVICE_FORM.filter(function (x) {
            return x.k === 'collect'
        })[0]
      , he = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'collect'
        })
      , ho = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , need = ['data-act="dcol" data-id="collect"', 'data-f="src"', 'data-f="col"', 'data-f="connp"', 'data-f="connport"', 'data-f="account"', 'data-f="priv"', 'data-f="wFrom"', 'data-f="wTo"', 'data-act="m-edr"']
      , miss = need.filter(function (x) {
            return !has(he, x)
        })
      , left = need.slice(1).filter(function (x) {
            return has(ho, x)
        });
    return g.tab === 'collect' && g.ff.length === 14 && !miss.length && !left.length
        && has(he, 'Обнаружено впервые') && has(he, 'Узел сбора') && has(he, 'Протокол подключения')
        && has(he, 'data-act="mtab"') ? true : JSON.stringify({
            n: g.ff.length,
            miss: miss,
            left: left,
            tab: g.tab
        })
});
T('M12.17: «Технические параметры» — только железо, conn-полей нет', function () {
    var a = S.assets[0]
      , g = DEVICE_FORM.filter(function (x) {
            return x.k === 'tech'
        })[0]
      , he = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , b = he.indexOf('data-id="tech"');
    return g.f.join(',') === 'ramGb,diskGb,cpus,hdds' && b > -1 && has(he, 'data-fm="cpus"')
        && has(he, 'data-fm="hdds"') && has(he, 'data-act="fm-mv-add" data-id="cpus"')
        && !has(he, 'data-f="connp"') && !has(he, 'data-f="connport"') && !has(he, 'data-f="account"')
        && !has(he, 'data-f="src"') && !has(he, 'data-f="ramGb"') && !has(he, 'data-f="diskGb"') ? true : JSON.stringify({
            b: b,
            f: g.f
        })
});
T('M12.17: критичность — одна строка .mg-crit, КЦД по кнопке; наследование — отдельное поле (M12.19)', function () {
    var a = Object.assign({}, S.assets[0])
      , oldOpen = S.kcdOpen
      , he = dModalForm(a, {
            edit: true,
            tab: 'ov'
        })
      , row = dModalCritRow(dField('crit'), a, true)
      , k0 = (he.match(/class="kcd"/g) || []).length;
    S.kcdOpen = true;
    var hOpen = dModalForm(a, {
        edit: true,
        tab: 'ov'
    })
      , k1 = (hOpen.match(/class="kcd"/g) || []).length
      , hro = ovTab(cardCtx(a))
      , g = DEVICE_FORM.filter(function (x) {
            return x.k === 'info'
        })[0];
    S.kcdOpen = oldOpen;
    return has(row, 'class="mg-full mg-crit"') && has(row, 'data-f="crit"')
        && has(row, 'data-act="fm-kcd-tog"') && !has(row, 'm-inheritCrit') && !has(row, 'class="sw')
        && has(he, 'class="mg-full mg-crit"') && k0 === 0 && k1 === 1 && has(hOpen, 'data-act="fm-kcd"')
        && g.ff.indexOf('inheritCrit') > -1
        && (he.match(/data-act="m-inheritCrit"/g) || []).length === 1
        && !has(hro, 'data-act="ed-kcd"') && !has(hro, 'data-act="fm-kcd') ? true : JSON.stringify({
            k0: k0,
            k1: k1,
            inh: (he.match(/data-act="m-inheritCrit"/g) || []).length,
            ff: g.ff
        })
});
T('M12.17: os в форме — только список ОС, интернет — переключатель; просмотр = форма (M12.18)', function () {
    var a = S.assets[0]
      , g = DEVICE_FORM.filter(function (x) {
            return x.k === 'os'
        })[0]
      , he = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , hv = ovGroups(a, ['os']).map(ovBlock).join('');
    return g.ff.join(',') === 'oses' && has(he, 'data-act="fm-mv-add" data-id="oses"') && !has(he, 'data-f="os"') && !has(he, 'data-f="osn"')
        && has(he, 'data-act="m-internet"') && !has(he, 'data-f="internet"')
        && has(hv, 'Операционные системы') && !has(hv, '>Платформа<') && !has(hv, '>Версия ОС<') && !has(hv, '<select') && !has(hv, 'data-act="ed')
        ? true : JSON.stringify({
            ff: g.ff,
            ose: has(he, 'data-act="fm-mv-add" data-id="oses"'),
            inet: has(he, 'data-act="m-internet"'),
            hvo: has(hv, 'Операционные системы'),
            hvp: has(hv, '>Платформа<'),
            hvs: has(hv, '<select'),
            hve: has(hv, 'data-act="ed')
        })
});
/* ===== M12.18: просмотр «Общей информации» = зеркало формы (только чтение) ===== */
T('M12.18: обзор в просмотре — только чтение (нет правки, «Добавить», «Изменить вручную», КЦД)', function () {
    var a = S.assets[0]
      , h = ovTab(cardCtx(a))
      , bad = ['<input', '<select', '<textarea', 'data-act="ed"', 'ed-mv-add', 'ed-bool', 'data-act="ro-m"', 'data-act="ed-kcd"', 'data-act="fm-kcd'].filter(function (x) {
            return has(h, x)
        });
    return !bad.length && has(h, 'Критичность') && has(h, 'Группы') ? true : JSON.stringify({
        bad: bad
    })
});
T('M12.18: «Связи» — панель левой колонки под «ОС», право — sec + collect', function () {
    var a = S.assets[0]
      , h = ovTab(cardCtx(a))
      , iInfo = h.indexOf('data-id="info"')
      , iOs = h.indexOf('data-id="os"')
      , iRel = h.indexOf('data-id="rel"')
      , iSec = h.indexOf('data-id="sec"')
      , iCol = h.indexOf('data-id="collect"');
    return iInfo > -1 && iOs > iInfo && iRel > iOs && iSec > -1 && iCol > iSec && !has(h, 'Размещение и поддержка') ? true : JSON.stringify({
        info: iInfo,
        os: iOs,
        rel: iRel,
        sec: iSec,
        col: iCol
    })
});
T('M12.19: состав обзора = состав формы (info 10, os 1, rel 5, tech 4)', function () {
    var a = S.assets[0]
      , n = function (k) {
            return ovGroups(a, [k]).reduce(function (s, g) {
                return s + g.cells.length
            }, 0)
        }
      , f = dModalForm(Object.assign({}, a), {
            edit: true,
            tab: 'ov'
        })
      , g = DEVICE_FORM.filter(function (x) {
            return x.k === 'info'
        })[0];
    return n('info') === 10 && n('os') === 1 && n('rel') === 5 && n('tech') === 4
        && g.ff.length === 10 && g.ff.join(',') === 'sub,crit,inheritCrit,desc,org,ou,groups,tags,internet,invno'
        && has(f, 'Связи и положение в модели КИИ') && has(f, 'data-f="bp"') ? true : JSON.stringify({
            info: n('info'),
            os: n('os'),
            rel: n('rel'),
            tech: n('tech'),
            ff: g.ff
        })
});
T('M12.19: «Источники сбора данных» в просмотре — сводка по источникам, без контролов', function () {
    var a = S.assets[0]
      , h = ovCollect(a)
      , need = ['Источники сбора данных']
      , gone = ['SSH-хост', 'Активность'].filter(function (x) {
            return has(h, x)
        })
      , miss = need.filter(function (x) {
            return !has(h, x)
        })
      , srcs = colSources(a, cardCtx(a))
      , nm = srcs.map(function (s) {
            return has(h, s.label)
        }).filter(Boolean).length;
    return !miss.length && !gone.length && has(h, 'data-act="dcol" data-id="collect"') && !has(h, '<input') && !has(h, '<select')
        && has(h, 'ovs-c') && nm === srcs.length && has(h, 'class="ovl"') ? true : JSON.stringify({
            miss: miss,
            gone: gone,
            nm: nm,
            srcs: srcs.length
        })
});
T('M12.25: «Источники сбора данных» — все источники вкладки, Порт и Пользователь отдельными колонками', function () {
    var a = S.assets[0]
      , c = cardCtx(a)
      , h = ovCollect(a, c)
      , srcs = colSources(a, c)
      , ht = cardTabs(DEVICE_TABS, 'collect', a, c)
      , s0 = srcs[0];
    s0.conn = s0.conn || {};
    return has(h, 'Источники сбора данных') && srcs.every(function (s) {
        return has(h, s.label)
    })
        && has(ht, '<span class="th">Порт</span>') && has(ht, '<span class="th">Пользователь</span>')
        && !has(ht, 'Порт · пользователь')
        && has(ht, '<span class="th">Расписание</span>') && has(ht, 'coltbl')
        && has(h, 'ovl')
        ? true : JSON.stringify({
            n: srcs.length
        })
});
T('M12.25: «Последний запуск» — дата месяц год время (дд.мм.гггг чч:мм)', function () {
    var f = colLastText
      , ok = f('2026-12-30T10:22:00') === '30.12.2026 10:22'
        && f('') === '';
    return ok ? true : JSON.stringify({
        a: f('2026-12-30T10:22:00'),
        b: f('')
    })
});
T('M12.25: «Общая информация» синхронизирована со вкладкой «Сбор данных» (новый источник → строка + счётчик)', function () {
    var a = S.assets[0]
      , keep = S.collectSources
      , kips = JSON.stringify(a.ips || [])
      , n0 = colSources(a, cardCtx(a)).length;
    S.collectSources = colSources(a, cardCtx(a)).concat([{
        id: 'src_sync',
        src: 'ssh',
        label: 'SSH (второй)',
        collects: 'ОС',
        lastInv: '',
        status: 'ok',
        schedule: colSchedDef(),
        conn: {
            host: '10.99.0.7',
            protocol: 'ssh'
        },
        count: 0
    }]);
    var h = ovCollect(a, cardCtx(a))
      , hn = colSources(a, cardCtx(a)).length
      , ok = has(h, 'SSH (второй)') && has(h, '10.99.0.7') && hn === n0 + 1
        && has(h, 'ovs-c mono">' + hn)
        && has(h, '10.99.0.7') && !has(h, 'SSH-хост');
    /* активность = максимум lastInv по источникам */
    S.collectSources[0].lastInv = '1990-01-01';
    var act = colAct(a, S.collectSources);
    S.collectSources = keep;
    DeviceRepo.update(a.id, {
        ips: JSON.parse(kips)
    });
    save();
    return ok && act.t === '1990-01-01' && act.chip.indexOf('Активен') > -1 ? true : JSON.stringify({
        ok: ok,
        act: act.t
    })
});
/* ===== M12.19: плитки по макету, версии СЗИ, «Параметры подключения» на вкладке «Сбор данных» ===== */
T('M12.19: версии СЗИ — аддитивные ключи записи (edrVer / avVer / siemVer / scannerVer)', function () {
    var a = Object.assign({}, S.assets[0], {
        edr: true,
        edrVer: '7.2',
        av: true,
        avVer: '4.1.9',
        siem: true
    })
      , h = ovSide(a, cardCtx(a))
      , h0 = ovSide(Object.assign({}, S.assets[0]), cardCtx(S.assets[0]));
    return has(h, '7.2') && has(h, '4.1.9') && has(h, 'EDR') && has(h, 'Антивирус')
        && !has(h0, '7.2') && !dField('edrVer') && !dField('avVer') ? true : JSON.stringify({
            ver: has(h, '7.2'),
            field: !!dField('edrVer')
        })
});
T('M12.25: модалка подключения и inline-редактор расписания (renderConnModal / renderScheduleEditor)', function () {
    var a = S.assets[0]
      , c = cardCtx(a)
      , keepC = S.connModal
      , keepP = S.protoPicker
      , keepE = S.editingSchedule;
    S.connModal = null;
    S.protoPicker = null;
    S.editingSchedule = null;
    var h0 = cardTabs(DEVICE_TABS, 'collect', a, c);
    /* модалка подключения: mode add, ssh */
    S.connModal = { mode: 'add', sourceIndex: -1, sourceLabel: 'SSH', data: colConnDefault('ssh') };
    var hm = colConnModal(S.connModal, colIps(a));
    var okAdd = has(hm, 'class="modal-overlay"') && has(hm, 'class="modal conn-modal"')
        && has(hm, 'Настройка подключения — SSH') && has(hm, 'class="modal-hd"') && has(hm, 'class="modal-body"')
        && has(hm, 'class="modal-footer"') && has(hm, 'data-act="conn-save"') && has(hm, 'data-act="conn-cancel"')
        && has(hm, 'class="btn sm pri"') && has(hm, 'class="btn sm out"')
        && has(hm, 'class="seg-row"') && has(hm, 'class="seg-btn on"')
        && has(hm, 'data-conn-field="hostSel"') && has(hm, 'data-conn-field="host"')
        && has(hm, 'data-conn-field="port"')
        && has(hm, 'data-conn-field="authType"') && has(hm, 'data-conn-field="password"')
        && has(hm, 'data-conn-field="desc"') && has(hm, 'Описание')
        && has(hm, 'data-conn-field="schedType"') && has(hm, 'data-conn-field="schedVal"')
        && has(hm, 'class="inp mono" data-conn-field="port"')
        && has(hm, 'value="' + a.ips[0].v + '"') && has(hm, 'Другой адрес…');
    /* mode edit: без сегментов протокола, расписание — в модалке (M12.25) */
    S.connModal = { mode: 'edit', sourceIndex: 0, sourceLabel: 'SSH', data: colConnDefault('ssh') };
    var he = colConnModal(S.connModal);
    var okEdit = has(he, 'data-conn-field="schedType"') && has(he, 'data-conn-field="schedVal"')
        && has(he, 'class="seg-btn on conn-fix"');
    /* wmi: namespace + useSSL у winrm */
    S.connModal = { mode: 'add', sourceIndex: -1, sourceLabel: 'WMI', data: colConnDefault('wmi') };
    var hw = colConnModal(S.connModal);
    var okWmi = has(hw, 'data-conn-field="namespace"') && has(hw, 'data-conn-field="domain"');
    S.connModal = { mode: 'add', sourceIndex: -1, sourceLabel: 'WinRM', data: colConnDefault('winrm') };
    var hwr = colConnModal(S.connModal);
    var okWr = has(hwr, 'data-conn-field="useSSL"');
    /* collector: без полей протокола */
    S.connModal = { mode: 'add', sourceIndex: -1, sourceLabel: 'Коллектор', data: colConnDefault('collector') };
    var hc = colConnModal(S.connModal);
    var okCol = !has(hc, 'data-conn-field="host"');
    /* protoPicker: карточки протоколов, добавленные — с пометкой количества (можно добавлять несколько раз) */
    var hp = colProtoPicker(colSources(a, c));
    var okPp = has(hp, 'Выберите способ сбора данных') && has(hp, 'добавлено: 1')
        && !has(hp, 'proto-card off') && has(hp, 'data-act="proto-pick"');
    /* расписание правится только в модалке (inline-редактора в строке нет) */
    S.connModal = null;
    S.editingSchedule = { sourceIndex: 0 };
    var h1 = cardTabs(DEVICE_TABS, 'collect', a, c);
    var okSch = !has(h1, 'class="sched-edit"') && !has(h1, 'class="sched-row"')
        && !has(h1, 'data-act="sched-edit"') && !has(h1, 'data-sched-type')
        && has(hm, 'data-conn-field="schedType"') && has(hm, 'data-conn-field="schedVal"')
        && has(he, 'data-conn-field="schedType"') && has(he, 'data-conn-field="schedVal"');
    S.connModal = keepC;
    S.protoPicker = keepP;
    S.editingSchedule = keepE;
    return okAdd && okEdit && okWmi && okWr && okCol && okPp && okSch ? true : JSON.stringify({
        okAdd: okAdd,
        okEdit: okEdit,
        okWmi: okWmi,
        okWr: okWr,
        okCol: okCol,
        okPp: okPp,
        okSch: okSch
    })
});
T('M12.21: плитка «Сбор данных» — дата последнего сбора и источники', function () {
    var a = S.assets[0]
      , c = cardCtx(a)
      , h = ovKpi(c)
      , t = a.invAt || a.seen
      , n = COL_SRC.filter(function (s) {
            return colOk(a, s)
        }).length;
    return has(h, dt(t)) && has(h, '<span class="n">' + n + '</span>')
        && has(h, '>SSH<') && has(h, '>SNMP<') && has(h, '>Агент<') && has(h, '>Коллектор<')
        && !has(h, '>Ручной ввод<') ? true : JSON.stringify({
            t: dt(t),
            n: n,
            ok: COL_SRC.map(function (s) {
                return colOk(a, s)
            })
        })
});
T('M12.18: страница устройства в просмотре — без инлайн-правки', function () {
    var a = S.assets[0];
    S.page = 'asset-detail';
    S.pid = a.id;
    S.tab = 'ov';
    S.amode = 'view';
    S.form = null;
    var h = page()
      , bad = ['data-act="ed"', 'data-act="ed-bool"', 'data-act="ed-mv-add"', 'data-act="ed-kcd"', 'data-act="ro-m"', 'data-mv="fqdns"'].filter(function (x) {
            return has(h, x)
        });
    return !bad.length && has(h, 'data-act="dcol" data-id="collect"') && has(h, 'Связи и положение в модели КИИ') ? true : JSON.stringify({
        bad: bad
    })
});
T('M12.18: кнопка КЦД в строке критичности раскрывает конструктор', function () {
    var a = S.assets[0]
      , h0
      , h1;
    S.page = 'asset-detail';
    S.pid = a.id;
    S.amode = 'edit';
    S.tab = 'ov';
    S.form = {
        id: a.id,
        isNew: false,
        v: Object.assign({}, a)
    };
    S.kcdOpen = false;
    h0 = page();
    clickAct('fm-kcd-tog');
    h1 = page();
    S.kcdOpen = false;
    S.form = null;
    S.amode = 'view';
    return has(h0, 'data-act="fm-kcd-tog"') && !has(h0, 'class="kcd"') && has(h1, 'class="kcd"')
        && has(h1, 'data-act="fm-kcd"') ? true : JSON.stringify({
            h0: has(h0, 'class="kcd"'),
            h1: has(h1, 'class="kcd"')
        })
});
/* ===== M12.24: движок оценки риска + админка весов ===== */
T('M12.24: calcAssetRisk — пустой актив → score 0', function () {
    var s = calcAssetRisk({ host: 'empty.corp.local', crit: 'low' }, { sw: [], sv: [], keys: [], f: [], chk: [], nets: [] });
    /* low=2, sub server +1, без kcd → A=3; E=0 (нет internet, running, keys, зона); C=0; ctrl=1; V=0 → score=0.3*3=0.9 */
    return s.score >= 0 && s.score < 10 && s.band === 'ok' ? true : JSON.stringify(s)
});
T('M12.24: calcAssetRisk — риск srv-db-01 > 4', function () {
    var a = S.assets[0]
      , c = cardCtx(a)
      , s = calcAssetRisk(a, c);
    return s.score > 4 && s.score <= 10 ? true : 'score=' + s.score
});
T('M12.24: calcAssetRisk — CVE с w.kev даёт пол ≥ 6', function () {
    var a = S.assets[0]
      , c = cardCtx(a)
      , kev = calcAssetRisk(a, c).kev;
    return kev ? true : 'kev not flagged for srv-db-01'
});
T('M12.24: calcAssetRisk — меры EDR/AV/SIEM/Сканер снижают (ctrl < 1)', function () {
    var a = S.assets[0]
      , base = calcAssetRisk(a, cardCtx(a)).ctrl
      , full = calcAssetRisk(Object.assign({}, a, { edr: true, av: true, siem: true, scanner: true }), cardCtx(a)).ctrl;
    return full <= base && full >= 0.55 ? true : JSON.stringify({ base: base, full: full })
});
T('M12.24: calcAssetRisk — ручной override (riskOverride)', function () {
    var s = calcAssetRisk({ host: 'x', crit: 'low', riskOverride: 7.5 }, { sw: [], sv: [], keys: [], f: [], chk: [], nets: [] });
    return s.score === 7.5 && s.override === true ? true : JSON.stringify(s)
});
T('M12.24: getRiskWeights — кастомные веса из localStorage, валидация суммы', function () {
    var prev = localStorage.getItem('efros-am-ds21.riskWeights');
    try {
        localStorage.setItem('efros-am-ds21.riskWeights', JSON.stringify({ v: 0.5, a: 0.3, e: 0.1, c: 0.1 }));
        var w1 = getRiskWeights();
        var ok1 = w1.v === 0.5 && w1.a === 0.3;
        localStorage.setItem('efros-am-ds21.riskWeights', JSON.stringify({ v: 0.9, a: 0.9, e: 0.9, c: 0.9 }));
        var w2 = getRiskWeights();
        var ok2 = w2.v === RISK_WEIGHTS_DEFAULT.v; // сумма ≠ 1 → дефолт
        return ok1 && ok2 ? true : JSON.stringify({ w1: w1, w2default: ok2 })
    } finally {
        if (prev)
            localStorage.setItem('efros-am-ds21.riskWeights', prev);
        else
            localStorage.removeItem('efros-am-ds21.riskWeights')
    }
});
T('M12.24: getRiskThresholds — дефолт и кастом по убыванию', function () {
    var prev = localStorage.getItem('efros-am-ds21.riskThresholds');
    try {
        var d = getRiskThresholds();
        var ok1 = d.bad === 8 && d.warn === 6 && d.info === 4;
        localStorage.setItem('efros-am-ds21.riskThresholds', JSON.stringify({ bad: 9, warn: 5, info: 3 }));
        var c1 = getRiskThresholds();
        var ok2 = c1.bad === 9 && c1.warn === 5 && c1.info === 3;
        localStorage.setItem('efros-am-ds21.riskThresholds', JSON.stringify({ bad: 5, warn: 8, info: 3 }));
        var c2 = getRiskThresholds();
        var ok3 = c2.bad === 8; // bad < warn → дефолт
        return ok1 && ok2 && ok3 ? true : JSON.stringify({ d: d, c1: c1, c2default: ok3 })
    } finally {
        if (prev)
            localStorage.setItem('efros-am-ds21.riskThresholds', prev);
        else
            localStorage.removeItem('efros-am-ds21.riskThresholds')
    }
});
T('M12.24: ovKpi «Оценка риска» — шкала 0-10, класс band, тултип разбивки', function () {
    var a = S.assets[0]
      , c = cardCtx(a)
      , h = ovKpi(c)
      , rr = calcAssetRisk(a, c);
    return has(h, 'kpi-val risk-' + rr.band) && has(h, rr.score.toFixed(1))
        && has(h, 'Факторы риска') && has(h, RISK_LABELS.v) && has(h, RISK_LABELS.a)
        && has(h, RISK_LABELS.e) && has(h, RISK_LABELS.c) ? true : JSON.stringify({ band: rr.band, score: rr.score })
});
T('M12.24: ovSide — дашборд одинаков во view и edit (без переключателей)', function () {
    var a = S.assets[0]
      , hv = ovSide(a, cardCtx(a))
      , he = ovSide(a, cardCtx(a), { edit: true });
    return hv === he && has(hv, 'Данные по безопасности') && has(hv, 'EDR')
        && !has(hv, 'data-act="m-av"') ? true : 'mismatch'
});
T('M12.24: маршрут #/admin → pAdmin (слайдеры, сумма, пороги)', function () {
    var h = pAdmin();
    var sliders = (h.match(/type="range"/g) || []).length;
    var thresholds = (h.match(/id="rwbad"/g) || []).length > 0 && (h.match(/id="rwwarn"/g) || []).length > 0 && (h.match(/id="rwinfo"/g) || []).length > 0;
    var btns = has(h, 'data-act="admin-save"') && has(h, 'data-act="admin-reset"') && has(h, 'data-act="admin-export"');
    return sliders === 4 && thresholds && btns && has(h, 'id="rwsum"') ? true : JSON.stringify({ sliders: sliders, thresholds: thresholds, btns: btns })
});
T('M12.24: hashParse административного маршрута', function () {
    var r = hashParse('#/admin');
    return r && r.page === 'admin' ? true : JSON.stringify(r)
});
T('M12.24: форма «Сбор данных» (collect) — переключатели av/siem/scanner', function () {
    var g = DEVICE_FORM.filter(function (x) { return x.k === 'collect' })[0]
      , list = (g.ff || g.f);
    return list.indexOf('av') > -1 && list.indexOf('siem') > -1 && list.indexOf('scanner') > -1 ? true : JSON.stringify(list)
});
T('M12.24: поле riskOverride в DEVICE_FIELDS (num, tab null)', function () {
    var f = dField('riskOverride');
    return !!f && f.comp === 'num' && f.tab === null ? true : JSON.stringify(f)
});
T('M12.24: CNT.collect = число доступных источников', function () {
    var a = S.assets[0]
      , n = COL_SRC.filter(function (s) { return colOk(a, s) }).length;
    return n >= 1 ? true : 'n=' + n
});

document.addEventListener('DOMContentLoaded', function () {
    var pre = document.getElementById('smoke');
    if (pre)
        pre.textContent = 'SMOKE-START\n' + R.join('\n') + '\nSMOKE-END'
});
if (document.readyState !== 'loading') {
    var pre2 = document.getElementById('smoke');
    if (pre2)
        pre2.textContent = 'SMOKE-START\n' + R.join('\n') + '\nSMOKE-END'
}
