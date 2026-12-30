/* ===== Efros AM · валидаторы и нормализация сущности Device =====
   dNorm(a) — приведение записи реестра к схеме (значения по умолчанию,
   мультизначные поля, вложенные объекты, версия схемы и происхождение).
   dCheckField / dCheckMv — проверка одного значения по описанию поля схемы.
   validateField — проверка значения при инлайн-редактировании.
   validateDevice — проверка записи целиком перед сохранением:
   lvl 'e' — блокирует сохранение, lvl 'w' — предупреждение.
   dFindDuplicates — поиск дубликатов записи в реестре. */

/* Форматы значений (единая точка для карточки, модального окна и репозитория) */
const vRx = {
    ipv4: /^(\d{1,3}\.){3}\d{1,3}$/,
    ipv6: /^[0-9a-fA-F:]{3,39}$/,
    mac: /^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$/,
    dns: /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/,
    time: /^([01]\d|2[0-3]):[0-5]\d$/
};
const vIp4 = v => vRx.ipv4.test(v) && v.split('.').every(o => +o >= 0 && +o <= 255)
  , vIp6 = v => vRx.ipv6.test(v) && v.indexOf(':') > -1
  , vMac = v => vRx.mac.test(v);
/* CIDR (M8.2): IPv4-адрес и префикс 0…32 — формат записи реестра сетей */
const vCidr = v => {
    const p = String(v == null ? '' : v).trim().split('/');
    return p.length === 2 && vIp4(p[0]) && /^\d{1,2}$/.test(p[1]) && +p[1] <= 32
};

/* Чтение и запись значения поля устройства, в том числе вложенного (conn.p) */
const dGet = (a, k) => String(k).indexOf('.') > 0 ? ((a || {})[String(k).split('.')[0]] || {})[String(k).split('.')[1]] : (a || {})[k];
function dSet(a, k, v) {
    const p = String(k).split('.');
    if (p.length > 1) {
        a[p[0]] = a[p[0]] || {};
        a[p[0]][p[1]] = v
    } else
        a[k] = v
}
/* Атрибуты устройства: массив строк [{k, v, s}] — как мультизначные поля ([{v, s}]).
   s — источник из ATTR_SRC (js/constants.js), неизвестный/отсутствующий → 'manual'.
   Legacy-формат {k: v} читается как s: 'manual'. Пустое/некорректное значение → [].
   Повтор ключа отбрасывается (первая строка приоритетнее) */
function dKv(v) {
    const out = []
      , seen = Object.create(null);
    const put = (k, val, s) => {
        const kk = String(k == null ? '' : k).trim();
        if (!kk || seen[kk])
            return;
        seen[kk] = 1;
        out.push({
            k: kk,
            v: String(val == null ? '' : val),
            s: ATTR_SRC[s] ? s : 'manual'
        })
    };
    if (Array.isArray(v))
        v.forEach(x => x && typeof x === 'object' ? put(x.k, x.v, x.s) : put(x, '', 'manual'));
    else if (v && typeof v === 'object')
        Object.keys(v).forEach(k => put(k, v[k], 'manual'));
    return out
}

/* Нормализация записи устройства по схеме: значения по умолчанию, списки, КЦД,
   параметры сбора, версия схемы и происхождение записи */
