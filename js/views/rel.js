/* ===== Efros AM · views: якорный список связей (DS 4.8) =====
   Счётчик .cntb в ячейке реестра (столбцы-счётчики при 1+ значениях,
   колонки-ссылки при 2+) и панель #rel под триггером:
   заголовок, поиск, текстовые строки, футер «Всего N» и действия. */

const relEl = $('#rel');

/* Типы связей: заголовок, имя строки, подстрока атрибутов, маркер, переход */
const RELK = {
    svc: {
        l: 'Службы',
        get: id => SV(id),
        nm: s => s.n,
        sub: s => ST[s.st].l + ' · ' + s.ac + (s.ports.length ? ' · порт ' + s.ports.join(', ') : ''),
        dot: s => ST[s.st].c,
        go: s => go('svc-detail', s.id)
    },
    fnd: {
        l: 'Нарушения',
        get: id => S.find.find(f => f.id === id),
        nm: f => f.n,
        sub: f => f.rule + ' · ' + SEV[f.sev].l,
        dot: f => SEV[f.sev].c,
        go: f => go('svc-detail', f.svc)
    },
    bp: {
        l: 'Бизнес-процессы',
        get: id => BP(id),
        nm: b => b.n,
        sub: b => b.o,
        dot: b => CRIT[b.c].c,
        go: b => go('bp-detail', b.id)
    },
    ok: {
        l: 'Объекты КИИ',
        get: id => OK(id),
        nm: o => o.n,
        sub: o => 'категория значимости ' + o.cat,
        dot: o => o.cat === '1' ? C.bad : C.warn,
        go: o => go('ok-detail', o.id)
    },
    is: {
        l: 'Информационные системы',
        get: id => IS(id),
        nm: i => i.n,
        sub: i => i.d,
        dot: () => C.ind,
        go: i => go('is-detail', i.id)
    },
    net: {
        l: 'Сети',
        get: id => NT(id),
        nm: n => n.n,
        sub: n => n.cidr + ' · VLAN ' + n.vlan + ' · шлюз ' + (DV(n.gw) ? DV(n.gw).n : '—'),
        dot: n => zc(n.z),
        go: n => go('net-detail', n.id)
    },
    dev: {
        l: 'Сетевое оборудование',
        get: id => DV(id),
        nm: d => d.n,
        sub: d => d.role + ' · ' + d.ip,
        dot: () => C.cyan,
        go: d => go('dev-detail', d.id)
    },
    sw: {
        l: 'Установленное ПО',
        get: id => S.sw.find(w => w.id === id),
        nm: w => w.n + ' ' + w.v,
        sub: w => w.vd + (w.cve ? ' · ' + w.cve + ' · CVSS ' + w.cvss : ' · без CVE'),
        dot: w => w.cve ? C.bad : C.dim,
        go: w => go('asset-detail', w.a)
    },
    cve: {
        l: 'Уязвимости',
        key: w => w.cve,
        get: id => S.sw.find(w => w.cve === id),
        nm: w => w.cve,
        sub: w => w.n + ' ' + w.v + ' · CVSS ' + w.cvss + ' · EPSS ' + w.epss,
        dot: () => C.bad,
        go: w => go('asset-detail', w.a)
    },
    asset: {
        l: 'Устройства',
        get: id => A(id),
        nm: a => a.host,
        sub: a => a.ip + ' · ' + a.osn,
        dot: a => CRIT[a.crit].c,
        go: a => go('asset-detail', a.id)
    }
};
/* Подписи сущностей для счётчика .cntb */
const RELW = {
    svc: 'службы',
    fnd: 'нарушения',
    bp: 'бизнес-процессы',
    ok: 'объекты КИИ',
    is: 'информационные системы',
    net: 'сети',
    dev: 'сетевое оборудование',
    sw: 'ПО',
    cve: 'уязвимости',
    asset: 'устройства'
};
/* Ключ записи для навигации по строке панели: по умолчанию id, у CVE — значение CVE */
const relKey = (m, x) => m.key ? m.key(x) : x.id;

/* Уровни критичности нарушений: порядок вывода и подписи для счётчиков и панели */
const SEVO = ['critical', 'high', 'medium', 'low'];
const SEVP = {
    critical: 'критические',
    high: 'высокие',
    medium: 'средние',
    low: 'низкие'
};

/* Счётчик связи: есть значения — кнопка .cntb, иначе «0» цветом --label.
   o: { color — тон текста по критичности, a — id устройства для футера, sev — уровень нарушений } */
function cntBtn(kind, ids, o) {
    o = o || {};
    if (!ids || !ids.length)
        return '<span class="dim">0</span>';
    const what = RELW[kind] || 'все';
    const tip = 'Показать ' + (o.sev ? SEVP[o.sev] + ' ' + what : what) + ': ' + ids.length + ' · список с поиском';
    return '<button type="button" class="cntb"' + (o.color ? ' style="color:' + o.color + '"' : '') + ' data-act="rel" data-kind="' + H(kind) + '"' + (o.sev ? ' data-sev="' + o.sev + '"' : '') + ' data-id="' + H(ids.join(',')) + '"' + (o.a ? ' data-a="' + H(o.a) + '"' : '') + ' data-tip="' + H(tip) + '" aria-label="' + H(tip) + '">' + ids.length + '</button>'
}

/* Нарушения в строке реестра: по счётчику на уровень критичности
   (критические — красный, высокие — оранжевый, средние — жёлтый, низкие — синий) */
