/* ===== Efros AM · schema: движок оценки риска актива (M12.24) =====
   calcAssetRisk(a, c) → {score, v, a, e, c, ctrl, kev, band}
   Risk = clamp(0.45·V + 0.30·A + 0.15·E + 0.10·C, 0, 10) × M_ctrl
   если есть CVE с w.kev → Risk = max(Risk, 6)  // пол «подтверждённая эксплуатация»

   Данные — только из модели и cardCtx (c): c.sw (ПО с cve), c.sv (службы),
   c.keys (порты), c.f (открытые находки), c.chk (проверки), c.nets (сети узла).
   Веса/пороги — getRiskWeights() / getRiskThresholds() (localStorage, иначе дефолт).
   a.riskOverride != null → score = a.riskOverride (ручной override, как в runZero). */

/* Веса оценки риска: чтение localStorage 'efros-am-ds21.riskWeights',
   валидация — сумма 1.0±0.01, каждый ∈ [0,1]; иначе дефолт + console.warn */
function getRiskWeights() {
    try {
        const p = JSON.parse(localStorage.getItem('efros-am-ds21.riskWeights') || 'null');
        if (p && ['v', 'a', 'e', 'c'].every(k => typeof p[k] === 'number' && p[k] >= 0 && p[k] <= 1)
            && Math.abs(p.v + p.a + p.e + p.c - 1) <= 0.01)
            return { v: p.v, a: p.a, e: p.e, c: p.c };
        if (p)
            console.warn('riskWeights: некорректные веса, используются дефолтные', p);
    } catch (e) {}
    return { ...RISK_WEIGHTS_DEFAULT }
}
/* Пороги цветов: localStorage 'efros-am-ds21.riskThresholds', по убыванию bad>warn>info≥0 */
function getRiskThresholds() {
    try {
        const p = JSON.parse(localStorage.getItem('efros-am-ds21.riskThresholds') || 'null');
        if (p && typeof p.bad === 'number' && typeof p.warn === 'number' && typeof p.info === 'number'
            && p.bad >= p.warn && p.warn >= p.info && p.info >= 0)
            return { bad: p.bad, warn: p.warn, info: p.info };
        if (p)
            console.warn('riskThresholds: некорректные пороги, используются дефолтные', p);
    } catch (e) {}
    return { ...RISK_THRESHOLDS_DEFAULT }
}

/* Банд по порогам (bad/warn/info/ok) */
function riskBand(s, th) {
    th = th || getRiskThresholds();
    return s >= th.bad ? 'bad' : s >= th.warn ? 'warn' : s >= th.info ? 'info' : 'ok'
}
/* Уровень уязвимости по CVSS: ≥9→10, ≥7→6, ≥4→3, else 1 */
function riskSevScore(cvss) {
    return cvss >= 9 ? 10 : cvss >= 7 ? 6 : cvss >= 4 ? 3 : 1
}
/* Множитель эксплуатации expM: kev→2.0, epss≥0.9→1.5, ≥0.75→1.2, ≥0.5→1.0, else 0.8 */
function riskExpM(w) {
    return w.kev ? 2.0 : (Number(w.epss) || 0) >= 0.9 ? 1.5 : (Number(w.epss) || 0) >= 0.75 ? 1.2 : (Number(w.epss) || 0) >= 0.5 ? 1.0 : 0.8
}
/* V (уязвимость): по CVE из c.sw — p_i = clamp((sev/10)·expM/2, 0, 1),
   damp(i) = 1/(1+0.5·i); V = 10·(1 − Π(1 − p_i·damp(i))) */
function riskV(c) {
    const vuln = (c && c.sw || []).filter(w => w.cve);
    if (!vuln.length)
        return 0;
    let prod = 1;
    vuln.forEach((w, i) => {
        const sev = riskSevScore(Number(w.cvss) || 0)
          , expM = riskExpM(w)
          , p = clamp((sev / 10) * expM / 2, 0, 1)
          , damp = 1 / (1 + 0.5 * i);
        prod *= (1 - p * damp)
    });
    return 10 * (1 - prod)
}
/* A (критичность актива): base(crit) + subAdj (server/hypervisor/storage +1,
   workstation/mobile/iot −1) + kcdAdj (CR/IR/AR=H → +1), clamp 0..10 */
