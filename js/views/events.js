/* ===== Efros AM · views: события =====
   Делегирование click/input/change/keydown и drag&drop представлений (dragV). */

/* Уровень КЦД из модального окна устройства: свежий выбор (kcdcr) или ранее сохранённый */
function kcdOf(v, k) {
    const nw = v['kcd' + k];
    if (KCDL[nw])
        return nw;
    const old = (v.kcd || {})[k];
    return KCDL[old] ? old : 'X'
}
/* Черновик формы устройства (M12.1): страница устройства (S.form, js/views/device-page.js)
   или форма малого модального окна (S.modal.v) */
function devDraft() {
    return S.form && S.form.v ? S.form.v : (S.modal && S.modal.v ? S.modal.v : null)
}

/* ===== Мультизначные списки в форме устройства (M12.4) =====
   Правка черновика (devDraft): группы — data-act="m-grp", теги и значения — здесь.
   Список копируется при первом касании: черновик правки — поверхностная копия
   записи реестра (devFormInit), мутировать массивы записи нельзя */
function fmMvArr(v, k) {
    let cur = v[k];
    if (typeof cur === 'string')
        cur = cur.split(',').map(x => x.trim()).filter(Boolean);
    const arr = Array.isArray(cur) ? cur.map(x => x && typeof x === 'object' ? Object.assign({}, x, x.v && typeof x.v === 'object' ? {
        v: Object.assign({}, x.v)
    } : null) : x) : [];
    v[k] = arr;
    return arr
}
/* Фокус на поле значения строки i списка k формы (M12.16: у списка ОС сначала
   селект платформы, затем поле версии) */
function fmFocus(k, i) {
    const x = document.querySelector('select[data-fm="' + k + '"][data-fi="' + i + '"]')
      || document.querySelector('input[data-fm="' + k + '"][data-fi="' + i + '"]')
      || document.querySelector('input[data-fm="' + k + '"]');
    if (!x)
        return;
    x.focus();
    try {
        x.select()
    } catch (e) {}
}
function fmMvAdd(k) {
    const v = devDraft();
    if (!v || !k)
        return;
    const arr = fmMvArr(v, k);
    /* M12.16: строка списка ОС — составное значение {platform, version};
       M12.24: строка процессора/диска — плоская {v, ramGb|sizeGb, s} */
    arr.push(mvKind(k) === 'os' ? {
        v: {
            platform: '',
            version: ''
        },
        s: 'manual'
    } : mvKind(k) === 'cpu' ? {
        v: '',
        ramGb: '',
        s: 'manual'
    } : mvKind(k) === 'disk' ? {
        v: '',
        sizeGb: '',
        s: 'manual'
    } : {
        v: '',
        s: 'manual'
    });
    main();
    fmFocus(k, arr.length - 1)
}
function fmMvDel(id) {
    const v = devDraft()
      , p = String(id).split(':')
      , k = p[0]
      , i = parseInt(p[1], 10) || 0;
    if (!v || !k)
        return;
    const arr = fmMvArr(v, k);
    if (i < 0 || i >= arr.length)
        return;
    arr.splice(i, 1);
    mvSync(v, k);
    main()
}
/* Значение строки списка (change по data-fm): формат — по схеме поля, скаляры
   ip/fqdn/domain синхронизируются с первой строкой (mvSync, как в dNorm).
   M12.16: составное значение (список ОС) — data-fmf = platform | version */
function fmMvCommit(el) {
    const v = devDraft()
      , k = el.dataset.fm
      , part = el.dataset.fmf || ''
      , i = parseInt(el.dataset.fi, 10) || 0;
    if (!v || !k)
        return;
    const arr = fmMvArr(v, k)
      , cur = arr[i] || (part ? {
            v: {
                platform: '',
                version: ''
            },
            s: 'manual'
        } : {
            v: '',
            s: 'manual'
        })
      , val = String(el.value == null ? '' : el.value).trim();
    if (mvLock(k, cur)) {
        mvRoToast(k, cur);
        el.value = part ? String((cur.v || {})[part] == null ? '' : (cur.v || {})[part]) : cur.v || '';
        return
    }
    /* M12.24: строка процессора/диска — плоская {v, ramGb|sizeGb, s}; part пишется в cur */
    if ((k === 'cpus' || k === 'hdds') && part) {
        cur[part] = val;
        cur.s = cur.s || 'manual';
        arr[i] = cur;
        mvSync(v, k);
        main();
        return
    }
    if (part) {
        const old = cur.v && typeof cur.v === 'object' ? cur.v : {
                platform: '',
                version: ''
            }
          , nv = Object.assign({}, old);
        nv[part] = val;
        const err = mvCheck(k, nv);
        if (err) {
            toast('Некорректное значение', k.toUpperCase() + ' · ' + err, 'w');
            el.value = String(old[part] == null ? '' : old[part]);
            main();
            return
        }
        cur.v = nv;
        cur.s = cur.s || 'manual';
        arr[i] = cur;
        mvSync(v, k);
        main();
        return
    }
    if (val) {
        const err = mvCheck(k, val);
        if (err) {
            toast('Некорректное значение', k.toUpperCase() + ' · ' + err, 'w');
            el.value = cur.v || '';
            return
        }
    }
    cur.v = val;
    arr[i] = cur;
    mvSync(v, k);
    main()
}
/* Источник значения строки списка (change по data-fms) */
function fmMvSrc(el) {
    const v = devDraft()
      , k = el.dataset.fms
      , i = parseInt(el.dataset.fi, 10) || 0;
    if (!v || !k)
        return;
    const arr = fmMvArr(v, k);
    if (!arr[i] || arr[i].s === el.value)
        return;
    arr[i].s = el.value;
    main()
}
/* Выбор уровня КЦД в форме (data-act="fm-kcd"): требование:уровень → черновик
   (kcdOf читает kcdcr/kcdir/kcdar) */
function fmKcd(id) {
    const v = devDraft()
      , p = String(id).split(':');
    if (!v || !KCDA.some(g => g.k === p[0]) || !KCDL[p[1]])
        return;
    v['kcd' + p[0]] = p[1];
    main()
}
/* Новый тег из поля ввода формы/карточки (change по data-fmnew | data-msnew) */
function fmMvTag(el) {
    const v = devDraft()
      , k = el.dataset.fmnew || el.dataset.msnew
      , val = String(el.value == null ? '' : el.value).trim();
    if (!v || !k || !val)
        return;
    const arr = fmMvArr(v, k);
    if (arr.some(x => String(x).toLowerCase() === val.toLowerCase())) {
        toast('Тег уже есть', val, 'w');
        el.value = '';
        return
    }
    arr.push(val);
    main()
}
/* Переключатель значения мультиселект-списка формы (M12.13, change по чекбоксу
   data-ms): groups — id групп справочника S.grps, tags — значения тегов. Правка
   черновика S.form.v без перерисовки: список остаётся раскрытым, точечно
   обновляются счётчик выбранных и чипсы под списком (js/views/ui.js: msel) */
function fmMsToggle(el) {
    const v = devDraft()
      , k = el.dataset.ms
      , val = String(el.value == null ? '' : el.value);
    if (!v || !k || !val)
        return;
    const arr = (Array.isArray(v[k]) ? v[k] : []).slice()
      , i = arr.indexOf(val);
    if (el.checked) {
        if (i < 0)
            arr.push(val);
    } else if (i > -1)
        arr.splice(i, 1);
    v[k] = arr;
    const w = el.closest('.msel-w');
    if (!w)
        return;
    const n = w.querySelector('.msel-n');
    if (n)
        n.textContent = String(arr.length);
    const c = w.querySelector('.msel-v');
    if (c)
        c.innerHTML = msChips(k === 'groups' ? arr.map(x => GRP(x) ? GRP(x).n : x) : arr);
}

