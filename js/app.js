/* ===== Efros AM · точка входа =====
   Стартовые представления (seedViews) и первичная инициализация:
   load(), calc(), журнал событий, render(), таймер tick. Грузится последним. */

function seedViews() {
    const a = tlState('assets')
      , s = tlState('services');
    if (!a.views.length)
        a.views = [{
            id: 'v1',
            n: 'Критичные без EDR',
            q: '',
            tags: [{
                id: 'f1',
                field: 'crit',
                value: 'critical'
            }, {
                id: 'f2',
                field: 'edr',
                value: 'n'
            }],
            s: {
                k: 'crit',
                d: 1
            }
        }, {
            id: 'v2',
            n: 'Windows · DMZ',
            q: '',
            tags: [{
                id: 'f3',
                field: 'os',
                value: 'windows'
            }, {
                id: 'f4',
                field: 'net',
                value: 'n1'
            }],
            s: {
                k: 'host',
                d: 1
            }
        }, {
            id: 'v3',
            n: 'Мульти-сети',
            q: '',
            tags: [],
            s: {
                k: 'net',
                d: -1
            }
        }];
    if (!s.views.length)
        s.views = [{
            id: 'v1',
            n: 'Критичные нарушения',
            q: '',
            tags: [{
                id: 'f1',
                field: 'f',
                value: 'critical'
            }],
            s: {
                k: 'risk',
                d: -1
            }
        }, {
            id: 'v2',
            n: 'Windows · автозапуск',
            q: '',
            tags: [{
                id: 'f2',
                field: 'os',
                value: 'windows'
            }, {
                id: 'f3',
                field: 'au',
                value: 'automatic'
            }],
            s: {
                k: 'risk',
                d: -1
            }
        }, {
            id: 'v3',
            n: 'Привилегированные УЗ',
            q: '',
            tags: [{
                id: 'f4',
                field: 'ac',
                value: 'priv'
            }],
            s: {
                k: 'risk',
                d: -1
            }
        }, {
            id: 'v4',
            n: 'Слушают сеть',
            q: '',
            tags: [{
                id: 'f5',
                field: 'st',
                value: 'running'
            }],
            s: {
                k: 'ports',
                d: -1
            }
        }]
}
load();
seedViews();
calc();
ev('sys', 'i', 'Реестр загружен: <b>' + S.svc.length + '</b> служб · <b>' + S.assets.length + '</b> узлов · ' + BPS.length + ' БП · ' + OKS.length + ' ОКИИ');
ev('scan', 's', 'Инвентаризация завершена, конфигурации подтверждены');
ev('risk', 'w', 'Обнаружено нарушений: <b>' + openF().length + '</b>');
S.seen = 0;
/* M12.1: адрес из hash (#/device/<id>, #/device/<id>/edit, #/device/new, #/devices)
   применяется до первой отрисовки — F5 и ссылка открывают тот же экран */
hashApply();
render();
timer = setInterval(tick, 320);
window.addEventListener('beforeunload', () => {
    if (timer)
        clearInterval(timer)
}
);
