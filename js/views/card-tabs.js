/* ===== Efros AM · views: тела вкладок карточки актива =====
   cardCtx(a) — контекст связанных данных карточки (коллекции, сеть, оборудование, дубли);
   ovTab / cfgTab / netTab / svcTab / vulnTab / audTab / relTab / dupTab / attrsTab — тела вкладок
   (разметка перенесена из pAsset() без изменений, M2; dupTab — blueprint §4.8, M6;
   attrsTab — blueprint §4.9, M7/M7.1/M7.2; netTab — §4.3 для всех подтипов, M8, все сети
   узла и справочники ZONES/SEGMENTS — M8.1; таблица сетей устройства и управление реестром
   сетей сессии — M8.2; плитки KPI и тексты .al-подсказок — M9, kpiGrid);
   Overview страницы устройства в 3 колонки (M12.2; все секции сворачиваемые — M12.15):
   ovKpi / ovGroups / ovBlock / ovSec / ovSide —
   используется в просмотре (ovTab) и в правке (dModalTabHTML, js/schema/render.js),
   состояние свёрнутых секций — S.dcol (сессия); create — без боковой колонки и плиток;
   cardTabs(T, tab, a, c) — диспетчер тела вкладки (все 10 вкладок — явные ветки, M8;
   colTab — вкладка «Сбор данных», M12.14b; плитки ovKpi — 5, рендерятся над таб-баром, M12.14b).
   Зависимости: js/views/card.js, js/schema/render.js, js/views/ui.js,
   js/views/assets.js (relVal), js/views/services.js (findList), js/views/core.js (fOf),
   js/state.js (hOfBp / hOfOk / hOfIs). */

/* Сеть интерфейса (M8.1): по CIDR, иначе по VLAN; соответствия нет → null */
function netOfIf(i) {
    if (!i)
        return null;
    return NETS.find(x => x.cidr === i.cidr) || NETS.find(x => i.vlan != null && x.vlan === i.vlan) || null
}
/* Сети устройства (M8.1) — объединение без дублей:
   a.nets (канон, иначе [a.net]) → сети интерфейсов устройства (cidr/vlan → NETS) →
   сети, где устройство указано шлюзом (n.gw) или обслуживающим (n.devices).
   Для network_device дополнительно учитывается id записи DEVS (a.dev) */
function devNets(a) {
    const ids = []
      , out = []
      , push = x => {
        if (x && ids.indexOf(x.id) < 0) {
            ids.push(x.id);
            out.push(x)
        }
    };
    (Array.isArray(a.nets) && a.nets.length ? a.nets : a.net ? [a.net] : []).forEach(id => push(NT(id)));
    const netDev = subOf(a) === 'network_device'
      , d = netDev ? DV(a.dev) : null;
    ((d && d.if) || (Array.isArray(a.if) ? a.if : [])).forEach(i => push(netOfIf(i)));
    const own = netDev && a.dev ? [a.id, a.dev] : [a.id];
    NETS.forEach(x => {
        if (own.indexOf(x.gw) > -1 || (Array.isArray(x.devices) && x.devices.some(y => own.indexOf(y) > -1)))
            push(x)
    }
    );
    return out
}

/* Контекст карточки: считается один раз на рендер
   (счётчики вкладок в pAsset + тела вкладок в cardTabs) */
function cardCtx(a) {
    const sub = subOf(a)
      , netDev = sub === 'network_device'
      , sv = S.svc.filter(s => s.a === a.id)
      , sw = S.sw.filter(x => x.a === a.id)
      , f = openF().filter(x => x.a === a.id)
      , chk = S.chk.filter(c => c.a === a.id)
      , vuln = sw.filter(w => w.cve)
      , crit = vuln.filter(w => Number(w.cvss) >= 9)
      , fail = chk.filter(c => c.res === 'fail')
      , dup = dFindDuplicates(a);
    const ports = {};
    sv.forEach(s => s.ports.forEach(p => {
        (ports[p] = ports[p] || []).push(s)
    }
    ));
    const nets = devNets(a)
      , n = NT(a.net)
      , d = netDev ? DV(a.dev) : (n ? devOfNet(n.id) : null);
    /* KPI карточки (M9): считаются один раз здесь, значения согласованы со счётчиками вкладок
       (CNT, js/views/assets.js): crit ⊂ CNT.vuln (CVSS ≥ 9.0), fail = CNT.aud, run ⊂ CNT.svc
       (только службы со st === 'running'), fnd — открытые находки узла (S.find, счётчика нет);
       нарушений в БП / ОКИИ и устройств в ИС — по модели КИИ (hOfBp / hOfOk / hOfIs).
       M12.14b: risk — оценка риска узла (максимальный риск службы, шкала rc, 0…100);
       szi — подтверждённые средства защиты из пяти (M12.16: EDR, агент, антивирус,
       SIEM и сканер — все пять по модели, как в ovSide).
       M12.19: распределения для плиток — vulns (CVE узла по бэндам CVSS: ≥9 critical,
       ≥7 high, ≥4 medium, иначе low; total = c.vuln.length = CNT.vuln) и fndLv (открытые
       находки по уровням SEV); aud — «провалено из проверок» (failed = fail.length = CNT.aud,
       total = chk.length). Отдельной модели уязвимостей/аудита/источников у Device нет —
       значения выводятся из связанных коллекций. */
    const bpR = BP(a.bp)
      , okR = OK(a.ok)
      , isR = IS(a.is)
      , vLv = {
            critical: crit.length,
            high: 0,
            medium: 0,
            low: 0
        }
      , fLv = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0
        };
    vuln.forEach(w => {
        const c0 = Number(w.cvss)
          , k0 = c0 >= 9 ? 'critical' : c0 >= 7 ? 'high' : c0 >= 4 ? 'medium' : 'low';
        vLv[k0]++
    }
    );
    f.forEach(x => {
        if (fLv[x.sev] !== undefined)
            fLv[x.sev]++
    }
    );
    const kpi = {
            crit: crit.length,
            fail: fail.length,
            run: sv.filter(s => s.st === 'running').length,
            fnd: f.length,
            bp: bpR ? fOf(hOfBp(bpR.id)).length : 0,
            ok: okR ? fOf(hOfOk(okR.id)).length : 0,
            is: isR ? hOfIs(isR.id).length : 0,
            risk: calcAssetRisk(a, { sw: sw, sv: sv, keys: Object.keys(ports), f: f, chk: chk, nets: nets }).score,
            szi: (a.edr ? 1 : 0) + (a.agent ? 1 : 0) + (a.av ? 1 : 0) + (a.siem ? 1 : 0) + (a.scanner ? 1 : 0),
            vulns: {
                total: vuln.length,
                critical: vLv.critical,
                high: vLv.high,
                medium: vLv.medium,
                low: vLv.low
            },
            fndLv: fLv,
            aud: {
                failed: fail.length,
                total: chk.length
            }
        };
    return {
        a: a,
        sub: sub,
        sv: sv,
        sw: sw,
        f: f,
        chk: chk,
        vuln: vuln,
        crit: crit,
        fail: fail,
        ports: ports,
        keys: Object.keys(ports).sort( (x, y) => x - y),
        nets: nets,
        n: n,
        d: d,
        dup: dup,
        kpi: kpi
    }
}

/* Плитки KPI карточки (M9): сетка — .grid.kpig.c<N> (css/views.css), плитка — .kpi
   (заголовок .kl, значение .kv mono, пояснение .kd). list: [[заголовок, значение, цвет, пояснение,
   класс плитки?, доп. разметка?], …] (M12.14b: класс — напр. 'krisk' — и круги .kdots;
   M12.19: значение '' — плитка без .kv, только дополнительная разметка, напр. чипсы);
   цвета — CH (js/constants.js). Данные — только из cardCtx (c.kpi). */
