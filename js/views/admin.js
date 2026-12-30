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
/* синхронизация: значение в боксе + цвет/текст суммы (oninput слайдера) */
function adminSyncW(k) {
    const s = document.getElementById('rwv' + k)
      , val = document.getElementById('rwval' + k)
      , sum = document.getElementById('rwsum')
      , hint = document.getElementById('rwsumh')
      , total = adminWeightSum()
      , ok = Math.abs(total - 1) <= 0.001;
    if (val && s)
        val.textContent = (parseFloat(s.value) || 0).toFixed(2);
    if (sum) {
        sum.textContent = total.toFixed(3);
        sum.style.color = ok ? C.ok : C.bad
    }
    if (hint)
        hint.textContent = ok ? 'сумма = 1.000' : 'допуск 1.000 ± 0.001'
}
/* Бокс фактора: подпись + значение + слайдер (слайдер сохранён — контракт M12.24) */
function adminWeightRow(k) {
    const v = Number(getRiskWeights()[k]).toFixed(2)
      , lbl = H(RISK_LABELS[k]);
    return '<div class="weight-box">'
        + '<div class="weight-label" data-tip="' + lbl + '">' + lbl + ' <small>' + k.toUpperCase() + '</small></div>'
        + '<div class="weight-value" id="rwval' + k + '">' + v + '</div>'
        + '<input type="range" class="weight-slider" id="rwv' + k + '" min="0" max="1" step="0.01" value="' + v + '" oninput="adminSyncW(\'' + k + '\')" aria-label="Вес фактора ' + lbl + '">'
        + '</div>'
}