function dNorm(a) {
    if (!a)
        return a;
    const host = String(a.host || '')
      /* M12.16: исходные скаляры ОС — до значений по умолчанию (для переноса в список oses) */
      , osRaw = a.os
      , osnRaw = a.osn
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
        wTo: '06:00',
        edr: true
    };
    /* значения по умолчанию из схемы (def в DEVICE_FIELDS: sub, crit, os, src, lifecycle, bp/ok/is/net) */
    DEVICE_FIELDS.forEach(f => {
        if (f.def !== undefined && f.k.indexOf('.') < 0 && def[f.k] === undefined)
            def[f.k] = f.def
    }
    );
    Object.keys(def).forEach(k => {
        if (a[k] === undefined || a[k] === null)
            a[k] = def[k]
    }
    );
    if (a.ip === undefined || a.ip === null)
        a.ip = '';
    if (a.own === undefined || a.own === null)
        a.own = 'Не назначен';
    if (a.lifecycle === undefined || a.lifecycle === null)
        a.lifecycle = 'active';
    if (a.schemaVersion === undefined || a.schemaVersion === null)
        a.schemaVersion = DEVICE_SCHEMA_VERSION;
    if (!a.discoveredAt)
        a.discoveredAt = a.seen || now();
    a.groups = Array.isArray(a.groups) ? a.groups.slice() : [];
    a.tags = Array.isArray(a.tags) ? a.tags.slice() : [];
    /* сети устройства (M8.1): канон — массив a.nets (мультихоум), «Сеть» (a.net) остаётся первичной.
       Миграция: нет a.nets → [a.net]; оба есть → объединение без потерь и дублей;
       элемент-объект {id} допускается и приводится к id (порядок: первичная сеть первой) */
    const nsAll = (a.net ? [a.net] : []).concat(Array.isArray(a.nets) ? a.nets : []).map(x => typeof x === 'string' ? x : x && x.id ? x.id : '').filter(Boolean);
    a.nets = nsAll.filter((x, i) => nsAll.indexOf(x) === i);
    a.attrs = dKv(a.attrs);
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
    /* FQDN и домены (M12.3): канон — списки [{v, s}], как ips/macs/dns.
       Legacy-скаляры fqdn/domain переносятся в списки (источник — источник данных
       записи, иначе «вручную»); сами скаляры — производные от первого значения */
    const msrc = a.src && SRC[a.src] ? a.src : 'manual';
    a.fqdns = mv(a.fqdns && a.fqdns.length ? a.fqdns : a.fqdn ? [{
        v: a.fqdn,
        s: msrc
    }] : []);
    a.domains = mv(a.domains && a.domains.length ? a.domains : a.domain ? [{
        v: a.domain,
        s: msrc
    }] : []);
    a.fqdn = a.fqdns.length ? a.fqdns[0].v : host;
    a.domain = a.domains.length ? a.domains[0].v : '';
    /* ОС узла (M12.16): канон — список [{v: {platform, version}, s}], как fqdns.
       Legacy-скаляры os/osn переносятся в список (источник — источник данных записи);
       сами скаляры — производные от первой строки */
    const omv = x => {
        const o = x && typeof x === 'object' && x.v && typeof x.v === 'object' ? x.v : {}
          , p = String(o.platform == null ? '' : o.platform).trim()
          , n = String(o.version == null ? '' : o.version).trim();
        return {
            v: {
                platform: p,
                version: n
            },
            s: x && x.s && SRC[x.s] ? x.s : 'manual'
        }
    }
      , oLeg = osRaw || osnRaw ? [{
            v: {
                /* платформа — исходный скаляр, иначе значение по умолчанию поля os (def) */
                platform: osRaw || a.os || '',
                version: osnRaw || ''
            },
            s: msrc
        }] : [];
    a.oses = (Array.isArray(a.oses) && a.oses.length ? a.oses : oLeg).map(omv);
    if (a.oses.length) {
        a.os = a.oses[0].v.platform || a.os;
        a.osn = a.oses[0].v.version || a.osn
    }
    /* Технические параметры (M12.24): процессоры [{v, ramGb, s}] и диски [{v, sizeGb, s}] —
       составные значения; скаляры ramGb / diskGb — производные (сумма размеров). */
    const tmv = (arr, sizeKey) => (Array.isArray(arr) ? arr : []).map(x => {
        const o = x && typeof x === 'object' ? x : { v: x };
        const sz = o[sizeKey];
        return {
            v: o.v != null ? o.v : '',
            [sizeKey]: sz != null && sz !== '' ? sz : '',
            s: o.s && SRC[o.s] ? o.s : 'manual'
        }
    });
    a.cpus = tmv(a.cpus, 'ramGb');
    a.hdds = tmv(a.hdds, 'sizeGb');
    a.ramGb = a.cpus.reduce((s, x) => s + (Number(x.ramGb) || 0), 0) || '';
    a.diskGb = a.hdds.reduce((s, x) => s + (Number(x.sizeGb) || 0), 0) || '';
    return a
}
/* Прежнее имя нормализации (используется в state.js и events.js) */
function astNorm(a) {
    return dNorm(a)
}

/* ===== Read-only политика поля устройства (M11/M11.1) =====
   Единый источник правды для формы, карточки, валидации и репозитория.
   Источник значения поля: у списков [{v, s}] — по элементам, у одиночных — src записи.
   Системные и производные (sys/ro) — только просмотр всегда; поля сбора (auto)
   редактируемы, если пусты или источник «вручную», иначе — «Изменить вручную». */
