/* ===== Efros AM · views: страница устройства (M12.1) =====
   Устройство открывается страницей на весь экран: #/device/<id> — просмотр (pAsset,
   js/views/assets.js), #/device/<id>/edit — правка, #/device/new — создание (pDevForm).
   Состав полей и read-only политика — по схеме устройства (DEVICE_FORM / DEVICE_TABS,
   js/schema/device-schema.js), контролы — dModalForm (js/schema/render.js),
   черновик — S.form.v, активная вкладка формы — S.tab (переключение: data-act="mtab"). */

/* Диспетчер страницы устройства по режиму (S.amode): форма или карточка-просмотр */
function pDevPage() {
    return S.amode === 'edit' || S.amode === 'new' ? pDevForm() : pAsset()
}
/* Черновик формы устройства: создание — стартовые значения def из DEVICE_FIELDS,
   правка — копия записи реестра. Вызывается на входе в режим, повторно не перезаписывает
   введённые значения (data-f собираются в S.form.v). */
function devFormInit() {
    if (S.amode === 'new') {
        if (!S.form || !S.form.isNew) {
            const v = {
                edr: true
            };
            DEVICE_FIELDS.forEach(f => {
                if (f.form && f.def !== undefined && v[f.form] === undefined)
                    v[f.form] = f.def
            }
            );
            S.form = {
                id: null,
                isNew: true,
                v: v
            }
        }
        return S.form
    }
    if (S.amode === 'edit') {
        const a = A(S.pid);
        if (!a) {
            S.form = null;
            return null
        }
        if (!S.form || S.form.id !== a.id)
            S.form = {
                id: a.id,
                isNew: false,
                v: Object.assign({}, a)
            };
        return S.form
    }
    S.form = null;
    return null
}
/* Страница устройства в режимах правки/создания: шапка (крошки, имя, подтип, ID, кнопки)
   и форма по схеме. Создание — одна вкладка «Общая информация» (таб-бар скрыт, edit: false).
   M12.14b: в правке над формой — плитки KPI (ovKpi, 5 плиток); cardCtx черновика
   считается один раз здесь и передаётся в dModalForm (o.c) */
function pDevForm() {
    const f = devFormInit();
    if (!f)
        return pAsset();
    const a = f.id ? A(f.id) : null
      , SB = a ? SUB(a) : null
      , ou = a ? ORG(a.ou) : null
      , org = a ? ORG(a.org) : null
      , sub = a ? [a.ip, a.osn, ou ? ou.n : a.own, org ? org.n : ''].filter(Boolean).map(H).join(' · ') + ' · <span class="mono">' + H(a.id) + '</span>' : 'Имя узла и IP обязательны — остальные поля можно уточнить позже';
    const head = '<div class="ph"><div>' + bc() + '<h1 style="gap:8px">' + ic(a ? 'edit' : 'plus', 20) + '<span' + (a ? ' class="mono"' : '') + '>' + H(a ? a.host : 'Новое устройство') + '</span>' + (a ? chip(SB.c, SB.l, SB.i) : '') + '</h1><p>' + sub + '</p></div><div class="sp"></div><div class="ibgrp">' + B({
        act: 'asset-save',
        i: 'save',
        tip: a ? 'Сохранить изменения' : 'Создать устройство',
        v: 'pri'
    }) + B({
        act: 'dclose',
        i: 'x',
        tip: 'Отменить и вернуться',
        v: 'gh'
    }) + '</div></div>'
      , c = a ? cardCtx(f.v) : null;
    return head + (c ? '<div class="ovk">' + ovKpi(c) + '</div>' : '') + '<div class="pnl"><div class="pnl-b">' + dModalForm(f.v, {
        edit: !!a,
        tab: S.tab,
        c: c
    }) + '</div></div>'
}
/* Выход из формы без сохранения: к карточке устройства (правка) или к списку (создание) */
function devClose() {
    const f = S.form;
    S.form = null;
    if (f && f.id && !f.isNew)
        go('asset-detail', f.id, 'view');
    else
        go('assets')
}
