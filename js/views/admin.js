/* ===== Efros AM · views: админка оценки риска (M12.24) =====
   pAdmin() — страница #/admin: веса факторов (V/A/E/C) и пороги цветов (bad/warn/info).
   Значения читаются/пишутся в отдельные ключи localStorage
   'efros-am-ds21.riskWeights' / 'efros-am-ds21.riskThresholds' (не трогают конверт efros-am-ds21). */

const RISK_KEYS = ['v', 'a', 'e', 'c'];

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
/* синхронизация слайдер <-> число + сумма (oninput) */
function adminSyncW(k) {
    const s = document.getElementById('rwv' + k)
      , n = document.getElementById('rwvn' + k)
      , sum = document.getElementById('rwsum');
    if (n && s)
        n.value = (parseFloat(s.value) || 0).toFixed(2);
    if (sum) {
        const total = adminWeightSum()
          , ok = Math.abs(total - 1) <= 0.01;
        sum.textContent = total.toFixed(3);
        sum.style.color = ok ? C.ok : C.bad
    }
}
function adminSyncN(k) {
    const s = document.getElementById('rwv' + k)
      , n = document.getElementById('rwvn' + k)
      , sum = document.getElementById('rwsum')
      , v = clamp(parseFloat(n && n.value) || 0, 0, 1);
    if (s)
        s.value = v;
    if (sum) {
        const total = adminWeightSum()
          , ok = Math.abs(total - 1) <= 0.01;
        sum.textContent = total.toFixed(3);
        sum.style.color = ok ? C.ok : C.bad
    }
}
function adminWeightRow(k) {
    const v = getRiskWeights()[k];
    return '<div class="weight-row"><span class="weight-lbl">' + H(RISK_LABELS[k]) + '</span>'
        + '<input type="range" class="weight-slider" id="rwv' + k + '" min="0" max="1" step="0.01" value="' + v + '" oninput="adminSyncW(\'' + k + '\')" aria-label="Вес фактора ' + H(RISK_LABELS[k]) + '">'
        + '<input type="number" class="inp" id="rwvn' + k + '" min="0" max="1" step="0.01" value="' + Number(v).toFixed(2) + '" oninput="adminSyncN(\'' + k + '\')" aria-label="Вес фактора ' + H(RISK_LABELS[k]) + '">'
        + '</div>'
}
/* Сохранить: валидация (сумма 1.0±0.01, каждый ∈[0,1], пороги по убыванию) → localStorage → toast */
function adminSave() {
    const w = adminReadWeights()
      , total = RISK_KEYS.reduce((s, k) => s + w[k], 0)
      , bad = document.getElementById('rwbad')
      , warn = document.getElementById('rwwarn')
      , info = document.getElementById('rwinfo');
    if (Math.abs(total - 1) > 0.01) {
        toast('Сумма весов ≠ 1', 'Скорректируйте веса: итог ' + total.toFixed(3), 'w');
        return
    }
    const th = {
        bad: bad ? clamp(parseFloat(bad.value) || 8, 0, 10) : getRiskThresholds().bad,
        warn: warn ? clamp(parseFloat(warn.value) || 6, 0, 10) : getRiskThresholds().warn,
        info: info ? clamp(parseFloat(info.value) || 4, 0, 10) : getRiskThresholds().info
    };
    if (!(th.bad >= th.warn && th.warn >= th.info)) {
        toast('Пороги не по убыванию', 'bad ≥ warn ≥ info', 'w');
        return
    }
    try {
        localStorage.setItem('efros-am-ds21.riskWeights', JSON.stringify(w));
        localStorage.setItem('efros-am-ds21.riskThresholds', JSON.stringify(th))
    } catch (e) {}
    toast('Настройки сохранены', 'Веса и пороги оценки риска применены', 's');
    main()
}
/* Сброс к дефолту */
function adminReset() {
    try {
        localStorage.removeItem('efros-am-ds21.riskWeights');
        localStorage.removeItem('efros-am-ds21.riskThresholds')
    } catch (e) {}
    toast('Сброшено', 'Веса и пороги — дефолтные значения', 's');
    main()
}
/* Экспорт / импорт настроек риска (JSON: {weights, thresholds}) */
function adminExport() {
    dl('efros-am-risk-settings.json', JSON.stringify({
        weights: getRiskWeights(),
        thresholds: getRiskThresholds()
    }, null, 2));
    toast('Настройки выгружены', 'Веса и пороги оценки риска', 's')
}
function adminImportText(txt) {
    try {
        const p = JSON.parse(txt);
        if (!p || typeof p.weights !== 'object' || typeof p.thresholds !== 'object')
            throw new Error('bad shape');
        localStorage.setItem('efros-am-ds21.riskWeights', JSON.stringify(p.weights));
        localStorage.setItem('efros-am-ds21.riskThresholds', JSON.stringify(p.thresholds));
        toast('Настройки импортированы', 'Значения загружены из JSON', 's');
        main();
        return true
    } catch (e) {
        toast('Импорт не удался', 'Неверный формат JSON', 'w');
        return false
    }
}

/* Страница администрирования оценки риска (#/admin) */
function pAdmin() {
    const th = getRiskThresholds()
      , total = RISK_KEYS.reduce((s, k) => s + getRiskWeights()[k], 0)
      , ok = Math.abs(total - 1) <= 0.01
      , btns = '<div class="att-f">'
        + '<button type="button" class="ib gh sm" data-act="admin-save" data-tip="Сохранить настройки">' + ic('check', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-act="admin-reset" data-tip="Сброс к дефолту">' + ic('refresh', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-act="admin-export" data-tip="Экспорт JSON">' + ic('dl', 15) + '</button>'
        + '<label class="ib gh sm" data-tip="Импорт JSON" style="cursor:pointer">' + ic('copy', 15) + '<input type="file" accept="application/json" style="display:none" onchange="adminImportFile(this)"></label>'
        + '</div>';
    return '<div class="ph"><div>' + bc() + '<h1>' + ic('gear', 20) + 'Администрирование</h1><p>Настройка движка оценки риска: веса факторов формулы и пороги цветов шкалы 0–10.</p></div><div class="sp"></div>' + btns + '</div>'
        + '<div class="admin-page">'
        + '<section class="sect">' + ic('gear', 13) + '<span>Веса оценки риска</span></section>'
        + '<div class="pnl"><div class="pnl-b">'
        + RISK_KEYS.map(adminWeightRow).join('')
        + '<div class="weight-row"><span class="weight-lbl">Сумма</span><b class="mono" id="rwsum" style="color:' + (ok ? C.ok : C.bad) + '">' + total.toFixed(3) + '</b></div>'
        + '</div></div>'
        + '<section class="sect">' + ic('warn', 13) + '<span>Пороги цветов</span></section>'
        + '<div class="pnl"><div class="pnl-b grid mgrid">'
        + '<div><label class="fl">bad (риск ≥)</label><input class="inp" id="rwbad" type="number" min="0" max="10" step="0.1" value="' + th.bad + '"></div>'
        + '<div><label class="fl">warn (риск ≥)</label><input class="inp" id="rwwarn" type="number" min="0" max="10" step="0.1" value="' + th.warn + '"></div>'
        + '<div><label class="fl">info (риск ≥)</label><input class="inp" id="rwinfo" type="number" min="0" max="10" step="0.1" value="' + th.info + '"></div>'
        + '</div></div>'
        + '</div>'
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
