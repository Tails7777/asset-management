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
   узел сбора (col). Ручного ввода среди источников сбора нет (M12.25) — он остаётся
   только значением источника для полей/атрибутов (SRC.manual) */
const COL_SRC = ['ssh', 'snmp', 'agent', 'collector'];
function colAvail(a, k) {
    return k === 'agent' ? (a.edr ? chip(CH.ok, 'Активен', 'check') : chip(CH.warn, 'Не покрыт', 'warn'))
        : k === 'collector' ? (COLN(a.col) ? '<span class="mono">' + H(COLN(a.col).n) + '</span>' : '<span class="dim">Не назначен</span>')
        : (a.conn && a.conn.p === k ? chip(CH.info, 'Настроен') : '<span class="dim">Не настроен</span>')
}
/* Доступность источника флагом (M12.19): плитка и панель обзора */
function colOk(a, k) {
    return k === 'agent' ? !!a.edr : k === 'collector' ? !!COLN(a.col) : !!(a.conn && a.conn.p === k)
}
/* Последний сбор по источнику (M12.14b): агент — последний ответ (seen), иначе — последняя
   инвентаризация, если узел собирался этим источником (src / invAt) */
const colLast = (a, k) => k === 'agent' ? a.seen : (a.src === k ? (a.invAt || a.seen) : '');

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
      , n = colSources(a, c).length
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

/* ===== Панель «Источники сбора данных» Overview (M12.21; M12.25 — из colSources) =====
   Свёрнутая секция правой колонки «Общей информации»: сводка по узлу + список ВСЕХ
   источников вкладки «Сбор данных» (colSources(a, c)) — наименование · хост:порт ·
   пользователь · статус-чип · последний запуск; только просмотр, без таблицы и
   контролов. Профиль сбора и подключение (conn.*) правятся на вкладке «Сбор данных». */
/* SSH-хост узла (M12.25): из SSH-источника вкладки «Сбор данных» (conn.host), иначе —
   профиль подключения модели (a.conn.host / a.ip) → mono; пусто → «—» */
function sshHost(a, srcs) {
    const s = (srcs || []).filter(x => (x.src || x.id) === 'ssh')[0]
      , h = (s && s.conn && String(s.conn.host || '').trim()) || String((a.conn && a.conn.host) || a.ip || '').trim();
    return h ? '<span class="mono">' + H(h) + '</span>' : ovNo
}
/* Активность узла (M12.25): последний запуск сбора — максимум lastInv по источникам
   вкладки «Сбор данных», иначе invAt / seen узла; chip — статус активности */
function colAct(a, srcs) {
    let t = a.invAt || a.seen || ''
      , best = '';
    (srcs || []).forEach(s => {
        const v = String(s.lastInv || '').trim();
        if (v && v > best)
            best = v
    }
    );
    if (best)
        t = best;
    const live = (srcs || []).some(s => s.status === 'ok');
    return {
        t: t,
        chip: live ? chip(CH.ok, 'Активен', 'check') : chip(CH.slate, 'Нет данных')
    }
}
function ovCollect(a, c) {
    c = c || cardCtx(a);
    const srcs = colSources(a, c)
      , act = colAct(a, srcs)
      , rows = [
            row('Активный сбор', chip((SRC[a.src] || SRC.manual).c, (SRC[a.src] || SRC.manual).l) + (act && act.t ? ' <span class="dim">·</span> <span class="mono">' + H(dt(act.t)) + '</span>' : '')),
            row('SSH-хост', sshHost(a, srcs)),
            row('Активность', act.t ? '<span class="mono">' + H(dt(act.t)) + '</span> <span class="dim">·</span> ' + act.chip : ovNd)
        ]
      , list = srcs.length
        ? srcs.map(s => {
            const x = SRC[s.src || s.id] || {
                    l: s.label || s.src || s.id
                }
              , cn = s.conn || {}
              , h = String(cn.host || '').trim()
              , po = String(cn.port == null ? '' : cn.port).trim()
              , us = String(cn.user || '').trim()
              , st = s.status === 'ok' ? chip(CH.ok, 'Активен', 'check') : s.status === 'warn' ? chip(CH.warn, 'Предупреждение', 'warn') : chip(CH.slate, 'Отключён');
            return row(H(s.label || x.l), (h ? '<span class="mono">' + H(h) + '</span>' : '')
                + (po ? '<span class="dim">:</span><span class="mono">' + H(po) + '</span>' : '')
                + (us ? '<span class="dim"> · </span><span class="mono">' + H(us) + '</span>' : '')
                + (h || po || us ? ' <span class="dim">·</span> ' : '') + st
                + (s.lastInv ? ' <span class="dim">·</span> <span class="mono">' + H(String(s.lastInv)) + '</span>' : ''))
        }).join('')
        : row('Источники', '<span class="dim">не добавлены</span>');
    return ovSec('collect', 'radar', 'Источники сбора данных', desc(rows) + '<div class="ovl">' + list + '</div>', srcs.length)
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
        + '<div class="ovc">' + ovSide(a, c) + ovCollect(a, c) + '</div></div>'
}

