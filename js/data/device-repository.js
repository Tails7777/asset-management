/* ===== Efros AM · репозиторий устройств (адаптер хранения) =====
   Единая точка доступа к записям Device: чтение, создание, изменение, удаление,
   сериализация конверта localStorage и миграция прежних данных к текущей версии схемы.
   Драйвер 'local' работает с нормализованным состоянием S (ключ efros-am-ds21):
   записи устройств лежат в S.assets, связанные коллекции — в S.svc, S.sw, S.find, S.chk.
   Будущий драйвер 'http' реализует тот же интерфейс поверх REST (/api/devices). */

/* Конверт хранилища: каждая запись устройства приводится к текущей версии схемы */
function deviceEnvelope(list) {
    return (list || S.assets).map(a => dNorm(Object.assign({}, a, {
        schemaVersion: DEVICE_SCHEMA_VERSION
    })))
}
/* Миграция конверта прежних версий: подтип, происхождение, версия схемы, значения по умолчанию.
   Неизвестные ключи записи сохраняются — откат к прежней сборке не требует миграции данных */
function deviceMigrate(p) {
    const res = {
        v: 0,
        devices: [],
        changed: false,
        errors: []
    };
    if (!p || !Array.isArray(p.assets))
        return res;
    res.v = +p.schemaVersion || 0;
    if (res.v !== DEVICE_SCHEMA_VERSION)
        res.changed = true;
    res.devices = p.assets.map(raw => {
        const a = Object.assign({}, raw);
        if (!a.id) {
            a.id = uid('a');
            res.changed = true
        }
        if (!a.sub) {
            a.sub = subOf(a);
            res.changed = true
        }
        if (!a.discoveredAt) {
            a.discoveredAt = a.seen || now();
            res.changed = true
        }
        /* attrs: канон — массив строк [{k, v, s}] (M7.1); legacy-объект {k: v} → миграция */
        if (!a.lifecycle || !Array.isArray(a.attrs) || !a.schemaVersion)
            res.changed = true;
        a.schemaVersion = DEVICE_SCHEMA_VERSION;
        return dNorm(a)
    }
    );
    return res
}
/* Представление устройства для чтения: запись + связанные коллекции (DeviceView) */
function DeviceView(id) {
    const a = typeof A === 'function' ? A(id) : null;
    if (!a)
        return null;
    const col = {};
    DEVICE_COLLECTIONS.forEach(c => {
        col[c.k] = c.get(a)
    }
    );
    return {
        id: a.id,
        record: a,
        collections: col
    }
}
/* Создание записи устройства: нормализация по схеме, проверка, добавление в реестр */
function deviceCreate(rec) {
    const a = dNorm(Object.assign({
        id: uid('a'),
        seen: now(),
        discoveredAt: now()
    }, rec))
      , errs = validateDevice(a);
    if (errs.some(e => e.lvl !== 'w'))
        return {
            ok: false,
            errors: errs
        };
    S.assets.push(a);
    return {
        ok: true,
        device: a,
        errors: errs
    }
}
/* Изменение записи устройства: слияние, нормализация, проверка, запись на место */
function deviceUpdate(id, rec) {
    const a = A(id);
    if (!a)
        return {
            ok: false,
            errors: [{
                k: 'id',
                lvl: 'e',
                msg: 'Устройство не найдено'
            }]
        };
    /* M11.1: read-only политика — изменения системных и auto-полей игнорируются,
       по каждому — предупреждение 'w' (в ответе errors) */
    const g = dRoGuard(a, rec)
      , merged = dNorm(Object.assign({}, a, g.clean))
      , errs = validateDevice(merged).concat(g.warn);
    if (errs.some(e => e.lvl !== 'w'))
        return {
            ok: false,
            errors: errs
        };
    Object.assign(a, merged);
    return {
        ok: true,
        device: a,
        errors: errs
    }
}
/* Удаление записи устройства вместе со связанными службами и ПО */
function deviceRemove(id) {
    const i = S.assets.findIndex(x => x.id === id);
    if (i < 0)
        return false;
    S.assets.splice(i, 1);
    S.svc = S.svc.filter(s => s.a !== id);
    S.sw = S.sw.filter(w => w.a !== id);
    return true
}
/* Интерфейс репозитория (единый для драйверов local и http) */
const DeviceRepo = {
    key: 'efros-am-ds21',
    driver: 'local',
    version: DEVICE_SCHEMA_VERSION,
    schema: () => DEVICE_FIELDS,
    provenance: DEVICE_PROV,
    all: () => S.assets,
    get: id => A(id),
    view: id => DeviceView(id),
    list: o => {
        o = o || {};
        const q = String(o.q || '').trim().toLowerCase()
          , sub = o.sub || ''
          , crit = o.crit || ''
          , lim = o.limit || 0
          , off = o.offset || 0;
        let rows = S.assets.filter(a => {
            if (sub && subOf(a) !== sub)
                return false;
            if (crit && a.crit !== crit)
                return false;
            if (!q)
                return true;
            return [a.host, a.fqdn, a.ip, a.own, a.invno, a.role, a.desc].concat((a.ips || []).map(x => x && x.v), (a.tags || [])).join(' ').toLowerCase().indexOf(q) > -1
        }
        );
        if (o.sort)
            rows = rows.slice().sort((x, y) => String(dGet(x, o.sort) || '').localeCompare(String(dGet(y, o.sort) || '')) * (o.desc ? -1 : 1));
        const total = rows.length;
        if (off)
            rows = rows.slice(off);
        if (lim)
            rows = rows.slice(0, lim);
        return {
            total: total,
            items: rows
        }
    },
    create: deviceCreate,
    update: deviceUpdate,
    remove: deviceRemove,
    save: rec => rec && rec.id ? deviceUpdate(rec.id, rec) : deviceCreate(rec),
    duplicates: a => dFindDuplicates(a),
    validate: (rec, o) => validateDevice(rec, o),
    serialize: list => deviceEnvelope(list),
    migrate: p => deviceMigrate(p)
};
