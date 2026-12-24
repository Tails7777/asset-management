/* ===== Efros AM · views: модальные окна =====
   Каркас mw() и роутер модалок modal() по S.modal.t. */

function mw(icon, col, title, body, okIcon, okTip, act, dgr) {
    return '<div class="mdl" role="dialog" aria-modal="true"><div class="mdl-h"><span style="color:' + col + '">' + ic(icon, 16) + '</span><h3>' + H(title) + '</h3><div class="sp"></div>' + B({
        act: 'mclose',
        i: 'x',
        tip: 'Закрыть',
        v: 'gh',
        sz: 'sm',
        key: 'Esc'
    }) + '</div><div class="mdl-b">' + body + '</div><div class="mdl-f">' + B({
        act: 'mclose',
        i: 'x',
        tip: 'Отмена',
        v: 'gh'
    }) + B({
        act: act,
        i: okIcon,
        tip: okTip,
        v: dgr ? 'dgr' : 'pri'
    }) + '</div></div>'
}
function modal() {
    const m = S.modal;
    if (!m)
        return '';
    if (m.t === 'asset')
        return mAsset(m);
    if (m.t === 'svc') {
        const s = m.id ? SV(m.id) : null
          , v = m.v || {};
        return mw('layers', C.ind, s ? 'Редактирование службы' : 'Новая служба', '<div class="grid" style="grid-template-columns:1fr 1fr">' + '<div><label class="fl">Устройство</label><select class="inp" data-f="a" style="width:100%">' + S.assets.map(a => opt(a.id, a.host, v.a || S.assets[0].id)).join('') + '</select></div>' + '<div><label class="fl">Имя службы</label><input class="inp" data-f="n" style="width:100%" value="' + H(v.n || '') + '" placeholder="nginx.service"></div>' + '<div style="grid-column:1/-1"><label class="fl">Описание</label><input class="inp" data-f="d" style="width:100%" value="' + H(v.d || '') + '"></div>' + '<div style="grid-column:1/-1"><label class="fl">Путь к бинарнику</label><input class="inp" data-f="bin" style="width:100%" value="' + H(v.bin || '') + '" placeholder="/usr/sbin/nginx"></div>' + '<div><label class="fl">Состояние</label><select class="inp" data-f="st" style="width:100%">' + Object.keys(ST).map(k => opt(k, ST[k].l, v.st || 'running')).join('') + '</select></div>' + '<div><label class="fl">Автозапуск</label><select class="inp" data-f="au" style="width:100%">' + Object.keys(AU).map(k => opt(k, AU[k].l, v.au || 'enabled')).join('') + '</select></div>' + '<div><label class="fl">УЗ запуска</label><input class="inp" data-f="ac" style="width:100%" value="' + H(v.ac || 'root') + '"></div>' + '<div><label class="fl">Порты (через запятую)</label><input class="inp" data-f="ports" style="width:100%" value="' + H((v.ports || []).join(',')) + '" placeholder="80,443"></div>' + '<div><label class="fl">Платформа</label><select class="inp" data-f="os" style="width:100%">' + opt('linux', 'Linux', v.os || 'linux') + opt('windows', 'Windows', v.os || 'linux') + '</select></div>' + '<div><label class="fl">Достоверность</label><select class="inp" data-f="conf" style="width:100%">' + opt('confirmed', 'Подтверждено', v.conf || 'confirmed') + opt('presumed', 'Предполагается', v.conf || 'confirmed') + '</select></div></div>' + '<div class="sw' + (v.app ? ' on' : '') + '" data-act="m-app" style="margin-top:12px" role="switch" tabindex="0"><div class="swt"></div><span>Прикладная служба (не системная)</span></div>', 'save', s ? 'Сохранить изменения' : 'Создать службу', 'svc-save')
    }
    if (m.t === 'acc')
        return mw('shield', C.pur, 'Принятие риска', '<div class="al w">' + ic('warn', 16) + '<div><b>Документируемое принятие риска</b>Нарушения будут скрыты из активных отчётов, но останутся в журнале с обоснованием и сроком.</div></div><div style="margin-bottom:12px"><label class="fl">Нарушений к принятию</label><div class="mono" style="font-size:12px;color:var(--link)">' + m.ids.length + '</div></div><div style="margin-bottom:12px"><label class="fl">Обоснование (обязательно)</label><textarea class="inp" id="m-reason" rows="3" placeholder="Legacy-узел Windows 2008, обновление невозможно до Q3. Компенсирующая мера — сегментная изоляция.">' + H(m.reason || '') + '</textarea></div><div style="display:flex;gap:11px"><div style="flex:1"><label class="fl">Срок, дней</label><input class="inp" id="m-days" type="number" min="1" max="365" value="' + (m.days || 90) + '" style="width:100%"></div><div style="flex:1"><label class="fl">Согласовал</label><select class="inp" id="m-ap" style="width:100%"><option>CISO</option><option>Владелец устройства</option><option>Архитектор ИБ</option></select></div></div>', 'check', 'Принять риск', 'acc-ok');
    if (m.t === 'task') {
        const f = m.fid ? S.find.find(x => x.id === m.fid) : null
          , s = f ? SV(f.svc) : null
          , a = s ? A(s.a) : null;
        return mw('task', C.ind, 'Создание задач на устранение', '<div class="al i">' + ic('zap', 16) + '<div><b>Ответственный подставляется из карточки устройства</b>Задач к созданию: ' + (m.ids || []).length + '</div></div>' + (a ? desc([lf('Устройство', [LK('asset', a.id, a.host)]), lf('Служба', [LK('svc', s.id, s.n)]), lf('ОКИИ', [LK('ok', a.ok, OK(a.ok).n, 'КЗ ' + OK(a.ok).cat)]), lf('Бизнес-процесс', [LK('bp', a.bp, BP(a.bp).n)])]).replace('class="desc"', 'class="desc" style="margin-bottom:12px"') : '') + '<div style="margin-bottom:12px"><label class="fl">Заголовок</label><input class="inp" id="m-title" style="width:100%" value="' + H(m.title || (f ? f.n + ' · ' + (s ? s.n : '') : 'Устранение нарушений')) + '"></div><div style="display:flex;gap:11px;margin-bottom:12px"><div style="flex:1"><label class="fl">Ответственный</label><input class="inp" id="m-asg" style="width:100%" value="' + H(m.asg || (a ? a.own : 'Служба ИБ')) + '"></div><div style="width:132px"><label class="fl">SLA, дней</label><input class="inp" id="m-sla" type="number" min="1" max="90" value="' + (m.sla || (a && a.crit === 'critical' ? 3 : a && a.crit === 'high' ? 7 : 14)) + '" style="width:100%"></div></div><div><label class="fl">Комментарий</label><textarea class="inp" id="m-cm" rows="2" placeholder="Шаги устранения, окно работ…">' + H(m.cm || '') + '</textarea></div>', 'plus', 'Создать задачи', 'task-ok')
    }
    if (m.t === 'filter')
        return tlFilterHTML(m);
    if (m.t === 'org')
        return mOrg(m);
    if (m.t === 'grp')
        return mGrp(m);
    if (m.t === 'del')
        return mw('trash', C.bad, m.title, '<div class="al d">' + ic('warn', 16) + '<div><b>Подтвердите удаление</b>' + H(m.text) + ' Действие можно отменить в течение 9 секунд.</div></div>', 'trash', 'Удалить безвозвратно', 'del-ok', true);
    if (m.t === 'reset')
        return mw('trash', C.bad, 'Сбросить демо-данные', '<div class="al d">' + ic('warn', 16) + '<div><b>Все изменения будут потеряны</b>Принятые риски, исключения, whitelist, задачи, созданные устройства и службы вернутся к исходному состоянию.</div></div>', 'trash', 'Сбросить данные', 'reset-ok', true);
    if (m.t === 'cols')
        return '<div class="mdl" role="dialog" aria-modal="true"><div class="mdl-h"><span style="color:' + C.ind + '">' + ic('cols', 16) + '</span><h3>Колонки списка</h3><div class="sp"></div>' + B({
            act: 'cols-cancel',
            i: 'x',
            tip: 'Закрыть без применения',
            v: 'gh',
            sz: 'sm',
            key: 'Esc'
        }) + '</div><div class="mdl-b"><div class="al i">' + ic('drag', 16) + '<div><b>Видимость и порядок</b>Перетаскивайте строки, чтобы изменить порядок колонок. Обязательные колонки скрыть нельзя.</div></div><div class="collist" id="colList">' + colListHTML(m.list) + '</div></div><div class="mdl-f">' + B({
            act: 'cols-reset',
            i: 'refresh',
            tip: 'Сбросить настройки колонок',
            v: 'gh'
        }) + B({
            act: 'cols-cancel',
            i: 'x',
            tip: 'Отмена',
            v: 'gh'
        }) + B({
            act: 'cols-apply',
            i: 'check',
            tip: 'Применить настройки колонок',
            v: 'pri'
        }) + '</div></div>';
    if (m.t === 'cve') {
        const ws = S.sw.filter(w => w.cve === m.id)
          , as = uniq(ws.map(w => w.a)).map(A).filter(Boolean)
          , w0 = ws[0];
        return mw('bug', C.bad, m.id + ' · CVSS ' + (w0 ? w0.cvss : '—'), '<div class="al d">' + ic('bug', 16) + '<div><b>Уязвимость на ' + as.length + ' устройствах</b>Пакеты: ' + H(uniq(ws.map(w => w.n + ' ' + w.v)).join(', ')) + ' · EPSS ' + (w0 ? w0.epss : '—') + '</div></div>' + desc([lf('Затронутые устройства', as.map(a => LK('asset', a.id, a.host, a.ip))), lf('ОКИИ', uniq(as.map(a => a.ok)).map(OK).map(o => LK('ok', o.id, o.n, 'КЗ ' + o.cat))), lf('Бизнес-процессы', uniq(as.map(a => a.bp)).map(BP).map(b => LK('bp', b.id, b.n))), lf('Сети', uniq(as.map(a => a.net)).map(NT).map(n => LK('net', n.id, n.n, n.cidr)))]), 'x', 'Закрыть', 'mclose')
    }
    if (m.t === 'sw') {
        const w = S.sw.find(x => x.id === m.id);
        if (!w)
            return '';
        const s = S.svc.filter(x => x.sw === w.id);
        return mw('db', C.ok, w.n + ' ' + w.v, desc([row('Издатель', H(w.vd)), row('Версия', '<span class="mono">' + H(w.v) + '</span>'), lf('Уязвимость', [w.cve ? LK('cve', w.cve, w.cve, 'CVSS ' + w.cvss) : null]), lf('Устройство', [LK('asset', w.a, A(w.a).host)]), lf('Службы на этом ПО', s.map(x => LK('svc', x.id, x.n)))]), 'x', 'Закрыть', 'mclose')
    }
    return ''
}

