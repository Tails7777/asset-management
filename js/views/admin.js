/* ===== Efros AM · views: администрирование (M12.24 → M12.28) =====
   pAdmin() — страница #/admin: 3 раздела с боковой навигацией (renderSidebar):
   1) risk — оценка риска: пресеты весов, 4 фактора V/A/E/C, сигналы экспозиции,
      пороги цветов, панель формулы;
   2) profile — профиль пользователя (имя, email, подразделение, тема, язык);
   3) about — о системе (версия, сборка, лицензии, ссылки).
   Активный раздел — S.asec (сессия, по умолчанию 'risk'); переключение — data-act="admin-nav".
   Значения — отдельные ключи localStorage (конверт efros-am-ds21 не меняется):
   'efros-am-ds21.riskWeights' / .riskThresholds / .customPresets / .exposureSignals /
   .userProfile / .theme.
   Экспорт: window.AdminPage = { pAdmin, handlers } (делегирование — js/views/events.js). */

const RISK_KEYS = ['v', 'a', 'e', 'c'];
const ADMIN_SECTIONS = ['risk', 'profile', 'about'];
const ADMIN_TITLES = {
    risk: ['Оценка риска', 'Веса факторов, сигналы экспозиции и пороги цветов'],
    profile: ['Профиль', 'Учётная запись, тема оформления, язык'],
    about: ['О системе', 'Версия, сборка, лицензии и документация']
};

/* Активный раздел (сессия): S.asec; неизвестное значение → 'risk' */
function adminSec() {
    return ADMIN_SECTIONS.indexOf(S.asec) > -1 ? S.asec : 'risk'
}

/* ===== Веса (слайдеры) ===== */
function adminReadWeights() {
    const out = {};
    for (let i = 0; i < RISK_KEYS.length; i++) {
        const k = RISK_KEYS[i], el = document.getElementById('rwv' + k);
        out[k] = el ? clamp(parseFloat(el.value) || 0, 0, 1) : getRiskWeights()[k]
    }
    return out
}
function adminWeightSum() {
    const w = adminReadWeights();
    return RISK_KEYS.reduce((s, k) => s + w[k], 0)
}
/* сумма весов в панели (цвет ok/bad по допуску 1.0±0.001) */
function adminSumHTML(total) {
    const ok = Math.abs(total - 1) <= 0.001;
    return '<b class="mono wsum" id="rwsum" style="color:' + (ok ? C.ok : C.bad) + '">' + total.toFixed(3)
        + '</b><span class="wsum-hint" id="rwsumh">' + (ok ? 'сумма = 1.000' : 'допуск 1.000 ± 0.001') + '</span>'
}
/* синхронизация слайдер <-> число + сумма (oninput) */
function adminSyncW(k) {
    const s = document.getElementById('rwv' + k)
      , n = document.getElementById('rwvn' + k)
      , sum = document.getElementById('rwsum');
    if (n && s)
        n.value = (parseFloat(s.value) || 0).toFixed(2);
    if (sum)
        sum.textContent = adminWeightSum().toFixed(3)
}
function adminSyncN(k) {
    const s = document.getElementById('rwv' + k)
      , n = document.getElementById('rwvn' + k)
      , v = clamp(parseFloat(n && n.value) || 0, 0, 1);
    if (s)
        s.value = v;
    if (n)
        n.value = v.toFixed(2);
    adminSyncW(k)
}
function adminWeightRow(k) {
    const v = getRiskWeights()[k];
    return '<div class="weight-row"><span class="weight-lbl">' + H(RISK_LABELS[k]) + '</span>'
        + '<input type="range" class="weight-slider" id="rwv' + k + '" min="0" max="1" step="0.01" value="' + v + '" oninput="adminSyncW(\'' + k + '\')" aria-label="Вес фактора ' + H(RISK_LABELS[k]) + '">'
        + '<input type="number" class="inp" id="rwvn' + k + '" min="0" max="1" step="0.01" value="' + Number(v).toFixed(2) + '" oninput="adminSyncN(\'' + k + '\')" aria-label="Вес фактора ' + H(RISK_LABELS[k]) + '">'
        + '</div>'
}

