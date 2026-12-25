/* ===== Efros AM · views: навигация =====
   Хлебные крошки (CB, CBK, bc) и переходы между разделами (go, back). */

const CB = {
    dash: ['Аналитика', 'Обзор'],
    'bp-list': ['Модель КИИ', 'Бизнес-процессы'],
    'bp-detail': ['Модель КИИ', 'Бизнес-процессы', 'Карточка'],
    'ok-list': ['Модель КИИ', 'Объекты КИИ'],
    'ok-detail': ['Модель КИИ', 'Объекты КИИ', 'Карточка'],
    'is-list': ['Модель КИИ', 'Информационные системы'],
    'is-detail': ['Модель КИИ', 'Информационные системы', 'Карточка'],
    assets: ['Инфраструктура', 'Устройства'],
    'asset-detail': ['Инфраструктура', 'Устройства', 'Карточка'],
    networks: ['Инфраструктура', 'Сети'],
    'net-detail': ['Инфраструктура', 'Сети', 'Карточка'],
    netdevices: ['Инфраструктура', 'Устройства'],
    'dev-detail': ['Инфраструктура', 'Устройства', 'Карточка'],
    services: ['Инфраструктура', 'Службы ОС'],
    'svc-detail': ['Инфраструктура', 'Службы ОС', 'Карточка'],
    orgs: ['Инфраструктура', 'Организации'],
    grps: ['Инфраструктура', 'Группы устройств'],
    collection: ['Инвентаризация', 'Сбор данных'],
    findings: ['Защита', 'Нарушения'],
    tasks: ['Защита', 'Задачи']
};
const CBK = {
    'Аналитика': 'dash',
    'Модель КИИ': 'bp-list',
    'Инфраструктура': 'assets',
    'Инвентаризация': 'collection',
    'Защита': 'findings'
};
const bc = () => {
    const ch = CB[S.page] || ['', ''];
    return '<div class="bc">' + B({
        act: 'back',
        i: 'back',
        tip: 'Назад к списку',
        v: 'gh',
        sz: 'xs'
    }) + ch.map( (c, i) => i === ch.length - 1 ? '<span style="color:var(--txt)">' + H(c) + '</span>' : '<span class="lk" data-act="page" data-id="' + (CBK[c] || 'dash') + '">' + H(c) + '</span><span class="dim">/</span>').join('') + '</div>'
}
;
function go(p, id, amode) {
    S.page = p;
    S.pid = id || null;
    /* M12.1: режим страницы устройства (view | edit | new); черновик формы живёт только
       в режимах правки/создания и сбрасывается при любом другом переходе */
    S.amode = p === 'asset-detail' ? (amode || (id ? 'view' : 'new')) : '';
    if (S.amode !== 'edit' && S.amode !== 'new')
        S.form = null;
    S.nav = false;
    S.res = false;
    S.gq = '';
    S.sel = [];
    S.tab = {
        'asset-detail': 'ov',
        'svc-detail': 'findings',
        'net-detail': 'hosts',
        'dev-detail': 'if',
        'bp-detail': 'ok',
        'ok-detail': 'hosts',
        'is-detail': 'hosts'
    }[p] || '';
    render();
    /* M12.1: адрес раздела/устройства в hash — шаг истории для «Назад»/«Вперёд» */
    hashSync(true);
    window.scrollTo({
        top: 0
    })
}
function back() {
    /* из правки устройства «Назад» ведёт к карточке, из карточки — к списку узлов */
    if (S.page === 'asset-detail' && S.amode === 'edit' && S.pid) {
        S.form = null;
        go('asset-detail', S.pid, 'view');
        return
    }
    const m = {
        'asset-detail': 'assets',
        'svc-detail': 'services',
        'net-detail': 'networks',
        'dev-detail': 'netdevices',
        'bp-detail': 'bp-list',
        'ok-detail': 'ok-list',
        'is-detail': 'is-list'
    };
    go(m[S.page] || 'dash')
}