/* Модальное окно устройства: идентификация, владение, классификация, КЦД,
   группы устройств, теги и параметры сбора данных (SSH / SNMP / WMI) */
function mAsset(m) {
    const a = m.id ? A(m.id) : null
      , v = m.v || {}
      , conn = v.conn || {}
      , kcd = v.kcd || {}
      , grps = Array.isArray(v.groups) ? v.groups : []
      , tags = Array.isArray(v.tags) ? v.tags.join(', ') : String(v.tags || '')
      , orgs = S.orgs.filter(x => (x.t || 'org') === 'org')
      , units = S.orgs.filter(x => x.t === 'unit');
    const inp = (f, val, ph) => '<input class="inp" data-f="' + f + '" style="width:100%" value="' + H(val == null ? '' : val) + '"' + (ph ? ' placeholder="' + H(ph) + '"' : '') + '>'
      , sel = (f, list, cur) => '<select class="inp" data-f="' + f + '" style="width:100%">' + list.map(o => opt(o[0], o[1], cur)).join('') + '</select>'
      , l = (t, el) => '<div><label class="fl">' + H(t) + '</label>' + el + '</div>'
      , sec = t => '<div class="kl" style="grid-column:1/-1;margin-top:4px">' + H(t) + '</div>';
    const connp = v.connp || conn.p || (v.os === 'windows' ? 'wmi' : 'ssh')
      , connport = v.connport != null ? v.connport : conn.port || (CONNP[connp] || CONNP.ssh).port;
    const body = '<div class="grid" style="grid-template-columns:1fr 1fr">'
        + sec('Идентификация')
        + l('Имя узла', inp('host', v.host, 'srv-01.corp.local'))
        + l('Основной IP-адрес', inp('ip', v.ip, '10.10.5.30'))
        + l('Тип устройства', sel('sub', Object.keys(SUBS).map(k => [k, SUBS[k].l]), v.sub || 'server'))
        + l('Платформа', sel('os', [['linux', 'Linux'], ['windows', 'Windows']], v.os || 'linux'))
        + l('Версия ОС', inp('osn', v.osn, 'Ubuntu 22.04 LTS'))
        + l('Сетевое оборудование', sel('dev', [['', 'Не привязано']].concat(DEVS.map(d => [d.id, d.n + ' · ' + d.role])), v.dev || ''))
        + sec('Владение и классификация')
        + l('Организация', sel('org', [['', 'Не указана']].concat(orgs.map(o => [o.id, o.n])), v.org || ''))
        + l('Подразделение-владелец', sel('ou', [['', 'Не указано']].concat(units.map(o => [o.id, o.n])), v.ou || ''))
        + l('Ответственный', inp('own', v.own, 'Иванов И.И.'))
        + l('Теги (через запятую)', inp('tags', tags, 'prod, pci, db'))
        + l('Бизнес-процесс', sel('bp', BPS.map(b => [b.id, b.n]), v.bp || 'bp1'))
        + l('ОКИИ', sel('ok', OKS.map(o => [o.id, o.n + ' · КЗ ' + o.cat]), v.ok || 'ok1'))
        + l('Информационная система', sel('is', ISS.map(i => [i.id, i.n]), v.is || 'is1'))
        + l('Сеть', sel('net', NETS.map(n => [n.id, n.n + ' · ' + n.cidr]), v.net || 'n1'))
        + l('Критичность', sel('crit', Object.keys(CRIT).map(k => [k, CRIT[k].l]), v.crit || 'medium'))
        + l('Источник данных', sel('src', Object.keys(SRC).map(k => [k, SRC[k].l]), v.src || 'agent'))
        + sec('КЦД · критичность')
        + KCDA.map(k => l(k.l, sel('kcd' + k.k, Object.keys(KCDL).map(x => [x, KCDL[x].l]), kcd[k.k] || 'X'))).join('')
        + sec('Сбор данных')
        + l('Узел сбора', sel('col', [['', 'Не назначен']].concat(COLS.map(c => [c.id, c.n + ' · ' + c.ip])), v.col || ''))
        + l('Протокол подключения', sel('connp', Object.keys(CONNP).map(k => [k, CONNP[k].l]), connp))
        + l('Порт', inp('connport', connport, '22'))
        + l('Учётная запись', inp('account', v.account, 'svc-scan'))
        + l('Повышение привилегий', sel('priv', [['', 'Не требуется']].concat(Object.keys(PRIVL).map(k => [k, PRIVL[k].l])), v.priv || ''))
        + l('Окно сканирования: с', inp('wFrom', v.wFrom || '00:00', '00:00'))
        + l('Окно сканирования: по', inp('wTo', v.wTo || '06:00', '06:00'))
        + '</div>'
        + '<div style="margin-top:12px"><label class="fl">Группы устройств</label>'
        + S.grps.map(g => '<div class="sw' + (grps.includes(g.id) ? ' on' : '') + '" data-act="m-grp" data-id="' + g.id + '" role="switch" tabindex="0"><div class="swt"></div><span>' + H(g.n) + '</span></div>').join('')
        + '</div>'
        + '<div class="sw' + (v.edr !== false ? ' on' : '') + '" data-act="m-edr" style="margin-top:12px" role="switch" tabindex="0"><div class="swt"></div><span>Покрытие EDR-агентом</span></div>';
    return mw('server', C.info, a ? 'Редактирование устройства' : 'Новое устройство', body, 'save', a ? 'Сохранить изменения' : 'Создать устройство', 'asset-save')
}