/* Вкладка «Конфигурация»: до M15 — только .al (таблицы ушли: порты — на svc в M4,
   установленное ПО — на vuln в M5; профиль сбора (секция collect) по blueprint §4.2 — M15).
   Текст .al — M9: без упоминания портов и CVE (они на своих вкладках) */
function cfgTab(c) {
    return '<div class="al i">' + ic('gear', 16) + '<div><b>Конфигурация устройства</b>Здесь задаётся профиль сбора данных узла: протокол и учётная запись подключения, расписание опроса, источник данных и время последней инвентаризации. Достоверность данных определяется источником сбора.</div></div>';
}

/* ===== Вкладка «Сбор данных» (M12.14b; M12.25 — по прототипу «Общая информация») =====
   Прототип: renderCollectTab / renderCollectBody / renderProtoPicker / renderConnModal /
   renderScheduleEditor / formatSchedule / bindPage.
   Блок 1 — таблица источников с чекбоксами: колонки «☑ · Источник · Хост · Порт ·
   пользователь · Описание · Расписание · Последний запуск · Статус · Действия»
   (tbl, класс fx — таблицы внутри
   карточки исключены из DS 4.10, M13); чекбокс «Выбрать все» в заголовке
   (collect-src-all) и чекбоксы строк (data-src-id, collect-src); пусто → строка
   «Нет источников» (colspan=9). Тулбар .collect-toolbar: «Добавить источник»
   (collect-add) + «Запустить сбор (N)» (collect-run) + счётчик источников.
   Блок 2 — карточки протоколов (.proto-grid / .proto-card, data-proto):
   10 протоколов CONN_PROTOCOLS; один протокол можно добавлять несколько раз (разные
   хосты/роли) — карточки не скрываются; клик — модалка настройки подключения.
   Блок 3 — inline-расписание: клик по ячейке (sched-edit) → строка tr.sched-row под
   таблицей (полная ширина: select типа SCHED_TYPES + значение + sched-save/sched-cancel);
   просмотр — formatSchedule («каждые 15 мин» / «ежедневно 02:00» / «Понедельник 04:00» /
   «cron: 0 2 * * *»).
   Хост в модалке подключения — выпадающий список IP устройства (colIps) + «Другой адрес…»
   (d.hostSel = '__other__'); введённый вручную хост при сохранении дописывается в a.ips.
   Состояние сессии (localStorage не пишется): S.collectSources (null → из модели,
   colSourcesDefault: COL_SRC / colOk / colLast), S.selectedSources, S.editingSchedule,
   S.connModal, S.protoPicker. Модалка подключения — colConnModal / colProtoPicker
   (вставляется в #lay через colModalHTML, см. js/views/events.js → layers()).
   События: collect-add / collect-edit / collect-del / collect-run / collect-src /
   collect-src-all / sched-edit / sched-save / sched-cancel / conn-save / conn-cancel /
   conn-field / proto-pick / proto-cancel (js/views/events.js). Счётчик вкладки
   (CNT.collect) = число строк таблицы источников. */