function kpiGrid(cols, list) {
    return '<div class="grid kpig c' + cols + '">'
        + list.map(k => '<div class="kpi' + (k[4] ? ' ' + k[4] : '') + '"><div class="kl">' + k[0] + '</div>'
            + (k[1] === '' || k[1] == null ? '' : '<div class="kv mono" style="color:' + k[2] + '">' + k[1] + '</div>')
            + (k[3] ? '<div class="kd">' + k[3] + '</div>' : '') + (k[5] || '') + '</div>').join('')
        + '</div>';
}
/* Круги-индикаторы плиток (M12.14b): список [цвет, подсказка] → ряд .kdots (css/views.css);
   цвета — C / CH (js/constants.js), новых токенов нет */
function kDots(l) {
    return '<div class="kdots">' + l.map(x => '<i class="kdot" style="background:' + x[0] + '" data-tip="' + H(x[1]) + '" aria-label="' + H(x[1]) + '"></i>').join('') + '</div>'
}
/* Круги уровней (M12.19): объект «уровень → количество» + цвета уровней → kDots;
   нулевой уровень — C.dim (как в макете «Общая информация») */
function kLvDots(o, cs) {
    return kDots(Object.keys(cs).map(x => [o[x] ? cs[x] : C.dim, (SEV[x] || CRIT[x] || {
        l: x
    }).l + ': ' + (o[x] || 0)]))
}
/* Ряд чипсов плитки (M12.19): список готовых chip() → .kch (css/views.css) */
const kChips = l => '<div class="kch">' + l.filter(Boolean).join('') + '</div>';
/* Средства защиты из модели (M12.16): поля av / siem / scanner и их подписи —
   перечень ovSide и плитки «СЗИ» (ovKpi) */
const SEC_F = [['av', 'Антивирус'], ['siem', 'SIEM'], ['scanner', 'Сканер уязвимостей']];
/* Источники сбора узла (M12.14b; M12.19 — общий расчёт для вкладки «Сбор данных» (colTab),
   плитки «Сбор данных» (ovKpi) и одноимённой панели обзора (ovCollect)): состав — SRC
   (js/constants.js), доступность — из модели: профиль подключения (conn.p), агент (edr),
   узел сбора (col); ручной ввод доступен всегда */
const COL_SRC = ['ssh', 'snmp', 'agent', 'collector', 'manual'];
function colAvail(a, k) {
    return k === 'agent' ? (a.edr ? chip(CH.ok, 'Активен', 'check') : chip(CH.warn, 'Не покрыт', 'warn'))
        : k === 'manual' ? chip(CH.slate, 'Ручной ввод')
        : k === 'collector' ? (COLN(a.col) ? '<span class="mono">' + H(COLN(a.col).n) + '</span>' : '<span class="dim">Не назначен</span>')
        : (a.conn && a.conn.p === k ? chip(CH.info, 'Настроен') : '<span class="dim">Не настроен</span>')
}
/* Доступность источника флагом (M12.19): плитка и панель обзора */
function colOk(a, k) {
    return k === 'manual' ? true : k === 'agent' ? !!a.edr : k === 'collector' ? !!COLN(a.col) : !!(a.conn && a.conn.p === k)
}
/* Последний сбор по источнику (M12.14b): агент — последний ответ (seen), иначе — последняя
   инвентаризация, если узел собирался этим источником (src / invAt) */
const colLast = (a, k) => k === 'manual' ? '' : k === 'agent' ? a.seen : (a.src === k ? (a.invAt || a.seen) : '');

/* ===== Overview страницы устройства (M12.2; состав колонок — M12.10/M12.15) =====
   Один и тот же Overview используется в просмотре (ovTab) и в правке (dModalTabHTML):
   левая колонка — «Информация об активе» (10 полей группы info) + «Операционная система»
   (группа os), центр — «Системные настройки» (sys), правая — ovSide + «Сбор данных»
   (collect); legacy (размещение и поддержка) виден только в форме правки.
   M12.15: КАЖДАЯ секция обзора — сворачиваемая панель ovSec (заголовок-кнопка
   data-act="dcol", ключ = g.k группы DEVICE_FORM, состояние — S.dcol, сессия,
   по умолчанию всё раскрыто) — как панели макета «Общая информация».
   Плитки KPI — ovKpi (kpiGrid(5), M12.14b), рендерятся над таб-баром / формой.
   Создание устройства (edit: false) — 2 колонки формы, без ovSide и плиток. */

/* Плитки KPI «Общей информации» (M9; M12.14b — 5 плиток; рендерятся над таб-баром карточки
   (pAsset, js/views/assets.js) и над формой правки (pDevForm, js/views/device-page.js)).
   M12.19 — состав по макету «Общая информация»:
   1) «Оценка риска» — максимальный риск службы узла (0…100), число с десятыми во всю
      плитку (.krisk), цвет по порогам макета, переведённым в шкалу 0…100
      (≥80 — bad, ≥60 — warn, ≥40 — info, иначе ok), круги уровней критичности (a.crit);
   2) «Уязвимости» — всего CVE узла (c.vuln.length = CNT.vuln) + круги по бэндам CVSS;
   3) «Аудит» — «провалено из проверок» (c.fail / c.chk) + круги по уровням находок (SEV);
   4) «СЗИ» — подтверждено N из 5 + чипсы EDR / Агент / Антивирус / SIEM / Сканер
      (M12.16: все пять — по полям модели edr/agent/av/siem/scanner, как в ovSide;
      «нет данных» — только если поля нет в записи);
   5) «Сбор данных» — дата последнего сбора (invAt, иначе seen) + чипсы доступных
      источников сбора (COL_SRC / colOk).
   Значения — только из cardCtx (c.kpi, c.a). */
function ovKpi(c) {
    const k = c.kpi
      , a = c.a
      , vl = k.vulns
      , rk = k.risk
      , rr = calcAssetRisk(a, c)
      , rkL = rr.band
      , rc = 'risk-' + rkL
      , last = a.invAt || a.seen || ''
      , n = COL_SRC.filter(s => colOk(a, s)).length
      , riskTip = 'Факторы риска · ' + RISK_LABELS.v + ' ' + rr.v.toFixed(1) + ' / ' + RISK_LABELS.a + ' ' + rr.a.toFixed(1)
        + ' / ' + RISK_LABELS.e + ' ' + rr.e.toFixed(1) + ' / ' + RISK_LABELS.c + ' ' + rr.c.toFixed(1)
        + ' · меры ×' + rr.ctrl.toFixed(2) + (rr.kev ? ' · KEV' : '');
    return '<div class="grid kpig c5">'
        + '<div class="kpi risk' + (rkL === 'info' ? '' : ' ' + rkL) + '" data-act="tab" data-id="vuln" data-tip="' + H(riskTip) + '">'
        + '<div class="kpi-hd">Оценка риска</div><div class="kpi-val ' + rc + '">' + rk.toFixed(1) + '</div></div>'
        + '<div class="kpi" data-act="tab" data-id="vuln" data-tip="Перейти к уязвимостям">'
        + '<div class="kpi-hd">Уязвимости</div><div class="kpi-val" style="font-size:18px">' + c.vuln.length + '</div>'
        + kCircles([['cr', 'Критические', vl.critical], ['ch', 'Высокие', vl.high], ['cm', 'Средние', vl.medium], ['cl', 'Низкие', vl.low]]) + '</div>'
        + '<div class="kpi" data-act="tab" data-id="aud" data-tip="Перейти к аудиту">'
        + '<div class="kpi-hd">Аудит соответствия</div><div class="kpi-val" style="font-size:18px">' + c.fail.length
        + ' <span style="font-size:11px;color:var(--txt2);font-weight:400">нарушений из ' + c.chk.length + '</span></div>'
        + kCircles([['cr', 'Критические', k.fndLv.critical], ['ch', 'Высокие', k.fndLv.high], ['cm', 'Средние', k.fndLv.medium], ['cl', 'Низкие', k.fndLv.low]]) + '</div>'
        + '<div class="kpi" data-act="tab" data-id="svc" data-tip="Перейти к средствам защиты">'
        + '<div class="kpi-hd">СЗИ</div><div class="kpi-tools">'
        + secTool('EDR', a.edr) + secTool('AV', a.av) + secTool('SIEM', a.siem) + secTool('Сканер', a.scanner)
        + '</div></div>'
        + '<div class="kpi" data-act="tab" data-id="collect" data-tip="Перейти к сбору данных">'
        + '<div class="kpi-hd">Сбор данных <span class="n">' + n + '</span></div><div class="kpi-val sm">' + (last ? dt(last) : '—') + '</div>'
        + '<div class="kpi-tools">' + COL_SRC.map(s => srcTool(a, s)).join('') + '</div></div>'
        + '</div>'
}
/* Круги плитки (M12.21): [класс, подпись, число] → ряд .kpi-circles (css/components.css).
   Классы cr/ch/cm/cl — цвета ch-bad/warn/info/ok (DS). Точка + число + tooltip. */
