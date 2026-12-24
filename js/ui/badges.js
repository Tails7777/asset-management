/* Общие бейджи UI: вынесено из js/views/assets.js (тех-долг после внедрения модели Device).
   Используется в реестре устройств (js/views/assets.js) и в рендере карточки по схеме
   (js/schema/render.js, DVIEW.os). Зависимости: subOf/C (js/constants.js), chip/osb
   (js/views/ui.js) — читаются в момент вызова, поэтому файл подключается после js/utils.js. */

/* Бейдж платформы: у сетевого оборудования платформа не применима — выводится «NOS» */
const osbOf = a => subOf(a) === 'network_device' ? chip(C.cyan, 'NOS') : osb(a.os);
