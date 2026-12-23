/* Демо-данные: BPS..SWS, CRIT/SEV, SID, mk, seedSvc */
/* ===== SEED ===== */
                const BPS = [{
                    id: 'bp1',
                    n: 'Финансовый учёт',
                    o: 'Финансовый директор',
                    c: 'critical',
                    d: 'Бухгалтерский и налоговый учёт, отчётность'
                }, {
                    id: 'bp2',
                    n: 'Клиентский веб-канал',
                    o: 'Директор по цифровым каналам',
                    c: 'high',
                    d: 'Онлайн-банкинг и дистанционное обслуживание'
                }, {
                    id: 'bp3',
                    n: 'Аутентификация и доступ',
                    o: 'Директор по ИТ',
                    c: 'critical',
                    d: 'Корпоративный доступ, SSO, учётные записи'
                }, {
                    id: 'bp4',
                    n: 'Управление техпроцессом',
                    o: 'Директор производства',
                    c: 'critical',
                    d: 'АСУ ТП, диспетчеризация линии'
                }];
                const OKS = [{
                    id: 'ok1',
                    bp: 'bp1',
                    cat: '1',
                    n: 'ОКИИ Финансовый контур',
                    d: 'Учётная инфраструктура и отчётность',
                    j: 'Простой > 24 ч → санкции ФНС и срыв обязательств'
                }, {
                    id: 'ok2',
                    bp: 'bp2',
                    cat: '2',
                    n: 'ОКИИ Веб-каналы',
                    d: 'Клиентские веб-сервисы',
                    j: 'Простой > 4 ч → SLA-штрафы и репутационный ущерб'
                }, {
                    id: 'ok3',
                    bp: 'bp3',
                    cat: '1',
                    n: 'ОКИИ Идентификация',
                    d: 'Active Directory и PKI',
                    j: 'Компрометация → контроль домена, утечка УЗ'
                }, {
                    id: 'ok4',
                    bp: 'bp4',
                    cat: '1',
                    n: 'ОКИИ АСУ ТП',
                    d: 'Управление производственной линией',
                    j: 'Нарушение → угроза жизни персонала'
                }];
                const ISS = [{
                    id: 'is1',
                    ok: 'ok1',
                    n: 'ИС 1С:Предприятие',
                    d: 'Учётная система финансового блока'
                }, {
                    id: 'is2',
                    ok: 'ok2',
                    n: 'ИС Корпоративный портал',
                    d: 'Публичный веб-сервис'
                }, {
                    id: 'is3',
                    ok: 'ok3',
                    n: 'ИС Active Directory',
                    d: 'Каталог и сертификаты'
                }, {
                    id: 'is4',
                    ok: 'ok4',
                    n: 'ИС Шлюз Modbus',
                    d: 'Промышленный шлюз АСУ ТП'
                }];
                const NETS = [{
                    id: 'n1',
                    n: 'DMZ / Database',
                    cidr: '10.10.5.0/24',
                    vlan: 50,
                    gw: 'd1',
                    seg: 'DMZ',
                    z: 'untrust'
                }, {
                    id: 'n2',
                    n: 'Internal / AD',
                    cidr: '10.10.1.0/24',
                    vlan: 10,
                    gw: 'd2',
                    seg: 'Internal',
                    z: 'trust'
                }, {
                    id: 'n3',
                    n: 'Office / VLAN 8',
                    cidr: '10.10.8.0/24',
                    vlan: 8,
                    gw: 'd2',
                    seg: 'Office',
                    z: 'trust'
                }, {
                    id: 'n4',
                    n: 'Legacy / VLAN 9',
                    cidr: '10.10.9.0/24',
                    vlan: 9,
                    gw: 'd2',
                    seg: 'Legacy',
                    z: 'quarantine'
                }, {
                    id: 'n5',
                    n: 'OT / Cell 3',
                    cidr: '10.10.20.0/24',
                    vlan: 20,
                    gw: 'd3',
                    seg: 'OT',
                    z: 'industrial'
                }];
                const DEVS = [{
                    id: 'd1',
                    n: 'fw-dmz-01',
                    v: 'Cisco',
                    m: 'Firepower 2110',
                    ip: '10.0.0.1',
                    role: 'Межсетевой экран DMZ',
                    os: 'FXOS',
                    seg: 'Perimeter',
                    mg: 'ssh',
                    if: [{
                        n: 'Gi0/0',
                        ip: '10.10.5.1',
                        cidr: '10.10.5.0/24',
                        vlan: 50,
                        st: 'up',
                        z: 'untrust'
                    }, {
                        n: 'Gi0/1',
                        ip: '10.10.1.1',
                        cidr: '10.10.1.0/24',
                        vlan: 10,
                        st: 'up',
                        z: 'trust'
                    }]
                }, {
                    id: 'd2',
                    n: 'sw-core-01',
                    v: 'Cisco',
                    m: 'Catalyst 9500',
                    ip: '10.0.0.2',
                    role: 'Ядро L3',
                    os: 'IOS-XE',
                    seg: 'Core',
                    mg: 'ssh',
                    if: [{
                        n: 'Vlan10',
                        ip: '10.10.1.1',
                        cidr: '10.10.1.0/24',
                        vlan: 10,
                        st: 'up',
                        z: 'trust'
                    }, {
                        n: 'Vlan8',
                        ip: '10.10.8.1',
                        cidr: '10.10.8.0/24',
                        vlan: 8,
                        st: 'up',
                        z: 'trust'
                    }, {
                        n: 'Vlan9',
                        ip: '10.10.9.1',
                        cidr: '10.10.9.0/24',
                        vlan: 9,
                        st: 'up',
                        z: 'quarantine'
                    }]
                }, {
                    id: 'd3',
                    n: 'gw-ot-01',
                    v: 'Phoenix Contact',
                    m: 'mGuard',
                    ip: '10.0.0.3',
                    role: 'Шлюз OT-периметра',
                    os: 'embedded',
                    seg: 'OT',
                    mg: 'web',
                    if: [{
                        n: 'ETH0',
                        ip: '10.10.1.254',
                        cidr: '10.10.1.0/24',
                        vlan: 10,
                        st: 'up',
                        z: 'trust'
                    }, {
                        n: 'ETH1',
                        ip: '10.10.20.1',
                        cidr: '10.10.20.0/24',
                        vlan: 20,
                        st: 'up',
                        z: 'industrial'
                    }]
                }, {
                    id: 'd4',
                    n: 'sw-access-07',
                    v: 'Cisco',
                    m: 'Catalyst 2960X',
                    ip: '10.0.0.7',
                    role: 'Доступ уровня офиса',
                    os: 'IOS-XE 17.3',
                    seg: 'Office',
                    mg: 'ssh',
                    if: [{
                        n: 'Gi1/0/24',
                        ip: '10.10.8.2',
                        cidr: '10.10.8.0/24',
                        vlan: 8,
                        st: 'up',
                        z: 'trust'
                    }]
                }];
                const CRIT = {
                    critical: {
                        l: 'Критическая',
                        c: C.bad,
                        ch: CH.bad,
                        w: 1
                    },
                    high: {
                        l: 'Высокая',
                        c: C.orange,
                        ch: CH.warn,
                        w: .78
                    },
                    medium: {
                        l: 'Средняя',
                        c: C.yellow,
                        ch: CH.info,
                        w: .5
                    },
                    low: {
                        l: 'Низкая',
                        c: C.info,
                        ch: CH.cyan,
                        w: .26
                    }
                };
                const SEV = {
                    critical: {
                        l: 'Критическая',
                        c: C.bad,
                        ch: CH.bad,
                        w: 4
                    },
                    high: {
                        l: 'Высокая',
                        c: C.orange,
                        ch: CH.warn,
                        w: 3
                    },
                    medium: {
                        l: 'Средняя',
                        c: C.yellow,
                        ch: CH.info,
                        w: 2
                    },
                    low: {
                        l: 'Низкая',
                        c: C.info,
                        ch: CH.cyan,
                        w: 1
                    }
                };
                const AST = [{
                    id: 'a1',
                    sub: 'server',
                    host: 'srv-db-01.corp.local',
                    ip: '10.10.5.20',
                    os: 'linux',
                    osn: 'Ubuntu 20.04 LTS',
                    crit: 'critical',
                    own: 'Иванов И.И.',
                    unit: 'Отдел БД',
                    src: 'agent',
                    seen: mins(7),
                    edr: true,
                    net: 'n1',
                    bp: 'bp1',
                    ok: 'ok1',
                    is: 'is1'
                }, {
                    id: 'a2',
                    sub: 'server',
                    host: 'srv-app-01.corp.local',
                    ip: '10.10.5.21',
                    os: 'linux',
                    osn: 'Ubuntu 22.04 LTS',
                    crit: 'high',
                    own: 'Петров П.П.',
                    unit: 'Отдел приложений',
                    src: 'ssh',
                    seen: mins(23),
                    edr: true,
                    net: 'n1',
                    bp: 'bp1',
                    ok: 'ok1',
                    is: 'is1'
                }, {
                    id: 'a3',
                    sub: 'server',
                    host: 'srv-web-01.corp.local',
                    ip: '10.10.5.22',
                    os: 'linux',
                    osn: 'CentOS 7',
                    crit: 'medium',
                    own: 'Сидоров С.С.',
                    unit: 'Отдел веб',
                    src: 'ssh',
                    seen: mins(96),
                    edr: false,
                    net: 'n1',
                    bp: 'bp2',
                    ok: 'ok2',
                    is: 'is2'
                }, {
                    id: 'a4',
                    sub: 'server',
                    host: 'dc-01.corp.local',
                    ip: '10.10.1.10',
                    os: 'windows',
                    osn: 'Windows Server 2019',
                    crit: 'critical',
                    own: 'Администраторы AD',
                    unit: 'ИТ-инфраструктура',
                    src: 'wmi',
                    seen: mins(12),
                    edr: true,
                    net: 'n2',
                    bp: 'bp3',
                    ok: 'ok3',
                    is: 'is3'
                }, {
                    id: 'a5',
                    sub: 'server',
                    host: 'ca-01.corp.local',
                    ip: '10.10.1.11',
                    os: 'windows',
                    osn: 'Windows Server 2022',
                    crit: 'critical',
                    own: 'Администраторы PKI',
                    unit: 'ИТ-инфраструктура',
                    src: 'winrm',
                    seen: mins(41),
                    edr: true,
                    net: 'n2',
                    bp: 'bp3',
                    ok: 'ok3',
                    is: 'is3'
                }, {
                    id: 'a6',
                    sub: 'workstation',
                    host: 'ws-042.corp.local',
                    ip: '10.10.8.42',
                    os: 'windows',
                    osn: 'Windows 10 22H2',
                    crit: 'low',
                    own: 'Кузнецова А.В.',
                    unit: 'Бухгалтерия',
                    src: 'agent',
                    seen: mins(4),
                    edr: true,
                    net: 'n3',
                    bp: 'bp1',
                    ok: 'ok1',
                    is: 'is1'
                }, {
                    id: 'a7',
                    sub: 'server',
                    host: 'legacy-app.corp.local',
                    ip: '10.10.9.15',
                    os: 'windows',
                    osn: 'Windows Server 2008 R2',
                    crit: 'high',
                    own: 'Николаев Д.А.',
                    unit: 'Производство',
                    src: 'wmi',
                    seen: mins(2140),
                    edr: false,
                    net: 'n4',
                    bp: 'bp1',
                    ok: 'ok1',
                    is: 'is1'
                }, {
                    id: 'a8',
                    sub: 'ot_plc',
                    host: 'plc-gw-01.ot.local',
                    ip: '10.10.20.5',
                    os: 'linux',
                    osn: 'Debian 11 embedded',
                    crit: 'critical',
                    own: 'Служба АСУ ТП',
                    unit: 'Производство',
                    src: 'collector',
                    seen: mins(180),
                    edr: false,
                    net: 'n5',
                    bp: 'bp4',
                    ok: 'ok4',
                    is: 'is4'
                }, {
                    id: 'a9',
                    sub: 'hypervisor',
                    host: 'esxi-05.corp.local',
                    ip: '10.10.1.30',
                    os: 'linux',
                    osn: 'VMware ESXi 7.0 U3',
                    crit: 'high',
                    own: 'Администраторы виртуализации',
                    unit: 'ИТ-инфраструктура',
                    src: 'ssh',
                    seen: mins(33),
                    edr: false,
                    net: 'n2',
                    bp: 'bp3',
                    ok: 'ok3',
                    is: 'is3'
                }, {
                    id: 'a10',
                    sub: 'storage',
                    host: 'san-01.corp.local',
                    ip: '10.10.1.31',
                    os: 'linux',
                    osn: 'ArenaData 10 (СХД)',
                    crit: 'high',
                    own: 'Администраторы СХД',
                    unit: 'ИТ-инфраструктура',
                    src: 'collector',
                    seen: mins(58),
                    edr: false,
                    net: 'n2',
                    bp: 'bp3',
                    ok: 'ok3',
                    is: 'is3'
                }, {
                    id: 'a11',
                    sub: 'network_device',
                    host: 'sw-access-07.corp.local',
                    ip: '10.0.0.7',
                    os: 'linux',
                    osn: 'Cisco IOS-XE 17.3',
                    crit: 'medium',
                    own: 'Сетевая служба',
                    unit: 'ИТ-инфраструктура',
                    src: 'ssh',
                    seen: mins(14),
                    edr: false,
                    net: 'n3',
                    bp: 'bp3',
                    ok: 'ok3',
                    is: 'is3',
                    dev: 'd4'
                }];
                const SWS = [{
                    id: 'w1',
                    a: 'a1',
                    n: 'postgresql-13',
                    v: '13.2-1',
                    vd: 'PostgreSQL GD',
                    cve: 'CVE-2023-2454',
                    cvss: 7.5,
                    epss: .14
                }, {
                    id: 'w2',
                    a: 'a1',
                    n: 'openssh-server',
                    v: '8.2p1-4',
                    vd: 'OpenBSD',
                    cve: 'CVE-2023-38408',
                    cvss: 9.8,
                    epss: .61
                }, {
                    id: 'w3',
                    a: 'a1',
                    n: 'openssl',
                    v: '1.1.1f',
                    vd: 'OpenSSL',
                    cve: 'CVE-2022-0778',
                    cvss: 7.5,
                    epss: .28
                }, {
                    id: 'w4',
                    a: 'a2',
                    n: 'nginx',
                    v: '1.18.0',
                    vd: 'F5 NGINX',
                    cve: 'CVE-2021-23017',
                    cvss: 7.7,
                    epss: .19
                }, {
                    id: 'w5',
                    a: 'a2',
                    n: 'tomcat9',
                    v: '9.0.50',
                    vd: 'Apache',
                    cve: 'CVE-2022-29885',
                    cvss: 7.5,
                    epss: .11
                }, {
                    id: 'w6',
                    a: 'a2',
                    n: 'redis-server',
                    v: '6.0.6',
                    vd: 'Redis',
                    cve: 'CVE-2022-0543',
                    cvss: 10,
                    epss: .83
                }, {
                    id: 'w7',
                    a: 'a2',
                    n: 'openssh-server',
                    v: '8.2p1-4',
                    vd: 'OpenBSD',
                    cve: 'CVE-2023-38408',
                    cvss: 9.8,
                    epss: .61
                }, {
                    id: 'w8',
                    a: 'a3',
                    n: 'httpd',
                    v: '2.4.49',
                    vd: 'Apache',
                    cve: 'CVE-2021-41773',
                    cvss: 9.8,
                    epss: .94
                }, {
                    id: 'w9',
                    a: 'a3',
                    n: 'openssh-server',
                    v: '8.2p1-4',
                    vd: 'OpenBSD',
                    cve: 'CVE-2023-38408',
                    cvss: 9.8,
                    epss: .61
                }, {
                    id: 'w10',
                    a: 'a3',
                    n: 'openssl',
                    v: '1.1.1f',
                    vd: 'OpenSSL',
                    cve: 'CVE-2022-0778',
                    cvss: 7.5,
                    epss: .28
                }, {
                    id: 'w11',
                    a: 'a4',
                    n: 'Active Directory',
                    v: '10.0.17763',
                    vd: 'Microsoft',
                    cve: null,
                    cvss: 0,
                    epss: 0
                }, {
                    id: 'w12',
                    a: 'a4',
                    n: 'openssl',
                    v: '1.1.1f',
                    vd: 'OpenSSL',
                    cve: 'CVE-2022-0778',
                    cvss: 7.5,
                    epss: .28
                }, {
                    id: 'w13',
                    a: 'a5',
                    n: 'AD CS',
                    v: '10.0.20348',
                    vd: 'Microsoft',
                    cve: null,
                    cvss: 0,
                    epss: 0
                }, {
                    id: 'w14',
                    a: 'a6',
                    n: 'Backup Agent',
                    v: '4.2.1',
                    vd: 'Contoso',
                    cve: null,
                    cvss: 0,
                    epss: 0
                }, {
                    id: 'w15',
                    a: 'a7',
                    n: 'SQL Server 2014',
                    v: '12.0.2000',
                    vd: 'Microsoft',
                    cve: 'CVE-2020-0618',
                    cvss: 8.8,
                    epss: .35
                }, {
                    id: 'w16',
                    a: 'a7',
                    n: 'Backup Agent',
                    v: '4.2.1',
                    vd: 'Contoso',
                    cve: null,
                    cvss: 0,
                    epss: 0
                }, {
                    id: 'w17',
                    a: 'a7',
                    n: 'Legacy ERP',
                    v: '3.7.0',
                    vd: 'Внутренняя разработка',
                    cve: null,
                    cvss: 0,
                    epss: 0
                }, {
                    id: 'w18',
                    a: 'a8',
                    n: 'modbus-gw',
                    v: '2.1.4',
                    vd: 'OT Vendor',
                    cve: null,
                    cvss: 0,
                    epss: 0
                }, {
                    id: 'w19',
                    a: 'a8',
                    n: 'openssh-server',
                    v: '8.2p1-4',
                    vd: 'OpenBSD',
                    cve: 'CVE-2023-38408',
                    cvss: 9.8,
                    epss: .61
                }];