function kCircles(l) {
    return '<div class="kpi-circles">' + l.map(x => '<span class="c ' + x[0] + '" data-tip="' + H(x[1]) + ': ' + (x[2] || 0) + '" aria-label="' + H(x[1]) + ': ' + (x[2] || 0) + '"><i></i>' + (x[2] || 0) + '</span>').join('') + '</div>'
}
/* Чип средства защиты (M12.21, прототип secTool): имя + флаг → .tool.on/.off */
function secTool(name, on) {
    return '<span class="tool ' + (on ? 'on' : 'off') + '" data-tip="' + H(name) + ': ' + (on ? 'активен' : 'не активен') + '">' + H(name) + '</span>'
}
/* Чип источника сбора (M12.21): SSH/SNMP/Агент/Коллектор/Ручной ввод — доступность как в
   colTab (colOk): on — доступен (в т.ч. ручной ввод), warn — агент не покрыт, off — недоступен */
function srcTool(a, k) {
    const x = SRC[k] || {
            l: k
        }
      , on = colOk(a, k)
      , cls = on ? 'on' : (k === 'agent' ? 'warn' : 'off')
      , tip = on ? 'доступен' : k === 'agent' ? 'не покрыт' : 'не настроен';
    return '<span class="tool ' + cls + '" data-tip="' + H(x.l) + ': ' + tip + '">' + H(x.l) + '</span>'
}
/* Группы полей DEVICE_FORM по ключам (M12.2): [{k, l, i, cells}] — ячейки строятся по схеме
   (dViewCell — только чтение, M12.18), поля фильтруются применимостью к подтипу
   (dModalFieldOk, f.subs). Состав полей — g.ff || g.f: просмотр = зеркало формы */
function ovGroups(a, keys) {
    return DEVICE_FORM.filter(g => g.tab === 'ov' && keys.indexOf(g.k) > -1).map(g => ({
        k: g.k,
        l: g.l,
        i: g.i,
        cells: (g.ff || g.f).map(k => dField(k)).filter(f => f && dModalFieldOk(f, a)).map(f => dViewCell(a, f)).filter(Boolean)
    })).filter(g => g.cells.length)
}
/* Блок колонки Overview (M12.15): сворачиваемая панель ovSec — заголовок-кнопка
   (data-act="dcol", data-id = ключ группы DEVICE_FORM, состояние S.dcol) + сетка .fgrid */
const ovBlock = g => ovSec(g.k, g.i || 'list', g.l, fgrid(g.cells));
/* Значения мультизначного поля ([{v, s}] или строки) → массив строк; пусто → «—» */
const ovVals = v => (Array.isArray(v) ? v : []).map(x => x && typeof x === 'object' ? x.v : x).filter(Boolean)
  , ovNo = '<span class="dim">—</span>'
  , ovNd = '<span class="dim">нет данных</span>'
  , ovMon = v => v ? '<span class="mono">' + H(v) + '</span>' : ovNo;
/* Сворачиваемая панель Overview (M12.15 — все секции обзора: группы DEVICE_FORM info/os/
   rel/sys/tech в просмотре и правке, а также sec/collect правой колонки): заголовок — button
   (data-act="dcol", aria-expanded, data-tip/aria-label), тело .ovs-b; свёрнутое
   состояние — S.dcol[k], по умолчанию всё раскрыто */
function ovSec(k, i, l, body, cnt) {
    const off = !!(S.dcol && S.dcol[k])
      , t = (off ? 'Развернуть' : 'Свернуть') + ' секцию «' + l + '»';
    return '<div class="ovs' + (off ? ' off' : '') + '"><button type="button" class="ovs-h" data-act="dcol" data-id="' + k + '" aria-expanded="' + !off + '" data-tip="' + H(t) + '" aria-label="' + H(t) + '">'
        + ic('chev', 13) + '<span class="ovs-t">' + H(l) + '</span>' + (cnt != null ? '<b class="ovs-c mono">' + cnt + '</b>' : '') + '</button>'
        + (off ? '' : '<div class="ovs-b">' + body + '</div>') + '</div>'
}
/* Правая колонка Overview (M12.10; M12.14a — чистый Overview): секция
   «Данные по безопасности». M12.24: edit-ветка убрана — во view и edit рендерится
   ОДИН дашборд: EDR + антивирус + SIEM + сканер уязвимостей, каждый с версией
   (edrVer / avVer / siemVer / scannerVer). Точки редактирования av/siem/scanner —
   переключатели вкладки формы «Сбор данных» (группа collect); здесь только просмотр.
   «Сбор данных» (источники) — отдельная панель ovCollect (read-only ключ-значение). */
function ovSide(a, c, o) {
    c = c || cardCtx(a);
    const szV = (k, vk) => a[k] === undefined || a[k] === null ? ovNd
        : a[k] ? chip(CH.ok, 'Обнаружен', 'check') + (a[vk] ? ' <span class="dim">·</span> <span class="mono">' + H(a[vk]) + '</span>' : '')
        : '<span class="dim">Не обнаружен</span>';
    return ovSec('sec', 'shield', 'Данные по безопасности', desc([
        row('EDR', (a.edr ? chip(CH.ok, 'Активен', 'check') : chip(CH.warn, 'Не покрыт', 'warn')) + (a.edrVer ? ' <span class="dim">·</span> <span class="mono">' + H(a.edrVer) + '</span>' : '')),
        row('Антивирус', szV('av', 'avVer')),
        row('SIEM', szV('siem', 'siemVer')),
        row('Сканер уязвимостей', szV('scanner', 'scannerVer'))
    ]))
}

/* ===== Панель «Сбор данных» Overview (M12.21 — read-only дашборд ключ-значение) =====
   Свёрнутая секция правой колонки «Общей информации»: сводка по источникам сбора узла
   (SSH / SNMP / Агент / Коллектор / Ручной ввод) строками «ключ — значение» — только
   просмотр, без таблицы и контролов. Профиль сбора, окно сканирования и «Параметры
   подключения» (conn.*) правятся на вкладке «Сбор данных» (colTab). */
function ovCollect(a) {
    const coln = COLN(a.col)
      , rows = [
            row('Активный сбор', chip((SRC[a.src] || SRC.manual).c, (SRC[a.src] || SRC.manual).l) + (colLast(a, 'manual') || a.invAt ? ' <span class="dim">·</span> <span class="mono">' + H(dt(a.invAt || a.seen)) + '</span>' : '')),
            row('SSH', a.conn && a.conn.p === 'ssh' ? chip(CH.info, 'Настроен') : '<span class="dim">Не настроен</span>'),
            row('SNMP', a.conn && a.conn.p === 'snmp' ? chip(CH.info, 'Настроен') : '<span class="dim">Не настроен</span>'),
            row('Агент', a.edr ? chip(CH.ok, 'Активен', 'check') : '<span class="dim">Не назначен</span>'),
            row('Коллектор', coln ? '<span class="mono">' + H(coln.n) + '</span>' : '<span class="dim">Не назначен</span>'),
            row('Вручную', a.src === 'manual' ? chip(CH.slate, 'Ручной ввод') : '<span class="dim">—</span>')
        ];
    return ovSec('collect', 'radar', 'Сбор данных', desc(rows), COL_SRC.filter(k => colOk(a, k)).length)
}