function cntSev(list, o) {
    o = o || {};
    if (!list || !list.length)
        return '<span class="dim">0</span>';
    return '<span class="sev-g">' + SEVO.map(k => {
        const g = list.filter(f => f.sev === k);
        return g.length ? cntBtn('fnd', g.map(f => f.id), {
            color: SEV[k].c,
            a: o.a,
            sev: k
        }) : ''
    }).join('') + '</span>'
}

/* Отфильтрованные поиском строки панели */
function relItems() {
    const p = S.rel
      , m = p && RELK[p.kind];
    if (!m)
        return [];
    const q = String(p.q || '').trim().toLowerCase();
    return p.ids.map(m.get).filter(Boolean).filter(x => !q || (String(m.nm(x)) + ' ' + String(m.sub(x))).toLowerCase().includes(q))
}
/* Строки панели: маркер + название + подстрока атрибутов + шеврон */
function relListHTML() {
    const p = S.rel
      , m = RELK[p.kind]
      , list = relItems();
    if (!list.length)
        return '<div class="rel-e">Ничего не найдено</div>';
    return list.map(x => '<div class="rel-i" data-act="rel-go" data-id="' + H(relKey(m, x)) + '"><span class="sd" style="background:' + m.dot(x) + '"></span><span class="nm"><b>' + H(m.nm(x)) + '</b><u>' + H(m.sub(x)) + '</u></span><span style="color:var(--label);flex:none">' + ic('arrow', 12) + '</span></div>').join('')
}
function renderRel() {
    const p = S.rel
      , m = RELK[p.kind]
      , a = p.a ? A(p.a) : null;
    if (!m)
        return;
    relEl.innerHTML = '<span class="arw"></span>' + '<div class="rel-h"><b>' + H(m.l + (p.sev ? ' · ' + SEVP[p.sev] : '') + (a ? ' · ' + a.host.split('.')[0] : '')) + '</b>' + B({
        act: 'rel-close',
        i: 'x',
        tip: 'Закрыть список',
        v: 'gh',
        sz: 'xs'
    }) + '</div>' + '<div class="rel-s"><i>' + ic('search', 13) + '</i><input class="inp" id="relq" placeholder="Поиск по названию…" value="' + H(p.q) + '" autocomplete="off" aria-label="Поиск по списку"></div>' + '<div class="rel-l" id="relList">' + relListHTML() + '</div>' + '<div class="rel-f"><span class="c" id="relCount">Всего ' + relItems().length + '</span>' + (a ? B({
        act: 'rel-asset',
        id: a.id,
        i: 'server',
        tip: 'Открыть карточку устройства',
        v: 'gh',
        sz: 'xs'
    }) + B({
        act: 'rel-filter',
        id: a.id,
        i: 'filter',
        tip: 'Показать службы устройства',
        v: 'gh',
        sz: 'xs'
    }) : '') + '</div>';
    relEl.classList.add('on');
    a11y(relEl)
}
/* Открытие панели под триггером: flip вверх, clamp 8px, стрелка на кнопку */
function openRel(o, trigger) {
    S.rel = {
        q: '',
        ids: [],
        a: null,
        kind: 'svc',
        ...o
    };
    renderRel();
    const r = trigger.getBoundingClientRect()
      , w = relEl.offsetWidth
      , h = relEl.offsetHeight
      , x = clamp(r.left, 8, innerWidth - w - 8);
    let y = r.bottom + 8
      , side = 'top';
    if (y + h > innerHeight - 8 && r.top - h - 8 > 8) {
        y = r.top - h - 8;
        side = 'bottom'
    }
    relEl.style.left = x + 'px';
    relEl.style.top = Math.max(8, y) + 'px';
    const a = relEl.querySelector('.arw')
      , ax = clamp(r.left + r.width / 2 - x, 12, w - 12);
    a.style.left = (ax - 4) + 'px';
    if (side === 'top') {
        a.style.top = '-4px';
        a.style.bottom = '';
        a.style.borderLeft = '1px solid var(--line2)';
        a.style.borderTop = '1px solid var(--line2)';
        a.style.borderRight = 'none';
        a.style.borderBottom = 'none'
    } else {
        a.style.bottom = '-4px';
        a.style.top = '';
        a.style.borderRight = '1px solid var(--line2)';
        a.style.borderBottom = '1px solid var(--line2)';
        a.style.borderLeft = 'none';
        a.style.borderTop = 'none'
    }
    setTimeout( () => {
        const i = $('#relq');
        if (i)
            i.focus()
    }
    , 30)
}
function closeRel() {
    if (!S.rel)
        return;
    S.rel = null;
    relEl.classList.remove('on');
    relEl.innerHTML = ''
}
/* Поиск по списку панели */
document.addEventListener('input', e => {
    if (e.target.id !== 'relq' || !S.rel)
        return;
    S.rel.q = e.target.value;
    const l = $('#relList');
    if (l)
        l.innerHTML = relListHTML();
    a11y(l);
    const c = $('#relCount');
    if (c)
        c.textContent = 'Всего ' + relItems().length
}
);
/* Закрытие панели: скролл вне панели и resize */
document.addEventListener('scroll', e => {
    const t = e.target;
    if (t && t.nodeType === 1 && t.closest('#rel'))
        return;
    closeRel()
}, true);
window.addEventListener('resize', closeRel);