const DRO_SYS = 'Системное поле · только просмотр'
  , DRO_AUTO = 'Заполнено автоматически: '
  , isSysField = f => !!(f && (f.sys || f.ro))
  , dRoBlank = v => v === undefined || v === null || v === '' || v === '—' || v === '–' || v === '-';
function dModalSrcOf(f, v) {
    const val = dGet(v || {}, f.k);
    if (Array.isArray(val) && val.length && val.every(x => x && typeof x === 'object' && x.s !== undefined))
        return val.every(x => x.s === 'manual') ? 'manual' : (val.filter(x => x.s !== 'manual')[0] || {}).s;
    return (v || {}).src || 'manual'
}
/* Причина read-only рендера/правки поля: '' — поле редактируемо */
function dRoReason(f, v, edit) {
    if (!f)
        return '';
    if (f.sys || f.ro)
        return DRO_SYS;
    if (!edit || !f.auto || f.comp === 'switch' || f.comp === 'kcd' || f.comp === 'mv' || f.comp === 'kv')
        return '';
    const val = dGet(v || {}, f.k);
    if (val === undefined || val === null || val === '' || (Array.isArray(val) && !val.length))
        return '';
    const s = dModalSrcOf(f, v);
    if (!s || s === 'manual')
        return '';
    return DRO_AUTO + ((SRC[s] || {}).l || s)
}
/* Единый хелпер доступности поля для правки (форма, карточка, валидация, репозиторий) */
function isEditableField(f, v, edit) {
    return !dRoReason(f, v, edit)
}
/* Тултип read-only поля: для полей сбора — с подсказкой о ручной разблокировке */
function dRoTip(f, v, edit) {
    const why = dRoReason(f, v, edit);
    return why && !isSysField(f) ? why + ' · Изменить вручную' : why
}
/* Нормализация значения для сравнения «изменилось ли»: пустые и прочерк — пусто */
function dCmpVal(v) {
    if (dRoBlank(v))
        return '';
    if (Array.isArray(v))
        return JSON.stringify(v.map(x => x && typeof x === 'object' ? (x.v && typeof x.v === 'object' ? x.v : String(x.v == null ? '' : x.v)) : String(x)));
    if (typeof v === 'object')
        return JSON.stringify(v);
    return String(v).trim()
}
function dSameVal(x, y) {
    return dCmpVal(x) === dCmpVal(y)
}
/* Удаление ключа записи (в т.ч. вложенного conn.p) из копии */
function dPathDrop(o, k) {
    const p = String(k).split('.');
    if (p.length < 2) {
        delete o[k];
        return
    }
    if (!o[p[0]] || typeof o[p[0]] !== 'object')
        return;
    const cp = Object.assign({}, o[p[0]]);
    delete cp[p[1]];
    o[p[0]] = cp
}
/* Гард записи read-only полей (M11.1): изменения системных и auto-полей относительно
   текущей записи игнорируются (значение остаётся как в prev); по каждому — предупреждение
   {k, lvl: 'w', ro: 1, msg}. Пустые значения и «—» изменением не считаются (в т.ч. очистка).
   Ручной ввод в auto-поле (было пусто или источник «вручную») переводит src записи в 'manual'.
   Возвращает {clean — запись без запрещённых изменений, warn — предупреждения} */
function dRoGuard(prev, rec) {
    const clean = Object.assign({}, rec)
      , warn = []
      , view = prev || {};
    let manual = false;
    if (!rec)
        return {
            clean: clean,
            warn: warn
        };
    DEVICE_FIELDS.forEach(f => {
        if (!f.comp || f.comp === 'kcd' || f.comp === 'kv')
            return;
        const p = String(f.k).split('.')
          , has = p.length > 1 ? !!(rec[p[0]] && typeof rec[p[0]] === 'object' && p[1] in rec[p[0]]) : Object.prototype.hasOwnProperty.call(rec, f.k);
        if (!has)
            return;
        const nv = dGet(rec, f.k)
          , ov = dGet(view, f.k);
        if (dSameVal(nv, ov))
            return;
        const why = dRoReason(f, view, true);
        if (why) {
            /* read-only: правка и очистка игнорируются; предупреждение — только по значению */
            dPathDrop(clean, f.k);
            if (!dRoBlank(nv))
                warn.push({
                    k: f.k,
                    lvl: 'w',
                    ro: 1,
                    msg: f.l + ' — ' + why + ' · изменение проигнорировано'
                });
            return
        }
        /* ручной ввод в auto-поле — источник записи становится «вручную» */
        if (f.auto && f.comp !== 'mv' && !dRoBlank(nv))
            manual = true
    }
    );
    /* источник «вручную» ставится, если вызывающий не передал иной src явно */
    const rsrc = dGet(rec, 'src');
    if (manual && (rsrc === undefined || rsrc === null || rsrc === '' || rsrc === view.src))
        clean.src = 'manual';
    return {
        clean: clean,
        warn: warn
    }
}