/* Вкладка «Общая информация» = Overview страницы устройства (M12.2; раскладка — M12.15):
   3 колонки — актив + ОС | системные настройки | сворачиваемые секции + сбор данных.
   M12.3: левая колонка — только поля группы info (без унаследованного unit и без
   role/hostOwn/strategic/suppEnd): состав задаёт DEVICE_FORM, вёрстка — схема (dCell).
   M12.10: группа info — 10 полей после M12.13 (lifecycle/loc/room/contract — в группе
   legacy, только форма правки); ovSide — 2 секции (средства безопасности, агент).
   M12.14b: плитки KPI (ovKpi) из тела вкладки убраны — они рендерятся над таб-баром
   карточки (pAsset) и над формой правки (pDevForm).
   M12.15: все секции обзора — сворачиваемые панели ovSec (ovBlock), ключи — k групп:
   info, os (лево), sys (центр), collect и sec/agent (право)
   M12.16: центр — sys + tech («Технические параметры»), право — секции ovSide
   (sec: EDR, агент, антивирус, SIEM, сканер уязвимостей) и collect.
   M12.18: просмотр = зеркало формы (только чтение): лево — info + os + rel («Связи и
   положение в модели КИИ» под «Операционной системой»), центр — sys + tech, право —
   ovSide («Средства безопасности») + ovCollect («Сбор данных» — построчная сводка) */
function ovTab(c) {
    const a = c.a
      , L = ovGroups(a, ['info', 'os', 'rel'])
      , M = ovGroups(a, ['sys', 'tech']);
    return '<div class="grid ovg"><div class="ovc">' + L.map(ovBlock).join('') + '</div><div class="ovc">' + M.map(ovBlock).join('') + '</div>'
        + '<div class="ovc">' + ovSide(a, c) + ovCollect(a) + '</div></div>'
}

/* Вкладка «Конфигурация»: до M15 — только .al (таблицы ушли: порты — на svc в M4,
   установленное ПО — на vuln в M5; профиль сбора (секция collect) по blueprint §4.2 — M15).
   Текст .al — M9: без упоминания портов и CVE (они на своих вкладках) */
function cfgTab(c) {
    return '<div class="al i">' + ic('gear', 16) + '<div><b>Конфигурация устройства</b>Здесь задаётся профиль сбора данных узла: протокол и учётная запись подключения, расписание опроса, источник данных и время последней инвентаризации. Достоверность данных определяется источником сбора.</div></div>';
}

/* ===== Вкладка «Сбор данных» (M12.14b; M12.25 — по прототипу «Общая информация») =====
   Прототип: renderCollectTab / renderCollectBody / panel / src-form / bindPage.
   Блок 1 — панель «Сбор данных» (не сворачивается): заголовок .sect-h — иконка radar,
   название, счётчик источников, справа иконочные кнопки B(): «Добавить источник»
   (collect-add, pri) и «Запустить сбор» (collect-run, gh, со счётчиком выбранных) →
   таблица 6 колонок «Источник · Что собирается · Последняя инвентаризация · Статус ·
   Окно сканирования · Действия» (tbl, класс fx — таблицы внутри карточки исключены из
   DS 4.10, M13); пусто → строка таблицы «Нет источников» (colspan=6), не empty().
   Блок 2 — CRUD источников в сессии (как NETS вкладки «Сети», M8.2): состав по
   умолчанию — из модели (colSourcesDefault: COL_SRC / colOk / colLast / s.src служб),
   сессионный массив — S.collectSources (localStorage не пишется), форма — S.collectForm
   (src-form), меню запуска — S.collectMenu (collect-menu, чекбоксы data-collect-src).
   События: collect-add / collect-edit / collect-del / collect-save / collect-run /
   collect-src / collect-cancel (js/views/events.js). Счётчика у вкладки нет. */
/* Что собирается источником по умолчанию (прототип getDefaultCollects) */
const COL_COLLECTS = {
    ssh: 'ОС, порты, ПО, конфигурация',
    snmp: 'Интерфейсы, ARP, маршруты',
    wmi: 'Windows-активы, службы, реестр, события',
    winrm: 'Windows-активы, службы, процессы (WinRM)',
    agent: 'Службы, процессы, EDR, инвентарь',
    collector: 'Агрегация данных от коллекторов',
    manual: '—'
};
/* Статусы источника: подпись и цвет чипа (CH — как у остальных чипов карточки) */
const COL_ST = {
    ok: {
        l: 'Активен',
        c: CH.ok
    },
    warn: {
        l: 'Предупреждение',
        c: CH.warn
    },
    bad: {
        l: 'Ошибка',
        c: CH.bad
    },
    off: {
        l: 'Отключён',
        c: CH.slate
    }
};
const colStChip = s => {
    const x = COL_ST[s] || COL_ST.off;
    return chip(x.c, x.l)
};
/* Окно сканирования источника: s.scanWindow, в модели окна нет → «—» */
const colWin = s => String((s || {}).scanWindow || '').trim() || '—';
/* Источники сбора по умолчанию — ТОЛЬКО из модели устройства (M12.25): ключи COL_SRC
   (SSH, SNMP, Агент, Коллектор, Ручной ввод), доступность colOk (conn.p / edr / col),
   последняя инвентаризация colLast (seen / invAt / a.src), «что собирается» —
   COL_COLLECTS, статус: доступен → ok, агент без EDR → warn, недоступен → off;
   окно сканирования в модели не хранится → «—» */
function colSourcesDefault(a, c) {
    c = c || cardCtx(a);
    return COL_SRC.map(k => {
        const x = SRC[k] || {
                l: k,
                c: C.dim
            }
          , on = colOk(a, k)
          , lt = colLast(a, k)
          , st = on ? 'ok' : k === 'agent' ? 'warn' : 'off';
        return {
            id: k,
            src: k,
            label: x.l,
            collects: COL_COLLECTS[k] || '—',
            lastInv: lt ? dt(lt) : '',
            status: st,
            scanWindow: '',
            count: c.sv.filter(s => s.src === k).length,
            auto: true
        }
    })
}
/* Источники сбора вкладки: сессионный массив S.collectSources, иначе — из модели */
const colSources = (a, c) => Array.isArray(S.collectSources) ? S.collectSources : colSourcesDefault(a, c);
/* Строка таблицы: источник (чип) · что собирается · последняя инвентаризация (mono) ·
   статус (чип) · окно сканирования (mono) · действия (play / edit / del) */
function colRow(s) {
    const x = SRC[s.src || s.id] || {
            c: C.dim
        }
      , lt = String(s.lastInv || '').trim()
      , cnt = s.count ? ' <span class="dim">·</span> <span class="mono">' + s.count + '</span> служб' : ''
      , src = s.src || s.id
      , acts = '<div class="att-a">'
        + B({
            act: 'collect-run',
            id: s.id,
            i: 'play',
            tip: src === 'manual' ? 'Ручной ввод — сбор не выполняется' : 'Запустить сбор: ' + s.label,
            v: 'gh',
            sz: 'sm',
            dis: src === 'manual'
        })
        + B({
            act: 'collect-edit',
            id: s.id,
            i: 'edit',
            tip: 'Изменить источник',
            v: 'gh',
            sz: 'sm'
        })
        + B({
            act: 'collect-del',
            id: s.id,
            i: 'trash',
            tip: 'Удалить источник',
            v: 'dgr',
            sz: 'sm'
        }) + '</div>';
    return tr(null, null, [chip(x.c || C.dim, s.label), H(s.collects || '—') + cnt, lt ? '<span class="mono">' + H(lt) + '</span>' : '<span class="dim">—</span>', colStChip(s.status), '<span class="mono">' + H(colWin(s)) + '</span>', acts])
}
/* Форма источника (прототип src-form): select id (SRC_LIST) + label / collects /
   scanWindow (input) + status (select COL_ST) + save / cancel. Поля без data-f —
   ввод в S.collectForm.v через data-fmsrc (js/views/events.js) */