/* ===== Пресеты весов (прототип: 4 встроенных + «+» создать свой) ===== */
/* Описания/методики встроенных пресетов (из прототипа admin-risk.html) */
const ADMIN_PRESET_META = {
    balanced: { desc: 'Универсальный профиль. Уязвимость — главный драйвер риска.', method: 'Методика: NIST/ISO', tip: 'NIST SP 800-30, ISO 27005' },
    cii: { desc: 'Для КИИ и госсектора. Критичность актива важнее уязвимостей.', method: 'Методика: ФСТЭК', tip: 'ФСТЭК Приказ №21, №239' },
    internet: { desc: 'Для DMZ и публичных сервисов. Экспозиция — ключевой фактор.', method: 'Методика: MITRE/OWASP', tip: 'MITRE ATT&CK, OWASP' },
    compliance: { desc: 'Для аудита ФСТЭК, ISO 27001. Комплаенс — основной драйвер.', method: 'Методика: ФСТЭК Кзи', tip: 'ФСТЭК Кзи, ISO 27001 Annex A' }
};
function adminPresets() {
    return RISK_PRESETS.concat(getCustomPresets())
}
function adminPresetsHTML() {
    const w = getRiskWeights();
    return adminPresets().map(p => {
        const on = RISK_KEYS.every(k => Math.abs(w[k] - p.w[k]) < 0.005)
          , m = ADMIN_PRESET_META[p.id]
          , custom = !p.builtin;
        return '<div class="preset' + (on ? ' on' : '') + '" data-act="preset-apply" data-id="' + H(p.id) + '">'
            + (custom ? '<button type="button" class="preset-del" data-act="preset-del" data-id="' + H(p.id) + '" data-tip="Удалить профиль" aria-label="Удалить">' + ic('trash', 12) + '</button>' : '')
            + '<div class="preset-name">' + H(p.name) + (custom ? ' <span class="custom-badge">свой</span>' : '') + '</div>'
            + '<div class="preset-desc">' + H((m && m.desc) || 'Пользовательский профиль') + '</div>'
            + '<div class="preset-weights">' + RISK_KEYS.map(k => '<span>' + k.toUpperCase() + '=<b>' + p.w[k].toFixed(2) + '</b></span>').join('') + '</div>'
            + '<div class="preset-method"' + (m && m.tip ? ' data-tip="' + H(m.tip) + '"' : '') + '>' + H((m && m.method) || 'Пользовательский') + '</div>'
            + '</div>'
    }).join('')
}
/* Применить пресет: веса в слайдеры (без сохранения — сохранение кнопкой) */
function adminPresetApply(id) {
    const p = adminPresets().filter(x => x.id === id)[0];
    if (!p)
        return;
    for (let i = 0; i < RISK_KEYS.length; i++) {
        const k = RISK_KEYS[i], s = document.getElementById('rwv' + k);
        if (s)
            s.value = p.w[k]
    }
    adminSyncW('v');
    toast('Профиль выбран', p.name + ' — нажмите «Сохранить»', 's')
}
/* «+» Создать свой профиль: модалка ввода имени и весов (S.modal.t = 'apreset') */
function adminPresetSaveOpen() {
    const w = adminReadWeights()
      , total = RISK_KEYS.reduce((s, k) => s + w[k], 0);
    if (Math.abs(total - 1) > 0.001) {
        toast('Сумма весов ≠ 1', 'Итог ' + total.toFixed(3) + ' — профиль требует сумму 1.000', 'w');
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

/* ===== Сигналы экспозиции (E): 4 чекбокса с весами (прототип) ===== */
/* Веса сигналов из прототипа: internet +4.0, public IP +1.0, порты +0.5/порт (max +2.0), зона +1.5 */
const ADMIN_EXP_META = {
    internet: ['Internet-facing', 'Поле a.internet = true', '+4.0'],
    ports: ['Открытые порты', '22, 3389, 445, 1433, 3306 — +0.5 за каждый, max +2.0', '+0.5/порт'],
    zone: ['Недоверенная или пограничная зона', 'Поле netZone ∈ {untrust, quarantine, dmz}', '+1.5'],
    services: ['Публичный IP / службы узла', 'IP не из RFC1918 (10/172.16/192.168)', '+1.0']
};
function adminExpHTML() {
    const e = getExposureSignals();
    return '<div class="exp-checks">' + Object.keys(ADMIN_EXP_META).map(k => {
        const m = ADMIN_EXP_META[k]
          , id = 'expc' + k;
        return '<div class="exp-check">'
            + '<input type="checkbox" id="' + id + '" data-act="exp-toggle" data-id="' + H(k) + '"' + (e[k] ? ' checked' : '') + '>'
            + '<label for="' + id + '">' + H(m[0]) + ' <small>' + H(m[1]) + '</small></label>'
            + '<div class="exp-weight">' + H(m[2]) + '</div>'
            + '</div>'
    }).join('') + '</div><div class="exp-foot">E = clamp(Σ сигналов, 0, 10)</div>'
}
function adminExpToggle(id) {
    const e = getExposureSignals();
    if (!(id in EXPOSURE_SIGNALS_DEFAULT))
        return;
    e[id] = !e[id];
    saveExposureSignals(e)
}

/* ===== Пороги цветов: 3 колонки + err-line (прототип) ===== */
function adminThresholdsHTML() {
    const th = getRiskThresholds()
      , ok = riskThresholdsOk(th);
    return '<div class="thr">'
        + '<div class="f bad"><label for="rwbad">BAD (риск ≥)</label><input class="inp" id="rwbad" type="number" min="0" max="10" step="0.1" value="' + th.bad + '"></div>'
        + '<div class="f warn"><label for="rwwarn">WARN (риск ≥)</label><input class="inp" id="rwwarn" type="number" min="0" max="10" step="0.1" value="' + th.warn + '"></div>'
        + '<div class="f info"><label for="rwinfo">INFO (риск ≥)</label><input class="inp" id="rwinfo" type="number" min="0" max="10" step="0.1" value="' + th.info + '"></div>'
        + '</div>'
        + '<div class="err-line' + (ok ? '' : ' show') + '" id="thrErr">Пороги должны идти по убыванию: BAD &gt; WARN &gt; INFO.</div>'
}
/* Валидация порогов (oninput): err-line show/hide */
function adminThrValid() {
    const b = document.getElementById('rwbad')
      , w = document.getElementById('rwwarn')
      , i = document.getElementById('rwinfo')
      , err = document.getElementById('thrErr');
    if (!b || !w || !i || !err)
        return true;
    const ok = riskThresholdsOk({
        bad: parseFloat(b.value) || 0,
        warn: parseFloat(w.value) || 0,
        info: parseFloat(i.value) || 0
    });
    err.classList.toggle('show', !ok);
    return ok
}
/* Панель формулы V: раскрывающаяся (formula-hd + formula-body) — прототип */
function adminFormulaHTML() {
    return '<div class="formula-panel">'
        + '<div class="formula-hd" id="formulaToggle" data-act="formula-toggle" role="button" tabindex="0">'
        + '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>'
        + 'Показать формулу расчёта V</div>'
        + '<div class="formula-body" id="formulaBody">'
        + '<div class="formula-row"><span class="k">V =</span><span class="v">10 · (1 − Π(1 − p_i · damp(i)))</span></div>'
        + '<div class="formula-row"><span class="k">p_i =</span><span class="v">clamp((sev/10) · expM / 2, 0, 1)</span></div>'
        + '<div class="formula-row"><span class="k">damp(i) =</span><span class="v">1 / (1 + 0.5 · i)</span></div>'
        + '<div class="formula-row"><span class="k">CVSS-пороги:</span><span class="v">≥9 → sev=10, ≥7 → 6, ≥4 → 3, else 1</span></div>'
        + '<div class="formula-row"><span class="k">EPSS-пороги:</span><span class="v">≥0.9 → expM=2.0, ≥0.75 → 1.5, ≥0.5 → 1.2, else 0.8</span></div>'
        + '<div class="formula-row"><span class="k">KEV-пол:</span><span class="v">если есть CVE в KEV/БДУ → Risk = max(Risk, 6)</span></div>'
        + '</div></div>'
}
/* Раскрыть/свернуть панель формулы */
function adminFormulaToggle() {
    const body = document.getElementById('formulaBody')
      , hd = document.getElementById('formulaToggle');
    if (!body || !hd)
        return;
    body.classList.toggle('show');
    hd.classList.toggle('open')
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

/* ===== Навигация разделов: кнопка + выпадающий список (M12.30) =====
   Кнопка «Раздел: <текущий>» (data-act="anav-tog") раскрывает список разделов
   (data-act="admin-nav" data-id="<sec>"); выбор пункта → S.asec + main().
   Раскрытие хранится в S.anav (сессия, в localStorage не пишется). */
const ADMIN_NAV_ITEMS = [
    ['risk', 'Оценка риска', 'chart'],
    ['profile', 'Профиль', 'shield'],
    ['about', 'О системе', 'gear']
];
function adminNavItems() {
    return ADMIN_NAV_ITEMS
}
function adminNavLabel(sec) {
    const it = ADMIN_NAV_ITEMS.filter(x => x[0] === sec)[0] || ADMIN_NAV_ITEMS[0];
    return it[1]
}
function renderSidebar(active) {
    const cur = ADMIN_NAV_ITEMS.filter(x => x[0] === active)[0] || ADMIN_NAV_ITEMS[0]
      , open = !!S.anav;
    return '<nav class="admin-nav" aria-label="Разделы администрирования">'
        + '<button type="button" class="admin-nav-btn' + (open ? ' on' : '') + '" data-act="anav-tog"'
        + ' aria-haspopup="listbox" aria-expanded="' + (open ? 'true' : 'false') + '" data-tip="Выбрать раздел">'
        + ic(cur[2], 15) + '<span class="admin-nav-cur">' + H(cur[1]) + '</span>'
        + '<svg class="admin-nav-arrow" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>'
        + '</button>'
        + (open ? '<div class="admin-nav-list" role="listbox" aria-label="Разделы администрирования">'
            + ADMIN_NAV_ITEMS.map(it => '<button type="button" class="admin-nav-item' + (it[0] === active ? ' on' : '') + '"'
                + ' data-act="admin-nav" data-id="' + it[0] + '" role="option"'
                + (it[0] === active ? ' aria-current="page" aria-selected="true"' : ' aria-selected="false"') + '>'
                + ic(it[2], 15) + '<span>' + H(it[1]) + '</span></button>').join('')
            + '</div>' : '')
        + '</nav>'
}

/* ===== Раздел «Оценка риска» (M12.29 · прототип admin-risk.html) =====
   Двухколоночный макет .layout-grid 1fr/1fr:
     слева — пресеты/экспозиция/пороги, справа — веса/формула V,
     внизу .col-full — кнопки на всю ширину (сохранить/сброс/экспорт/импорт). */
function renderRiskSection() {
    const w = getRiskWeights()
      , total = RISK_KEYS.reduce((s, k) => s + w[k], 0);
    const acts = '<div class="admin-acts">'
        + '<button type="button" class="a-btn primary" data-act="admin-save" data-tip="Сохранить настройки">' + ic('save', 14) + 'Сохранить</button>'
        + '<button type="button" class="a-btn" data-act="admin-reset" data-tip="Сброс к дефолту">' + ic('refresh', 14) + 'Сброс к дефолту</button>'
        + '<button type="button" class="a-btn ghost" data-act="admin-export" data-tip="Экспорт JSON">' + ic('dl', 14) + 'Экспорт JSON</button>'
        + '<label class="a-btn ghost" data-tip="Импорт JSON" style="cursor:pointer">' + ic('copy', 14) + 'Импорт JSON'
        + '<input type="file" accept="application/json" style="display:none" onchange="adminImportFile(this)"></label>'
        + '</div>';
    const left = '<div class="admin-col">'
        + '<div class="risk-card">'
        + '<div class="risk-card-h">' + ic('layers', 14) + '<span>Профили оценки риска</span></div>'
        + '<div class="presets" id="presets">' + adminPresetsHTML()
        + '<button type="button" class="preset-add" data-act="preset-save" data-tip="Создать свой профиль">'
        + ic('plus', 24) + '<span>Создать свой профиль</span></button>'
        + '</div></div>'
        + '<div class="risk-card">'
        + '<div class="risk-card-h">' + ic('shield', 14) + '<span>Сигналы экспозиции (E)</span></div>'
        + adminExpHTML()
        + '</div>'
        + '<div class="risk-card">'
        + '<div class="risk-card-h">' + ic('warn', 14) + '<span>Пороги цветов (шкала 0–10)</span></div>'
        + adminThresholdsHTML()
        + '</div>'
        + '</div>';
    const right = '<div class="admin-col">'
        + '<div class="risk-card">'
        + '<div class="risk-card-h">' + ic('check', 14) + '<span>Текущие веса факторов</span></div>'
        + '<div class="weights-grid">' + RISK_KEYS.map(adminWeightRow).join('') + '</div>'
        + '<div class="weight-sum">Сумма: ' + adminSumHTML(total) + '</div>'
        + '</div>'
        + '<div class="risk-card">'
        + '<div class="risk-card-h">' + ic('chart', 14) + '<span>Формула уязвимости (V)</span></div>'
        + adminFormulaHTML()
        + '</div>'
        + '</div>';
    return '<div class="admin-sec admin-risk">'
        + '<div class="admin-sec-hd"><div><h2>' + ic('chart', 18) + 'Оценка риска</h2>'
        + '<p>Формула: Risk = clamp(V·wV + A·wA + E·wE + C·wC, 0, 10) × M_ctrl · 10. KEV-пол: max(Risk, 6).</p></div></div>'
        + '<div class="layout-grid">'
        + left + right
        + '<div class="col-full">' + acts + '</div>'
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
    /* кнопка списка разделов: раскрыть/свернуть (S.anav) */
    'anav-tog': () => {
        S.anav = !S.anav;
        main()
    },
    /* выбор раздела из списка → страница раздела, список закрывается */
    'admin-nav': (id) => {
        S.asec = ADMIN_SECTIONS.indexOf(id) > -1 ? id : 'risk';
        S.anav = false;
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
            toast('Укажите название профиля', '', 'w');
            return
        }
        /* веса из числовых полей модалки (прототип: step 0.01, сумма = 1.000) */
        const w = {};
        for (let i = 0; i < RISK_KEYS.length; i++) {
            const k = RISK_KEYS[i]
              , el = document.getElementById('apresetW' + k);
            w[k] = el ? clamp(parseFloat(el.value) || 0, 0, 1) : Number((m.w || {})[k] || 0)
        }
        const total = RISK_KEYS.reduce((s, k) => s + w[k], 0);
        if (!riskWeightsOk(w)) {
            toast('Сумма весов должна быть 1.000', 'Итог ' + total.toFixed(3), 'w');
            return
        }
        const list = getCustomPresets();
        list.push({
            id: 'cp' + uid('p'),
            name: nm,
            w: w
        });
        saveCustomPresets(list);
        S.modal = null;
        layers();
        toast('Профиль сохранён', nm, 's');
        main()
    },
    'preset-del': (id) => {
        saveCustomPresets(getCustomPresets().filter(p => p.id !== id));
        toast('Пресет удалён', '', 's');
        main()
    },
    'exp-toggle': (id) => adminExpToggle(id),
    /* валидация порогов «на лету» (err-line show/hide) */
    'thr-set': () => adminThrValid(),
    /* раскрыть/свернуть панель формулы V (formula-hd + formula-body) */
    'formula-toggle': () => adminFormulaToggle(),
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