let SID = 0;
                const mk = (a, os, n, d, st, au, ac, bin, ports, o) => Object.assign({
                    id: 's' + (++SID),
                    a: a,
                    os: os,
                    n: n,
                    d: d,
                    kind: 'service',
                    st: st,
                    au: au,
                    ac: ac,
                    bin: bin,
                    ports: ports || [],
                    sw: null,
                    dll: null,
                    sddl: os === 'windows' ? 'D:(A;;CCLCSWRPWPDTLOCRRC;;;SY)(A;;CCLCSWLOCRRC;;;BA)' : null,
                    fail: null,
                    nnp: 'no',
                    prot: 'no',
                    ptmp: 'no',
                    src: null,
                    conf: 'confirmed',
                    first: mins(4300),
                    seen: null,
                    app: false
                }, o || {});
                function seedSvc() {
                    SID = 0;
                    const R = [mk('a1', 'linux', 'sshd.service', 'OpenBSD SSH server', 'running', 'enabled', 'root', '/usr/sbin/sshd', [22], {
                        sw: 'w2'
                    }), mk('a1', 'linux', 'postgresql@13-main.service', 'PostgreSQL 13 cluster', 'running', 'enabled', 'postgres', '/usr/lib/postgresql/13/bin/postgres', [5432], {
                        sw: 'w1',
                        app: true
                    }), mk('a1', 'linux', 'auditd.service', 'Security Auditing', 'running', 'masked', 'root', '/sbin/auditd'), mk('a1', 'linux', 'rsyslog.service', 'System Logging', 'running', 'enabled', 'root', '/usr/sbin/rsyslogd'), mk('a1', 'linux', 'node_exporter.service', 'Prometheus exporter', 'running', 'enabled', 'node_exporter', '/usr/local/bin/node_exporter', [9100], {
                        app: true,
                        nnp: 'yes',
                        prot: 'full',
                        ptmp: 'yes'
                    }), mk('a1', 'linux', 'backup-agent.service', 'Nightly backup', 'running', 'enabled', 'root', '/tmp/backup-agent.sh', [], {
                        app: true
                    }), mk('a2', 'linux', 'nginx.service', 'Web server', 'running', 'enabled', 'www-data', '/usr/sbin/nginx', [80, 443], {
                        sw: 'w4',
                        app: true,
                        nnp: 'yes',
                        prot: 'full'
                    }), mk('a2', 'linux', 'tomcat.service', 'Apache Tomcat 9', 'running', 'enabled', 'tomcat', '/opt/tomcat/bin/catalina.sh', [8080], {
                        sw: 'w5',
                        app: true
                    }), mk('a2', 'linux', 'telnet.socket', 'Telnet socket', 'running', 'enabled', 'root', '/usr/lib/systemd/systemd', [23], {
                        kind: 'socket'
                    }), mk('a2', 'linux', 'redis-server.service', 'Key-value store', 'running', 'enabled', 'redis', '/usr/bin/redis-server', [6379], {
                        sw: 'w6',
                        app: true
                    }), mk('a2', 'linux', 'auditd.service', 'Security Auditing', 'running', 'enabled', 'root', '/sbin/auditd'), mk('a2', 'linux', 'docker.service', 'Container engine', 'running', 'enabled', 'root', '/usr/bin/dockerd'), mk('a3', 'linux', 'httpd.service', 'Apache HTTP Server', 'running', 'enabled', 'apache', '/usr/sbin/httpd', [80, 443], {
                        sw: 'w8',
                        app: true
                    }), mk('a3', 'linux', 'cups.service', 'CUPS scheduler', 'running', 'enabled', 'root', '/usr/sbin/cupsd', [631]), mk('a3', 'linux', 'sshd.service', 'OpenBSD SSH server', 'running', 'enabled', 'root', '/usr/sbin/sshd', [22], {
                        conf: 'presumed',
                        src: 'ssh',
                        sw: 'w9'
                    }), mk('a3', 'linux', 'kworker-helper.service', 'Kernel Worker Helper', 'running', 'enabled', 'root', '/dev/shm/.kworker', [], {
                        app: true
                    }), mk('a3', 'linux', 'rsyslog.service', 'System Logging', 'running', 'enabled', 'root', '/usr/sbin/rsyslogd'), mk('a4', 'windows', 'NTDS', 'Active Directory Domain Services', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\System32\\lsass.exe', [389, 636, 88, 445], {
                        sw: 'w11'
                    }), mk('a4', 'windows', 'Spooler', 'Print Spooler', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\System32\\spoolsv.exe'), mk('a4', 'windows', 'EventLog', 'Windows Event Log', 'running', 'automatic', 'LOCAL SERVICE', 'C:\\Windows\\System32\\svchost.exe'), mk('a4', 'windows', 'WinDefend', 'Microsoft Defender', 'stopped', 'disabled', 'LocalSystem', 'C:\\ProgramData\\Microsoft\\Defender\\MsMpEng.exe'), mk('a4', 'windows', 'DNS', 'DNS Server', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\System32\\dns.exe', [53]), mk('a4', 'windows', 'Sysmon64', 'System Monitor', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\Sysmon64.exe'), mk('a5', 'windows', 'CertSvc', 'AD Certificate Services', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\System32\\certsrv.exe', [135, 445], {
                        sw: 'w13'
                    }), mk('a5', 'windows', 'W3SVC', 'World Wide Web Publishing', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\System32\\svchost.exe', [80, 443], {
                        app: true
                    }), mk('a5', 'windows', 'AppHelper', 'Application Helper', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\System32\\svchost.exe', [], {
                        app: true,
                        dll: 'C:\\Windows\\System32\\apphelper.dll',
                        sddl: 'D:(A;;CCLCSWRPWPDTLOCRSDRCWDWO;;;AU)(A;;CCLCSWRPWPDTLOCRRC;;;SY)'
                    }), mk('a5', 'windows', 'WindowsUpdateSvc', 'Windows Update Helper', 'running', 'automatic', 'LocalSystem', 'C:\\Users\\Public\\svchost.exe', [], {
                        app: true,
                        dll: 'C:\\Users\\Public\\updhelper.dll'
                    }), mk('a5', 'windows', 'EventLog', 'Windows Event Log', 'running', 'automatic', 'LOCAL SERVICE', 'C:\\Windows\\System32\\svchost.exe'), mk('a5', 'windows', 'WinDefend', 'Microsoft Defender', 'running', 'automatic', 'LocalSystem', 'C:\\ProgramData\\Microsoft\\Defender\\MsMpEng.exe'), mk('a6', 'windows', 'BackupSvc', 'Backup Agent Service', 'running', 'automatic', 'LocalSystem', 'C:\\Program Files\\Backup Agent\\backup service.exe', [], {
                        sw: 'w14',
                        app: true,
                        fail: 'restart 60s; run C:\\ProgramData\\backup\\notify.cmd'
                    }), mk('a6', 'windows', 'TermService', 'Remote Desktop Services', 'running', 'automatic', 'NETWORK SERVICE', 'C:\\Windows\\System32\\svchost.exe', [3389]), mk('a6', 'windows', 'TlntSvr', 'Telnet', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\System32\\tlntsvr.exe', [23]), mk('a6', 'windows', 'WinDefend', 'Microsoft Defender', 'running', 'automatic', 'LocalSystem', 'C:\\ProgramData\\Microsoft\\Defender\\MsMpEng.exe'), mk('a6', 'windows', 'mrxsmb10', 'SMB 1.0 MiniRedirector', 'running', 'automatic', 'LocalSystem', 'C:\\Windows\\System32\\drivers\\mrxsmb10.sys', [], {
                        kind: 'driver'
                    }), mk('a7', 'windows', 'LegacyERP', 'Legacy ERP Service', 'running', 'automatic', 'CORP\\Administrator', 'D:\\ERP Server\\erp svc.exe', [8090], {
                        sw: 'w17',
                        app: true
                    }), mk('a7', 'windows', 'MSSQLSERVER', 'SQL Server', 'running', 'automatic', 'CORP\\svc-sql', 'C:\\Program Files\\Microsoft SQL Server\\MSSQL12\\Binn\\sqlservr.exe', [1433], {
                        sw: 'w15',
                        app: true
                    }), mk('a7', 'windows', 'BackupExec', 'Backup Exec Agent', 'running', 'automatic', 'LocalSystem', 'C:\\Program Files\\Backup Exec\\agent.exe', [], {
                        sw: 'w16',
                        app: true,
                        fail: 'restart 30s; run C:\\scripts\\be-notify.cmd'
                    }), mk('a7', 'windows', 'RemoteRegistry', 'Remote Registry', 'running', 'automatic', 'LOCAL SERVICE', 'C:\\Windows\\System32\\svchost.exe'), mk('a7', 'windows', 'WinDefend', 'Microsoft Defender', 'stopped', 'manual', 'LocalSystem', 'C:\\Program Files\\Defender\\MpCmdRun.exe'), mk('a8', 'linux', 'modbus-gw.service', 'Modbus TCP Gateway', 'running', 'enabled', 'root', '/opt/gw/modbusgw', [502], {
                        sw: 'w18',
                        app: true
                    }), mk('a8', 'linux', 'sshd.service', 'OpenBSD SSH server', 'running', 'enabled', 'root', '/usr/sbin/sshd', [22], {
                        sw: 'w19'
                    }), mk('a8', 'linux', 'auditd.service', 'Security Auditing', 'stopped', 'disabled', 'root', '/sbin/auditd'), mk('a8', 'linux', 'ntpd.service', 'Network Time', 'running', 'enabled', 'ntp', '/usr/sbin/ntpd', [123])];
                    R.forEach(s => {
                        const a = AST.find(x => x.id === s.a);
                        s.src = s.src || a.src;
                        s.seen = a.seen
                    }
                    );
                    return R
                }
