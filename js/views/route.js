/* ===== Efros AM · views: hash-маршрутизация (M12.1; правка на месте — M12.14a) =====
   Адреса: #/devices, #/device/new, #/device/<id>, #/<page>. Правка устройства идёт на
   месте, в том же адресе #/device/<id> (режим — S.amode, шаг истории не создаётся);
   легаси-адрес #/device/<id>/edit по-прежнему принимается hashParse.
   Состояние маршрута — S.page / S.pid / S.amode (js/state.js); переходы — go()/back()
   (js/views/nav.js). Адрес пишется hashSync() (переход = шаг истории), читается
   hashApply() по hashchange/popstate (F5, «Назад»/«Вперёд»). Черновик формы (S.form)
   при смене маршрута сбрасывается: адрес всегда соответствует чистому состоянию. */

const RTP = ['dash', 'bp-list', 'bp-detail', 'ok-list', 'ok-detail', 'is-list', 'is-detail', 'assets', 'networks', 'net-detail', 'netdevices', 'dev-detail', 'services', 'svc-detail', 'orgs', 'grps', 'collection', 'findings', 'tasks', 'admin'];

/* hash по текущему состоянию: страница устройства — #/device/... , список — #/devices */
function hashOf() {
    if (S.page === 'asset-detail') {
        if (S.amode === 'new')
            return '#/device/new';
        if (!S.pid)
            return '#/devices';
        /* M12.14a: правка — тот же адрес, что и просмотр (in-place, режим в S.amode) */
        return '#/device/' + encodeURIComponent(S.pid)
    }
    if (S.page === 'assets')
        return '#/devices';
    return '#/' + (RTP.indexOf(S.page) > -1 ? S.page : 'dash')
}
/* разбор hash → {page, pid, amode}; неизвестный адрес → null */
function hashParse(h) {
    const raw = String(h || '').replace(/^#\/?/, '').split('?')[0]
      , p = raw.split('/').filter(Boolean);
    if (!p.length)
        return null;
    if (p[0] === 'device') {
        if (p[1] === 'new')
            return {
                page: 'asset-detail',
                pid: null,
                amode: 'new'
            };
        if (!p[1])
            return null;
        return {
            page: 'asset-detail',
            pid: decodeURIComponent(p[1]),
            amode: p[2] === 'edit' ? 'edit' : 'view'
        }
    }
    if (p[0] === 'devices')
        return {
            page: 'assets',
            pid: null,
            amode: ''
        };
    if (RTP.indexOf(p[0]) > -1)
        return {
            page: p[0],
            pid: null,
            amode: ''
        };
    return null
}
/* запись адреса: push — шаг истории (переход), иначе замена текущего адреса.
   На file:// history API может быть недоступен — тогда запасной путь location.hash */
function hashSync(push) {
    const h = hashOf();
    if (location.hash === h)
        return;
    try {
        if (push)
            history.pushState({
                h: h
            }, '', h);
        else
            history.replaceState({
                h: h
            }, '', h)
    } catch (e) {
        location.hash = h
    }
}
/* применение адреса (F5, «Назад»/«Вперёд»): состояние маршрута из hash, черновик сбрасывается */
function hashApply() {
    const r = hashParse(location.hash);
    if (!r) {
        hashSync(false);
        return
    }
    if (r.page === S.page && (r.pid || null) === (S.pid || null) && r.amode === (S.amode || ''))
        return;
    S.page = r.page;
    S.pid = r.pid;
    S.amode = r.amode;
    S.form = null;
    S.modal = null;
    S.ed = null;
    S.nav = false;
    S.res = false;
    S.sel = [];
    S.tab = r.page === 'asset-detail' ? 'ov' : '';
    closeRel();
    render();
    window.scrollTo({
        top: 0
    })
}
window.addEventListener('hashchange', hashApply);
window.addEventListener('popstate', hashApply);