/* Что собирается источником по умолчанию (прототип getDefaultCollects) */
const COL_COLLECTS = {
    ssh: 'ОС, порты, ПО, конфигурация',
    snmp: 'Интерфейсы, ARP, маршруты',
    snmpv3: 'Интерфейсы, ARP, маршруты (SNMPv3)',
    wmi: 'Windows-активы, службы, реестр, события',
    winrm: 'Windows-активы, службы, процессы (WinRM)',
    agent: 'Службы, процессы, EDR, инвентарь',
    ipmi: 'BMC, температура, вентиляторы, питание',
    redfish: 'BMC, прошивки, конфигурация сервера',
    vmware: 'Виртуальные машины, хосты, хранилища',
    ad: 'Компьютеры домена, пользователи, группы',
    collector: 'Агрегация данных от коллекторов'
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
/* Расписание по умолчанию (прототип defaultSchedule) */
const colSchedDef = () => ({
    type: 'daily',
    value: '02:00',
    day: '0'
});
/* Расписание (прототип formatSchedule): «каждые 15 мин» / «ежедневно 02:00» /
   «Понедельник 04:00» / «cron: 0 2 * * *»; не задано → '' */
function colSchedText(s) {
    if (!s || !s.type || s.type === 'none')
        return '';
    if (s.type === 'every')
        return 'каждые ' + (s.value || 0) + ' мин';
    if (s.type === 'daily')
        return 'ежедневно ' + (s.value || '');
    if (s.type === 'weekly')
        return (WEEKDAYS[parseInt(s.day || 0, 10)] || WEEKDAYS[0]) + ' ' + (s.value || '');
    if (s.type === 'cron')
        return 'cron: ' + (s.value || '');
    return ''
}
/* Данные подключения по умолчанию для протокола (прототип getDefaultConnData) */
function colConnDefault(proto) {
    const def = CONN_PROTOCOLS[proto] || CONN_PROTOCOLS.ssh;
    return {
        protocol: proto,
        host: '',
        port: def.port,
        user: '',
        authType: 'password',
        password: '',
        key: '',
        snmpVer: 'v2c',
        community: 'public',
        domain: '',
        namespace: 'root\\cimv2',
        useSSL: false,
        authProto: 'SHA256',
        authKey: '',
        privProto: 'AES256',
        privKey: '',
        baseDN: 'DC=corp,DC=local',
        bindUser: '',
        bindPassword: '',
        schedule: colSchedDef()
    }
}
/* Редактор расписания в строке таблицы (прототип renderScheduleEditor): select типа
   (SCHED_TYPES) + значение по типу + сохранить (sched-save) / отмена (sched-cancel) */
function colSchedEdit(idx, sched) {
    const s = sched && sched.type ? sched : colSchedDef()
      , ty = s.type;
    let val = '';
    if (ty === 'every')
        val = '<input type="number" class="inp mono sched-val" data-sched-val="' + idx + '" value="' + H(s.value || '15') + '" placeholder="15" min="1" max="1440" autocomplete="off">';
    else if (ty === 'daily')
        val = '<input type="time" class="inp mono sched-val" data-sched-val="' + idx + '" value="' + H(s.value || '02:00') + '">';
    else if (ty === 'weekly')
        val = '<select class="inp sched-day" data-sched-day="' + idx + '">'
            + WEEKDAYS.map((d, i) => opt(String(i), d, String(parseInt(s.day || 0, 10)))).join('')
            + '</select><input type="time" class="inp mono sched-val" data-sched-val="' + idx + '" value="' + H(s.value || '02:00') + '">';
    else if (ty === 'cron')
        val = '<input type="text" class="inp mono sched-val" data-sched-val="' + idx + '" value="' + H(s.value || '') + '" placeholder="0 2 * * *" autocomplete="off">';
    return '<div class="sched-edit">'
        + '<select class="inp sched-type" data-sched-type="' + idx + '">'
        + SCHED_TYPES.map(x => opt(x.id, x.label, ty)).join('')
        + '</select>' + val
        + '<button type="button" class="ib pri sm" data-act="sched-save" data-id="' + idx + '" data-tip="Сохранить расписание" aria-label="Сохранить расписание">' + ic('save', 15) + '</button>'
        + '<button type="button" class="ib gh sm" data-sched-cancel="1" data-act="sched-cancel" data-tip="Отменить" aria-label="Отменить">' + ic('x', 15) + '</button>'
        + '</div>'
}
/* Ячейка «Расписание»: текст (клик → inline-редактор отдельной строкой под таблицей) */
function colSchedCell(s, idx) {
    const t = colSchedText(s.schedule);
    return '<span class="sched-cell" data-act="sched-edit" data-id="' + idx + '" role="button" tabindex="0" data-tip="Настроить расписание" aria-label="Настроить расписание">'
        + (t ? H(t) : '<span class="sched-none">не задано</span>') + '</span>'
}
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
        const conn = colConnDefault(CONN_PROTOCOLS[k] ? k : 'collector');
        conn.host = String((a.conn && a.conn.host) || a.ip || '').trim();
        conn.desc = COL_COLLECTS[k] || '';
        return {
            id: k,
            src: k,
            label: x.l,
            collects: COL_COLLECTS[k] || '—',
            lastInv: lt ? dt(lt) : '',
            status: st,
            schedule: colSchedDef(),
            conn: conn,
            count: c.sv.filter(s => s.src === k).length,
            auto: true
        }
    })
}
/* Источники сбора вкладки: сессионный массив S.collectSources, иначе — из модели */
const colSources = (a, c) => Array.isArray(S.collectSources) ? S.collectSources : colSourcesDefault(a, c);
/* Строка таблицы: ☑ · источник (чип) · хост (mono) · порт · пользователь (mono, параметры
   подключения conn.port / conn.user) · описание · расписание · последний запуск (mono) ·
   статус (чип) · действия (play / edit / del) */
