/* ===== Efros AM · точка входа =====
   Стартовые представления (seedViews) и первичная инициализация:
   load(), calc(), журнал событий, render(), таймер tick. Грузится последним. */

function seedViews() {
    S.views = [{
        id: 'v1',
        n: 'Критичные нарушения',
        f: {
            ...DF,
            f: 'critical'
        },
        s: {
            k: 'risk',
            d: -1
        }
    }, {
        id: 'v2',
        n: 'Windows · автозапуск',
        f: {
            ...DF,
            os: 'windows',
            au: 'automatic'
        },
        s: {
            k: 'risk',
            d: -1
        }
    }, {
        id: 'v3',
        n: 'Привилегированные УЗ',
        f: {
            ...DF,
            ac: 'priv'
        },
        s: {
            k: 'risk',
            d: -1
        }
    }, {
        id: 'v4',
        n: 'Слушают сеть',
        f: {
            ...DF,
            st: 'running'
        },
        s: {
            k: 'ports',
            d: -1
        }
    }]
}
load();
if (!S.views.length)
    seedViews();
calc();
ev('sys', 'i', 'Реестр загружен: <b>' + S.svc.length + '</b> служб · <b>' + S.assets.length + '</b> узлов · ' + BPS.length + ' БП · ' + OKS.length + ' ОКИИ');
ev('scan', 's', 'Инвентаризация завершена, конфигурации подтверждены');
ev('risk', 'w', 'Обнаружено нарушений: <b>' + openF().length + '</b>');
S.seen = 0;
render();
timer = setInterval(tick, 320);
window.addEventListener('beforeunload', () => {
    if (timer)
        clearInterval(timer)
}
);