document.addEventListener('click', e => {
    if (S.rel && !e.target.closest('#rel') && !e.target.closest('.cntb'))
        closeRel();
    const nav = e.target.closest('[data-nav]');
    if (nav) {
        const p = nav.dataset.nav.split(':');
        hideTip();
        if (p[0] === 'asset')
            go('asset-detail', p[1]);
        else if (p[0] === 'svc')
            go('svc-detail', p[1]);
        else if (p[0] === 'bp')
            go('bp-detail', p[1]);
        else if (p[0] === 'ok')
            go('ok-detail', p[1]);
        else if (p[0] === 'is')
            go('is-detail', p[1]);
        else if (p[0] === 'net')
            go('net-detail', p[1]);
        else if (p[0] === 'dev')
            go('dev-detail', p[1]);
        else {
            S.modal = {
                t: p[0] === 'cve' ? 'cve' : 'sw',
                id: p[1]
            };
            layers()
        }
        return
    }
    const t = e.target.closest('[data-act]');
    if (!t) {
        if (S.res) {
            S.res = false;
            render()
        }
        return
    }
    const act = t.dataset.act
      , id = t.dataset.id
      , v = t.dataset.val;
    if (act !== 'sel' && act !== 'sel-all')
        e.stopPropagation();
    setTimeout(hideTip, 0);
    switch (act) {
    case 'nav':
        S.nav = !S.nav;
        render();
        break;
    case 'page':
        go(id);
        break;
    case 'back':
        back();
        break;
    case 'notif':
        S.notif = !S.notif;
        if (S.notif)
            S.seen = S.ev.length;
        render();
        break;
    case 'evclear':
        S.ev = [];
        S.seen = 0;
        render();
        break;
    case 'open-asset':
        go('asset-detail', id);
        break;
    case 'open-svc':
        go('svc-detail', id);
        break;
    case 'open-net':
        go('net-detail', id);
        break;
    case 'open-dev':
        go('dev-detail', id);
        break;
    case 'open-bp':
        go('bp-detail', id);
        break;
    case 'open-ok':
        go('ok-detail', id);
        break;
    case 'open-is':
        go('is-detail', id);
        break;
    case 'open-cve':
        S.modal = {
            t: 'cve',
            id: id
        };
        layers();
        break;
    case 'rel':
        openRel({
            kind: t.dataset.kind,
            ids: String(id || '').split(',').filter(Boolean),
            a: t.dataset.a || null,
            sev: t.dataset.sev || null
        }, t);
        break;
    case 'rel-close':
        closeRel();
        break;
    case 'rel-go':
        {
            const m = S.rel && RELK[S.rel.kind]
              , x = m && m.get(id);
            closeRel();
            if (m && x)
                m.go(x);
            break
        }
    case 'rel-asset':
        closeRel();
        go('asset-detail', id);
        break;
    case 'rel-filter':
        closeRel();
        svcByAsset(id);
        go('services');
        break;
    case 'mclose':
        if (S.modal && S.modal.t === 'cols') {
            tlColsRestore(S.modal);
            S.modal = null;
            save();
            layers();
            main();
            break
        }
        S.modal = null;
        layers();
        break;
    case 'vm':
        S.vm[id] = S.vm[id] === 'cards' ? 'table' : 'cards';
        main();
        break;
    case 'tab':
        S.tab = id;
        main();
        break;
    case 'dcol':
        /* M12.2/M12.15: сворачивание секций Overview (S.dcol — сессия, не в localStorage;
           ключ — группа DEVICE_FORM или sec/agent; работает и в просмотре, и в правке:
           черновик полей остаётся в S.form.v) */
        S.dcol[id] = !S.dcol[id];
        main();
        break;
    case 'mtab':
        /* вкладка формы устройства (M10.1/M12.1): перерисовывается тело формы на странице,
           черновик полей остаётся в S.form.v */
        if (S.form) {
            S.tab = id;
            main()
        }
        break;
    case 'ed':
        edStart(id);
        break;
    /* M11.1: намеренная разблокировка auto-поля — подтверждение и перевод источника в «Вручную» */
    case 'ro-m':
        roUnlock(id);
        break;
    case 'ro-unlock-ok':
        {
            const m = S.modal;
            if (!m || m.t !== 'rounlock')
                break;
            if (m.draft) {
                /* из формы устройства: возврат к форме на странице с источником «вручную»
                   (M12.1: черновик остаётся в S.form.v, подтверждение — обычная модалка) */
                S.form = {
                    id: m.aid || null,
                    isNew: !m.aid,
                    v: Object.assign({}, m.draft, {
                        src: 'manual'
                    })
                };
                S.tab = m.mtab || S.tab || 'ov';
                S.modal = null;
                layers();
                main();
                toast('Поле доступно для правки', m.l + ' · источник данных устройства — «Вручную»', 's');
                break
            }
            const a = A(m.aid);
            S.modal = null;
            if (!a) {
                layers();
                break
            }
            snap();
            a.src = 'manual';
            save();
            main();
            layers();
            if (m.k)
                edStart(m.k);
            toast('Поле доступно для правки', m.l + ' · источник данных устройства — «Вручную»', 's');
            break
        }
    case 'ed-bool':
        edBool(id);
        break;
    case 'ed-kcd':
        edKcd(id);
        break;
    case 'ed-mv':
        edMvSel(id);
        break;
    case 'ed-mv-add':
        edMvAdd(id);
        break;
    case 'ed-mv-del':
        edMvDel(id);
        break;
    /* M12.4: списки, теги и КЦД формы устройства (черновик S.form.v) */
    case 'fm-kcd':
        fmKcd(id);
        break;
    /* M12.18: раскрытие/сворачивание конструктора КЦД в строке критичности (S.kcdOpen —
       состояние сессии, по умолчанию свёрнут; в просмотре КЦД не выводится) */
    case 'fm-kcd-tog':
        S.kcdOpen = !S.kcdOpen;
        main();
        break;
    case 'fm-mv-add':
        fmMvAdd(id);
        break;
    case 'fm-mv-del':
        fmMvDel(id);
        break;
    case 'ed-kv-add':
        edKvAdd();
        break;
    case 'ed-kv-del':
        edKvDel(id);
        break;
    /* Вкладка attrs (M7.2): фильтр по источнику, инлайн-правка строки, копирование пары */
    case 'atg':
        {
            S.atg = id === 'ALL' || ATTR_SRC[id] ? id : 'ALL';
            if (!attrsRedraw())
                main();
            const gb = document.querySelector('#attG .att-gb.on');
            if (gb)
                gb.focus();
            break
        }
    case 'at-ed':
        {
            const j = parseInt(id, 10);
            S.ate = isNaN(j) ? null : S.ate === j ? null : j;
            if (!attrsRedraw())
                main();
            else if (S.ate != null)
                focusKv('k', S.ate);
            break
        }
    case 'cp-kv':
        {
            const a = A(S.pid)
              , r = a ? kvRows(a)[parseInt(id, 10)] : null;
            if (r) {
                /* v: 'k' — ключ, 'v' — значение, иначе (M7.3) — пара «key: value»
                   (пустое значение → только «key») */
                const txt = v === 'v' ? r.v : v === 'k' ? r.k : (r.v ? r.k + ': ' + r.v : r.k);
                cp(txt);
                toast('Скопировано', (v === 'v' ? 'Значение: ' : v === 'k' ? 'Ключ: ' : 'Атрибут: ') + txt, 's')
            }
            break
        }
    case 'ft':
        S.ft = id;
        main();
        break;
    case 'tf':
        S.tf = id;
        main();
        break;
    case 'sort':
        tlSetSort(t.dataset.list || 'services', id);
        main();
        break;
    case 'tl-cols':
        tlColsOpen(id);
        layers();
        break;
    case 'cols-reset':
        {
            const st = tlState(S.modal.list);
            st.cols = {};
            st.order = [];
            const box = document.getElementById('colList');
            if (box)
                box.innerHTML = colListHTML(S.modal.list);
            save();
            main();
            break
        }
    case 'cols-cancel':
        tlColsRestore(S.modal);
        S.modal = null;
        save();
        layers();
        main();
        break;
    case 'cols-apply':
        S.modal = null;
        save();
        layers();
        main();
        toast('Колонки применены', '', 's');
        break;
    case 'tl-filter-open':
        tlFilterOpen(id || t.dataset.list);
        layers();
        break;
    case 'tl-filter-apply':
        if (S.modal && S.modal.t === 'filter')
            tlAddTag(S.modal.list, S.modal.field, S.modal.value, S.modal.editId);
        layers();
        main();
        break;
    case 'tl-tag-edit':
        tlFilterEdit(t.dataset.list, id);
        layers();
        break;
    case 'tl-tag-del':
        tlState(t.dataset.list).tags = tlState(t.dataset.list).tags.filter(x => x.id !== id);
        tlState(t.dataset.list).av = null;
        save();
        main();
        break;
    case 'tl-tags-clear':
        tlTagsClear(t.dataset.list);
        main();
        toast('Фильтры сброшены', '', 's');
        break;
    case 'tl-view':
        if (tlViewApply(t.dataset.list, id))
            main();
        break;
    case 'tl-view-del':
        tlViewDel(t.dataset.list, id);
        main();
        toast('Представление удалено', '', 's');
        break;
    case 'tl-view-add':
        tlState(t.dataset.list).addingView = true;
        main();
        setTimeout( () => {
            const x = $('#vName');
            if (x)
                x.focus()
        }
        , 30);
        break;
    case 'tl-sel':
        {
            const list = t.dataset.list
              , a = tlSel(list).slice()
              , i = a.indexOf(id);
            i >= 0 ? a.splice(i, 1) : a.push(id);
            tlSet(list, a);
            main();
            break
        }
    case 'tl-all':
        tlAll(t.dataset.list);
        main();
        break;
    case 'tl-none':
        tlSet(id, []);
        main();
        break;
    case 'sel':
        selT(id);
        break;
    case 'sel-all':
        {
            const r = fSvc()
              , all = r.every(x => S.sel.includes(x.id));
            S.sel = all ? [] : r.map(x => x.id);
            main();
            break
        }
    case 'sel-none':
        S.sel = [];
        main();
        break;
    case 'reset-f':
        {
            const st = tlState('services');
            st.q = '';
            st.tags = [];
            st.av = null;
            tlSet('services', []);
            save();
            main();
            break
        }
    case 'filter-asset':
        svcByAsset(id);
        go('services');
        break;
    case 'new-asset':
        /* M12.1: создание — страница устройства (#/device/new); черновик формы
           создаёт devFormInit (js/views/device-page.js) по def из DEVICE_FIELDS */
        S.form = null;
        go('asset-detail', null, 'new');
        break;
    case 'edit-asset':
        {
            /* M12.14a: правка — на месте (in-place): адрес остаётся #/device/<id>, шаг истории
               не создаётся (hashSync(false)); режим — S.amode = 'edit', черновик — S.form */
            const a = A(id);
            if (!a)
                break;
            S.form = {
                id: a.id,
                isNew: false,
                v: Object.assign({}, a)
            };
            S.ed = null;
            S.page = 'asset-detail';
            S.pid = a.id;
            S.amode = 'edit';
            S.tab = 'ov';
            S.gq = '';
            S.nav = false;
            S.res = false;
            S.sel = [];
            closeRel();
            render();
            hashSync(false);
            break
        }
    case 'dclose':
        devClose();
        break;
    case 'm-edr':
    case 'm-app':
    case 'm-strategic':
    case 'm-internet':
    case 'm-av':
    case 'm-siem':
    case 'm-scanner':
    case 'm-inheritCrit':
        {
            /* переключатели формы устройства (страница S.form или модалка S.modal): draft — devDraft().
               M12.16: общий обработчик для булевых полей — ключ = act без префикса «m-»;
               edr хранится в модели как «не false» (по умолчанию включён), остальные — как есть */
            const dv = devDraft();
            if (!dv)
                break;
            const k = act.slice(2);
            dv[k] = k === 'edr' ? dv.edr === false : !dv[k];
            t.classList.toggle('on');
            break
        }
    case 'm-grp':
        {
            const v = devDraft();
            if (!v)
                break;
            const arr = Array.isArray(v.groups) ? v.groups.slice() : []
              , i = arr.indexOf(id);
            if (i > -1)
                arr.splice(i, 1);
            else
                arr.push(id);
            v.groups = arr;
            t.classList.toggle('on');
            t.setAttribute('aria-pressed', arr.indexOf(id) > -1 ? 'true' : 'false');
            break
        }
    case 'asset-save':
        {
            /* M12.1: форма устройства — на странице (#/device/<id>/edit, #/device/new);
               черновик полей — S.form.v, запись реестра — через DeviceRepo */
            const f = S.form
              , v = f && f.v ? f.v : null
              , fid = f ? f.id : null;
            if (!v)
                break;
            const host = (v.host || '').trim()
              , sub = SUBS[v.sub] ? v.sub : 'server'
              , dev = sub === 'network_device' ? (v.dev || '') : ''
              /* M12.4: списки значений — источник правды; скаляры ip/fqdn/domain —
                 производные от первых строк (как в dNorm). Пустые строки отбрасываются */
              , ml = k => (Array.isArray(v[k]) ? v[k] : []).map(x => {
                    const o = x && typeof x === 'object' ? x : {
                        v: x
                    };
                    return {
                        v: String(o.v == null ? '' : o.v).trim(),
                        s: SRC[o.s] ? o.s : 'manual'
                    }
                }
                ).filter(x => x.v)
              /* M12.16: список ОС — строки {v: {platform, version}, s} */
              , mlOs = k => (Array.isArray(v[k]) ? v[k] : []).map(x => {
                    const o = x && typeof x === 'object' ? x : {}
                      , t = o.v && typeof o.v === 'object' ? o.v : {};
                    return {
                        v: {
                            platform: String(t.platform == null ? '' : t.platform).trim(),
                            version: String(t.version == null ? '' : t.version).trim()
                        },
                        s: SRC[o.s] ? o.s : 'manual'
                    }
                }
                ).filter(x => x.v.platform || x.v.version)
              , ips = ml('ips')
              , fqdns = ml('fqdns')
              , domains = ml('domains')
              , oses = mlOs('oses')
              , osv = oses.length ? oses[0].v : null
              /* M12.24: техпараметры — строка {v, ramGb|sizeGb, s}; скаляры — суммы */
              , mlTech = (k, sizeKey) => (Array.isArray(v[k]) ? v[k] : []).map(x => {
                    const o = x && typeof x === 'object' ? x : { v: x };
                    return {
                        v: String(o.v == null ? '' : o.v).trim(),
                        [sizeKey]: String(o[sizeKey] == null ? '' : o[sizeKey]).trim(),
                        s: SRC[o.s] ? o.s : 'manual'
                    }
                }
                ).filter(x => x.v || x[sizeKey])
              , cpus = mlTech('cpus', 'ramGb')
              , hdds = mlTech('hdds', 'sizeGb')
              , ramGbSum = cpus.reduce((s, x) => s + (Number(x.ramGb) || 0), 0)
              , diskGbSum = hdds.reduce((s, x) => s + (Number(x.sizeGb) || 0), 0);
            const ip = ips.length ? ips[0].v : String(v.ip == null ? '' : v.ip).trim()
              , fqdn = fqdns.length ? fqdns[0].v : (String(v.fqdn || '').trim() || host);
            if (!host) {
                toast('Заполните имя узла', '', 'w');
                return
            }
            if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) {
                toast('Некорректный IP', 'Ожидается IPv4, например 10.10.5.30', 'w');
                return
            }
            const ou = ORG(v.ou)
              , connp = CONNP[v.connp] ? v.connp : (v.conn && CONNP[v.conn.p] ? v.conn.p : 'ssh')
              , cport = parseInt(v.connport != null ? v.connport : (v.conn ? v.conn.port : ''), 10)
              , aport = parseInt(v.cport, 10)
              , rec = {
                host: host,
                ip: ip,
                fqdn: fqdn,
                domain: domains.length ? domains[0].v : (v.domain || ''),
                fqdns: fqdns,
                domains: domains,
                ips: ips,
                macs: ml('macs'),
                dns: ml('dns'),
                /* M12.16: список ОС — источник правды, скаляры os / osn — от первой строки */
                oses: oses,
                os: (osv && osv.platform) || v.os || 'linux',
                osn: (osv && osv.version) || v.osn || '—',
                hostnames: ml('hostnames'),
                cpus: cpus,
                ramGb: ramGbSum || '',
                hdds: hdds,
                diskGb: diskGbSum || '',
                sub: sub,
                dev: dev,
                crit: v.crit || 'medium',
                src: v.src || 'agent',
                own: v.own || 'Не назначен',
                hostOwn: v.hostOwn || '',
                role: v.role || '',
                desc: v.desc || '',
                strategic: !!v.strategic,
                internet: !!v.internet,
                invno: v.invno || '',
                loc: v.loc || '',
                room: v.room || '',
                contract: v.contract || '',
                suppEnd: v.suppEnd || '',
                org: ORG(v.org) ? v.org : '',
                ou: ou ? ou.id : '',
                unit: ou ? ou.n : (v.unit || '—'),
                groups: Array.isArray(v.groups) ? v.groups : [],
                tags: (Array.isArray(v.tags) ? v.tags : String(v.tags == null ? '' : v.tags).split(',')).map(x => String(x).trim()).filter(Boolean),
                kcd: {
                    cr: kcdOf(v, 'cr'),
                    ir: kcdOf(v, 'ir'),
                    ar: kcdOf(v, 'ar')
                },
                col: COLN(v.col) ? v.col : '',
                account: v.account || '',
                priv: PRIVL[v.priv] ? v.priv : '',
                agent: v.agent || '',
                cport: aport > 0 ? aport : '',
                conn: {
                    p: connp,
                    port: cport > 0 ? cport : CONNP[connp].port,
                    acc: v.account || (v.conn && v.conn.acc ? v.conn.acc : '')
                },
                wFrom: v.wFrom || '00:00',
                wTo: v.wTo || '06:00',
                net: v.net || 'n1',
                bp: v.bp || 'bp1',
                ok: v.ok || 'ok1',
                is: v.is || 'is1',
                lifecycle: LIFE[v.lifecycle] ? v.lifecycle : 'active',
                edr: v.edr !== false,
                /* M12.16: средства защиты и признак наследования критичности (switch):
                   состояние «нет данных» сохраняется, пока переключатель не тронут */
                av: typeof v.av === 'boolean' ? v.av : undefined,
                siem: typeof v.siem === 'boolean' ? v.siem : undefined,
                scanner: typeof v.scanner === 'boolean' ? v.scanner : undefined,
                inheritCrit: typeof v.inheritCrit === 'boolean' ? v.inheritCrit : undefined
            };
            snap();
            /* сохранение через репозиторий устройств: нормализация по схеме + проверка */
            const res = fid ? DeviceRepo.update(fid, rec) : DeviceRepo.create(rec);
            S.lastErrors = res.errors || [];
            if (!res.ok) {
                const e0 = S.lastErrors.filter(e => e.lvl !== 'w')[0] || S.lastErrors[0] || {};
                toast('Устройство не сохранено', e0.msg || 'Проверьте значения полей', 'd');
                break
            }
            const warn = S.lastErrors.filter(e => e.lvl === 'w');
            toast(fid ? 'Устройство обновлено' : 'Устройство создано', host, 's', true);
            if (warn.length)
                toast(warn[0].ro ? 'Поле заполнено автоматически' : 'Замечание по связям', warn[0].msg, 'w');
            calc();
            save();
            /* M12.1: после сохранения — карточка устройства (#/device/<id>), черновик сброшен */
            S.form = null;
            go('asset-detail', fid || res.device.id, 'view');
            break
        }
    case 'lc-set':
        {
            /* M12.14b: смена стадии жизненного цикла из шапки карточки — подтверждение
               в малой модалке (S.modal.t = 'life'), запись — DeviceRepo.update (case 'lc-ok') */
            const a = A(S.pid)
              , L = LIFE[id];
            if (!a || !L || a.lifecycle === id)
                break;
            S.modal = {
                t: 'life',
                id: a.id,
                lc: id,
                title: 'Смена стадии жизненного цикла',
                text: 'Устройство «' + a.host + '»: ' + (LIFE[a.lifecycle] || LIFE.active).l + ' → ' + L.l + '.'
            };
            layers();
            break
        }
    case 'lc-ok':
        {
            const m = S.modal;
            if (!m || m.t !== 'life')
                break;
            const a = A(m.id)
              , L = LIFE[m.lc];
            S.modal = null;
            if (!a || !L) {
                layers();
                break
            }
            snap();
            const res = DeviceRepo.update(a.id, {
                lifecycle: m.lc
            });
            if (!res.ok) {
                layers();
                toast('Статус не изменён', ((res.errors || [])[0] || {}).msg || 'Проверьте значения полей', 'w');
                break
            }
            save();
            main();
            layers();
            toast('Статус изменён', a.host + ' · ' + L.l, 's');
            break
        }
    case 'del-asset':
        {
            const a = A(id);
            S.modal = {
                t: 'del',
                kind: 'asset',
                id: id,
                title: 'Удаление устройства',
                text: 'Устройство «' + a.host + '» и все его службы (' + S.svc.filter(s => s.a === id).length + ') будут удалены.'
            };
            layers();
            break
        }
    case 'new-org':
        S.modal = {
            t: 'org',
            v: {
                t: 'org',
                p: id || ''
            }
        };
        layers();
        break;
    case 'edit-org':
        {
            const o = ORG(id);
            if (!o)
                break;
            S.modal = {
                t: 'org',
                id: id,
                v: {
                    ...o
                }
            };
            layers();
            break
        }
    case 'org-save':
        {
            const v = S.modal.v
              , n = (v.n || '').trim();
            if (!n) {
                toast('Заполните наименование', '', 'w');
                return
            }
            const rec = {
                n: n,
                t: v.t === 'unit' ? 'unit' : 'org',
                p: ORG(v.p) ? v.p : null,
                d: v.d || ''
            };
            snap();
            if (S.modal.id) {
                Object.assign(ORG(S.modal.id), rec);
                toast('Запись обновлена', n, 's', true)
            } else {
                S.orgs.push(Object.assign({
                    id: uid('o')
                }, rec));
                toast('Запись создана', n, 's', true)
            }
            save();
            S.modal = null;
            render();
            break
        }
    case 'del-org':
        {
            const o = ORG(id);
            if (!o)
                break;
            S.modal = {
                t: 'del',
                kind: 'org',
                id: id,
                title: 'Удаление организации',
                text: 'Запись «' + o.n + '» будет удалена, подчинённые подразделения перейдут на уровень выше.'
            };
            layers();
            break
        }
    case 'org-assets':
        {
            const st = tlState('assets');
            st.q = '';
            st.tags = [];
            st.av = null;
            tlAddTag('assets', (ORG(id) || {}).t === 'unit' ? 'ou' : 'org', id);
            tlSet('assets', []);
            go('assets');
            break
        }
    case 'new-grp':
        S.modal = {
            t: 'grp',
            v: {}
        };
        layers();
        break;
    case 'edit-grp':
        {
            const g = GRP(id);
            if (!g)
                break;
            S.modal = {
                t: 'grp',
                id: id,
                v: {
                    ...g
                }
            };
            layers();
            break
        }
    case 'grp-save':
        {
            const v = S.modal.v
              , n = (v.n || '').trim();
            if (!n) {
                toast('Заполните название группы', '', 'w');
                return
            }
            const rec = {
                n: n,
                d: v.d || ''
            };
            snap();
            if (S.modal.id) {
                Object.assign(GRP(S.modal.id), rec);
                toast('Группа обновлена', n, 's', true)
            } else {
                S.grps.push(Object.assign({
                    id: uid('g')
                }, rec));
                toast('Группа создана', n, 's', true)
            }
            save();
            S.modal = null;
            render();
            break
        }
    case 'del-grp':
        {
            const g = GRP(id);
            if (!g)
                break;
            S.modal = {
                t: 'del',
                kind: 'grp',
                id: id,
                title: 'Удаление группы устройств',
                text: 'Группа «' + g.n + '» будет удалена, устройства из неё — исключены (устройства не удаляются).'
            };
            layers();
            break
        }
    case 'grp-assets':
        {
            const st = tlState('assets');
            st.q = '';
            st.tags = [];
            st.av = null;
            tlAddTag('assets', 'grp', id);
            tlSet('assets', []);
            go('assets');
            break
        }
    case 'new-svc':
        S.modal = {
            t: 'svc',
            v: {
                a: id || S.assets[0].id,
                ports: [],
                app: false
            }
        };
        layers();
        break;
    case 'edit-svc':
        {
            const s = SV(id);
            S.modal = {
                t: 'svc',
                id: id,
                v: {
                    ...s
                }
            };
            layers();
            break
        }
    case 'svc-save':
        {
            const v = S.modal.v
              , n = (v.n || '').trim()
              , bin = (v.bin || '').trim();
            if (!n || !bin) {
                toast('Заполните имя службы и путь', '', 'w');
                return
            }
            const ports = String(v.ports || '').split(',').map(x => parseInt(x.trim(), 10)).filter(x => x > 0 && x < 65536);
            const rec = {
                a: v.a,
                n: n,
                d: v.d || n,
                bin: bin,
                st: v.st || 'running',
                au: v.au || 'enabled',
                ac: v.ac || 'root',
                ports: ports,
                os: v.os || 'linux',
                conf: v.conf || 'confirmed',
                app: !!v.app
            };
            snap();
            if (S.modal.id) {
                Object.assign(SV(S.modal.id), rec);
                toast('Служба обновлена', n, 's', true)
            } else {
                const a = A(rec.a);
                const s = Object.assign(mk(rec.a, rec.os, rec.n, rec.d, rec.st, rec.au, rec.ac, rec.bin, rec.ports, {
                    app: rec.app,
                    conf: rec.conf,
                    src: a ? a.src : 'agent'
                }), {
                    first: now(),
                    seen: now()
                });
                S.svc.push(s);
                S.pid = s.id;
                S.page = 'svc-detail';
                toast('Служба создана', n, 's', true)
            }
            calc();
            save();
            S.modal = null;
            render();
            break
        }
    /* ===== Реестр сетей (M8.2): NETS меняется только в сессии (localStorage не пишется),
       карточка устройства — через DeviceRepo.update; состав вкладки «Сети» — devNets(a) */
    case 'net-add':
        S.modal = {
            t: 'net',
            v: {
                seg: 'Internal'
            }
        };
        layers();
        break;
    case 'net-edit':
        S.modal = {
            t: 'net',
            id: id
        };
        layers();
        break;
    case 'net-link':
        {
            const a = A(S.pid);
            if (!a)
                return;
            S.modal = {
                t: 'netlink',
                list: NETS.filter(x => !devNets(a).some(y => y.id === x.id)),
                v: {}
            };
            layers();
            break
        }
    case 'net-save':
        {
            const m = S.modal;
            if (!m || !m.v)
                return;
            const v = m.v
              , nm = String(v.n || '').trim()
              , cidr = String(v.cidr || '').trim()
              , vlan = parseInt(v.vlan, 10)
              , seg = segOf(v.seg)
              , x = m.id ? NT(m.id) : null;
            if (!nm || !cidr) {
                toast('Заполните наименование и CIDR', '', 'w');
                return
            }
            if (!vCidr(cidr)) {
                toast('CIDR не сохранён', 'Ожидается адрес и префикс: 10.10.30.0/24', 'w');
                return
            }
            if (NETS.some(y => y.cidr === cidr && (!x || y.id !== x.id))) {
                toast('CIDR уже есть в реестре', 'Укажите другую подсеть — CIDR должен быть уникальным', 'w');
                return
            }
            if (isNaN(vlan) || vlan < 0 || vlan > 4094) {
                toast('VLAN не сохранён', 'Ожидается целое число 0…4094', 'w');
                return
            }
            const rec = netNorm({
                id: x ? x.id : uid('n'),
                n: nm,
                cidr: cidr,
                vlan: vlan,
                gw: v.gw || '',
                seg: seg ? seg.l : String(v.seg || ''),
                z: v.z || (seg ? seg.z : '')
            });
            if (x)
                Object.assign(x, rec);
            else
                NETS.push(rec);
            /* новая запись сразу привязывается к устройству карточки; при правке состав не меняем */
            const a = !x && S.pid ? A(S.pid) : null;
            if (a) {
                const list = (Array.isArray(a.nets) && a.nets.length ? a.nets.slice() : (a.net ? [a.net] : []));
                if (list.indexOf(rec.id) < 0)
                    list.push(rec.id);
                const r = DeviceRepo.update(a.id, {
                    nets: list,
                    net: a.net || rec.id
                });
                if (!r.ok)
                    toast('Сеть создана, но не привязана', r.errors[0] ? r.errors[0].msg : '', 'w');
            }
            S.modal = null;
            save();
            render();
            toast(x ? 'Сеть обновлена' : 'Сеть создана', nm + ' · изменения реестра действуют до перезагрузки', 's');
            break
        }
    case 'net-link-ok':
        {
            const a = A(S.pid)
              , nid = S.modal && S.modal.v ? S.modal.v.id : ''
              , x = NT(nid);
            if (!a || !x)
                return;
            const list = (Array.isArray(a.nets) && a.nets.length ? a.nets.slice() : (a.net ? [a.net] : []));
            if (list.indexOf(nid) < 0)
                list.push(nid);
            snap();
            const r = DeviceRepo.update(a.id, {
                nets: list,
                net: a.net || nid
            });
            S.modal = null;
            if (!r.ok) {
                render();
                toast('Сеть не привязана', r.errors[0] ? r.errors[0].msg : '', 'w');
                return
            }
            save();
            render();
            toast('Сеть привязана', x.n + ' · до перезагрузки', 's', true);
            break
        }
    case 'nt-unlink':
        {
            const a = A(S.pid)
              , x = NT(id);
            if (!a || !x)
                return;
            const list = (Array.isArray(a.nets) && a.nets.length ? a.nets.slice() : (a.net ? [a.net] : [])).filter(y => y !== id);
            if (a.net === id && !list.length) {
                toast('Сеть не отвязана', 'Поле «Сеть» обязательное: сначала укажите другую сеть', 'w');
                return
            }
            snap();
            const r = DeviceRepo.update(a.id, {
                nets: list,
                net: a.net === id ? list[0] : a.net
            });
            if (!r.ok) {
                toast('Сеть не отвязана', r.errors[0] ? r.errors[0].msg : '', 'w');
                return
            }
            save();
            render();
            toast('Сеть отвязана от устройства', x.n + ' · запись реестра сохранена', 's', true);
            break
        }
    case 'net-del':
        {
            const x = NT(id);
            if (!x)
                return;
            const used = hOfNet(id).length;
            if (used) {
                toast('Сеть не удалена', 'Сеть указана у устройств (' + used + ') — сначала отвяжите её', 'w');
                return
            }
            S.modal = {
                t: 'netdel',
                id: x.id,
                n: x.n,
                cidr: x.cidr
            };
            layers();
            break
        }
    case 'net-del-ok':
        {
            const m = S.modal
              , i = m ? NETS.findIndex(x => x.id === m.id) : -1;
            S.modal = null;
            if (i < 0) {
                render();
                return
            }
            const x = NETS.splice(i, 1)[0];
            render();
            toast('Сеть удалена из реестра', x.n + ' · изменения действуют до перезагрузки', 'd');
            break
        }
    case 'del-svc':
        {
            const s = SV(id);
            S.modal = {
                t: 'del',
                kind: 'svc',
                id: id,
                title: 'Удаление службы',
                text: 'Служба «' + s.n + '» будет удалена из инвентаризации.'
            };
            layers();
            break
        }
    case 'b-del':
        S.modal = {
            t: 'del',
            kind: 'bulk',
            ids: S.sel.slice(),
            title: 'Массовое удаление',
            text: 'Будет удалено служб: ' + S.sel.length + '.'
        };
        layers();
        break;
    case 'del-ok':
        delRec(S.modal);
        break;
    case 'b-acc':
        {
            const ids = [];
            S.sel.forEach(i => {
                const s = SV(i);
                if (s)
                    s.hits.forEach(h => {
                        if (!h.acc && !h.exc)
                            ids.push(h.id)
                    }
                    )
            }
            );
            if (!ids.length) {
                toast('Нет открытых нарушений', '', 'w');
                return
            }
            S.modal = {
                t: 'acc',
                ids: ids
            };
            layers();
            break
        }
    case 'acc-svc':
        {
            const s = SV(id)
              , ids = s.hits.filter(h => !h.acc && !h.exc).map(h => h.id);
            if (!ids.length)
                return;
            S.modal = {
                t: 'acc',
                ids: ids
            };
            layers();
            break
        }
    case 'acc-one':
        S.modal = {
            t: 'acc',
            ids: [id]
        };
        layers();
        break;
    case 'unacc':
        snap();
        delete S.acc[id];
        calc();
        save();
        render();
        toast('Риск возвращён в работу', '', 's', true);
        break;
    case 'acc-ok':
        {
            const r = ($('#m-reason') || {}).value || '';
            if (r.trim().length < 8) {
                toast('Требуется обоснование', 'Не менее 8 символов', 'w');
                return
            }
            accept(S.modal.ids, r.trim(), parseInt(($('#m-days') || {}).value, 10) || 90, ($('#m-ap') || {}).value || 'CISO');
            break
        }
    case 'b-task':
        {
            const ids = [];
            S.sel.forEach(i => {
                const s = SV(i);
                if (s)
                    s.hits.forEach(h => {
                        if (!h.acc && !h.exc)
                            ids.push(h.id)
                    }
                    )
            }
            );
            if (!ids.length) {
                toast('Нет открытых нарушений', '', 'w');
                return
            }
            S.modal = {
                t: 'task',
                ids: ids,
                fid: ids[0]
            };
            layers();
            break
        }
    case 'task-one':
        S.modal = {
            t: 'task',
            ids: [id],
            fid: id
        };
        layers();
        break;
    case 'task-new':
        {
            const s = S.svc.slice().sort( (a, b) => b.risk - a.risk)[0]
              , f = s && s.hits.find(h => !h.acc && !h.exc);
            if (!f) {
                toast('Нет открытых нарушений', '', 'w');
                return
            }
            S.modal = {
                t: 'task',
                ids: [f.id],
                fid: f.id
            };
            layers();
            break
        }
    case 'task-ok':
        mkTasks(S.modal.ids, ($('#m-title') || {}).value || '', ($('#m-asg') || {}).value || 'Служба ИБ', parseInt(($('#m-sla') || {}).value, 10) || 14, ($('#m-cm') || {}).value || '');
        break;
    case 'b-wl':
        wl(S.sel.slice(), true);
        S.sel = [];
        main();
        break;
    case 'wl':
        wl([id], !S.wl[id]);
        break;
    case 'b-exc':
        excl(S.sel.slice(), true);
        S.sel = [];
        main();
        break;
    case 'exc':
        excl([id], !S.exc[id]);
        break;
    case 't-st':
        {
            const k = S.tasks.find(x => x.id === id);
            if (k) {
                k.st = v;
                save();
                ev('task', 'i', 'Задача <b>' + k.id + '</b> → ' + v);
                render();
                toast('Статус обновлён', k.id, 's')
            }
            break
        }
    case 't-verify':
        verify(id);
        break;
    case 't-del':
        S.modal = {
            t: 'del',
            kind: 'task',
            id: id,
            title: 'Удаление задачи',
            text: 'Задача ' + id + ' будет удалена.'
        };
        layers();
        break;
    case 'cp-svc':
        cp(JSON.stringify(SV(id), null, 2));
        toast('Скопировано', 'JSON службы в буфере обмена', 's');
        break;
    case 'cp-cfg':
        {
            const s = SV(id);
            cp(s.os === 'linux' ? unitFile(s) : winCfg(s));
            toast('Скопировано', 'Конфигурация в буфере обмена', 's');
            break
        }
    case 'csv':
        {
            const c = TLC[id || 'services'];
            if (!c || !c.csv) {
                toast('Экспорт недоступен', 'Список не поддерживает выгрузку', 'w');
                break
            }
            const r = c.csv.rows()
              , q = x => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'
              , lines = [c.csv.head.join(',')].concat(r.map(s => c.csv.row(s).map(q).join(',')));
            dl(c.csv.name, '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8');
            toast('Выгружено', r.length + ' ' + (c.csv.unit || 'записей') + ' в CSV', 's');
            break
        }
    case 'export':
        dl('efros-am-snapshot.json', JSON.stringify({
            generated: now(),
            bizProcs: BPS,
            okii: OKS,
            is: ISS,
            networks: NETS,
            devices: DEVS,
            assets: S.assets,
            services: S.svc,
            software: S.sw,
            findings: S.find,
            checks: S.chk,
            tasks: S.tasks,
            accepted: S.acc
        }, null, 2));
        toast('Снимок выгружен', 'Все сущности и связи', 's');
        break;
    case 'job-run':
        startJob(null);
        break;
    case 'job-one':
        startJob(id);
        break;
    /* ===== Вкладка «Сбор данных» карточки (M12.25, прототип renderCollectTab /
       renderConnModal / renderProtoPicker / renderScheduleEditor):
       источники сбора правятся только в сессии — S.collectSources (localStorage не пишется,
       как NETS вкладки «Сети» M8.2); состав по умолчанию — из модели (colSourcesDefault);
       чекбоксы — S.selectedSources, inline-расписание — S.editingSchedule,
       модалка подключения — S.connModal, выбор протокола — S.protoPicker */
    case 'collect-add':
        /* «Добавить источник»: открыть модалку выбора протокола (protoPicker) */
        S.connModal = null;
        S.protoPicker = {};
        S.editingSchedule = null;
        layers();
        break;
    case 'proto-pick':
        {
            /* выбор протокола из карточки/protoPicker → модалка настройки подключения */
            if (!CONN_PROTOCOLS[id])
                break;
            S.protoPicker = null;
            const d1 = colConnDefault(id)
              , a1 = A(S.pid);
            /* предзаполнение: хост — первый IP устройства, описание — из COL_COLLECTS */
            if (a1 && CONN_PROTOCOLS[id].fields.indexOf('host') > -1)
                d1.host = (colIps(a1)[0] || '');
            d1.desc = COL_COLLECTS[id] || '';
            S.connModal = {
                mode: 'add',
                sourceIndex: -1,
                sourceLabel: CONN_PROTOCOLS[id].label,
                data: d1
            };
            layers();
            break
        }
    case 'proto-cancel':
        S.protoPicker = null;
        layers();
        break;
    case 'collect-edit':
        {
            /* «Настройка подключения» строки таблицы: модалка mode 'edit' */
            const a = A(S.pid)
              , list = a ? colSources(a, cardCtx(a)) : []
              , idx = list.findIndex(x => x.id === id)
              , s = idx > -1 ? list[idx] : null;
            if (!s)
                break;
            const proto = s.src || s.id;
            S.editingSchedule = null;
            S.protoPicker = null;
            /* SNMPv3 объединён с SNMP (M12.25): старая запись snmpv3 → протокол snmp + версия v3 */
            const key = proto === 'snmpv3' ? 'snmp' : (CONN_PROTOCOLS[proto] ? proto : 'collector')
              , base = colConnDefault(key)
              , d0 = Object.assign(base, s.conn || {});
            if (!String(d0.desc || '').trim())
                d0.desc = String(s.collects || '').trim();
            /* расписание строки → в модалку (M12.25: расписание правится только в модалке) */
            if (s.schedule && s.schedule.type)
                d0.schedule = Object.assign({}, s.schedule);
            if (proto === 'snmpv3')
                d0.snmpVer = 'v3';
            S.connModal = {
                mode: 'edit',
                sourceIndex: idx,
                sourceLabel: s.label,
                data: d0
            };
            layers();
            break
        }
    case 'conn-field':
        {
            /* выбор сегмента/чекбокса в модалке подключения: data-id — поле (protocol /
               authType / authProto / privProto / useSSL / schedType), data-val — значение */
            const m = S.connModal;
            if (!m)
                break;
            const f = id || ''
              , d = m.data || (m.data = {});
            if (f === 'protocol') {
                const nd = colConnDefault(v);
                m.data = Object.assign(nd, d.schedule ? {
                    schedule: d.schedule
                } : {})
            } else if (f === 'hostSel') {
                /* выбор хоста из IP устройства (M12.25): '__other__' → своё значение */
                if (v === '__other__')
                    d.hostSel = '__other__';
                else {
                    d.hostSel = '';
                    d.host = String(v || '')
                }
            } else if (f === 'schedType') {
                d.schedule = Object.assign(colSchedDef(), d.schedule || {}, {
                    type: v || 'none'
                })
            } else if (f === 'useSSL')
                d.useSSL = !d.useSSL;
            else if (v != null)
                d[f] = v;
            layers();
            break
        }
    case 'conn-cancel':
        S.connModal = null;
        layers();
        break;
    case 'conn-save':
        {
            /* сохранение подключения: mode 'add' — новый источник в сессии (S.collectSources),
               mode 'edit' — обновление источника; валидация: host обязателен (кроме collector) */
            const a = A(S.pid)
              , m = S.connModal;
            if (!a || !m)
                break;
            const d = m.data || {}
              , proto = CONN_PROTOCOLS[d.protocol] ? d.protocol : 'ssh'
              , pd = CONN_PROTOCOLS[proto]
              , nm = pd.label
              , host = String(d.host || '').trim();
            if (proto !== 'collector' && !host) {
                toast('Укажите хост', 'Поле «Хост» обязательно для протокола ' + nm, 'w');
                break
            }
            /* введённый вручную хост попадает в список IP устройства (a.ips / a.ip) —
               чтобы был доступен в выпадающем списке других источников (M12.25) */
            if (host && colIps(a).indexOf(host) < 0) {
                const ips = (Array.isArray(a.ips) ? a.ips.slice() : []);
                ips.push({
                    v: host,
                    s: 'manual'
                });
                DeviceRepo.update(a.id, {
                    ips: ips,
                    ip: String(a.ip || '').trim() ? a.ip : host
                });
                save()
            }
            const sched = d.schedule && d.schedule.type && d.schedule.type !== 'none' ? Object.assign({}, d.schedule) : colSchedDef()
              , list = colSources(a, cardCtx(a)).slice()
              , desc = String(d.desc || '').trim() || COL_COLLECTS[proto] || '—';
            if (m.mode === 'add') {
                list.push({
                    id: uid('src'),
                    src: proto,
                    label: nm,
                    collects: desc,
                    lastInv: '',
                    status: 'ok',
                    schedule: sched,
                    conn: Object.assign({}, d, {
                        protocol: proto,
                        schedule: sched
                    }),
                    count: 0
                });
                S.connModal = null;
                S.protoPicker = null;
                S.collectSources = list;
                layers();
                main();
                toast('Источник добавлен', nm + (host ? ' · ' + host : ''), 's');
                break
            }
            const old = list[m.sourceIndex];
            if (!old)
                break;
            list.splice(m.sourceIndex, 1, Object.assign({}, old, {
                collects: desc,
                schedule: sched,
                conn: Object.assign({}, d, {
                    protocol: proto,
                    schedule: sched
                })
            }));
            S.collectSources = list;
            S.connModal = null;
            layers();
            main();
            toast('Подключение сохранено', old.label, 's');
            break
        }
    case 'collect-del':
        {
            const a = A(S.pid);
            if (!a)
                break;
            const list = colSources(a, cardCtx(a))
              , s = list.find(x => x.id === id);
            if (!s)
                break;
            const pos = list.indexOf(s);
            S.collectSources = list.filter(x => x.id !== id);
            if (S.editingSchedule) {
                const es = S.editingSchedule;
                if (+es.sourceIndex === pos)
                    S.editingSchedule = null;
                else if (+es.sourceIndex > pos)
                    S.editingSchedule = {
                        sourceIndex: +es.sourceIndex - 1
                    }
            }
            if ((S.selectedSources || {})[id]) {
                const m = Object.assign({}, S.selectedSources);
                delete m[id];
                S.selectedSources = m
            }
            main();
            toast('Источник удалён', s.label, 's');
            break
        }
    case 'collect-src':
        {
            /* чекбокс строки таблицы (data-src-id → id): S.selectedSources */
            const on = !(v === '0' || v === 'false')
              , m = Object.assign({}, S.selectedSources || {});
            if (on)
                m[id] = true;
            else
                delete m[id];
            S.selectedSources = m;
            main();
            break
        }
    case 'collect-src-all':
        {
            /* чекбокс «Выбрать все» в заголовке таблицы источников */
            const a = A(S.pid)
              , list = a ? colSources(a, cardCtx(a)) : []
              , cur = S.selectedSources || {}
              , on = !list.length || list.some(s => !cur[s.id])
              , m = {};
            if (on)
                list.forEach(s => {
                    m[s.id] = true
                }
                );
            S.selectedSources = m;
            main();
            break
        }
    case 'sched-edit':
        /* клик по ячейке расписания: inline-редактор S.editingSchedule = {sourceIndex} */
        S.editingSchedule = {
            sourceIndex: parseInt(id, 10) || 0
        };
        main();
        break;
    case 'sched-cancel':
        S.editingSchedule = null;
        main();
        break;
    case 'sched-save':
        {
            /* сохранение расписания строки: select типа (data-sched-type) + значение
               (data-sched-val) + день недели (data-sched-day) из DOM */
            const a = A(S.pid)
              , idx = parseInt(id, 10) || 0
              , list = a ? colSources(a, cardCtx(a)).slice() : []
              , s = list[idx];
            if (!s)
                break;
            const ty = document.querySelector('[data-sched-type="' + idx + '"]')
              , vl = document.querySelector('[data-sched-val="' + idx + '"]')
              , dy = document.querySelector('[data-sched-day="' + idx + '"]')
              , type = ty ? ty.value : 'none';
            let sched = {
                type: type,
                value: vl ? vl.value : '',
                day: dy ? dy.value : '0'
            };
            if (type === 'none')
                sched = {
                    type: 'none'
                };
            if ((type === 'every' || type === 'daily' || type === 'weekly') && !String(sched.value || '').trim())
                sched.value = type === 'every' ? '15' : '02:00';
            list[idx] = Object.assign({}, s, {
                schedule: sched
            });
            S.collectSources = list;
            S.editingSchedule = null;
            main();
            toast('Расписание сохранено', s.label + ': ' + (colSchedText(sched) || 'не задано'), 's');
            break
        }
    case 'collect-run':
        {
            /* M12.14b: запуск сбора по источникам вкладки «Сбор данных» — задание с выбранным
               транспортом (SRC); без prompt/confirm; ручной ввод не собирается.
               M12.25: id задан (кнопка строки) → этот источник; id не задан → отмеченные
               чекбоксами источники (S.selectedSources) */
            const a = A(S.pid)
              , src = id || '';
            if (!a)
                break;
            if (!src) {
                const sel = S.selectedSources || {}
                  , list = colSources(a, cardCtx(a)).filter(s => sel[s.id] && (s.src || s.id) !== 'manual');
                if (!list.length) {
                    toast('Нет активных источников', 'Отметьте источники для запуска', 'w');
                    break
                }
                list.forEach(s => startJob(a.id, s.src || s.id));
                main();
                toast('Сбор запущен', list.map(s => s.label).join(', ') + ' · ' + a.host, 's');
                break
            }
            const x = SRC[src];
            if (!x || src === 'manual')
                break;
            startJob(a.id, src);
            toast('Сбор запущен', x.l + ' · ' + a.host, 's');
            break
        }
    case 'sim-sw':
        S.sim[id] = !S.sim[id];
        main();
        break;
    case 'sim-step':
        {
            const d = parseInt(v, 10);
            if (id === 'sim-par')
                S.sim.par = clamp(S.sim.par + d, 1, 8);
            if (id === 'sim-tmo')
                S.sim.tmo = clamp(S.sim.tmo + d * 30, 30, 600);
            main();
            break
        }
    case 'sim-pause':
        S.sim.paused = !S.sim.paused;
        main();
        toast(S.sim.paused ? 'Сбор приостановлен' : 'Сбор продолжен', '', 's');
        break;
    case 'sim-rnd':
        S.sim.speed = Math.round((.5 + Math.random() * 3) * 4) / 4;
        S.sim.hosts = 1 + Math.floor(Math.random() * 8);
        S.sim.density = 4 + Math.floor(Math.random() * 20);
        S.sim.delay = Math.floor(Math.random() * 20) * 50;
        S.sim.par = 1 + Math.floor(Math.random() * 6);
        S.sim.viol = Math.floor(Math.random() * 20) * 5;
        S.sim.os = rnd(['both', 'linux', 'windows']);
        S.sim.tr = rnd(Object.keys(SRC));
        main();
        toast('Параметры рандомизированы', '', 's');
        break;
    case 'settings':
        go('admin');
        break;
    case 'admin-save':
        adminSave();
        break;
    case 'admin-reset':
        adminReset();
        break;
    case 'admin-export':
        adminExport();
        break;
    case 'reset':
        S.modal = {
            t: 'reset'
        };
        layers();
        break;
    case 'reset-ok':
        try {
            localStorage.removeItem(KEY)
        } catch (x) {}
        S.assets = AST.map(x => ({
            ...x
        }));
        S.svc = seedSvc();
        S.sw = SWS.map(x => ({
            ...x
        }));
        S.tasks = [];
        S.acc = {};
        S.exc = {};
        S.wl = {};
        S.jobs = [];
        S.ev = [];
        S.sel = [];
        S.tl = {};
        S.tsel = {};
        S.tsort = {};
        S.nf = {
            ...DNF
        };
        S.df = {
            ...DDF
        };
        S.sim = {
            ...DSIM
        };
        S.modal = null;
        S.form = null;
        seedViews();
        calc();
        save();
        ev('sys', 'i', 'Демо-данные восстановлены');
        render();
        toast('Сброшено', 'Исходное состояние восстановлено', 's');
        break;
    case 'undo':
        doUndo();
        {
            const p = t.closest('.toast');
            if (p)
                p.remove()
        }
        break;
    case 'tclose':
        {
            const x = document.getElementById(id);
            if (x)
                x.remove();
            break
        }
    }
}
);
document.addEventListener('input', e => {
    const el = e.target;
    /* M12.25: поля модалки подключения вкладки «Сбор данных» (data-conn-field) →
       S.connModal.data; schedVal пишется в data.schedule.value */
    if (el.dataset.connField) {
        const m = S.connModal;
        if (m) {
            const d = m.data || (m.data = {})
              , f = el.dataset.connField;
            if (f === 'schedVal') {
                d.schedule = Object.assign(colSchedDef(), d.schedule || {}, {
                    value: el.value
                })
            } else if (f !== 'useSSL' && f !== 'protocol' && f !== 'authType' && f !== 'authProto' && f !== 'privProto' && f !== 'schedType')
                d[f] = el.value
        }
        return
    }
    /* M12.1: значения полей формы устройства собираются по data-f в черновик
       (страница — S.form.v, малое модальное окно — S.modal.v) */
    if (el.dataset.f) {
        const dv = devDraft();
        if (dv) {
            dv[el.dataset.f] = el.value;
            return
        }
    }
    if (el.id === 'gq') {
        S.gq = el.value;
        S.res = !!el.value;
        const g = document.querySelector('.gs')
          , o = g.querySelector('.sres');
        if (o)
            o.remove();
        if (S.res)
            g.insertAdjacentHTML('beforeend', search());
        return
    }
    if (el.id === 'tlq') {
        const st = tlState(el.dataset.list);
        st.q = el.value;
        st.av = null;
        main();
        return
    }
    if (el.id === 'nfq') {
        S.nf.q = el.value;
        main();
        return
    }
    if (el.id === 'dfq') {
        S.df.q = el.value;
        main();
        return
    }
    if (el.id === 'm-reason' && S.modal) {
        S.modal.reason = el.value;
        return
    }
    if (el.id && el.id.startsWith('sim-')) {
        const m = {
            'sim-speed': 'speed',
            'sim-hosts': 'hosts',
            'sim-density': 'density',
            'sim-delay': 'delay',
            'sim-viol': 'viol'
        };
        if (m[el.id]) {
            S.sim[m[el.id]] = parseFloat(el.value);
            const l = el.parentElement.querySelector('.cl b');
            if (l)
                l.textContent = el.id === 'sim-speed' ? '×' + S.sim.speed.toFixed(2) : el.id === 'sim-delay' ? S.sim.delay + ' мс' : el.id === 'sim-viol' ? S.sim.viol + '%' : String(S.sim[m[el.id]])
        }
    }
}
);
document.addEventListener('change', e => {
    const el = e.target
      , id = el.id;
    /* M12.25: селекты модалки подключения вкладки «Сбор данных» (data-conn-field) —
       schedType пишется в S.connModal.data.schedule.type с перерисовкой слоя */
    if (el.dataset.connField === 'schedType') {
        const m = S.connModal;
        if (m) {
            const d = m.data || (m.data = {});
            d.schedule = Object.assign(colSchedDef(), d.schedule || {}, {
                type: el.value
            });
            layers()
        }
        return
    }
    /* M12.25: выбор хоста в модалке подключения — select IP устройства / «Другой адрес…» */
    if (el.dataset.connField === 'hostSel') {
        const m = S.connModal;
        if (m) {
            const d = m.data || (m.data = {});
            if (el.value === '__other__')
                d.hostSel = '__other__';
            else {
                d.hostSel = '';
                d.host = el.value
            }
            layers()
        }
        return
    }
    if (el.dataset.f) {
        const dv = devDraft();
        if (dv) {
            dv[el.dataset.f] = el.value;
            return
        }
    }
    /* M12.4: списки и теги формы устройства (черновик S.form.v) */
    /* M12.13: мультиселект-список групп/тегов формы (чекбоксы data-ms) */
    if (el.dataset.ms) {
        fmMsToggle(el);
        return
    }
    if (el.dataset.msnew) {
        fmMvTag(el);
        return
    }
    if (el.dataset.fmnew) {
        fmMvTag(el);
        return
    }
    if (el.dataset.fms) {
        fmMvSrc(el);
        return
    }
    if (el.dataset.fm) {
        fmMvCommit(el);
        return
    }
    /* M12.3: тег из поля ввода карточки (чипсы тегов вместо вкладок) */
    if (el.dataset.mvnew) {
        edMvTag(el);
        return
    }
    if (el.dataset.mv) {
        if (el.dataset.src)
            edMvSrc(el);
        else if (el.tagName === 'SELECT')
            edMvPick(el);
        else
            edMvCommit(el);
        return
    }
    if (el.dataset.kvsrc) {
        edKvSrc(el);
        return
    }
    if (el.dataset.kv) {
        edKvCommit(el);
        return
    }
    if (id === 'edv' && el.dataset.ed && S.ed) {
        edCommit(el.value);
        return
    }
    if (el.dataset.colchk && S.modal && S.modal.t === 'cols') {
        const st = tlState(S.modal.list);
        st.cols[el.dataset.colchk] = el.checked;
        save();
        main();
        return
    }
    if (id === 'tlFField' && S.modal && S.modal.t === 'filter') {
        const c = TLC[S.modal.list]
          , f = c && c.fields ? c.fields.find(x => x.k === el.value) : null;
        S.modal.field = f ? f.k : el.value;
        S.modal.value = f ? f.vals()[0][0] : '';
        layers();
        return
    }
    if (id === 'tlFValue' && S.modal && S.modal.t === 'filter') {
        S.modal.value = el.value;
        layers();
        return
    }
    const cm = {
        ccmp: 'cmp',
        cres: 'res',
        cos: 'os'
    };
    if (cm[id]) {
        S.cf[cm[id]] = el.value;
        main();
        return
    }
    const nm = {
        nfz: 'z',
        nfv: 'vlan'
    };
    if (nm[id]) {
        S.nf[nm[id]] = el.value;
        main();
        return
    }
    const dm = {
        dfv: 'v',
        dfm: 'mg'
    };
    if (dm[id]) {
        S.df[dm[id]] = el.value;
        main();
        return
    }
    if (id === 'sim-os') {
        S.sim.os = el.value;
        main();
        return
    }
    if (id === 'sim-tr') {
        S.sim.tr = el.value;
        main();
        return
    }
}
);
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        hideTip();
        if (S.ed) {
            edCancel();
            return
        }
        /* M12.25: Esc в модалках вкладки «Сбор данных» — подключение / выбор протокола */
        if (S.connModal || S.protoPicker) {
            S.connModal = null;
            S.protoPicker = null;
            layers();
            return
        }
        if (S.modal) {
            const back = S.modal.t === 'cols';
            if (back) {
                tlColsRestore(S.modal);
                save()
            }
            S.modal = null;
            layers();
            if (back)
                main()
        } else if (S.form) {
            /* M12.1: Esc на странице формы устройства — выход без сохранения */
            devClose()
        } else if (S.rel) {
            closeRel()
        } else if (Object.keys(S.tl).some(k => S.tl[k] && S.tl[k].addingView)) {
            Object.keys(S.tl).forEach(k => {
                if (S.tl[k])
                    S.tl[k].addingView = false
            }
            );
            main()
        } else if (S.notif) {
            S.notif = false;
            render()
        } else if (S.res) {
            S.res = false;
            render()
        }
        return
    }
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        const g = $('#gq');
        if (g)
            g.focus();
        return
    }
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.ed && S.ed && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        edCommit(e.target.value);
        return
    }
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.mv && e.target.tagName === 'INPUT') {
        e.preventDefault();
        edMvCommit(e.target);
        return
    }
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.kv && e.target.tagName === 'INPUT') {
        e.preventDefault();
        edKvCommit(e.target);
        return
    }
    if (e.key === 'Enter' && e.target.id === 'vName') {
        const n = e.target.value.trim()
          , list = e.target.dataset.list;
        if (!n) {
            toast('Введите название', '', 'w');
            return
        }
        tlViewAdd(list, n);
        main();
        toast('Представление сохранено', n, 's');
        return
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && (e.target.dataset.act || e.target.dataset.nav) && !['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault();
        e.target.click()
    }
}
);
let dragV = null
  , dragC = null;
