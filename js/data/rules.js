/* Правила проверки, комплаенс, списки служб */
const SECSVC = {
                    linux: ['auditd.service', 'rsyslog.service', 'edr-agent.service'],
                    windows: ['EventLog', 'WinDefend', 'Sysmon64', 'Sense']
                };
                const FORB = {
                    linux: ['telnet.socket', 'rsh.socket', 'tftp.socket'],
                    windows: ['TlntSvr', 'RemoteAccess', 'mrxsmb10']
                };
                const EXTRA = {
                    linux: ['cups.service', 'avahi-daemon.service'],
                    windows: ['Spooler', 'Fax']
                };
                const SYSN = ['svchost.exe', 'lsass.exe', 'services.exe', 'spoolsv.exe', 'dns.exe', 'winlogon.exe'];
                const WL = ['root', 'postgres', 'www-data', 'nginx', 'redis', 'tomcat', 'node_exporter', 'ntp', 'apache', 'LocalSystem', 'LOCAL SERVICE', 'NETWORK SERVICE', 'CORP\\svc-sql'];
                const PRIV = ['root', 'LocalSystem', 'NT AUTHORITY\\SYSTEM', 'CORP\\Administrator'];
                const UWIN = /\\Users\\|\\Temp\\|\\AppData\\|\\ProgramData\\(?!Microsoft)/i
                  , UNIX = /^\/(tmp|var\/tmp|dev\/shm|home)\//;