/* Проверка одного значения поля по схеме: '' — значение корректно, иначе текст ошибки */
function dCheckField(k, v, rec) {
    const f = dField(k);
    if (!f)
        return '';
    const s = v == null ? '' : String(v).trim();
    if (f.comp === 'num') {
        if (!s)
            return f.req ? 'обязательное поле' : '';
        const n = parseInt(s, 10)
          , lo = f.min || 1
          , hi = f.max || 65535;
        if (!/^\d+$/.test(s) || n < lo || n > hi)
            return 'ожидается число ' + lo + '–' + hi;
        return ''
    }
    if (f.comp === 'date') {
        if (!s)
            return f.req ? 'обязательное поле' : '';
        return isNaN(new Date(s).getTime()) ? 'некорректная дата' : ''
    }
    if (f.comp === 'time')
        return vRx.time.test(s) ? '' : 'формат ЧЧ:ММ';
    if (f.rx === 'ipv4')
        return vIp4(s) ? '' : 'ожидается IPv4, например 10.10.5.30';
    if (f.rx === 'ip')
        return vIp4(s) || vIp6(s) ? '' : 'ожидается IPv4 или IPv6';
    if (f.rx === 'mac')
        return vMac(s) ? '' : 'формат AA:BB:CC:DD:EE:FF';
    if (f.rx === 'dns')
        return vRx.dns.test(s) ? '' : 'ожидается доменное имя';
    if (f.comp === 'select' || f.comp === 'ref') {
        if (!s)
            return f.req ? 'обязательное поле' : '';
        const o = dOpts(f, rec || {});
        if (o.length && !o.some(x => x[0] === s))
            return 'значение отсутствует в справочнике';
        return ''
    }
    if (f.req && !s)
        return 'обязательное поле';
    return ''
}
/* Проверка значения мультизначного поля (IP / MAC / DNS / список ОС) */
function dCheckMv(k, v) {
    const f = dField(k);
    /* M12.16: строка списка ОС — {platform, version}: платформа из справочника OS_LIST,
       версия — свободный текст (может быть пустой) */
    if (f && f.kind === 'os') {
        const o = v && typeof v === 'object' ? v : {}
          , p = String(o.platform == null ? '' : o.platform).trim()
          , n = String(o.version == null ? '' : o.version).trim();
        if (!p && !n)
            return 'значение не заполнено';
        if (!p)
            return 'не указана платформа ОС';
        if (!OS_LIST.some(x => x[0] === p))
            return 'платформа отсутствует в справочнике: ' + OS_LIST.map(x => x[1]).join(', ');
        return ''
    }
    const s = v == null ? '' : String(v).trim();
    if (!s)
        return 'значение не заполнено';
    if (!f || f.kind !== 'val')
        return '';
    if (f.fmts === 'ip')
        return vIp4(s) || vIp6(s) ? '' : 'ожидается IPv4 или IPv6';
    if (f.fmts === 'mac')
        return vMac(s) ? '' : 'формат AA:BB:CC:DD:EE:FF';
    if (f.fmts === 'dns' || f.fmts === 'fqdn' || f.fmts === 'domain')
        return vRx.dns.test(s) ? '' : 'ожидается доменное имя';
    return ''
}
/* Проверка значения при инлайн-редактировании одного поля:
   формат, диапазон, справочник, обязательность и уникальность имени узла */
function validateField(k, v, rec) {
    const f = dField(k)
      , s = v == null ? '' : String(v).trim();
    if (f && f.uniq === 'host' && s) {
        const host = s.toLowerCase()
          , list = typeof S !== 'undefined' && S.assets ? S.assets : []
          , dup = list.filter(x => x && x.id !== (rec ? rec.id : null) && String(x.host || '').toLowerCase() === host);
        if (dup.length)
            return 'имя узла занято: ' + dup[0].host + ' уже есть в реестре'
    }
    return dCheckField(k, v, rec)
}

/* Проверка записи устройства целиком.
   o.list — список для проверки уникальности имени узла (по умолчанию S.assets).
   Возвращает массив {k, lvl, msg, i?}; lvl 'e' — ошибка, 'w' — предупреждение */
