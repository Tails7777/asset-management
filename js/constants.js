/* Константы цветов и статусов */
const C = {
                    ok: '#10B981',
                    warn: '#F59E0B',
                    bad: '#F43F5E',
                    info: '#38BDF8',
                    pur: '#8B5CF6',
                    cyan: '#22D3EE',
                    rose: '#FB7185',
                    orange: '#FB923C',
                    yellow: '#FBBF24',
                    ind: '#6366F1',
                    dim: '#475569'
                };
                const CH = {
                    ok: '#3F9E7C',
                    warn: '#C0913C',
                    bad: '#C25F6B',
                    info: '#4E90B4',
                    pur: '#7C6DAE',
                    cyan: '#48949E',
                    ind: '#6C7BB4',
                    slate: '#6B7686'
                };

const ST = {
                    running: {
                        c: C.ok,
                        l: 'Запущена'
                    },
                    stopped: {
                        c: C.dim,
                        l: 'Остановлена'
                    },
                    failed: {
                        c: C.bad,
                        l: 'Сбой'
                    }
                };
                const AU = {
                    enabled: {
                        c: C.ok,
                        l: 'enabled'
                    },
                    disabled: {
                        c: C.dim,
                        l: 'disabled'
                    },
                    masked: {
                        c: C.bad,
                        l: 'masked'
                    },
                    automatic: {
                        c: C.ok,
                        l: 'Automatic'
                    },
                    manual: {
                        c: C.warn,
                        l: 'Manual'
                    },
                    delayed: {
                        c: C.info,
                        l: 'Delayed'
                    }
                };
                const SRC = {
                    agent: {
                        c: C.ok,
                        l: 'Агент'
                    },
                    ssh: {
                        c: C.info,
                        l: 'SSH'
                    },
                    wmi: {
                        c: C.cyan,
                        l: 'WMI'
                    },
                    winrm: {
                        c: C.ind,
                        l: 'WinRM'
                    },
                    collector: {
                        c: C.pur,
                        l: 'Коллектор'
                    }
                };
