/* ===== Efros AM · views: справочники владения =====
   Организации и подразделения (pOrgs) и группы устройств (pGrps).
   Табличные реестры по стандарту DS 4.10: TL + tlBar, фильтры, представления.
   Модальные окна mOrg / mGrp зарегистрированы в modals.js. */

/* Все устройства организации с учётом вложенных подразделений */
function orgSub(o) {
    const ids = [o.id]
      , walk = id => orgKids(id).forEach(k => {
            ids.push(k.id);
            walk(k.id)
        }
        );
    walk(o.id);
    return S.assets.filter(a => ids.indexOf(a.org) > -1 || ids.indexOf(a.ou) > -1)
}
/* Устройства группы */
const grpOf = id => S.assets.filter(a => (a.groups || []).includes(id));
/* Поля фильтров реестра организаций */
function orgFields() {
    return [{
        k: 't',
        l: 'Тип',
        vals: () => [['org', 'Организация'], ['unit', 'Подразделение']],
        pred: (o, v) => (o.t || 'org') === v
    }, {
        k: 'p',
        l: 'Вышестоящая',
        vals: () => S.orgs.map(x => [x.id, x.n]),
        pred: (o, v) => o.p === v
    }, {
        k: 'dev',
        l: 'Наличие устройств',
        vals: () => [['y', 'Есть устройства'], ['n', 'Нет устройств']],
        pred: (o, v) => v === 'y' ? orgSub(o).length > 0 : orgSub(o).length === 0
    }]
}
function orgRows() {
    const rs = tlFilt('orgs', S.orgs, orgFields(), (o, q) => String(o.n).toLowerCase().includes(q) || String(o.d || '').toLowerCase().includes(q) || !!(ORG(o.p) && String(ORG(o.p).n).toLowerCase().includes(q)))
        .map(o => ({
            id: o.id,
            o: o,
            dev: orgSub(o.id).length,
            kids: orgKids(o.id).length
        }))
      , so = tlSort('orgs');
    if (!so.k)
        return rs;
    const d = so.d
      , v = r => so.k === 'n' ? r.o.n : so.k === 't' ? (r.o.t || 'org') : so.k === 'p' ? (ORG(r.o.p) ? ORG(r.o.p).n : '') : so.k === 'depth' ? orgPath(r.o).length : so.k === 'kids' ? r.kids : r.dev;
    return rs.sort( (x, y) => {
        const a = v(x)
          , b = v(y);
        return a < b ? -d : a > b ? d : 0
    }
    )
}
/* Колонки реестра организаций */
function orgCols() {
    return [{
        k: 'n',
        l: 'Организация / подразделение',
        w: 300,
        s: 'n',
        asc: true,
        req: true,
        cell: r => tlClip(H(r.o.n), 290) + '<div class="ts">' + H(r.o.d || '') + '</div>'
    }, {
        k: 't',
        l: 'Тип',
        w: 140,
        s: 't',
        cell: r => (r.o.t || 'org') === 'unit' ? chip(C.cyan, 'Подразделение', 'grp') : chip(C.pur, 'Организация', 'org')
    }, {
        k: 'p',
        l: 'Вышестоящая',
        w: 210,
        s: 'p',
        cell: r => {
            const p = ORG(r.o.p);
            return p ? tlClip(H(p.n), 200) : '<span class="dim">—</span>'
        }
    }, {
        k: 'depth',
        l: 'Уровень',
        w: 90,
        s: 'depth',
        num: true,
        off: true,
        cell: r => '<span class="mono">' + orgPath(r.o).length + '</span>'
    }, {
        k: 'kids',
        l: 'Подчинённых',
        w: 112,
        s: 'kids',
        num: true,
        cell: r => r.kids ? '<b class="mono">' + r.kids + '</b>' : '<span class="dim">0</span>'
    }, {
        k: 'dev',
        l: 'Устройств',
        w: 108,
        s: 'dev',
        num: true,
        cell: r => r.dev ? '<b class="mono" style="color:' + CH.cyan + '">' + r.dev + '</b>' : '<span class="dim">0</span>'
    }, {
        k: 'act',
        l: 'Действия',
        w: 112,
        req: true,
        act: true,
        cell: r => '<div class="ibgrp">' + B({
            act: 'org-assets',
            id: r.o.id,
            i: 'server',
            tip: 'Показать устройства организации',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'edit-org',
            id: r.o.id,
            i: 'edit',
            tip: 'Редактировать запись',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'del-org',
            id: r.o.id,
            i: 'trash',
            tip: 'Удалить запись',
            v: 'gh',
            sz: 'sm'
        }) + '</div>'
    }]
}
/* Экспорт реестра организаций в CSV */
function orgCsv() {
    return {
        name: 'efros-orgs.csv',
        unit: 'записей',
        head: ['name', 'type', 'parent', 'path', 'desc', 'devices', 'children'],
        rows: () => orgRows(),
        row: r => [r.o.n, (r.o.t || 'org') === 'unit' ? 'unit' : 'org', ORG(r.o.p) ? ORG(r.o.p).n : '', orgPath(r.o).join(' / '), r.o.d || '', r.dev, r.kids]
    }
}
function pOrgs() {
    const rows = orgRows()
      , cfg = {
        id: 'orgs',
        cols: orgCols(),
        fields: orgFields(),
        rows: rows,
        ph: 'Поиск: организация, подразделение, описание…',
        csv: orgCsv(),
        create: {
            act: 'new-org',
            i: 'plus',
            tip: 'Создать организацию',
            key: 'N'
        }
    };
    TLC.orgs = cfg;
    const head = '<div class="ph"><div>' + bc() + '<h1>' + ic('org', 20) + 'Организации</h1><p>Иерархия владения: организация → подразделение. Устройство указывает подразделение-владельца и наследует организацию.</p></div><div class="sp"></div>' + tlBar(cfg) + '</div>';
    return head + tlViews(cfg) + tlSearch(cfg, rows.length, S.orgs.length) + tlTags(cfg) + TL(cfg)
}
/* ===== Группы устройств ===== */
function grpFields() {
    return [{
        k: 'dev',
        l: 'Наличие устройств',
        vals: () => [['y', 'Есть устройства'], ['n', 'Нет устройств']],
        pred: (g, v) => v === 'y' ? grpOf(g.id).length > 0 : grpOf(g.id).length === 0
    }, {
        k: 'own',
        l: 'Подразделение-владелец',
        vals: () => S.orgs.filter(x => x.t === 'unit').map(x => [x.id, x.n]),
        pred: (g, v) => grpOf(g.id).some(a => a.ou === v)
    }]
}
function grpRows() {
    const rs = tlFilt('grps', S.grps, grpFields(), (g, q) => String(g.n).toLowerCase().includes(q) || String(g.d || '').toLowerCase().includes(q))
        .map(g => ({
            id: g.id,
            g: g,
            dev: grpOf(g.id)
        }))
      , so = tlSort('grps');
    if (!so.k)
        return rs;
    const d = so.d
      , v = r => so.k === 'n' ? r.g.n : r.dev.length;
    return rs.sort( (x, y) => {
        const a = v(x)
          , b = v(y);
        return a < b ? -d : a > b ? d : 0
    }
    )
}
/* Колонки реестра групп устройств */
function grpCols() {
    return [{
        k: 'n',
        l: 'Группа',
        w: 320,
        s: 'n',
        asc: true,
        req: true,
        cell: r => tlClip(H(r.g.n), 310) + (r.g.d ? '<div class="ts">' + H(r.g.d) + '</div>' : '')
    }, {
        k: 'dev',
        l: 'Устройств',
        w: 112,
        s: 'dev',
        num: true,
        cell: r => r.dev.length ? '<b class="mono" style="color:' + CH.cyan + '">' + r.dev.length + '</b>' : '<span class="dim">0</span>'
    }, {
        k: 'crit',
        l: 'Макс. критичность',
        w: 156,
        cell: r => {
            const ks = r.dev.map(a => a.crit)
              , top = Object.keys(CRIT).find(k => ks.indexOf(k) > -1);
            return top ? chip(CRIT[top].c, CRIT[top].l) : '<span class="dim">—</span>'
        }
    }, {
        k: 'fnd',
        l: 'Наруш.',
        w: 96,
        num: true,
        cell: r => {
            const n = r.dev.reduce( (s, a) => s + openF().filter(f => f.a === a.id).length, 0);
            return n ? chip(C.bad, String(n)) : chip(C.ok, '0')
        }
    }, {
        k: 'act',
        l: 'Действия',
        w: 112,
        req: true,
        act: true,
        cell: r => '<div class="ibgrp">' + B({
            act: 'grp-assets',
            id: r.g.id,
            i: 'server',
            tip: 'Показать устройства группы',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'edit-grp',
            id: r.g.id,
            i: 'edit',
            tip: 'Редактировать группу',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'del-grp',
            id: r.g.id,
            i: 'trash',
            tip: 'Удалить группу',
            v: 'gh',
            sz: 'sm'
        }) + '</div>'
    }]
}
/* Экспорт реестра групп в CSV */
function grpCsv() {
    return {
        name: 'efros-groups.csv',
        unit: 'групп',
        head: ['name', 'desc', 'devices'],
        rows: () => grpRows(),
        row: r => [r.g.n, r.g.d || '', r.dev.length]
    }
}
function pGrps() {
    const rows = grpRows()
      , cfg = {
        id: 'grps',
        cols: grpCols(),
        fields: grpFields(),
        rows: rows,
        ph: 'Поиск: группа, описание…',
        csv: grpCsv(),
        create: {
            act: 'new-grp',
            i: 'plus',
            tip: 'Создать группу',
            key: 'N'
        }
    };
    TLC.grps = cfg;
    const head = '<div class="ph"><div>' + bc() + '<h1>' + ic('grp', 20) + 'Группы устройств</h1><p>Логические объединения устройств: контуры, платформы, области действия стандартов. Устройство может входить в несколько групп.</p></div><div class="sp"></div>' + tlBar(cfg) + '</div>';
    return head + tlViews(cfg) + tlSearch(cfg, rows.length, S.grps.length) + tlTags(cfg) + TL(cfg)
}
/* Модальные окна справочников: организация/подразделение и группа устройств */
function mOrg(m) {
    const o = m.id ? ORG(m.id) : null
      , v = m.v || {}
      , parents = S.orgs.filter(x => x.id !== (o ? o.id : ''));
    return mw('org', C.pur, o ? 'Редактирование записи' : 'Новая организация', '<div class="grid" style="grid-template-columns:1fr 1fr">' + '<div style="grid-column:1/-1"><label class="fl">Наименование</label><input class="inp" data-f="n" style="width:100%" value="' + H(v.n || '') + '" placeholder="Департамент ИТ"></div>' + '<div><label class="fl">Тип</label><select class="inp" data-f="t" style="width:100%">' + opt('org', 'Организация', v.t || 'org') + opt('unit', 'Подразделение', v.t || 'org') + '</select></div>' + '<div><label class="fl">Вышестоящая</label><select class="inp" data-f="p" style="width:100%">' + opt('', 'Нет (корневая)', v.p || '') + parents.map(x => opt(x.id, x.n, v.p || '')).join('') + '</select></div>' + '<div style="grid-column:1/-1"><label class="fl">Описание</label><input class="inp" data-f="d" style="width:100%" value="' + H(v.d || '') + '"></div>' + '</div>', 'save', o ? 'Сохранить изменения' : 'Создать запись', 'org-save')
}
function mGrp(m) {
    const g = m.id ? GRP(m.id) : null
      , v = m.v || {};
    return mw('grp', C.ind, g ? 'Редактирование группы' : 'Новая группа устройств', '<div class="grid" style="grid-template-columns:1fr 1fr">' + '<div style="grid-column:1/-1"><label class="fl">Название группы</label><input class="inp" data-f="n" style="width:100%" value="' + H(v.n || '') + '" placeholder="Продуктивный контур"></div>' + '<div style="grid-column:1/-1"><label class="fl">Описание</label><input class="inp" data-f="d" style="width:100%" value="' + H(v.d || '') + '" placeholder="Назначение группы"></div>' + '</div>', 'save', g ? 'Сохранить изменения' : 'Создать группу', 'grp-save')
}