/* ===== Пресеты весов ===== */
function adminPresets() {
    return RISK_PRESETS.concat(getCustomPresets())
}
function adminPresetsHTML() {
    const w = getRiskWeights();
    return adminPresets().map(p => {
        const on = RISK_KEYS.every(k => Math.abs(w[k] - p.w[k]) < 0.005)
          , tip = 'V ' + p.w.v.toFixed(2) + ' · A ' + p.w.a.toFixed(2) + ' · E ' + p.w.e.toFixed(2) + ' · C ' + p.w.c.toFixed(2);
        return '<button type="button" class="preset' + (on ? ' on' : '') + '" data-act="preset-apply" data-id="' + H(p.id) + '" data-tip="' + H(tip) + '">'
            + '<b>' + H(p.name) + '</b><span class="mono">' + RISK_KEYS.map(k => p.w[k].toFixed(2)).join(' / ') + '</span></button>'
    }).join('')
}
/* Применить пресет: веса в слайдеры (без сохранения — сохранение кнопкой) */
function adminPresetApply(id) {
    const p = adminPresets().filter(x => x.id === id)[0];
    if (!p)
        return;
    for (let i = 0; i < RISK_KEYS.length; i++) {
        const k = RISK_KEYS[i]
          , s = document.getElementById('rwv' + k)
          , n = document.getElementById('rwvn' + k);
        if (s)
            s.value = p.w[k];
        if (n)
            n.value = p.w[k].toFixed(2)
    }
    adminSyncW('v');
    toast('Пресет выбран', p.name + ' — нажмите «Сохранить»', 's')
}
/* Сохранить текущие веса как пользовательский пресет (модалка ввода имени) */
function adminPresetSaveOpen() {
    const w = adminReadWeights()
      , total = RISK_KEYS.reduce((s, k) => s + w[k], 0);
    if (Math.abs(total - 1) > 0.001) {
        toast('Сумма весов ≠ 1', 'Итог ' + total.toFixed(3) + ' — пресет требует сумму 1.000', 'w');
        return
    }
    S.modal = {
        t: 'apreset',
        w: w
    };
    layers();
    setTimeout(() => {
        const x = $('#apresetName');
        if (x)
            x.focus()
    }, 30)
}

/* ===== Сигналы экспозиции ===== */
function adminExpHTML() {
    const e = getExposureSignals();
    return '<div class="exp-checks">' + Object.keys(EXPOSURE_SIGNALS_LABELS).map(k => '<label class="exp-chk" data-tip="' + H(EXPOSURE_SIGNALS_LABELS[k]) + '">'
        + '<input type="checkbox" data-act="exp-toggle" data-id="' + H(k) + '"' + (e[k] ? ' checked' : '') + '>'
        + '<span>' + H(EXPOSURE_SIGNALS_LABELS[k]) + '</span></label>').join('') + '</div>'
}
function adminExpToggle(id) {
    const e = getExposureSignals();
    if (!(id in EXPOSURE_SIGNALS_DEFAULT))
        return;
    e[id] = !e[id];
    saveExposureSignals(e)
}

/* ===== Пороги цветов ===== */
function adminThresholdsHTML() {
    const th = getRiskThresholds()
      , ok = riskThresholdsOk(th);
    return '<div class="thr">'
        + '<div class="thr-row"><label class="fl" for="rwbad">bad (риск ≥)</label><input class="inp" id="rwbad" type="number" min="0" max="10" step="0.1" value="' + th.bad + '"><span class="thr-tag bad">критично</span></div>'
        + '<div class="thr-row"><label class="fl" for="rwwarn">warn (риск ≥)</label><input class="inp" id="rwwarn" type="number" min="0" max="10" step="0.1" value="' + th.warn + '"><span class="thr-tag warn">внимание</span></div>'
        + '<div class="thr-row"><label class="fl" for="rwinfo">info (риск ≥)</label><input class="inp" id="rwinfo" type="number" min="0" max="10" step="0.1" value="' + th.info + '"><span class="thr-tag info">инфо</span></div>'
        + '<div class="thr-hint" id="thrhint" style="color:' + (ok ? 'var(--label)' : 'var(--bad)') + '">'
        + (ok ? 'bad &gt; warn &gt; info ≥ 0' : 'нарушено условие: bad &gt; warn &gt; info ≥ 0') + '</div>'
        + '</div>'
}
/* Панель формулы: текущая формула с подстановкой весов */
function adminFormulaHTML() {
    const w = getRiskWeights();
    return '<div class="formula-panel">'
        + '<div class="fp-hd">' + ic('chart', 13) + '<span>Формула оценки</span></div>'
        + '<div class="fp-body">'
        + '<div class="fp-row"><span class="mono">Risk = clamp(</span></div>'
        + RISK_KEYS.map(k => '<div class="fp-row"><b class="mono">' + w[k].toFixed(2) + '</b><span class="fp-dim">·</span>'
            + '<span class="mono">' + k.toUpperCase() + '</span><em class="fp-lbl">' + H(RISK_LABELS[k]) + '</em></div>').join('')
        + '<div class="fp-row"><span class="mono">, 0, 10) × M_ctrl</span></div>'
        + '</div>'
        + '<div class="fp-foot">M_ctrl — компенсирующие меры (EDR/AV/SIEM/сканер), ≥ 0.55. CVE с KEV → пол 6.</div>'
        + '</div>'
}