function colRow(s, idx) {
    const x = SRC[s.src || s.id] || {
            c: C.dim
        }
      , lt = String(s.lastInv || '').trim()
      , cn = s.conn || {}
      , hs = String(cn.host || '').trim()
      , po = String(cn.port == null ? '' : cn.port).trim()
      , us = String(cn.user || '').trim()
      , p_u = (po || us) ? '<span class="mono">' + H(po || '—') + '</span>' + (us ? '<span class="dim"> · </span><span class="mono">' + H(us) + '</span>' : '') : '<span class="dim">—</span>'
      , ds = String(cn.desc || '').trim() || String(s.collects || '').trim()
      , cnt = s.count ? ' <span class="dim">·</span> <span class="mono">' + s.count + '</span> служб' : ''
      , chk = '<input type="checkbox" class="collect-chk" data-src-id="' + H(s.id) + '" data-act="collect-src" data-id="' + H(s.id) + '"' + ((S.selectedSources || {})[s.id] ? ' checked' : '') + ' aria-label="Выбрать источник: ' + H(s.label) + '">'
      , acts = '<div class="att-a">'
        + B({
            act: 'collect-run',
            id: s.id,
            i: 'play',
            tip: (s.src || s.id) === 'manual' ? 'Ручной ввод — сбор не выполняется' : 'Запустить сбор: ' + s.label,
            v: 'gh',
            sz: 'sm',
            dis: (s.src || s.id) === 'manual'
        })
        + B({
            act: 'collect-edit',
            id: s.id,
            i: 'edit',
            tip: 'Настройка подключения',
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
    return '<tr>'
        + '<td class="check-col">' + chk + '</td>'
        + '<td>' + chip(x.c || C.dim, s.label) + '</td>'
        + '<td class="mono">' + (hs ? H(hs) : '<span class="dim">—</span>') + '</td>'
        + '<td>' + p_u + '</td>'
        + '<td>' + (ds ? H(ds) : '<span class="dim">—</span>') + cnt + '</td>'
        + '<td>' + colSchedCell(s, idx) + '</td>'
        + '<td class="mono">' + (lt ? H(lt) : '<span class="dim">—</span>') + '</td>'
        + '<td>' + colStChip(s.status) + '</td>'
        + '<td>' + acts + '</td>'
        + '</tr>'
}
/* Поля формы подключения (прототип renderConnModal): host/port/user/authType/... —
   значения в S.connModal.data через data-conn-field (js/views/events.js → conn-field).
   'host' — select IP-адресов устройства (colIps) + пункт «Другой адрес…» с полем ввода;
   'desc' — описание источника (во всю ширину сетки);
   'snmpVer' — сегмент версии SNMP (v2c / v3): показываются поля только выбранной версии */
function colConnField(f, d, protoDef, ips) {
    const i = (k, l, t, ph, list) => '<div class="field"><label>' + H(l) + '</label><input class="inp' + (t === 'number' ? ' mono' : '') + '"' + (t ? ' type="' + t + '"' : '') + (list ? ' list="' + list + '"' : '') + ' data-conn-field="' + k + '" value="' + H(d[k] == null ? '' : d[k]) + '" placeholder="' + H(ph || '') + '" autocomplete="off"></div>'
      , seg = (k, l, list, cur) => '<div class="field"><label>' + H(l) + '</label><div class="seg-row">'
        + list.map(o => '<button type="button" class="seg-btn' + (cur === o.v ? ' on' : '') + '" data-act="conn-field" data-id="' + k + '" data-val="' + H(o.v) + '">' + H(o.l) + '</button>').join('')
        + '</div></div>';
    if (f === 'host') {
        /* Хост: select из IP устройства (colIps) + пункт «Другой адрес…» → текстовое поле;
           состояние выбора — d.hostSel ('__other__' | значение), d.host — итоговое значение */
        const cur = String(d.host || '').trim()
          , own = (d.hostSel === '__other__' || (cur && (ips || []).indexOf(cur) < 0)) ? cur : ''
          , sel = d.hostSel === '__other__' ? '__other__' : (own ? '' : cur);
        return '<div class="field"><label>Хост</label>'
            + '<select class="inp conn-host" data-conn-field="hostSel">'
            + opt('', '— выберите IP устройства —', sel)
            + (ips || []).map(x => opt(x, x, sel)).join('')
            + opt('__other__', 'Другой адрес…', sel)
            + '</select>'
            + '<input class="inp mono conn-host-in" data-conn-field="host" value="' + H(own) + '" placeholder="10.10.5.20" autocomplete="off"'
            + (own ? '' : ' hidden') + '>'
            + '</div>';
    }
    if (f === 'desc')
        return '<div class="field conn-full"><label>Описание</label><input class="inp" data-conn-field="desc" value="' + H(d.desc == null ? '' : d.desc) + '" placeholder="Что собирается: ОС, порты, ПО…" autocomplete="off"></div>';
    if (f === 'snmpVer')
        return seg('snmpVer', 'Версия SNMP', (protoDef.versions || []).map(v => ({
            v: v.id,
            l: v.label
        })), d.snmpVer || 'v2c');
    if (f === 'port')
        return i('port', 'Порт', 'number', protoDef.port === '—' ? '' : protoDef.port);
    if (f === 'user')
        return i('user', 'Пользователь', 'text', 'root');
    if (f === 'password')
        return i('password', 'Пароль', 'password', '••••••••');
    if (f === 'key')
        return d.authType === 'key' ? i('key', 'Ключ', 'text', '~/.ssh/id_rsa') : '';
    if (f === 'authType')
        return seg('authType', 'Тип входа', [{
            v: 'password',
            l: 'Пароль'
        }, {
            v: 'key',
            l: 'Ключ'
        }], d.authType || 'password');
    if (f === 'community')
        return i('community', 'Community', 'text', 'public');
    if (f === 'domain')
        return i('domain', 'Домен', 'text', 'CORP');
    if (f === 'namespace')
        return i('namespace', 'Namespace', 'text', 'root\\cimv2');
    if (f === 'useSSL')
        return '<div class="field"><label class="chk-in"><input type="checkbox" data-conn-field="useSSL" data-act="conn-field" data-id="useSSL"' + (d.useSSL ? ' checked' : '') + '> Использовать SSL</label></div>';
    if (f === 'authProto')
        return seg('authProto', 'Протокол аутентификации', [{
            v: 'SHA1',
            l: 'SHA1'
        }, {
            v: 'SHA256',
            l: 'SHA256'
        }, {
            v: 'SHA512',
            l: 'SHA512'
        }], d.authProto || 'SHA256');
    if (f === 'authKey')
        return i('authKey', 'Ключ аутентификации', 'password', '');
    if (f === 'privProto')
        return seg('privProto', 'Протокол шифрования', [{
            v: 'AES128',
            l: 'AES128'
        }, {
            v: 'AES256',
            l: 'AES256'
        }, {
            v: 'DES',
            l: 'DES'
        }], d.privProto || 'AES256');
    if (f === 'privKey')
        return i('privKey', 'Ключ шифрования', 'password', '');
    if (f === 'baseDN')
        return i('baseDN', 'Base DN', 'text', 'DC=corp,DC=local');
    if (f === 'bindUser')
        return i('bindUser', 'Пользователь привязки', 'text', '');
    if (f === 'bindPassword')
        return i('bindPassword', 'Пароль привязки', 'password', '');
    return ''
}

/* Модалка настройки подключения (прототип renderConnModal): заголовок
   «Настройка подключения — <протокол>», сегменты протоколов (mode 'add'),
   поля по CONN_PROTOCOLS[proto].fields, расписание (mode 'add'), «Сохранить» / «Отмена» */
function colConnModal(m, ips) {
    const d = m.data || {}
      , proto = CONN_PROTOCOLS[d.protocol] ? d.protocol : 'ssh'
      , pd = CONN_PROTOCOLS[proto]
      , ver = pd.versions ? (d.snmpVer || 'v2c') : ''
      , vf = pd.versions ? ((pd.versions.find(v => v.id === ver) || pd.versions[0]).fields || []) : null
      , flds = pd.fields.filter(f => !vf || f === 'snmpVer' || vf.indexOf(f) > -1).concat(['desc'])
      , seg = '<div class="seg-row">' + SRC_LIST.filter(k => CONN_PROTOCOLS[k]).map(k => '<button type="button" class="seg-btn' + (proto === k ? ' on' : '') + '" data-act="conn-field" data-id="protocol" data-val="' + k + '">' + H(CONN_PROTOCOLS[k].label) + '</button>').join('') + '</div>'
      , sched = '<div class="conn-row"><label class="fl">Расписание сбора</label>'
        + '<select class="inp" data-conn-field="schedType" data-act="conn-field" data-id="schedType">'
        + SCHED_TYPES.map(x => opt(x.id, x.label, (d.schedule || {}).type || 'none')).join('') + '</select>'
        + '<input class="inp mono" data-conn-field="schedVal" value="' + H((d.schedule || {}).value || '') + '" placeholder="15 / 02:00 / 0 2 * * *" autocomplete="off">'
        + '</div>';
    return '<div class="modal-overlay" role="dialog" aria-modal="true"><div class="modal conn-modal">'
        + '<div class="modal-hd"><span class="title">Настройка подключения — ' + H(CONN_PROTOCOLS[proto].label) + '</span>'
        + '<button type="button" class="ib gh sm" data-act="conn-cancel" data-tip="Закрыть" aria-label="Закрыть">' + ic('x', 15) + '</button></div>'
        + '<div class="modal-body">'
        + '<div class="conn-grid">'
        + '<div class="field"><label>Протокол</label>' + (m.mode === 'add' ? seg : '<span class="seg-btn on conn-fix">' + H(pd.label) + '</span>') + '</div>'
        + flds.map(f => colConnField(f, d, pd, ips)).join('')
        + '</div>'
        + (m.mode === 'add' ? sched : '')
        + '</div>'
        + '<div class="modal-footer">'
        + '<button type="button" class="btn sm pri" data-act="conn-save">' + ic('save', 15) + ' Сохранить</button>'
        + '<button type="button" class="btn sm out" data-act="conn-cancel">Отмена</button>'
        + '</div></div></div>'
}
/* Внутренности карточки протокола: название · порт · описание */
const colProtoInner = pid => '<div class="proto-name">' + H(CONN_PROTOCOLS[pid].label) + '</div>'
    + '<div class="proto-port">' + (CONN_PROTOCOLS[pid].port && CONN_PROTOCOLS[pid].port !== '—' ? 'порт ' + H(CONN_PROTOCOLS[pid].port) : 'без подключения') + '</div>'
    + '<div class="proto-desc">' + H(CONN_PROTOCOLS[pid].desc) + '</div>';
/* Сетка карточек протоколов (fn(pid) → HTML карточки) */
const colProtoGrid = fn => '<div class="proto-grid">' + SRC_LIST.filter(k => CONN_PROTOCOLS[k]).map(fn).join('') + '</div>';
/* Модалка выбора протокола (прототип renderProtoPicker): карточки CONN_PROTOCOLS,
   один протокол можно добавлять несколько раз (пометка «добавлено: N»); выбор — proto-pick */
function colProtoPicker(srcs) {
    const cnt = {};
    (srcs || []).forEach(s => {
        const k = s.src || s.id;
        cnt[k] = (cnt[k] || 0) + 1
    }
    );
    return '<div class="modal-overlay" role="dialog" aria-modal="true"><div class="modal conn-modal">'
        + '<div class="modal-hd"><span class="title">Выберите способ сбора данных</span>'
        + '<button type="button" class="ib gh sm" data-act="proto-cancel" data-tip="Закрыть" aria-label="Закрыть">' + ic('x', 15) + '</button></div>'
        + '<div class="modal-body"><div class="conn-hint">Доступные протоколы подключения. Нажмите на карточку, чтобы добавить источник и настроить подключение. Один протокол можно добавлять несколько раз — для разных хостов и ролей.</div>'
        + colProtoGrid(pid => '<div class="proto-card" data-act="proto-pick" data-id="' + pid + '" role="button" tabindex="0">'
            + colProtoInner(pid) + (cnt[pid] ? '<div class="proto-mark">добавлено: ' + cnt[pid] + '</div>' : '') + '</div>')
        + '</div>'
        + '<div class="modal-footer"><button type="button" class="btn sm out" data-act="proto-cancel">Отмена</button></div>'
        + '</div></div>'
}
/* IP-адреса устройства для выбора хоста в модалке подключения (M12.25): a.ips (список
   [{v, s}]) + a.ip, без дублей и пустых; свободный ввод в поле не запрещён */
function colIps(a) {
    const out = [];
    (Array.isArray(a && a.ips) ? a.ips : []).forEach(x => {
        const v = String(x && typeof x === 'object' ? x.v : x || '').trim();
        if (v && out.indexOf(v) < 0)
            out.push(v)
    }
    );
    const ip = String(a && a.ip || '').trim();
    if (ip && out.indexOf(ip) < 0)
        out.unshift(ip);
    return out
}
/* Слой модалок вкладки «Сбор данных» (M12.25): вставляется в #lay (js/views/events.js → layers) */
function colModalHTML(c) {
    if (S.connModal)
        return colConnModal(S.connModal, colIps(c ? c.a : null));
    if (S.protoPicker)
        return colProtoPicker(c ? colSources(c.a, c) : []);
    return ''
}

/* Пустое состояние — строка таблицы «Нет источников» (colspan=8), не empty() */
const colTblHead = allSel => '<th class="check-col" style="width:36px"><input type="checkbox" data-act="collect-src-all" data-id="all"' + (allSel ? ' checked' : '') + ' data-tip="Выбрать все" aria-label="Выбрать все"></th>'
    + '<th style="width:140px"><span class="th">Источник</span></th>'
    + '<th style="width:124px"><span class="th">Хост</span></th>'
    + '<th style="width:116px"><span class="th">Порт · пользователь</span></th>'
    + '<th><span class="th">Описание</span></th>'
    + '<th style="width:112px"><span class="th">Расписание</span></th>'
    + '<th style="width:124px"><span class="th">Последний запуск</span></th>'
    + '<th style="width:112px"><span class="th">Статус</span></th>'
    + '<th style="width:104px"><span class="th"></span></th>';
const colTblEmpty = () => '<div class="tw"><table class="fx"><thead><tr>' + colTblHead()
    + '</tr></thead><tbody><tr><td colspan="9"><span class="dim">Нет источников</span></td></tr></tbody></table></div>';
function colTab(c) {
    const a = c.a
      , srcs = colSources(a, c)
      , sel = S.selectedSources || {}
      , nSel = srcs.filter(s => sel[s.id]).length
      , allSel = srcs.length > 0 && nSel === srcs.length
      , head = '<div class="collect-block"><div class="collect-toolbar">'
        + B({
            act: 'collect-add',
            i: 'plus',
            tip: 'Добавить источник',
            v: 'pri',
            sz: 'sm'
        })
        + B({
            act: 'collect-run',
            i: 'play',
            tip: nSel ? 'Запустить сбор по выбранным: ' + nSel : 'Запустить сбор по выбранным',
            v: 'gh',
            sz: 'sm',
            cnt: nSel || null
        })
        + '<span class="spacer"></span>'
        + '<span class="cnt mono">' + srcs.length + ' источн.</span>'
        + '</div>'
      , es = S.editingSchedule && srcs[S.editingSchedule.sourceIndex] ? S.editingSchedule.sourceIndex : -1
      , rows = srcs.map((s, i) => colRow(s, i) + (i === es ? '<tr class="sched-row"><td colspan="9">' + colSchedEdit(i, s.schedule) + '</td></tr>' : ''))
      , thead = '<div class="tw"><table class="fx"><thead><tr>' + colTblHead(allSel) + '</tr></thead><tbody>'
      , tblHTML = rows.length ? thead + rows.join('') + '</tbody></table></div>' : colTblEmpty()
      , grid = '<div class="avail-section"><div class="avail-title">Доступные способы сбора</div>'
        + '<div class="avail-subtitle">Нажмите на карточку, чтобы добавить источник и настроить подключение. Один протокол можно добавлять несколько раз — для разных хостов и ролей.</div>'
        + colProtoGrid(pid => '<div class="proto-card" data-act="proto-pick" data-id="' + pid + '" role="button" tabindex="0">' + colProtoInner(pid) + '</div>')
        + '</div>';
    return head + tblHTML + grid + '</div>'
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
