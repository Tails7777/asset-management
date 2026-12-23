/* Утилиты: $, H, uid, lev, dl, cp, даты */
const $ = s => document.querySelector(s);
                const H = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#39;'
                }[c]));
                const uid = p => p + Math.random().toString(36).slice(2, 7).toUpperCase();
                const uniq = a => a.filter( (v, i) => a.indexOf(v) === i)
                  , clamp = (v, a, b) => Math.max(a, Math.min(b, v))
                  , rnd = a => a[Math.floor(Math.random() * a.length)];
                const NOW = Date.now()
                  , mins = n => new Date(NOW - n * 6e4).toISOString()
                  , now = () => new Date().toISOString();
                const hm = t => t ? new Date(t).toLocaleTimeString('ru-RU', {
                    hour: '2-digit',
                    minute: '2-digit'
                }) : '—';
                const dt = t => t ? new Date(t).toLocaleString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                }) : '—';
                const rel = t => {
                    if (!t)
                        return '—';
                    const s = Math.max(0, (Date.now() - new Date(t)) / 1e3);
                    return s < 60 ? Math.floor(s) + ' с' : s < 3600 ? Math.floor(s / 60) + ' мин' : s < 86400 ? Math.floor(s / 3600) + ' ч' : Math.floor(s / 86400) + ' дн'
                }
                ;
                function lev(a, b) {
                    const m = [];
                    for (let i = 0; i <= b.length; i++)
                        m[i] = [i];
                    for (let j = 0; j <= a.length; j++)
                        m[0][j] = j;
                    for (let i = 1; i <= b.length; i++)
                        for (let j = 1; j <= a.length; j++)
                            m[i][j] = b[i - 1] === a[j - 1] ? m[i - 1][j - 1] : Math.min(m[i - 1][j - 1] + 1, m[i][j - 1] + 1, m[i - 1][j] + 1);
                    return m[b.length][a.length]
                }
                function dl(n, t, ty) {
                    try {
                        const b = new Blob([t],{
                            type: ty || 'application/json;charset=utf-8'
                        })
                          , u = URL.createObjectURL(b)
                          , a = document.createElement('a');
                        a.href = u;
                        a.download = n;
                        a.click();
                        setTimeout( () => URL.revokeObjectURL(u), 400)
                    } catch (e) {}
                }
                function cp(t) {
                    try {
                        if (navigator.clipboard)
                            navigator.clipboard.writeText(t);
                        else {
                            const a = document.createElement('textarea');
                            a.value = t;
                            a.style.position = 'fixed';
                            a.style.opacity = '0';
                            document.body.appendChild(a);
                            a.select();
                            document.execCommand('copy');
                            a.remove()
                        }
                    } catch (e) {}
                }