/* ===== Сохранение / сброс / экспорт / импорт (совместимость с M12.24 smoke) ===== */
function adminSave() {
    const w = adminReadWeights()
      , total = RISK_KEYS.reduce((s, k) => s + w[k], 0)
      , bad = document.getElementById('rwbad')
      , warn = document.getElementById('rwwarn')
      , info = document.getElementById('rwinfo');
    if (Math.abs(total - 1) > 0.001) {
        toast('Сумма весов ≠ 1', 'Скорректируйте веса: итог ' + total.toFixed(3), 'w');
        return
    }
    const th = {
        bad: bad ? clamp(parseFloat(bad.value) || 8, 0, 10) : getRiskThresholds().bad,
        warn: warn ? clamp(parseFloat(warn.value) || 6, 0, 10) : getRiskThresholds().warn,
        info: info ? clamp(parseFloat(info.value) || 4, 0, 10) : getRiskThresholds().info
    };
    if (!saveRiskWeights(w)) {
        toast('Веса не сохранены', 'Проверьте значения: 0…1 и сумма 1.000', 'w');
        return
    }
    if (!saveRiskThresholds(th)) {
        toast('Пороги не по убыванию', 'Требуется bad > warn > info ≥ 0', 'w');
        return
    }
    saveExposureSignals(getExposureSignals());
    toast('Настройки сохранены', 'Веса, сигналы экспозиции и пороги применены', 's');
    main()
}
function adminReset() {
    try {
        localStorage.removeItem('efros-am-ds21.riskWeights');
        localStorage.removeItem('efros-am-ds21.riskThresholds');
        localStorage.removeItem('efros-am-ds21.exposureSignals')
    } catch (e) {}
    toast('Сброшено', 'Веса, пороги и экспозиция — дефолтные значения', 's');
    main()
}
function adminExport() {
    dl('efros-am-risk-settings.json', JSON.stringify({
        weights: getRiskWeights(),
        thresholds: getRiskThresholds(),
        exposureSignals: getExposureSignals(),
        customPresets: getCustomPresets()
    }, null, 2));
    toast('Настройки выгружены', 'Веса, пороги, экспозиция и пресеты', 's')
}
function adminImportText(txt) {
    try {
        const p = JSON.parse(txt);
        if (!p || typeof p.weights !== 'object' || typeof p.thresholds !== 'object')
            throw new Error('bad shape');
        if (!saveRiskWeights(p.weights) || !saveRiskThresholds(p.thresholds))
            throw new Error('bad values');
        if (p.exposureSignals)
            saveExposureSignals(p.exposureSignals);
        if (Array.isArray(p.customPresets))
            saveCustomPresets(p.customPresets);
        toast('Настройки импортированы', 'Значения загружены из JSON', 's');
        main();
        return true
    } catch (e) {
        toast('Импорт не удался', 'Неверный формат или значения JSON', 'w');
        return false
    }
}
/* Импорт из выбранного файла (onchange) */
function adminImportFile(input) {
    const f = input && input.files && input.files[0];
    if (!f)
        return;
    const r = new FileReader();
    r.onload = () => adminImportText(String(r.result || ''));
    r.readAsText(f);
    input.value = ''
}