document.addEventListener('dragstart', e => {
    const c = e.target.closest('[data-col]');
    if (c) {
        dragC = c.dataset.col;
        c.classList.add('drag');
        e.dataTransfer.effectAllowed = 'move';
        return
    }
    const v = e.target.closest('[data-view]');
    if (!v)
        return;
    dragV = v.dataset.view;
    v.classList.add('drag');
    e.dataTransfer.effectAllowed = 'move'
}
);
document.addEventListener('dragover', e => {
    const c = e.target.closest('[data-col]');
    if (c && dragC) {
        e.preventDefault();
        document.querySelectorAll('.colrow.over').forEach(x => x.classList.remove('over'));
        if (c.dataset.col !== dragC)
            c.classList.add('over');
        return
    }
    const v = e.target.closest('[data-view]');
    if (!v || !dragV)
        return;
    e.preventDefault();
    document.querySelectorAll('.vc.over').forEach(x => x.classList.remove('over'));
    if (v.dataset.view !== dragV)
        v.classList.add('over')
}
);
document.addEventListener('drop', e => {
    const c = e.target.closest('[data-col]');
    if (c && dragC) {
        e.preventDefault();
        const list = S.modal && S.modal.list
          , cfg = list && TLC[list];
        if (cfg) {
            const st = tlState(list)
              , ord = tlOrder(list, cfg.cols).slice()
              , i = ord.indexOf(dragC)
              , j = ord.indexOf(c.dataset.col);
            if (i >= 0 && j >= 0 && i !== j) {
                const m = ord.splice(i, 1)[0];
                ord.splice(j, 0, m);
                st.order = ord;
                save()
            }
            dragC = null;
            document.querySelectorAll('.colrow').forEach(x => x.classList.remove('drag', 'over'));
            const box = document.getElementById('colList');
            if (box)
                box.innerHTML = colListHTML(list);
            main();
            toast('Порядок колонок изменён', '', 's')
        }
        dragC = null;
        return
    }
    const v = e.target.closest('[data-view]');
    if (!v || !dragV)
        return;
    e.preventDefault();
    const moved = tlViewOrder(v.dataset.list, dragV, v.dataset.view);
    dragV = null;
    main();
    if (moved)
        toast('Порядок изменён', 'Представления переставлены', 's')
}
);
document.addEventListener('dragend', () => {
    dragV = null;
    dragC = null;
    document.querySelectorAll('.vc').forEach(x => x.classList.remove('drag', 'over'));
    document.querySelectorAll('.colrow').forEach(x => x.classList.remove('drag', 'over'))
}
);