const RULES = [{
                    id: 'SEC-001',
                    n: 'Unquoted Service Path',
                    sev: 'high',
                    mit: ['T1574.009'],
                    os: 'windows',
                    cmp: 'CMP-04',
                    t: s => /\s/.test(s.bin) && !/^".*"$/.test(s.bin) && ['automatic', 'delayed'].includes(s.au),
                    e: 'Путь в кавычках либо без пробелов',
                    v: s => s.bin
                }, {
                    id: 'SEC-002',
                    n: 'Слабые права на службу (SDDL)',
                    sev: 'critical',
                    mit: ['T1574.011'],
                    os: 'windows',
                    cmp: 'CMP-05',
                    t: s => /(A;;[^)]*(GA|WD|WO|DC|WP)[^)]*;;;(AU|WD|IU|BU))/.test(s.sddl || ''),
                    e: 'Запись только SY / BA',
                    v: s => s.sddl
                }, {
                    id: 'SEC-003',
                    n: 'Бинарник вне доверенного каталога',
                    sev: 'critical',
                    mit: ['T1543.003'],
                    os: null,
                    cmp: 'CMP-07',
                    t: s => s.os === 'windows' ? UWIN.test(s.bin) || UWIN.test(s.dll || '') : UNIX.test(s.bin),
                    e: 'Системный доверенный каталог',
                    v: s => s.dll && UWIN.test(s.dll) ? s.dll : s.bin
                }, {
                    id: 'SEC-004',
                    n: 'Средство защиты отключено',
                    sev: 'critical',
                    mit: ['T1562.001'],
                    os: null,
                    cmp: 'CMP-02',
                    t: s => (SECSVC[s.os] || []).includes(s.n) && (s.st !== 'running' || ['disabled', 'masked'].includes(s.au)),
                    e: 'running + enabled/automatic',
                    v: s => s.st + ' / ' + s.au
                }, {
                    id: 'SEC-005',
                    n: 'Избыточные привилегии УЗ',
                    sev: 'high',
                    mit: ['T1078.002'],
                    os: null,
                    cmp: 'CMP-03',
                    t: s => s.app && (PRIV.includes(s.ac) || /Administrator$/i.test(s.ac)),
                    e: 'Сервисная УЗ из whitelist',
                    v: s => s.ac
                }, {
                    id: 'SEC-006',
                    n: 'Запрещённая служба активна',
                    sev: 'high',
                    mit: ['T1021'],
                    os: null,
                    cmp: 'CMP-01',
                    t: s => (FORB[s.os] || []).includes(s.n) && (s.st === 'running' || ['enabled', 'automatic'].includes(s.au)),
                    e: 'absent / disabled',
                    v: s => s.st + ' / ' + s.au
                }, {
                    id: 'SEC-007',
                    n: 'Persistence через failure actions',
                    sev: 'high',
                    mit: ['T1543.003'],
                    os: 'windows',
                    cmp: 'CMP-05',
                    t: s => /run\s+/i.test(s.fail || ''),
                    e: 'Только restart / reboot',
                    v: s => s.fail
                }, {
                    id: 'SEC-008',
                    n: 'Нет флагов усиления systemd',
                    sev: 'medium',
                    mit: [],
                    os: 'linux',
                    cmp: 'CMP-06',
                    t: s => s.app && s.kind === 'service' && (s.nnp !== 'yes' || s.prot === 'no'),
                    e: 'NoNewPrivileges=yes, ProtectSystem≥full',
                    v: s => 'NoNewPrivileges=' + s.nnp + '; ProtectSystem=' + s.prot
                }, {
                    id: 'SEC-009',
                    n: 'Имя-двойник системной службы',
                    sev: 'critical',
                    mit: ['T1036.005'],
                    os: null,
                    cmp: 'CMP-07',
                    t: s => {
                        const b = (s.os === 'windows' ? (s.dll || s.bin).split('\\').pop() : s.n.replace(/\.service$/, '')).toLowerCase().replace(/\.exe$/, '');
                        if (SYSN.map(x => x.replace(/\.exe$/, '')).includes(b))
                            return false;
                        return SYSN.some(x => {
                            const d = lev(b, x.replace(/\.exe$/, ''));
                            return d > 0 && d <= 2
                        }
                        )
                    }
                    ,
                    e: 'Точное совпадение с эталоном',
                    v: s => (s.dll || s.bin).split('\\').pop()
                }, {
                    id: 'SEC-010',
                    n: 'Лишняя служба на сервере',
                    sev: 'low',
                    mit: [],
                    os: null,
                    cmp: 'CMP-01',
                    t: s => {
                        const a = A(s.a);
                        if (!a || a.crit === 'low')
                            return false;
                        if (s.os === 'windows' && s.n === 'Spooler')
                            return ['a4', 'a5'].includes(a.id);
                        return (EXTRA[s.os] || []).includes(s.n) && s.st === 'running'
                    }
                    ,
                    e: 'disabled / absent',
                    v: s => s.st + ' / ' + s.au
                }];
                const CMPS = [{
                    id: 'CMP-01',
                    n: 'Запрещённые и лишние службы отключены',
                    norm: 'CIS 2.1 · ФСТЭК ОПС',
                    r: ['SEC-006', 'SEC-010']
                }, {
                    id: 'CMP-02',
                    n: 'Службы аудита и СЗИ активны',
                    norm: 'ФСТЭК РСБ · приказы 17/21/239',
                    r: ['SEC-004']
                }, {
                    id: 'CMP-03',
                    n: 'УЗ запуска из разрешённого списка',
                    norm: 'ФСТЭК УПД',
                    r: ['SEC-005']
                }, {
                    id: 'CMP-04',
                    n: 'Отсутствуют unquoted service paths',
                    norm: 'ФСТЭК УКФ',
                    r: ['SEC-001']
                }, {
                    id: 'CMP-05',
                    n: 'Права на конфигурацию ограничены',
                    norm: 'ФСТЭК УКФ / ОЦЛ',
                    r: ['SEC-002', 'SEC-007']
                }, {
                    id: 'CMP-06',
                    n: 'Профиль усиления прикладных служб',
                    norm: 'CIS Benchmarks',
                    r: ['SEC-008']
                }, {
                    id: 'CMP-07',
                    n: 'Бинарники в доверенных каталогах',
                    norm: 'ФСТЭК ОПС / ОЦЛ',
                    r: ['SEC-003', 'SEC-009']
                }];