/* ===== Профиль пользователя (заглушка M12.28) ===== */
const PROFILE_DEFAULT = {
    name: 'Администратор',
    email: '',
    unit: '',
    lang: 'ru',
    theme: 'dark'
};
function getProfile() {
    const d = PROFILE_DEFAULT;
    try {
        const p = JSON.parse(localStorage.getItem('efros-am-ds21.userProfile') || 'null');
        if (p && typeof p === 'object')
            return {
                name: p.name || d.name,
                email: p.email || '',
                unit: p.unit || '',
                lang: p.lang === 'en' ? 'en' : 'ru',
                theme: 'dark'
            }
    } catch (e) {}
    return { ...d }
}
function saveProfile(p) {
    try {
        localStorage.setItem('efros-am-ds21.userProfile', JSON.stringify(p));
        localStorage.setItem('efros-am-ds21.theme', p.theme === 'light' ? 'light' : 'dark')
    } catch (e) {
        return false
    }
    return true
}
function profileInitials(name) {
    const p = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length)
        return 'AM';
    return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase()
}
function renderProfileSection() {
    const pr = getProfile()
      , av = profileInitials(pr.name);
    return '<div class="admin-sec">'
        + '<div class="sect">' + ic('shield', 13) + '<span>Профиль пользователя</span></div>'
        + '<div class="pnl"><div class="pnl-b">'
        + '<div class="profile-hd"><div class="avatar" aria-hidden="true">' + H(av) + '</div>'
        + '<div class="profile-hd-t"><b>' + H(pr.name) + '</b><span class="mono">' + H(pr.email || 'email не задан') + '</span></div></div>'
        + '<div class="profile-field"><label class="fl" for="pfName">Отображаемое имя</label>'
        + '<input class="inp" id="pfName" value="' + H(pr.name) + '" autocomplete="off"></div>'
        + '<div class="profile-field"><label class="fl" for="pfEmail">Email</label>'
        + '<input class="inp" id="pfEmail" type="email" value="' + H(pr.email) + '" placeholder="admin@corp.local" autocomplete="off"></div>'
        + '<div class="profile-field"><label class="fl" for="pfUnit">Подразделение</label>'
        + '<input class="inp" id="pfUnit" value="' + H(pr.unit || 'не задано') + '" readonly data-tip="Заполняется из каталога (не реализовано)"></div>'
        + '<div class="profile-field"><label class="fl">Язык интерфейса</label>'
        + '<div class="inline-opts">'
        + '<button type="button" class="opt-b' + (pr.lang === 'ru' ? ' on' : '') + '" data-act="profile-lang" data-id="ru">RU</button>'
        + '<button type="button" class="opt-b' + (pr.lang === 'en' ? ' on' : '') + '" data-act="profile-lang" data-id="en">EN</button>'
        + '</div></div>'
        + '<div class="profile-field"><label class="fl">Тема оформления</label>'
        + '<div class="inline-opts">'
        + '<button type="button" class="opt-b on" data-act="theme-toggle" data-id="dark">' + ic('eye', 13) + 'Тёмная</button>'
        + '<button type="button" class="opt-b" data-act="theme-toggle" data-id="light" disabled data-tip="Светлая тема не реализована (DS v2.3 — только тёмная)">Светлая</button>'
        + '</div></div>'
        + '<div class="profile-acts">'
        + '<button type="button" class="ib pri sm" data-act="profile-save" data-tip="Сохранить профиль">' + ic('save', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-act="profile-reset" data-tip="Сбросить профиль">' + ic('refresh', 15) + '</button>'
        + '</div>'
        + '</div></div></div>'
}
/* Сохранение профиля из полей */
function profileSave() {
    const n = document.getElementById('pfName')
      , em = document.getElementById('pfEmail')
      , pr = getProfile();
    pr.name = (n && n.value || '').trim() || PROFILE_DEFAULT.name;
    pr.email = (em && em.value || '').trim();
    saveProfile(pr);
    toast('Профиль сохранён', pr.name + (pr.email ? ' · ' + pr.email : ''), 's');
    main()
}
function profileReset() {
    try {
        localStorage.removeItem('efros-am-ds21.userProfile')
    } catch (e) {}
    toast('Профиль сброшен', 'Значения по умолчанию', 's');
    main()
}
/* Смена языка профиля */
function profileLang(id) {
    const pr = getProfile();
    pr.lang = id === 'en' ? 'en' : 'ru';
    saveProfile(pr);
    main()
}

/* ===== О системе (заглушка M12.28) ===== */
function aboutBuild() {
    const m = document.querySelector('meta[name="build"]');
    return (m && m.getAttribute('content')) || 'dev · bdd5cfa'
}
function renderAboutSection() {
    const rows = [
        ['Продукт', 'Efros AM'],
        ['Версия', 'v1.0.0'],
        ['Сборка', aboutBuild()],
        ['Лицензия', 'MIT'],
        ['Дизайн-система', 'DS v2.3 · Professional Dark'],
        ['Хранилище', 'localStorage · efros-am-ds21']
    ];
    const links = [
        ['Документация', '#/docs', 'file', false],
        ['GitHub', 'https://github.com/efros-am/efros-am', 'ext', true],
        ['Поддержка', 'mailto:support@efros-am.local', 'link', false]
    ];
    return '<div class="admin-sec">'
        + '<div class="sect">' + ic('gear', 13) + '<span>О системе</span></div>'
        + '<div class="about-card">'
        + rows.map(r => '<div class="about-row"><span class="about-k">' + H(r[0]) + '</span><span class="about-v mono">' + H(r[1]) + '</span></div>').join('')
        + '</div>'
        + '<div class="sect">' + ic('link', 13) + '<span>Ссылки</span></div>'
        + '<div class="about-card">'
        + links.map(l => '<div class="about-row"><span class="about-k">' + H(l[0]) + '</span>'
            + '<a class="about-link" href="' + H(l[1]) + '"' + (l[3] ? ' target="_blank" rel="noopener"' : '') + '>' + ic(l[2], 13) + H(l[0]) + '</a>'
            + '</div>').join('')
        + '</div></div>'
}

/* ===== Сайдбар навигации разделов ===== */
function renderSidebar(active) {
    const items = [
        ['risk', 'Оценка риска', 'chart'],
        ['profile', 'Профиль', 'shield'],
        ['about', 'О системе', 'gear']
    ];
    return '<nav class="admin-sidebar admin-nav" aria-label="Разделы администрирования">'
        + '<div class="admin-nav-hd">Разделы</div>'
        + items.map(it => '<button type="button" class="admin-nav-item' + (it[0] === active ? ' on' : '') + '"'
            + ' data-act="admin-nav" data-id="' + it[0] + '"' + (it[0] === active ? ' aria-current="page"' : '') + '>'
            + ic(it[2], 15) + '<span>' + H(it[1]) + '</span></button>').join('')
        + '</nav>'
}

/* ===== Раздел «Оценка риска» ===== */
function renderRiskSection() {
    const w = getRiskWeights()
      , total = RISK_KEYS.reduce((s, k) => s + w[k], 0)
      , btns = '<div class="att-f">'
        + '<button type="button" class="ib gh sm" data-act="admin-save" data-tip="Сохранить настройки">' + ic('check', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-act="admin-reset" data-tip="Сброс к дефолту">' + ic('refresh', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-act="admin-export" data-tip="Экспорт JSON">' + ic('dl', 15) + '</button>'
        + '<label class="ib gh sm" data-tip="Импорт JSON" style="cursor:pointer">' + ic('copy', 15) + '<input type="file" accept="application/json" style="display:none" onchange="adminImportFile(this)"></label>'
        + '</div>';
    return '<div class="admin-sec admin-risk">'
        + '<div class="admin-sec-hd"><div><h2>' + ic('chart', 18) + 'Оценка риска</h2>'
        + '<p>Веса факторов формулы, сигналы экспозиции и пороги цветов шкалы 0–10.</p></div><div class="sp"></div>' + btns + '</div>'
        + '<div class="layout-grid">'
        + '<div class="admin-col">'
        + '<section class="sect">' + ic('tag', 13) + '<span>Пресеты весов</span></section>'
        + '<div class="pnl"><div class="pnl-b"><div class="presets">' + adminPresetsHTML() + '</div>'
        + '<div class="presets-acts"><button type="button" class="ib gh sm" data-act="preset-save" data-tip="Сохранить текущие веса как пресет">' + ic('save', 15) + '</button></div>'
        + '</div></div>'
        + '</div>'
        + '<div class="admin-col">'
        + '<section class="sect">' + ic('gear', 13) + '<span>Веса факторов</span></section>'
        + '<div class="pnl"><div class="pnl-b"><div class="weights-grid">' + RISK_KEYS.map(adminWeightRow).join('') + '</div>'
        + '<div class="weight-row weight-sum"><span class="weight-lbl">Сумма</span><span>' + adminSumHTML(total) + '</span></div>'
        + '</div></div>'
        + '<section class="sect">' + ic('zap', 13) + '<span>Сигналы экспозиции (E)</span></section>'
        + '<div class="pnl"><div class="pnl-b">' + adminExpHTML() + '</div></div>'
        + '<section class="sect">' + ic('warn', 13) + '<span>Пороги цветов</span></section>'
        + '<div class="pnl"><div class="pnl-b">' + adminThresholdsHTML() + '</div></div>'
        + adminFormulaHTML()
        + '</div>'
        + '</div></div>'
}

/* ===== Страница администрирования (#/admin) ===== */
function pAdmin() {
    const sec = adminSec()
      , t = ADMIN_TITLES[sec]
      , body = sec === 'profile' ? renderProfileSection() : sec === 'about' ? renderAboutSection() : renderRiskSection();
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('gear', 20) + 'Администрирование</h1>'
        + '<p>Оценка риска, профиль пользователя и сведения о системе.</p></div><div class="sp"></div></div>'
        + '<div class="admin-layout">'
        + renderSidebar(sec)
        + '<div class="admin-content" data-sec="' + sec + '">'
        + '<div class="admin-content-hd"><h2>' + H(t[0]) + '</h2><p>' + H(t[1]) + '</p></div>'
        + body
        + '</div></div>'
}

/* ===== Делегирование обработчиков (js/views/events.js → AdminPage.handlers[act]) ===== */
const ADMIN_HANDLERS = {
    'admin-nav': (id) => {
        S.asec = ADMIN_SECTIONS.indexOf(id) > -1 ? id : 'risk';
        main()
    },
    'preset-apply': (id) => adminPresetApply(id),
    'preset-save': () => adminPresetSaveOpen(),
    'apreset-ok': () => {
        const m = S.modal
          , x = $('#apresetName')
          , nm = String(x ? x.value : '').trim();
        if (!m || m.t !== 'apreset')
            return;
        if (!nm) {
            toast('Укажите имя пресета', '', 'w');
            return
        }
        const list = getCustomPresets();
        list.push({
            id: 'cp' + uid('p'),
            name: nm,
            w: {
                v: m.w.v,
                a: m.w.a,
                e: m.w.e,
                c: m.w.c
            }
        });
        saveCustomPresets(list);
        S.modal = null;
        layers();
        toast('Пресет сохранён', nm, 's');
        main()
    },
    'preset-del': (id) => {
        saveCustomPresets(getCustomPresets().filter(p => p.id !== id));
        toast('Пресет удалён', '', 's');
        main()
    },
    'exp-toggle': (id) => adminExpToggle(id),
    'thr-set': () => {
        const bad = document.getElementById('rwbad')
          , warn = document.getElementById('rwwarn')
          , info = document.getElementById('rwinfo')
          , hint = document.getElementById('thrhint');
        if (!bad || !warn || !info || !hint)
            return;
        const ok = riskThresholdsOk({
            bad: parseFloat(bad.value) || 0,
            warn: parseFloat(warn.value) || 0,
            info: parseFloat(info.value) || 0
        });
        hint.style.color = ok ? 'var(--label)' : 'var(--bad)';
        hint.innerHTML = ok ? 'bad &gt; warn &gt; info ≥ 0' : 'нарушено условие: bad &gt; warn &gt; info ≥ 0'
    },
    'profile-save': () => profileSave(),
    'profile-reset': () => profileReset(),
    'profile-lang': (id) => profileLang(id),
    'theme-toggle': (id) => {
        if (id === 'light') {
            toast('Светлая тема недоступна', 'DS v2.3 — только тёмная тема', 'w');
            return
        }
        const pr = getProfile();
        pr.theme = 'dark';
        saveProfile(pr);
        toast('Тема применена', 'Тёмная (единственная доступная)', 's')
    },
    'admin-save': () => adminSave(),
    'admin-reset': () => adminReset(),
    'admin-export': () => adminExport()
};

window.AdminPage = {
    pAdmin: pAdmin,
    handlers: ADMIN_HANDLERS
};