function riskA(a) {
    const crit = a.crit || 'low'
      , base = crit === 'critical' ? 9 : crit === 'high' ? 7 : crit === 'medium' ? 4 : 2
      , sub = subOf(a)
      , subAdj = (sub === 'server' || sub === 'hypervisor' || sub === 'storage') ? 1
        : (sub === 'workstation' || sub === 'mobile' || sub === 'iot') ? -1 : 0
      , kcd = a.kcd || {}
      , kcdAdj = (kcd.cr === 'H' || kcd.ir === 'H' || kcd.ar === 'H') ? 1 : 0;
    return clamp(base + subAdj + kcdAdj, 0, 10)
}
/* E (экспозиция): internet?4:0 + min(4, running·0.4) + min(2, keys·0.3)
   + (зона DMZ/untrust?1.5:0), clamp 0..10 */
function riskE(a, c) {
    const running = (c && c.sv || []).filter(s => s.st === 'running').length
      , keys = (c && c.keys || []).length;
    let zone = 0;
    const nets = c && c.nets || [];
    for (let i = 0; i < nets.length; i++) {
        const z = netZone(nets[i]);
        if (z && (z.id === 'untrust' || z.id === 'quarantine')) {
            zone = 1.5;
            break
        }
    }
    return clamp((a.internet ? 4 : 0) + Math.min(4, running * 0.4) + Math.min(2, keys * 0.3) + zone, 0, 10)
}
/* C (комплаенс): clamp(0.6·ΣfailW + 0.4·ΣfindW, 0, 10); веса sev crit 2.5/high 1.5/med 0.8 */
function _riskSevW(sev) {
    return sev === 'critical' ? 2.5 : sev === 'high' ? 1.5 : sev === 'medium' ? 0.8 : 0
}
function riskC(c) {
    const failW = (c && c.chk || []).filter(x => x.res === 'fail').reduce((s, x) => s + _riskSevW(x.sev), 0)
      , findW = (c && c.f || []).reduce((s, x) => s + _riskSevW(x.sev), 0);
    return clamp(0.6 * failW + 0.4 * findW, 0, 10)
}
/* M_ctrl (компенсирующие меры): 1 − (edr·0.10 + av·0.08 + siem·0.07 + scanner·0.05), min 0.55 */
function riskCtrl(a) {
    const m = (a.edr ? 0.10 : 0) + (a.av ? 0.08 : 0) + (a.siem ? 0.07 : 0) + (a.scanner ? 0.05 : 0);
    return Math.max(0.55, 1 - m)
}

/* Итоговая оценка риска актива: {score, v, a, e, c, ctrl, kev, band, override?} */
function calcAssetRisk(a, c) {
    c = c || (typeof cardCtx === 'function' ? cardCtx(a) : null);
    if (a && a.riskOverride != null && a.riskOverride !== '') {
        const s = clamp(Number(a.riskOverride), 0, 10);
        return { score: s, v: 0, a: 0, e: 0, c: 0, ctrl: 1, kev: false, band: riskBand(s), override: true }
    }
    const w = getRiskWeights()
      , V = riskV(c)
      , A = riskA(a)
      , E = riskE(a, c)
      , Cm = riskC(c)
      , ctrl = riskCtrl(a)
      , kev = (c && c.sw || []).some(x => x.cve && x.kev);
    let score = clamp(w.v * V + w.a * A + w.e * E + w.c * Cm, 0, 10) * ctrl;
    if (kev)
        score = Math.max(score, 6);
    score = clamp(score, 0, 10);
    return { score: score, v: V, a: A, e: E, c: Cm, ctrl: ctrl, kev: kev, band: riskBand(score) }
}