function colSrcForm(f) {
    const v = (f && f.v) || {}
      , ids = SRC_LIST.slice();
    if (v.id && ids.indexOf(v.id) < 0)
        ids.unshift(v.id);
    const fld = (k, l, inp, w) => '<div class="src-fg' + (w ? ' src-fw' : '') + '"><label class="fl">' + H(l) + '</label>' + inp + '</div>';
    return '<div class="src-form">'
        + fld('id', 'Источник', '<select class="inp" data-fmsrc="id">' + ids.map(k => opt(k, k === 'manual' ? 'Ручной ввод' : srcLabel(k), v.id)).join('') + '</select>')
        + fld('label', 'Наименование', '<input class="inp" data-fmsrc="label" value="' + H(v.label || '') + '" placeholder="Наименование источника" autocomplete="off">')
        + fld('collects', 'Что собирается', '<input class="inp" data-fmsrc="collects" value="' + H(v.collects || '') + '" placeholder="Состав данных" autocomplete="off">', true)
        + fld('scanWindow', 'Окно сканирования', '<input class="inp mono" data-fmsrc="scanWindow" value="' + H(v.scanWindow || '') + '" placeholder="напр. 02:00–04:00" autocomplete="off">')
        + fld('status', 'Статус', '<select class="inp" data-fmsrc="status">' + Object.keys(COL_ST).map(k => opt(k, COL_ST[k].l, v.status || 'ok')).join('') + '</select>')
        + '<div class="src-fa">'
        + '<button type="button" class="ib pri sm" data-act="collect-save" data-tip="Сохранить источник" aria-label="Сохранить источник">' + ic('check', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-act="collect-cancel" data-tip="Отменить" aria-label="Отменить">' + ic('x', 15) + '</button>'
        + '</div></div>'
}
/* Меню запуска сбора (прототип btnCollect): чекбоксы источников (data-collect-src),
   «Запустить» (collect-run) / «Отмена» (collect-cancel); выбраны — S.collectMenu */
function colMenu(srcs) {
    const sel = S.collectMenu || {};
    return '<div class="collect-menu">'
        + '<div class="cm-h">Запустить сбор по источникам</div>'
        + (srcs.length
            ? srcs.map(s => '<label class="cm-i"><input type="checkbox" data-collect-src="' + H(s.id) + '"' + (sel[s.id] ? ' checked' : '') + '><span>' + H(s.label) + '</span></label>').join('')
            : '<div class="cm-e">Источников нет</div>')
        + '<div class="src-fa">'
        + '<button type="button" class="ib pri sm" data-act="collect-run" data-tip="Запустить сбор по выбранным" aria-label="Запустить сбор по выбранным">' + ic('play', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-act="collect-cancel" data-tip="Отменить" aria-label="Отменить">' + ic('x', 15) + '</button>'
        + '</div></div>'
}
/* Пустое состояние — строка таблицы «Нет источников» (colspan=6), не empty() */
const colTblEmpty = () => '<div class="tw"><table class="fx"><thead><tr>'
    + '<th style="width:168px"><span class="th">Источник</span></th><th><span class="th">Что собирается</span></th>'
    + '<th style="width:156px"><span class="th">Последняя инвентаризация</span></th><th style="width:136px"><span class="th">Статус</span></th>'
    + '<th style="width:148px"><span class="th">Окно сканирования</span></th><th style="width:104px"><span class="th"></span></th>'
    + '</tr></thead><tbody><tr><td colspan="6"><span class="dim">Нет источников</span></td></tr></tbody></table></div>';
function colTab(c) {
    const a = c.a
      , srcs = colSources(a, c)
      , nSel = srcs.filter(s => (S.collectMenu || {})[s.id]).length
      , head = '<div class="sect-h">' + ic('radar', 13) + '<span class="sect-t">Сбор данных</span><b class="sect-c mono">' + srcs.length + '</b>'
        + '<span class="sect-a">'
        + '<button type="button" class="ib pri sm" data-act="collect-add" data-tip="Добавить источник" aria-label="Добавить источник">' + ic('plus', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-act="collect-run"' + (nSel ? ' data-val="' + nSel + '"' : '') + ' data-tip="' + H(nSel ? 'Запустить сбор по выбранным: ' + nSel : 'Запустить сбор') + '" aria-label="Запустить сбор">' + ic('play', 15) + (nSel ? '<em class="nb">' + nSel + '</em>' : '') + '</button>'
        + '</span></div>'
      , rows = srcs.map(colRow)
      , tblHTML = rows.length
        ? tbl([{ l: 'Источник', w: 168 }, { l: 'Что собирается' }, { l: 'Последняя инвентаризация', w: 156 }, { l: 'Статус', w: 136 }, { l: 'Окно сканирования', w: 148 }, { l: '', w: 104 }], rows, 'fx')
        : colTblEmpty();
    return head + (S.collectForm ? colSrcForm(S.collectForm) : '') + (S.collectMenu ? colMenu(srcs) : '') + tblHTML
}

/* Ключ сегмента для фильтра вкладки «Сети» (M8.3): id справочника SEGMENTS, иначе пусто */
function netSegId(x) {
    const s = segOf(x && x.seg);
    return (x && x.sid) || (s ? s.id : '') || ''
}

/* Вкладка «Сети» (blueprint §4.3; M8 — для всех подтипов, M8.1 — все сети узла,
   M8.2 — таблица сетей устройства + управление реестром NETS в сессии,
   M8.3 — поиск и фильтры, объединённая колонка «Сетевое оборудование», счётчик хостов,
   M8.4 — фильтры как в реестре активов: поиск .fb (#tlq) + полоса тегов .tags,
   «Сетевое оборудование» в две строки: наименование сверху, IP снизу):
   .net-f → иконочные кнопки с подсказками: «Создать сеть» (net-add),
   «Привязать сеть из реестра» (net-link), «Добавить фильтр» (tl-filter-open) →
   поиск tlSearch(cfg, …, true) + полоса тегов tlTags(cfg): поля фильтра «Сегмент» (netSegId)
   и «Зона» (netZone); состояние — S.tl.netcard (tlState/tlFilt, как у реестров) →
   таблица сетей устройства (Сеть · Сегмент · Зона · VLAN · Сетевое оборудование · Хостов ·
   Действия) по c.nets (devNets(a)), без заголовка секции, класс fx (фиксированные ширины
   колонок, остаток — колонке действий); пусто → empty('Сеть не указана'),
   фильтр без совпадений → empty('Ничего не найдено').
   Ячейка «Сеть»: ссылка на карточку сети + CIDR второй строкой.
   «Сетевое оборудование» (netDevsOf): 0 → «—», 1 → наименование + IP второй строкой,
   2+ → .cntb → панель #rel (RELK.dev); «Хостов» (hOfNet) — relVal (DS 4.8).
   Действия строки: правка записи реестра (net-edit), отвязка от устройства (nt-unlink,
   запись реестра сохраняется), удаление из реестра (net-del; недоступно, если сеть указана
   у устройств — hOfNet). Отвязка доступна только для явно привязанных сетей (a.net / a.nets).
   Реестр NETS меняется только в сессии (localStorage не пишется).
   Счётчик вкладки net = c.nets.length (CNT, js/views/assets.js), 0 → скрыт.
   Подсказка .al (M9) — над панелью кнопок во всех состояниях вкладки (hint). */
function netTab(c) {
    const a = c.a
      , nets = c.nets || []
      , free = NETS.filter(x => !nets.some(y => y.id === x.id));
    /* bar(withFlt, n) — панель кнопок вкладки: создать / привязать / добавить фильтр (со счётчиком) */
    const bar = (withFlt, n) => '<div class="net-f">'
        + B({
            act: 'net-add',
            i: 'plus',
            tip: 'Создать сеть',
            v: 'gh',
            sz: 'sm'
        })
        + (free.length ? B({
            act: 'net-link',
            i: 'link',
            tip: 'Привязать сеть из реестра',
            v: 'gh',
            sz: 'sm'
        }) : '')
        + (withFlt ? B({
            act: 'tl-filter-open',
            list: 'netcard',
            i: 'filter',
            tip: 'Добавить фильтр',
            v: 'gh',
            sz: 'sm',
            cnt: n
        }) : '')
        + '</div>';
    /* .al-подсказка вкладки (M9, blueprint §4.3): что показано и что меняется на месте */
    const hint = '<div class="al i">' + ic('net', 16) + '<div><b>Сеть узла</b>Показаны сети, в которых зарегистрирован узел: сегмент, зона, VLAN, сетевое оборудование и число хостов. Привязка меняется здесь же; изменения реестра действуют до перезагрузки.</div></div>';
    if (!nets.length)
        return hint + bar(false) + empty('Сеть не указана', 'Привяжите сеть из реестра или создайте новую запись — изменения реестра действуют до перезагрузки');
    /* Фильтры вкладки (M8.4) — те же поля-теги, что в реестре активов: «Сегмент» и «Зона»;
       значения берутся только по сетям этого устройства */
    const fields = [{
        k: 'seg',
        l: 'Сегмент',
        vals: () => uniq(nets.map(netSegId).filter(Boolean)).map(k => [k, segLabel(k)]),
        pred: (x, v) => netSegId(x) === v
    }, {
        k: 'z',
        l: 'Зона',
        vals: () => uniq(nets.map(x => netZone(x).id).filter(Boolean)).map(k => [k, ZONES[k] ? ZONES[k].s : k]),
        pred: (x, v) => netZone(x).id === v
    }]
      , cfg = {
            id: 'netcard',
            ph: 'Поиск: сеть, CIDR, VLAN…',
            fields: fields
        };
    TLC.netcard = cfg;
    const st = tlState('netcard')
      , qpred = (x, q) => [x.n, x.cidr, 'vlan ' + x.vlan, segLabel(x.seg), netZone(x).l].join(' ').toLowerCase().indexOf(q) > -1
      , shown = tlFilt('netcard', nets, fields, qpred);
    const fb = tlSearch(cfg, shown.length, nets.length, true) + tlTags(cfg);
    if (!shown.length)
        return hint + bar(true, st.tags.length) + fb + empty('Ничего не найдено', 'Измените запрос поиска или сбросьте фильтры');
    /* Строка таблицы: сеть (ссылка + CIDR) · сегмент · зона (чип) · VLAN ·
       сетевое оборудование (наименование + IP) · хостов · действия строки */
    const netRows = shown.map(x => {
        const nd = netDevsOf(x)
          , prim = a.net === x.id
          , linked = prim || (Array.isArray(a.nets) && a.nets.indexOf(x.id) > -1)
          , used = hOfNet(x.id).length
          , devCell = !nd.length ? '<span class="dim">—</span>' : nd.length === 1 ? '<div class="lf">' + LK('dev', nd[0].id, nd[0].n, null, true) + '<span class="ts mono">' + H(nd[0].ip || '') + '</span></div>' : relVal('dev', nd.map(y => y.id))
          , acts = B({
                act: 'net-edit',
                id: x.id,
                i: 'edit',
                tip: 'Изменить запись реестра · затронет устройств: ' + used,
                v: 'gh',
                sz: 'sm'
            }) + B({
                act: 'nt-unlink',
                id: x.id,
                i: 'minus',
                tip: linked ? 'Отвязать сеть от устройства (запись реестра сохраняется)' : 'Сеть определена по интерфейсу или шлюзу — отвязка недоступна',
                v: 'gh',
                sz: 'sm',
                dis: !linked
            }) + B({
                act: 'net-del',
                id: x.id,
                i: 'trash',
                tip: used ? 'Сеть указана у устройств (' + used + ') — удаление из реестра недоступно' : 'Удалить сеть из реестра сессии',
                v: 'dgr',
                sz: 'sm',
                dis: used > 0
            });
        return tr('open-net', x.id, ['<div class="lf">' + LK('net', x.id, x.n, null, true) + '<span class="ts mono">' + H(x.cidr) + '</span></div>', H(segLabel(x.seg)), zoneChip(x), '<span class="mono">' + x.vlan + '</span>', devCell, relVal('asset', hOfNet(x.id).map(y => y.id)), '<div class="att-a">' + acts + '</div>'])
    }
    );
    const netSect = tbl([{
        l: 'Сеть',
        w: 212
    }, {
        l: 'Сегмент',
        w: 92
    }, {
        l: 'Зона',
        w: 108
    }, {
        l: 'VLAN',
        w: 56
    }, {
        l: 'Сетевое оборудование',
        w: 248
    }, {
        l: 'Хостов',
        w: 132
    }, {
        l: ''
    }], netRows, 'fx');
    return hint + bar(true, st.tags.length) + fb + netSect;
}

/* Вкладка «Службы и порты»: сетевые порты сверху, службы ОС ниже (blueprint §4.4) */
function svcTab(c) {
    const sv = c.sv
      , keys = c.keys
      , ports = c.ports;
    /* Протокол в данных не хранится (blueprint, Приложение Б1) — как в as-is, зашит TCP */
    return '<div class="sect">Сетевые порты</div>' + (keys.length ? tbl([{
        l: 'Порт',
        w: 84
    }, {
        l: 'Протокол',
        w: 88
    }, {
        l: 'Предоставляется службой'
    }, {
        l: 'Бинарник'
    }, {
        l: 'Достоверность',
        w: 136
    }], keys.map(p => {
        const s = ports[p][0];
        return tr('open-svc', s.id, ['<span class="pill">' + p + '</span>', '<span class="mono">TCP</span>', LK('svc', s.id, s.n), '<span class="mono trunc">' + H(s.bin.split('/').pop().split('\\').pop()) + '</span>', chip(s.conf === 'confirmed' ? C.ok : C.warn, s.conf === 'confirmed' ? 'Подтверждено' : 'По баннеру')])
    }
    )) : empty('Открытых портов нет')) + '<div class="sect">Службы ОС</div>' + (sv.length ? tbl([{
        l: 'Risk',
        w: 52
    }, {
        l: 'Служба'
    }, {
        l: 'Состояние',
        w: 104
    }, {
        l: 'Автозапуск',
        w: 108
    }, {
        l: 'УЗ',
        w: 130
    }, {
        l: 'Наруш.',
        w: 76
    }, {
        l: '',
        w: 40
    }], sv.slice().sort( (x, y) => y.risk - x.risk).map(s => {
        const hh = s.hits.filter(z => !z.acc && !z.exc);
        return tr('open-svc', s.id, [ring(s.risk, 32), '<div class="tn mono">' + H(s.n) + '</div><div class="ts">' + H(s.d) + '</div>', chip((ST[s.st] || {}).c || C.dim, (ST[s.st] || {}).l || s.st || '—'), chip((AU[s.au] || {}).c || C.dim, (AU[s.au] || {}).l || s.au || '—'), '<span class="mono" style="font-size:11.5px">' + H(s.ac) + '</span>', hh.length ? chip((SEV[hh[0].sev] || {}).c || C.dim, String(hh.length)) : '<span class="dim">0</span>', B({
            act: 'open-svc',
            id: s.id,
            i: 'eye',
            tip: 'Открыть карточку службы',
            v: 'gh',
            sz: 'sm'
        })])
    }
    )) : empty('Службы не обнаружены', 'Запустите сбор данных узла'));
}

/* Вкладка «Уязвимости и ПО»: .al → «Уязвимости (CVE)» → «Установленное ПО» (blueprint §4.5) */
function vulnTab(c) {
    const vuln = c.vuln
      , crit = c.crit
      , sw = c.sw;
    return '<div class="al ' + (crit.length ? 'd' : 'i') + '">' + ic('bug', 16) + '<div><b>Уязвимость привязана к версии ПО, а не к открытому порту</b>CVE сопоставляется с установленным пакетом конкретной версии: одна и та же служба может быть уязвима в одной версии и безопасна в другой. Критических (CVSS ≥ 9.0): ' + crit.length + ' из ' + vuln.length + '.</div></div>' + '<div class="sect">Уязвимости (CVE)</div>' + (vuln.length ? tbl([{
        l: 'Уязвимость',
        w: 174
    }, {
        l: 'CVSS',
        w: 74
    }, {
        l: 'EPSS',
        w: 74
    }, {
        l: 'Пакет'
    }, {
        l: 'Версия',
        w: 120
    }, {
        l: 'Служба'
    }], vuln.slice().sort( (x, y) => y.cvss - x.cvss).map(w => {
        const s = S.svc.find(z => z.sw === w.id);
        return tr(s ? 'open-svc' : '', s ? s.id : '', [LK('cve', w.cve, w.cve), '<b class="mono" style="color:' + (w.cvss >= 9 ? C.bad : w.cvss >= 7 ? C.orange : C.yellow) + '">' + Number(w.cvss).toFixed(1) + '</b>', '<span class="mono">' + Number(w.epss).toFixed(2) + '</span>', '<span class="mono">' + H(w.n) + '</span>', '<span class="mono">' + H(w.v) + '</span>', s ? LK('svc', s.id, s.n) : '<span class="dim">не запущено</span>'])
    }
    )) : empty('Уязвимостей не найдено', 'Для установленного ПО CVE не сопоставлены')) + '<div class="sect">Установленное ПО</div>' + (sw.length ? tbl([{
        l: 'Пакет'
    }, {
        l: 'Версия',
        w: 110
    }, {
        l: 'Издатель',
        w: 140
    }, {
        l: 'CVE',
        w: 170
    }, {
        l: 'CVSS',
        w: 70
    }, {
        l: 'Служба'
    }], sw.map(w => {
        const s = S.svc.find(z => z.sw === w.id);
        return tr(s ? 'open-svc' : '', s ? s.id : '', ['<span class="mono">' + H(w.n) + '</span>', '<span class="mono">' + H(w.v) + '</span>', H(w.vd), w.cve ? LK('cve', w.cve, w.cve) : '<span class="dim">—</span>', '<span class="mono">' + (w.cvss || '—') + '</span>', s ? LK('svc', s.id, s.n) : '<span class="dim">не запущено</span>'])
    }
    )) : empty('ПО не сопоставлено'));
}

/* Вкладка «Аудит соответствия»: параметр назван x — внутри CMPS.map используется имя c */
function audTab(x) {
    const chk = x.chk
      , f = x.f;
    const agg = CMPS.map(c => {
        const all = chk.filter(z => z.cmp === c.id)
          , bad = all.filter(z => z.res === 'fail').length;
        return {
            c: c,
            t: all.length,
            bad: bad
        }
    }
    ).filter(x => x.t);
    return (agg.length ? agg.map(x => '<div class="rule ' + (x.bad ? 'hit' : 'ok') + '"><div class="rh"><span style="color:' + (x.bad ? C.bad : C.ok) + '">' + ic(x.bad ? 'xc' : 'check', 15) + '</span><b>' + H(x.c.n) + '</b><span class="mono" style="font-size:11px;color:var(--link)">' + x.c.id + '</span><div class="sp"></div>' + chip(x.bad ? C.bad : C.ok, x.bad ? x.bad + ' наруш.' : 'OK') + '</div><div style="font-size:11px;color:var(--label)">' + H(x.c.norm) + ' · проверено объектов: ' + x.t + '</div></div>').join('') : empty('Проверки не применимы')) + '<div class="sect">Нарушения по устройству</div>' + findList(f)
}

/* Вкладка «Связи» (blueprint §4.7): .al → связи → модель КИИ → обоснование категории →
   3 плитки KPI (M9: kpiGrid(3), значения из cardCtx — c.kpi.bp / c.kpi.ok / c.kpi.is) */
function relTab(c) {
    const a = c.a
      , sw = c.sw
      , vuln = c.vuln
      , f = c.f
      , sv = c.sv
      , n = c.n
      , d = c.d;
    const b = BP(a.bp)
      , o = OK(a.ok)
      , i = IS(a.is);
    const dup = c.dup;
    return '<div class="al i">' + ic('link', 16) + '<div><b>Связи устройства</b>Модель КИИ (БП → ОКИИ → ИС), сеть и сетевое оборудование, установленное ПО, службы и нарушения узла. Связь с несколькими значениями раскрывается счётчиком в список с поиском.</div></div>' + desc(dRefRows(a).concat([row('Установленное ПО', relVal('sw', sw.map(w => w.id))), row('Уязвимости', relVal('cve', uniq(vuln.map(w => w.cve)))), row('Службы ОС', relVal('svc', sv.map(s => s.id))), row('Нарушения', relVal('fnd', f.map(x => x.id))), row('Дубликаты в реестре', dup.length ? '<span class="lk" data-act="tab" data-id="dup" role="link" tabindex="0">Совпадения: ' + dup.length + '</span>' : '<span class="dim">—</span>', dup.length ? 'совпадения по имени узла, адресам или инвентарному номеру' : '')])) + '<div class="sect">Положение в модели КИИ</div><div class="tree">' + '<div class="tn2">' + LK('bp', b.id, b.n, b.o) + '</div><div class="tn2" style="padding-left:18px"><u></u>' + LK('ok', o.id, o.n, 'КЗ ' + o.cat) + '</div><div class="tn2" style="padding-left:36px"><u></u>' + LK('is', i.id, i.n, i.d) + '</div><div class="tn2" style="padding-left:54px"><u></u><span class="mono" style="color:var(--txt)">' + H(a.host) + '</span>' + chip(C.ind, 'текущий узел') + '</div>' + (n ? '<div class="tn2" style="padding-left:72px"><u></u>' + LK('net', n.id, n.n, n.cidr) + '</div>' : '') + (d ? '<div class="tn2" style="padding-left:90px"><u></u>' + LK('dev', d.id, d.n, d.role) + '</div>' : '') + '</div>' + '<div class="sect">Обоснование категории значимости</div><div class="al ' + (o.cat === '1' ? 'd' : 'w') + '">' + ic('shield', 16) + '<div><b>' + H(o.n) + ' · категория ' + o.cat + '</b>' + H(o.j) + '</div></div>' + kpiGrid(3, [['Нарушений в БП', c.kpi.bp, CH.pur, 'открытых в бизнес-процессе'], ['Нарушений в ОКИИ', c.kpi.ok, CH.ind, 'открытых в объектах КИИ'], ['Устройств в ИС', c.kpi.is, CH.info, 'хостов информационной системы']])
}

/* Подписи основания совпадения (kind из dFindDuplicates, js/schema/validators.js) */
const DUPK = {
    host: 'Имя узла',
    fqdn: 'FQDN',
    ip: 'IP-адрес',
    invno: 'Инвентарный номер',
    mac: 'MAC-адрес'
};
/* Вкладка «Дубликаты» (blueprint §4.8): .al w → «Совпадения» → таблица групп совпадений.
   Колонка «Записи» — по DS 4.8: 0 → «—», 1 → ссылка LK('asset'), 2+ → счётчик .cntb (панель #rel).
   Кнопки «объединить» нет: DeviceRepo.merge / ignore отсутствуют (blueprint, Приложение Б3).
   Текст .al w — M9: основание совпадения и переход к записям (ссылка / счётчик). */
function dupTab(c) {
    const dup = c.dup;
    if (!dup.length)
        return empty('Дубликатов не найдено', 'Совпадений по имени узла, адресам и инвентарному номеру нет');
    return '<div class="al w">' + ic('copy', 16) + '<div><b>Возможен дубль в реестре</b>Записи совпадают по имени узла, адресам или инвентарному номеру — проверьте основание совпадения и перейдите к записям: ссылка открывает карточку, счётчик — список. Автоматическое объединение записей не поддерживается.</div></div>' + '<div class="sect">Совпадения</div>' + tbl([{
        l: 'Основание',
        w: 150
    }, {
        l: 'Значение'
    }, {
        l: 'Записи',
        w: 170
    }], dup.map(x => tr(x.ids.length === 1 ? 'open-asset' : '', x.ids.length === 1 ? x.ids[0] : '', [DUPK[x.kind] || x.kind, '<span class="mono">' + H(x.v) + '</span>', relVal('asset', x.ids)])))
}

/* Вкладка «Атрибуты» (blueprint §4.9; M7.2 — образец runZero Attributes):
   слева группы по источнику с количеством (S.atg — фильтр сессии, по умолчанию 'ALL'),
   справа плотная таблица «Ключ — Значение — Источник — действия» (js/views/card.js: kvRows,
   a.attrs = [{k, v, s}], источник из ATTR_SRC).
   Правка/удаление адресуются каноническим data-i (индекс в kvRows(a)); фильтр и сортировка
   по ключу применяются только на выводе. Копирование (M7.3) — одна кнопка cp-kv с val='kv'
   (ключ и значение сразу, «key: value»; пустое значение → «key»). Строки источника 'manual'
   правятся (at-ed) и удаляются (ed-kv-del, иконка trash, класс dgr), внешние
   (ssh/snmp/agent/collector/scanner) — только копируются.
   Полностью пустой a.attrs → empty() + «Добавить»; пустой отфильтрованный список →
   empty() только в правой колонке, группы слева остаются. */
function attrsView(a) {
    const rows = kvRows(a)
      , n = rows.length;
    if (!n)
        return {
            n: 0,
            g: 'ALL',
            ed: null,
            groups: '',
            body: ''
        };
    const g = S.atg === 'ALL' || ATTR_SRC[S.atg] ? S.atg : 'ALL'
      , cnt = s => rows.filter(x => x.s === s).length
      , list = rows.map( (x, j) => ({
            x: x,
            j: j
        })).filter(o => g === 'ALL' || o.x.s === g).sort( (p, q) => p.x.k.localeCompare(q.x.k, 'ru'))
      , ed = S.ate != null && rows[S.ate] && (g === 'ALL' || rows[S.ate].s === g) ? +S.ate : null
      , gb = (k, l, c) => '<button type="button" class="att-gb' + (g === k ? ' on' : '') + '" data-act="atg" data-id="' + k + '" role="tab" aria-selected="' + (g === k) + '"><span>' + H(l) + '</span><b class="mono">' + c + '</b></button>'
      , groups = gb('ALL', 'Все', n) + Object.keys(ATTR_SRC).filter(k => cnt(k) || k === g).map(k => gb(k, ATTR_SRC[k].l, cnt(k))).join('')
      , opts = s => Object.keys(ATTR_SRC).map(k => opt(k, ATTR_SRC[k].l, s)).join('')
      , acts = o => B({
            act: 'cp-kv',
            id: o.j,
            val: 'kv',
            i: 'copy',
            tip: 'Скопировать ключ и значение',
            v: 'gh',
            sz: 'sm'
        }) + (o.x.s === 'manual' ? B({
            act: 'at-ed',
            id: o.j,
            i: 'edit',
            tip: 'Изменить атрибут',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'ed-kv-del',
            id: o.j,
            i: 'trash',
            tip: 'Удалить атрибут',
            v: 'dgr',
            sz: 'sm'
        }) : '')
      , add = '<div class="att-f"><button type="button" class="mv-add" data-act="ed-kv-add">' + ic('plus', 12) + '<span>Добавить</span></button></div>'
      , table = tbl([{
            l: 'Ключ'
        }, {
            l: 'Значение'
        }, {
            l: 'Источник',
            w: 116
        }, {
            l: '',
            w: 132
        }], list.map(o => tr('', '', ed === o.j ? ['<input class="inp att-inp" data-kv="attrs" data-i="' + o.j + '" data-kvf="k" value="' + H(o.x.k) + '" placeholder="Ключ" aria-label="Атрибут: ключ" autocomplete="off">', '<input class="inp att-inp" data-kv="attrs" data-i="' + o.j + '" data-kvf="v" value="' + H(o.x.v) + '" placeholder="Значение" aria-label="Атрибут: значение" autocomplete="off">', '<select class="inp att-sel" data-kvsrc="attrs" data-i="' + o.j + '" aria-label="Атрибут: источник">' + opts(o.x.s) + '</select>', '<div class="att-a">' + B({
            act: 'at-ed',
            id: o.j,
            i: 'check',
            tip: 'Готово',
            v: 'gh',
            sz: 'sm'
        }) + B({
            act: 'ed-kv-del',
            id: o.j,
            i: 'trash',
            tip: 'Удалить атрибут',
            v: 'dgr',
            sz: 'sm'
        }) + '</div>'] : ['<span class="mono">' + H(o.x.k) + '</span>', o.x.v ? '<span class="mono">' + H(o.x.v) + '</span>' : '<span class="dim">—</span>', '<span class="att-s">' + H(ATTR_SRC[o.x.s].l) + '</span>', '<div class="att-a">' + acts(o) + '</div>'], null, 'data-i="' + o.j + '"')))
      , body = add + (list.length ? table : empty('Атрибутов источника нет', 'В источнике «' + ATTR_SRC[g].l + '» записей нет — выберите другую группу'));
    return {
        n: n,
        g: g,
        ed: ed,
        groups: groups,
        body: body
    }
}
/* Перерисовка вкладки attrs без полного main(): all — пересобрать и группы
   (счётчики изменились), иначе только правая колонка и .on у групп.
   false — вкладка в DOM не отрисована или строк не осталось → вызывающий делает main(). */
function attrsRedraw(all) {
    const a = A(S.pid)
      , r = document.getElementById('attR');
    if (!a || !r)
        return false;
    const v = attrsView(a);
    if (!v.n)
        return false;
    const b = document.getElementById('attG');
    if (b) {
        if (all)
            b.innerHTML = v.groups;
        else
            b.querySelectorAll('.att-gb').forEach(x => {
                const on = x.dataset.id === v.g;
                x.classList.toggle('on', on);
                x.setAttribute('aria-selected', on)
            }
            )
    }
    r.innerHTML = v.body;
    S.atg = v.g;
    S.ate = v.ed;
    return true
}
function attrsTab(c) {
    const a = c.a
      , v = attrsView(a);
    if (!v.n)
        return empty('Атрибутов нет', 'Добавьте пару: например, «Договор» — «№ 42-2026»') + '<div class="att-f"><button type="button" class="mv-add" data-act="ed-kv-add">' + ic('plus', 12) + '<span>Добавить</span></button></div>';
    return '<div class="sect">Атрибуты</div><div class="att"><div class="att-g" id="attG" role="tablist" aria-label="Источники атрибутов">' + v.groups + '</div><div class="att-b" id="attR">' + v.body + '</div></div>'
}

/* Диспетчер тела вкладки: c — контекст карточки (cardCtx), необязателен.
   Все 10 вкладок DEVICE_TABS (M12.14b: + collect «Сбор данных») имеют явные ветки;
   допустимость tab проверяет pAsset()
   (js/views/assets.js: const tab = T.some(x => x.k === S.tab) ? S.tab : 'ov'),
   поэтому fallback на relTab не нужен (M8). */
function cardTabs(T, tab, a, c) {
    const x = c || cardCtx(a);
    if (tab === 'ov')
        return ovTab(x);
    if (tab === 'cfg')
        return cfgTab(x);
    if (tab === 'collect')
        return colTab(x);
    if (tab === 'net')
        return netTab(x);
    if (tab === 'svc')
        return svcTab(x);
    if (tab === 'vuln')
        return vulnTab(x);
    if (tab === 'aud')
        return audTab(x);
    if (tab === 'rel')
        return relTab(x);
    if (tab === 'dup')
        return dupTab(x);
    if (tab === 'attrs')
        return attrsTab(x);
    return ''
}