function validateDevice(rec, o) {
    o = o || {};
    const a = rec || {}
      , out = [];
    DEVICE_FIELDS.forEach(f => {
        if (f.comp === 'kcd' || f.comp === 'kv')
            return;
        if (f.comp === 'mv') {
            const arr = Array.isArray(a[f.k]) ? a[f.k] : [];
            if (f.kind === 'val' || f.kind === 'os')
                arr.forEach((x, i) => {
                    const val = x && x.v != null ? x.v : typeof x === 'string' ? x : ''
                      , e = dCheckMv(f.k, val);
                    if (e)
                        out.push({
                            k: f.k,
                            i: i,
                            lvl: 'e',
                            msg: f.l + ': ' + e
                        })
                }
                );
            return
        }
        const e = dCheckField(f.k, dGet(a, f.k), a);
        if (e)
            out.push({
                k: f.k,
                lvl: 'e',
                msg: f.l + ': ' + e
            })
    }
    );
    /* Уникальность имени узла в реестре */
    if (a.host) {
        const host = String(a.host).trim().toLowerCase()
          , list = o.list || (typeof S !== 'undefined' && S.assets ? S.assets : [])
          , dup = list.filter(x => x && x.id !== a.id && String(x.host || '').trim().toLowerCase() === host);
        if (dup.length)
            out.push({
                k: 'host',
                lvl: 'e',
                msg: 'Имя узла занято: ' + dup[0].host + ' уже есть в реестре'
            })
    }
    /* Согласованность модели КИИ и владения — предупреждения */
    const bpO = a.bp ? BP(a.bp) : null
      , okO = a.ok ? OK(a.ok) : null
      , isO = a.is ? IS(a.is) : null
      , orgO = a.org ? ORG(a.org) : null
      , ouO = a.ou ? ORG(a.ou) : null;
    if (okO && bpO && okO.bp && okO.bp !== a.bp)
        out.push({
            k: 'ok',
            lvl: 'w',
            msg: 'Объект КИИ «' + okO.n + '» относится к другому бизнес-процессу'
        });
    if (isO && okO && isO.ok && isO.ok !== a.ok)
        out.push({
            k: 'is',
            lvl: 'w',
            msg: 'Информационная система «' + isO.n + '» относится к другому объекту КИИ'
        });
    if (orgO && ouO && ouO.p !== orgO.id)
        out.push({
            k: 'ou',
            lvl: 'w',
            msg: 'Подразделение «' + ouO.n + '» не входит в организацию «' + orgO.n + '»'
        });
    /* M11.1: изменения read-only полей относительно текущей записи (o.prev) — предупреждения */
    if (o.prev)
        dRoGuard(o.prev, rec).warn.forEach(w => out.push(w));
    return out
}


/* Ключи идентификации устройства для поиска дубликатов: имя узла, FQDN,
   IP- и MAC-адреса, инвентарный номер */
function dKeys(a) {
    if (!a)
        return [];
    const out = []
      , low = s => String(s == null ? '' : s).trim().toLowerCase()
      , add = (p, v) => {
            const s = low(v);
            if (s)
                out.push(p + ':' + s)
        };
    add('host', a.host);
    if (low(a.fqdn) && low(a.fqdn) !== low(a.host))
        add('fqdn', a.fqdn);
    add('ip', a.ip);
    add('invno', a.invno);
    (Array.isArray(a.ips) ? a.ips : []).forEach(x => add('ip', x && x.v != null ? x.v : x));
    (Array.isArray(a.macs) ? a.macs : []).forEach(x => add('mac', x && x.v != null ? x.v : x));
    (Array.isArray(a.dns) ? a.dns : []).forEach(x => add('fqdn', x && x.v != null ? x.v : x));
    return uniq(out)
}
/* Дубликаты записи в реестре: [{kind, v, ids, hosts}] — совпадения по ключам идентификации */
function dFindDuplicates(a) {
    if (!a)
        return [];
    const list = typeof S !== 'undefined' && S.assets ? S.assets : []
      , others = list.filter(x => x && x.id !== a.id)
      , out = [];
    dKeys(a).forEach(k => {
        const p = k.split(':')
          , kind = p[0]
          , val = p.slice(1).join(':')
          , same = others.filter(x => dKeys(x).indexOf(k) > -1);
        if (same.length)
            out.push({
                kind: kind,
                v: val,
                ids: same.map(x => x.id),
                hosts: same.map(x => x.host)
            })
    }
    );
    return out
}

