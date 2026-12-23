<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>
<title>Efros AM · Реестр активов, КИИ и конфигураций · DS v2.1</title>
<style>
:root{
--bg:#0F111A;--surface:#141925;--surface2:#1E2536;--overlay:#1C2333;--input:#0B0D14;--scrim:rgba(8,11,16,.74);
--txt:#F1F5F9;--txt2:#94A3B8;--label:#64748B;--muted:#475569;
--line:rgba(241,245,249,.08);--line2:rgba(241,245,249,.15);--line3:rgba(241,245,249,.04);
--btn:#1E3A8A;--btn-hi:#26479E;--btn-soft:rgba(30,58,138,.22);
--indigo:#6366F1;--ok:#10B981;--warn:#F59E0B;--bad:#F43F5E;--info:#38BDF8;--purple:#8B5CF6;--cyan:#22D3EE;--rose:#FB7185;
--ch-ok:#3F9E7C;--ch-warn:#C0913C;--ch-bad:#C25F6B;--ch-info:#4E90B4;--ch-pur:#7C6DAE;--ch-cyan:#48949E;--ch-ind:#6C7BB4;--ch-slate:#6B7686;
--link:#7FB0DC;--link-hi:#A9CDEB;--link-bg:rgba(127,176,220,.12);
--r-card:8px;--r-btn:6px;--r-chip:4px;
--shadow:0 4px 6px -1px rgba(0,0,0,.3),0 2px 4px -1px rgba(0,0,0,.2);
--sans:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
--mono:'JetBrains Mono','SF Mono',Consolas,monospace;
--side:244px;--head:60px;--dur:.17s}
*{box-sizing:border-box}html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--txt);font:14px/1.5 var(--sans);-webkit-font-smoothing:antialiased;overflow-x:hidden}
*{scrollbar-width:thin;scrollbar-color:#2A3342 var(--input)}
::-webkit-scrollbar{width:10px;height:10px}
::-webkit-scrollbar-track{background:var(--input)}
::-webkit-scrollbar-thumb{background:#2A3342;border-radius:6px;border:2px solid var(--input)}
::-webkit-scrollbar-thumb:hover{background:#3A465C}
::-webkit-scrollbar-corner{background:var(--input)}
svg{display:block}button,input,select,textarea{font-family:inherit}
:focus-visible{outline:2px solid var(--indigo);outline-offset:2px;border-radius:3px}
@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pop{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.5}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes sweep{0%{transform:translateX(-100%)}100%{transform:translateX(320%)}}
.shell{min-height:100vh;display:flex;flex-direction:column}
.head{position:sticky;top:0;z-index:50;height:var(--head);flex:none;display:flex;align-items:center;gap:10px;padding:0 14px;background:var(--surface);border-bottom:1px solid var(--line)}
.mark{width:30px;height:30px;border-radius:var(--r-btn);flex:none;display:grid;place-items:center;color:#fff;background:var(--btn)}
.ht{font-weight:700;font-size:14px;letter-spacing:-.01em;white-space:nowrap}
.hs{font-size:11px;color:var(--label);white-space:nowrap}
.sp{flex:1}
.gs{position:relative;width:264px;flex:none}
.gs input{width:100%;height:32px;border-radius:var(--r-btn);border:1px solid var(--line);background:var(--input);color:var(--txt);padding:0 10px 0 32px;font-size:13px;outline:none}
.gs input:focus{border-color:var(--line2)}
.gs i{position:absolute;left:9px;top:8px;color:var(--muted);font-style:normal}
.sres{position:absolute;top:38px;left:0;right:0;max-height:320px;overflow:auto;background:var(--overlay);border:1px solid var(--line2);border-radius:var(--r-card);box-shadow:var(--shadow);padding:5px;z-index:60;animation:rise .15s ease-out both}
.sres b{display:block;font-size:11px;letter-spacing:.02em;text-transform:uppercase;color:var(--label);padding:7px 9px 3px}
.sres a{display:flex;align-items:center;gap:8px;padding:6px 9px;border-radius:var(--r-btn);cursor:pointer;font-size:12.5px;color:var(--txt2);text-decoration:none}
.sres a:hover{background:var(--surface2);color:var(--txt)}
.live{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--txt2);padding:4px 9px;border-radius:var(--r-chip);border:1px solid var(--line);white-space:nowrap}
.dot{width:6px;height:6px;border-radius:50%;background:var(--ok);animation:blink 2s ease-out infinite;flex:none}
.dot.off{background:var(--muted);animation:none}
.body{display:flex;flex:1;min-height:0}
.side{position:sticky;top:var(--head);height:calc(100vh - var(--head));width:var(--side);flex:none;display:flex;flex-direction:column;overflow-y:auto;background:var(--surface);border-right:1px solid var(--line);z-index:45}
.brand{height:var(--head);display:flex;align-items:center;gap:9px;padding:0 13px;border-bottom:1px solid var(--line);flex:none}
.brand b{font-size:14px;letter-spacing:-.01em}
.brand span{display:block;font-size:11px;color:var(--label);letter-spacing:.02em;text-transform:uppercase;font-weight:700}
.nav{flex:1;padding:10px 8px}
.ng{font-size:11px;letter-spacing:.02em;text-transform:uppercase;color:var(--label);padding:12px 10px 5px;font-weight:700}
.ni{position:relative;display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:var(--r-btn);cursor:pointer;color:var(--txt2);font-size:13px;font-weight:500;margin-bottom:2px;border:1px solid transparent;transition:background var(--dur) ease-out,color var(--dur) ease-out}
.ni:hover{background:var(--surface2);color:var(--txt)}
.ni.on{background:var(--btn-soft);color:var(--txt);border-color:var(--line2)}
.ni.on::before{content:'';position:absolute;left:-8px;top:7px;bottom:7px;width:2px;border-radius:2px;background:var(--indigo)}
.ni i{width:16px;display:grid;place-items:center;flex:none;font-style:normal}
.ni em{margin-left:auto;min-width:18px;height:17px;padding:0 5px;border-radius:var(--r-chip);font-size:11px;font-weight:700;display:grid;place-items:center;font-style:normal;background:var(--input);color:var(--txt2)}
.sf{flex:none;padding:11px 12px;border-top:1px solid var(--line);font-size:11px;color:var(--label)}
.main{flex:1;min-width:0;padding:18px 20px 70px}
.page{max-width:1620px;margin:0 auto;animation:rise .18s ease-out both}
.ph{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.ph h1{margin:0;font-size:20px;font-weight:700;letter-spacing:-.01em;display:flex;align-items:center;gap:8px}
.ph p{margin:4px 0 0;font-size:13px;color:var(--label);max-width:82ch}
.bc{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--label);margin-bottom:8px;flex-wrap:wrap}
.pnl{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-card);box-shadow:var(--shadow);margin-bottom:12px;overflow:hidden}
.pnl-h{display:flex;align-items:center;gap:9px;padding:12px 16px;border-bottom:1px solid var(--line3);flex-wrap:wrap}
.pnl-h h3{margin:0;font-size:13px;font-weight:700}
.pnl-b{padding:16px}.pnl-b.t{padding:8px}
.grid{display:grid;gap:12px}
.kpis{grid-template-columns:repeat(5,minmax(0,1fr))}
.kpi{padding:13px 14px;border-radius:var(--r-card);border:1px solid var(--line);background:var(--surface);transition:border-color var(--dur) ease-out}
.kpi:hover{border-color:var(--line2)}
.kl{font-size:11px;letter-spacing:.02em;text-transform:uppercase;color:var(--label);font-weight:700;display:flex;align-items:center;gap:6px}
.kv{font-size:26px;font-weight:700;letter-spacing:-.02em;margin-top:6px;line-height:1;font-variant-numeric:tabular-nums}
.kd{font-size:11px;color:var(--txt2);margin-top:5px}
.chip{display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:var(--r-chip);font-size:11px;font-weight:600;border:1px solid;white-space:nowrap;line-height:1.6}
.mono{font-family:var(--mono)}.dim{color:var(--label)}.mut{color:var(--txt2)}
.ib{position:relative;display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:var(--r-btn);border:1px solid var(--line2);background:transparent;color:var(--txt2);cursor:pointer;transition:background var(--dur) ease-out,color var(--dur) ease-out,border-color var(--dur) ease-out,transform var(--dur) ease-out}
.ib:hover{background:var(--surface2);color:var(--txt)}
.ib:active{transform:translateY(1px)}
.ib.pri{background:var(--btn);border-color:transparent;color:#fff}
.ib.pri:hover{background:var(--btn-hi);color:#fff}
.ib.gh{border-color:transparent}
.ib.gh:hover{background:var(--btn-soft);color:var(--txt)}
.ib.dgr{border-color:rgba(244,63,94,.34);color:var(--bad)}
.ib.dgr:hover{background:rgba(244,63,94,.13);border-color:var(--bad)}
.ib.ok{border-color:rgba(16,185,129,.34);color:var(--ok)}
.ib.ok:hover{background:rgba(16,185,129,.12);border-color:var(--ok)}
.ib.xs{width:24px;height:24px;border-radius:var(--r-chip)}
.ib.sm{width:28px;height:28px}
.ib.lg{width:38px;height:38px}
.ib[disabled]{opacity:.38;cursor:not-allowed;transform:none}
.ib.on{background:var(--btn-soft);border-color:var(--indigo);color:var(--txt)}
.ib.busy svg{animation:spin .8s linear infinite}
.ibgrp{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--line);border-radius:calc(var(--r-btn) + 3px);background:var(--input)}
.ibgrp .ib{border-color:transparent}
.ibgrp .ib:hover{background:var(--surface2)}
#tip{position:fixed;z-index:200;pointer-events:none;opacity:0;transform:translateY(3px);transition:opacity .13s ease-out,transform .13s ease-out;background:var(--overlay);color:var(--txt);border:1px solid var(--line2);border-radius:var(--r-chip);box-shadow:var(--shadow);padding:5px 9px;font-size:11.5px;font-weight:600;white-space:nowrap;max-width:280px}
#tip.on{opacity:1;transform:none}
#tip .arw{position:absolute;width:7px;height:7px;background:var(--overlay);transform:rotate(45deg)}
.inp,select.inp,textarea.inp{height:32px;border-radius:var(--r-btn);border:1px solid var(--line);background:var(--input);color:var(--txt);padding:0 10px;font-size:13px;outline:none;width:auto}
textarea.inp{height:auto;padding:8px 10px;resize:vertical;line-height:1.5}
.inp:focus{border-color:var(--indigo)}
.inp.err{border-color:var(--bad)}
select.inp{appearance:none;cursor:pointer;padding-right:26px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 9px center}
label.fl{display:block;font-size:11px;letter-spacing:.02em;text-transform:uppercase;color:var(--label);font-weight:700;margin-bottom:5px}
.msg{font-size:11px;color:var(--bad);margin-top:4px}
.fb{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:8px}
.views{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.views>span{font-size:11px;letter-spacing:.02em;text-transform:uppercase;color:var(--label);font-weight:700}
.vc{display:inline-flex;align-items:center;gap:6px;padding:4px 6px 4px 9px;border-radius:var(--r-btn);font-size:11.5px;border:1px solid var(--line);color:var(--txt2);user-select:none}
.vc:hover{border-color:var(--line2);color:var(--txt)}
.vc.on{background:var(--btn-soft);border-color:var(--indigo);color:var(--txt)}
.vc.drag{opacity:.35}.vc.over{border-color:var(--indigo)}
.vc .nm{cursor:grab}
.bulk{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:var(--r-card);margin-bottom:10px;flex-wrap:wrap;background:var(--btn-soft);border:1px solid var(--line2);animation:rise .15s ease-out both}
.tw{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:13px;line-height:1.4}
thead th{background:var(--surface);color:var(--label);font-size:11px;letter-spacing:.02em;text-transform:uppercase;font-weight:700;text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);white-space:nowrap;position:sticky;top:0;z-index:2}
thead th .th{display:inline-flex;align-items:center;gap:5px}
tbody td{padding:10px 12px;border-bottom:1px solid var(--line3);vertical-align:middle}
tbody tr{transition:background var(--dur) ease-out}
tbody tr:hover{background:var(--surface2)}
tbody tr.sel{background:var(--btn-soft)}
tbody tr.cl{cursor:pointer}
tbody tr:last-child td{border-bottom:none}
.tn{font-weight:600}.ts{font-size:11px;color:var(--label);margin-top:2px}
.trunc{max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
input[type=checkbox]{appearance:none;width:15px;height:15px;border-radius:var(--r-chip);border:1.5px solid var(--line2);background:var(--input);cursor:pointer;position:relative;flex:none}
input[type=checkbox]:checked{background:var(--btn);border-color:var(--indigo)}
input[type=checkbox]:checked::after{content:'';position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(42deg)}
.scrim{position:fixed;inset:0;background:var(--scrim);z-index:70;animation:fade .15s both}
.mw{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:16px;overflow:auto}
.mdl{width:min(600px,100%);background:var(--overlay);border:1px solid var(--line2);border-radius:var(--r-card);box-shadow:var(--shadow);animation:pop .17s ease-out both;max-height:90vh;display:flex;flex-direction:column}
.mdl-h{padding:13px 16px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:9px}
.mdl-h h3{margin:0;font-size:14px;font-weight:700}
.mdl-b{padding:16px;overflow-y:auto}
.mdl-f{padding:12px 16px;border-top:1px solid var(--line);display:flex;gap:8px;justify-content:flex-end}
.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin-bottom:13px;overflow-x:auto}
.tab{padding:8px 12px;font-size:13px;font-weight:600;color:var(--txt2);cursor:pointer;border-radius:var(--r-btn) var(--r-btn) 0 0;white-space:nowrap;border:1px solid transparent;border-bottom:none;position:relative;display:flex;align-items:center;gap:6px;background:none}
.tab:hover{color:var(--txt);background:var(--surface2)}
.tab.on{color:var(--txt);background:var(--btn-soft);border-color:var(--line)}
.tab.on::after{content:'';position:absolute;left:8px;right:8px;bottom:-1px;height:2px;background:var(--indigo)}
.tab u{font-size:11px;opacity:.72;text-decoration:none}
.desc{border:1px solid var(--line);border-radius:var(--r-card);overflow:hidden}
.dr{display:flex;border-bottom:1px solid var(--line3)}.dr:last-child{border-bottom:none}
.dk{width:200px;flex:none;padding:9px 12px;background:var(--input);font-size:11px;color:var(--label);font-weight:700}
.dv{flex:1;padding:9px 12px;font-size:13px;min-width:0;word-break:break-word;display:flex;flex-direction:column;gap:5px;justify-content:center}
.dv .s{font-size:11px;color:var(--label)}
.lf{display:flex;flex-direction:column;gap:5px}
.lk{display:inline-flex;align-items:center;gap:6px;color:var(--link);font-weight:500;font-size:12.5px;text-decoration:none;cursor:pointer;padding:2px 5px;margin:-2px -5px;border-radius:var(--r-chip);width:fit-content;transition:color var(--dur) ease-out,background var(--dur) ease-out}
.lk:hover{color:var(--link-hi);background:var(--link-bg)}
.lk em{font-style:normal;font-size:11px;color:var(--label);font-weight:400}
.code{background:var(--input);border:1px solid var(--line);border-radius:var(--r-card);padding:12px;font-family:var(--mono);font-size:12px;line-height:1.6;color:var(--txt);overflow:auto;max-height:300px;white-space:pre;margin:0}
.code .k{color:var(--info)}.code .g{color:var(--ok)}.code .r{color:var(--bad)}.code .c{color:var(--muted)}.code .w{color:var(--warn)}
.al{display:flex;gap:10px;padding:11px 12px;border-radius:var(--r-card);border:1px solid;margin-bottom:12px;font-size:12.5px}
.al b{display:block;margin-bottom:2px}
.al.i{border-color:rgba(56,189,248,.3);background:rgba(56,189,248,.07);color:var(--txt2)}
.al.s{border-color:rgba(16,185,129,.3);background:rgba(16,185,129,.06);color:var(--txt2)}
.al.w{border-color:rgba(245,158,11,.3);background:rgba(245,158,11,.06);color:var(--txt2)}
.al.d{border-color:rgba(244,63,94,.3);background:rgba(244,63,94,.06);color:var(--txt2)}
.sect{font-size:11px;letter-spacing:.02em;text-transform:uppercase;color:var(--label);font-weight:700;margin:14px 0 8px}
.rule{border:1px solid var(--line);border-radius:var(--r-card);padding:12px;margin-bottom:8px;background:var(--surface)}
.rule.hit{border-color:rgba(244,63,94,.28)}
.rule.ok{border-color:rgba(16,185,129,.26)}
.rh{display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap}
.rh b{font-size:13px}
.evi{font-size:12px;color:var(--txt2);padding:6px 0 6px 10px;border-left:2px solid var(--warn);margin-top:6px}
.evi b{color:var(--txt);display:inline}
.lg{display:flex;flex-direction:column;gap:6px}
.lgi{display:flex;align-items:center;gap:8px;font-size:11.5px}
.lgi i{width:11px;height:11px;border-radius:2px;flex:none;position:relative;overflow:hidden}
.lgi i.p::after{content:'';position:absolute;inset:0;background-image:repeating-linear-gradient(45deg,rgba(11,13,20,.5) 0 2px,transparent 2px 5px)}
.lgi span{flex:1;color:var(--txt2)}.lgi b{font-family:var(--mono)}
.lgi u{font-family:var(--mono);font-size:11px;color:var(--label);text-decoration:none;width:36px;text-align:right}
.stack{display:flex;height:16px;border-radius:var(--r-chip);overflow:hidden;border:1px solid var(--line);background:var(--input)}
.stack>div{position:relative;display:grid;place-items:center;font:700 11px/1 var(--mono);color:rgba(11,13,20,.75);min-width:0}
.stack>div.p::after{content:'';position:absolute;inset:0;background-image:repeating-linear-gradient(45deg,rgba(11,13,20,.42) 0 3px,transparent 3px 7px)}
.stack>div span{position:relative;z-index:1}
.bars{display:flex;flex-direction:column;gap:8px}
.bar{display:grid;grid-template-columns:96px 1fr 44px;align-items:center;gap:9px;font-size:11.5px}
.bar .t{height:10px;border-radius:3px;background:var(--surface2);overflow:hidden}
.bar .t>i{display:block;height:100%;position:relative}
.bar .t>i.p::after{content:'';position:absolute;inset:0;background-image:repeating-linear-gradient(45deg,rgba(11,13,20,.4) 0 3px,transparent 3px 7px)}
.empty{padding:30px 14px;text-align:center;color:var(--label)}
.empty b{display:block;color:var(--txt2);font-size:13px;margin-top:8px}
.feed{max-height:300px;overflow-y:auto}
.ev{display:flex;gap:9px;padding:6px 8px;border-radius:var(--r-btn);font-size:11.5px}
.ev:hover{background:var(--surface2)}
.ev u{font-family:var(--mono);font-size:11px;color:var(--muted);flex:none;width:44px;text-decoration:none}
.ev i{width:6px;height:6px;border-radius:50%;flex:none;margin-top:6px}
.ev span{flex:1;color:var(--txt2)}.ev b{color:var(--txt)}
.sim{position:sticky;top:calc(var(--head) + 14px)}
.ctl{margin-bottom:12px}
.cl{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--txt2);margin-bottom:5px;font-weight:600}
.cl b{margin-left:auto;font-family:var(--mono);font-size:12px;color:var(--link)}
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:4px;border-radius:2px;background:var(--surface2);outline:none;cursor:pointer}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:var(--indigo);border:2px solid var(--surface);cursor:pointer}
input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--indigo);border:2px solid var(--surface);cursor:pointer}
.sw{display:flex;align-items:center;gap:9px;margin-bottom:9px;cursor:pointer;user-select:none}
.swt{width:32px;height:18px;border-radius:9px;background:var(--surface2);border:1px solid var(--line);position:relative;transition:background var(--dur) ease-out;flex:none}
.swt::after{content:'';position:absolute;left:2px;top:1.5px;width:12px;height:12px;border-radius:50%;background:var(--muted);transition:left var(--dur) ease-out,background var(--dur) ease-out}
.sw.on .swt{background:var(--btn);border-color:var(--indigo)}
.sw.on .swt::after{left:16px;background:#fff}
.sw span{font-size:12px;color:var(--txt2)}
.step{display:flex;align-items:center;gap:4px}
.step b{font-family:var(--mono);font-size:12px;color:var(--txt);min-width:52px;text-align:center}
.prog{height:6px;border-radius:3px;background:var(--surface2);overflow:hidden;position:relative}
.prog>i{display:block;height:100%;background:var(--ch-ind);transition:width .3s ease-out}
.scan{position:absolute;left:0;right:0;top:0;height:2px;background:var(--ch-ind);opacity:.5;animation:sweep 2.2s linear infinite}
.job{border:1px solid var(--line);border-radius:var(--r-card);padding:12px;background:var(--surface);margin-bottom:9px;position:relative;overflow:hidden}
.tree{font-size:12.5px}.tn2{padding:5px 0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tn2 u{width:13px;height:1px;background:var(--line2);flex:none}
.toasts{position:fixed;right:16px;bottom:16px;z-index:130;display:flex;flex-direction:column;gap:8px;max-width:min(380px,calc(100vw - 32px))}
.toast{display:flex;gap:10px;padding:11px 12px;border-radius:var(--r-card);border:1px solid var(--line2);background:var(--overlay);box-shadow:var(--shadow);animation:rise .16s both;font-size:12.5px}
.toast b{display:block;margin-bottom:2px}.toast span{color:var(--txt2);font-size:11.5px}
.osb{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;padding:2px 6px;border-radius:var(--r-chip);border:1px solid}
.osb.linux{color:var(--ok);border-color:rgba(16,185,129,.3);background:rgba(16,185,129,.13)}
.osb.windows{color:var(--info);border-color:rgba(56,189,248,.3);background:rgba(56,189,248,.13)}
.st{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px}
.pill{font-family:var(--mono);font-size:11px;padding:2px 6px;border-radius:var(--r-chip);border:1px solid var(--line);color:var(--txt2);background:var(--input)}
.mob{display:none}
@media(max-width:1400px){.kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:1150px){:root{--side:62px}.brand div,.ni span,.ng,.sf{display:none}.ni{justify-content:center;padding:10px 0}.ni em{position:absolute;top:2px;right:2px}.gs{width:180px}}
@media(max-width:900px){.side{position:fixed;left:0;top:0;bottom:0;height:100vh;width:244px;transform:translateX(-100%);transition:transform .2s ease-out;z-index:75}
.side.open{transform:none}.side.open .brand div,.side.open .ni span,.side.open .ng,.side.open .sf{display:block}
.side.open .ni{justify-content:flex-start;padding:8px 10px}.mob{display:inline-grid}.gs,.hs,.live{display:none}
.main{padding:14px 12px 60px}.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.ph h1{font-size:18px}.dk{width:130px}.sim{position:static}}
@media(max-width:560px){.kpis{grid-template-columns:1fr}.bar{grid-template-columns:74px 1fr 40px}}
</style>
</head>
<body>
<div id="tip" role="tooltip" aria-hidden="true"></div>
<div id="app"></div><div id="lay"></div><div class="toasts" id="toasts"></div>
<script>
(function(){
'use strict';
const P={grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',server:'M3 4h18v6H3zM3 14h18v6H3zM6.5 7h.01M6.5 17h.01',layers:'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z',bug:'M8 6a4 4 0 018 0M6 10h12v4a6 6 0 01-12 0v-4zM3 12h3M18 12h3',task:'M9 5h9M9 12h9M9 19h9M4 5l1.5 1.5L8 4M4 12l1.5 1.5L8 11M4 19l1.5 1.5L8 18',radar:'M12 3a9 9 0 109 9M12 12l6-6M12 12v-4',search:'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4.2-4.2',bell:'M18 9a6 6 0 10-12 0c0 6-2 7-2 7h16s-2-1-2-7M13.7 20a2 2 0 01-3.4 0',gear:'M12 9a3 3 0 100 6 3 3 0 000-6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 007.5 19.4l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.6 1.6 0 003 15a2 2 0 110-4h.1A1.6 1.6 0 004.6 7.5l-.1-.1a2 2 0 112.8-2.8l.1.1A1.6 1.6 0 009 3.6V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1A1.6 1.6 0 0021 9a2 2 0 110 4',x:'M18 6L6 18M6 6l12 12',check:'M20 6L9 17l-5-5',xc:'M12 3a9 9 0 100 18 9 9 0 000-18zM15 9l-6 6M9 9l6 6',warn:'M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L14.7 3.9a2 2 0 00-3.4 0zM12 9v4M12 17h.01',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',copy:'M9 9h10v12H9zM5 15H3V3h12v2',dl:'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',play:'M6 3l14 9-14 9V3z',pause:'M7 4h3v16H7zM14 4h3v16h-3z',refresh:'M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5',plus:'M12 5v14M5 12h14',minus:'M5 12h14',trash:'M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6',edit:'M11 4H4v16h16v-7M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4 9.5-9.5z',link:'M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7',eye:'M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7zM12 9a3 3 0 100 6 3 3 0 000-6z',drag:'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01',arrow:'M5 12h14M13 6l6 6-6 6',back:'M19 12H5M11 18l-6-6 6-6',term:'M4 3h16v18H4zM8 9l3 3-3 3M13 15h4',win:'M3 5.5l7.5-1v7H3zM12.5 4.2L21 3v8.5h-8.5zM3 12.5h7.5v7L3 18.5zM12.5 12.5H21V21l-8.5-1.2z',fire:'M12 2s4 4 4 8a4 4 0 01-8 0c0-1 .5-2 .5-2S6 11 6 14a6 6 0 1012 0c0-6-6-12-6-12z',db:'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',branch:'M6 3v12M18 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM18 9a9 9 0 01-9 9',undo:'M3 7v6h6M3.5 13a9 9 0 102.6-6.4L3 9',menu:'M3 6h18M3 12h18M3 18h18',filter:'M3 4h18l-7 8v7l-4 2v-9L3 4z',star:'M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3z',zap:'M13 2L3 14h8l-1 8 10-12h-8l1-8z',port:'M9 3h6v6h3v6H6V9h3V3zM12 15v6',file:'M14 2H6v20h12V6l-4-4zM14 2v4h4M9 13h6M9 17h6',hist:'M3 3v6h6M3.5 9a9 9 0 102.1-3.4L3 9M12 7v5l4 2',net:'M4 12h16M4 6h16M4 18h16',rtr:'M3 9h18v6H3zM7 9V6h10v3M7 15v3h10v-3M12 12h.01',bp:'M3 3h18v4H3zM3 10h18v4H3zM3 17h18v4H3z',is:'M4 4h16v16H4zM8 8h8v8H8z',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',sortA:'M11 5h10M11 9h7M11 13h4M3 17l3 3 3-3M6 4v16',sortD:'M11 5h4M11 9h7M11 13h10M3 7l3-3 3 3M6 4v16',save:'M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8',more:'M12 5h.01M12 12h.01M12 19h.01',ext:'M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3',chart:'M3 3v18h18M7 15l4-5 3 3 5-7'};
const ic=(n,s)=>'<svg width="'+(s||16)+'" height="'+(s||16)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+(P[n]||P.grid)+'"/></svg>';
const C={ok:'#10B981',warn:'#F59E0B',bad:'#F43F5E',info:'#38BDF8',pur:'#8B5CF6',cyan:'#22D3EE',rose:'#FB7185',ind:'#6366F1',dim:'#475569'};
const CH={ok:'#3F9E7C',warn:'#C0913C',bad:'#C25F6B',info:'#4E90B4',pur:'#7C6DAE',cyan:'#48949E',ind:'#6C7BB4',slate:'#6B7686'};
const $=s=>document.querySelector(s);
const H=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=p=>p+Math.random().toString(36).slice(2,7).toUpperCase();
const uniq=a=>a.filter((v,i)=>a.indexOf(v)===i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=a=>a[Math.floor(Math.random()*a.length)];
const NOW=Date.now(),mins=n=>new Date(NOW-n*6e4).toISOString(),now=()=>new Date().toISOString();
const hm=t=>t?new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}):'—';
const dt=t=>t?new Date(t).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
const rel=t=>{if(!t)return'—';const s=Math.max(0,(Date.now()-new Date(t))/1e3);return s<60?Math.floor(s)+' с':s<3600?Math.floor(s/60)+' мин':s<86400?Math.floor(s/3600)+' ч':Math.floor(s/86400)+' дн'};
function lev(a,b){const m=[];for(let i=0;i<=b.length;i++)m[i]=[i];for(let j=0;j<=a.length;j++)m[0][j]=j;for(let i=1;i<=b.length;i++)for(let j=1;j<=a.length;j++)m[i][j]=b[i-1]===a[j-1]?m[i-1][j-1]:Math.min(m[i-1][j-1]+1,m[i][j-1]+1,m[i-1][j]+1);return m[b.length][a.length]}
function dl(n,t,ty){try{const b=new Blob([t],{type:ty||'application/json;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(u),400)}catch(e){}}
function cp(t){try{if(navigator.clipboard)navigator.clipboard.writeText(t);else{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}}catch(e){}}
/* ===== SEED ===== */
const BPS=[{id:'bp1',n:'Финансовый учёт',o:'Финансовый директор',c:'critical',d:'Бухгалтерский и налоговый учёт, отчётность'},{id:'bp2',n:'Клиентский веб-канал',o:'Директор по цифровым каналам',c:'high',d:'Онлайн-банкинг и дистанционное обслуживание'},{id:'bp3',n:'Аутентификация и доступ',o:'Директор по ИТ',c:'critical',d:'Корпоративный доступ, SSO, учётные записи'},{id:'bp4',n:'Управление техпроцессом',o:'Директор производства',c:'critical',d:'АСУ ТП, диспетчеризация линии'}];
const OKS=[{id:'ok1',bp:'bp1',cat:'1',n:'ОКИИ Финансовый контур',d:'Учётная инфраструктура и отчётность',j:'Простой > 24 ч → санкции ФНС и срыв обязательств'},{id:'ok2',bp:'bp2',cat:'2',n:'ОКИИ Веб-каналы',d:'Клиентские веб-сервисы',j:'Простой > 4 ч → SLA-штрафы и репутационный ущерб'},{id:'ok3',bp:'bp3',cat:'1',n:'ОКИИ Идентификация',d:'Active Directory и PKI',j:'Компрометация → контроль домена, утечка УЗ'},{id:'ok4',bp:'bp4',cat:'1',n:'ОКИИ АСУ ТП',d:'Управление производственной линией',j:'Нарушение → угроза жизни персонала'}];
const ISS=[{id:'is1',ok:'ok1',n:'ИС 1С:Предприятие',d:'Учётная система финансового блока'},{id:'is2',ok:'ok2',n:'ИС Корпоративный портал',d:'Публичный веб-сервис'},{id:'is3',ok:'ok3',n:'ИС Active Directory',d:'Каталог и сертификаты'},{id:'is4',ok:'ok4',n:'ИС Шлюз Modbus',d:'Промышленный шлюз АСУ ТП'}];
const NETS=[{id:'n1',n:'DMZ / Database',cidr:'10.10.5.0/24',vlan:50,gw:'d1',seg:'DMZ',z:'untrust'},{id:'n2',n:'Internal / AD',cidr:'10.10.1.0/24',vlan:10,gw:'d2',seg:'Internal',z:'trust'},{id:'n3',n:'Office / VLAN 8',cidr:'10.10.8.0/24',vlan:8,gw:'d2',seg:'Office',z:'trust'},{id:'n4',n:'Legacy / VLAN 9',cidr:'10.10.9.0/24',vlan:9,gw:'d2',seg:'Legacy',z:'quarantine'},{id:'n5',n:'OT / Cell 3',cidr:'10.10.20.0/24',vlan:20,gw:'d3',seg:'OT',z:'industrial'}];
const DEVS=[{id:'d1',n:'fw-dmz-01',v:'Cisco',m:'Firepower 2110',ip:'10.0.0.1',role:'Межсетевой экран DMZ',os:'FXOS',seg:'Perimeter',mg:'ssh',if:[{n:'Gi0/0',ip:'10.10.5.1',cidr:'10.10.5.0/24',vlan:50,st:'up',z:'untrust'},{n:'Gi0/1',ip:'10.10.1.1',cidr:'10.10.1.0/24',vlan:10,st:'up',z:'trust'}]},{id:'d2',n:'sw-core-01',v:'Cisco',m:'Catalyst 9500',ip:'10.0.0.2',role:'Ядро L3',os:'IOS-XE',seg:'Core',mg:'ssh',if:[{n:'Vlan10',ip:'10.10.1.1',cidr:'10.10.1.0/24',vlan:10,st:'up',z:'trust'},{n:'Vlan8',ip:'10.10.8.1',cidr:'10.10.8.0/24',vlan:8,st:'up',z:'trust'},{n:'Vlan9',ip:'10.10.9.1',cidr:'10.10.9.0/24',vlan:9,st:'up',z:'quarantine'}]},{id:'d3',n:'gw-ot-01',v:'Phoenix Contact',m:'mGuard',ip:'10.0.0.3',role:'Шлюз OT-периметра',os:'embedded',seg:'OT',mg:'web',if:[{n:'ETH0',ip:'10.10.1.254',cidr:'10.10.1.0/24',vlan:10,st:'up',z:'trust'},{n:'ETH1',ip:'10.10.20.1',cidr:'10.10.20.0/24',vlan:20,st:'up',z:'industrial'}]}];
const CRIT={critical:{l:'Критическая',c:C.bad,ch:CH.bad,w:1},high:{l:'Высокая',c:C.rose,ch:CH.warn,w:.78},medium:{l:'Средняя',c:C.warn,ch:CH.info,w:.5},low:{l:'Низкая',c:C.info,ch:CH.cyan,w:.26}};
const SEV={critical:{l:'Критическая',c:C.bad,ch:CH.bad,w:4},high:{l:'Высокая',c:C.rose,ch:CH.warn,w:3},medium:{l:'Средняя',c:C.warn,ch:CH.info,w:2},low:{l:'Низкая',c:C.info,ch:CH.cyan,w:1}};
const AST=[
{id:'a1',host:'srv-db-01.corp.local',ip:'10.10.5.20',os:'linux',osn:'Ubuntu 20.04 LTS',crit:'critical',own:'Иванов И.И.',unit:'Отдел БД',src:'agent',seen:mins(7),edr:true,net:'n1',bp:'bp1',ok:'ok1',is:'is1'},
{id:'a2',host:'srv-app-01.corp.local',ip:'10.10.5.21',os:'linux',osn:'Ubuntu 22.04 LTS',crit:'high',own:'Петров П.П.',unit:'Отдел приложений',src:'ssh',seen:mins(23),edr:true,net:'n1',bp:'bp1',ok:'ok1',is:'is1'},
{id:'a3',host:'srv-web-01.corp.local',ip:'10.10.5.22',os:'linux',osn:'CentOS 7',crit:'medium',own:'Сидоров С.С.',unit:'Отдел веб',src:'ssh',seen:mins(96),edr:false,net:'n1',bp:'bp2',ok:'ok2',is:'is2'},
{id:'a4',host:'dc-01.corp.local',ip:'10.10.1.10',os:'windows',osn:'Windows Server 2019',crit:'critical',own:'Администраторы AD',unit:'ИТ-инфраструктура',src:'wmi',seen:mins(12),edr:true,net:'n2',bp:'bp3',ok:'ok3',is:'is3'},
{id:'a5',host:'ca-01.corp.local',ip:'10.10.1.11',os:'windows',osn:'Windows Server 2022',crit:'critical',own:'Администраторы PKI',unit:'ИТ-инфраструктура',src:'winrm',seen:mins(41),edr:true,net:'n2',bp:'bp3',ok:'ok3',is:'is3'},
{id:'a6',host:'ws-042.corp.local',ip:'10.10.8.42',os:'windows',osn:'Windows 10 22H2',crit:'low',own:'Кузнецова А.В.',unit:'Бухгалтерия',src:'agent',seen:mins(4),edr:true,net:'n3',bp:'bp1',ok:'ok1',is:'is1'},
{id:'a7',host:'legacy-app.corp.local',ip:'10.10.9.15',os:'windows',osn:'Windows Server 2008 R2',crit:'high',own:'Николаев Д.А.',unit:'Производство',src:'wmi',seen:mins(2140),edr:false,net:'n4',bp:'bp1',ok:'ok1',is:'is1'},
{id:'a8',host:'plc-gw-01.ot.local',ip:'10.10.20.5',os:'linux',osn:'Debian 11 embedded',crit:'critical',own:'Служба АСУ ТП',unit:'Производство',src:'collector',seen:mins(180),edr:false,net:'n5',bp:'bp4',ok:'ok4',is:'is4'}];
const SWS=[{id:'w1',a:'a1',n:'postgresql-13',v:'13.2-1',vd:'PostgreSQL GD',cve:'CVE-2023-2454',cvss:7.5,epss:.14},{id:'w2',a:'a1',n:'openssh-server',v:'8.2p1-4',vd:'OpenBSD',cve:'CVE-2023-38408',cvss:9.8,epss:.61},{id:'w3',a:'a1',n:'openssl',v:'1.1.1f',vd:'OpenSSL',cve:'CVE-2022-0778',cvss:7.5,epss:.28},{id:'w4',a:'a2',n:'nginx',v:'1.18.0',vd:'F5 NGINX',cve:'CVE-2021-23017',cvss:7.7,epss:.19},{id:'w5',a:'a2',n:'tomcat9',v:'9.0.50',vd:'Apache',cve:'CVE-2022-29885',cvss:7.5,epss:.11},{id:'w6',a:'a2',n:'redis-server',v:'6.0.6',vd:'Redis',cve:'CVE-2022-0543',cvss:10,epss:.83},{id:'w7',a:'a2',n:'openssh-server',v:'8.2p1-4',vd:'OpenBSD',cve:'CVE-2023-38408',cvss:9.8,epss:.61},{id:'w8',a:'a3',n:'httpd',v:'2.4.49',vd:'Apache',cve:'CVE-2021-41773',cvss:9.8,epss:.94},{id:'w9',a:'a3',n:'openssh-server',v:'8.2p1-4',vd:'OpenBSD',cve:'CVE-2023-38408',cvss:9.8,epss:.61},{id:'w10',a:'a3',n:'openssl',v:'1.1.1f',vd:'OpenSSL',cve:'CVE-2022-0778',cvss:7.5,epss:.28},{id:'w11',a:'a4',n:'Active Directory',v:'10.0.17763',vd:'Microsoft',cve:null,cvss:0,epss:0},{id:'w12',a:'a4',n:'openssl',v:'1.1.1f',vd:'OpenSSL',cve:'CVE-2022-0778',cvss:7.5,epss:.28},{id:'w13',a:'a5',n:'AD CS',v:'10.0.20348',vd:'Microsoft',cve:null,cvss:0,epss:0},{id:'w14',a:'a6',n:'Backup Agent',v:'4.2.1',vd:'Contoso',cve:null,cvss:0,epss:0},{id:'w15',a:'a7',n:'SQL Server 2014',v:'12.0.2000',vd:'Microsoft',cve:'CVE-2020-0618',cvss:8.8,epss:.35},{id:'w16',a:'a7',n:'Backup Agent',v:'4.2.1',vd:'Contoso',cve:null,cvss:0,epss:0},{id:'w17',a:'a7',n:'Legacy ERP',v:'3.7.0',vd:'Внутренняя разработка',cve:null,cvss:0,epss:0},{id:'w18',a:'a8',n:'modbus-gw',v:'2.1.4',vd:'OT Vendor',cve:null,cvss:0,epss:0},{id:'w19',a:'a8',n:'openssh-server',v:'8.2p1-4',vd:'OpenBSD',cve:'CVE-2023-38408',cvss:9.8,epss:.61}];
const SECSVC={linux:['auditd.service','rsyslog.service','edr-agent.service'],windows:['EventLog','WinDefend','Sysmon64','Sense']};
const FORB={linux:['telnet.socket','rsh.socket','tftp.socket'],windows:['TlntSvr','RemoteAccess','mrxsmb10']};
const EXTRA={linux:['cups.service','avahi-daemon.service'],windows:['Spooler','Fax']};
const SYSN=['svchost.exe','lsass.exe','services.exe','spoolsv.exe','dns.exe','winlogon.exe'];
const WL=['root','postgres','www-data','nginx','redis','tomcat','node_exporter','ntp','apache','LocalSystem','LOCAL SERVICE','NETWORK SERVICE','CORP\\svc-sql'];
const PRIV=['root','LocalSystem','NT AUTHORITY\\SYSTEM','CORP\\Administrator'];
const UWIN=/\\Users\\|\\Temp\\|\\AppData\\|\\ProgramData\\(?!Microsoft)/i,UNIX=/^\/(tmp|var\/tmp|dev\/shm|home)\//;
let SID=0;
const mk=(a,os,n,d,st,au,ac,bin,ports,o)=>Object.assign({id:'s'+(++SID),a:a,os:os,n:n,d:d,kind:'service',st:st,au:au,ac:ac,bin:bin,ports:ports||[],sw:null,dll:null,sddl:os==='windows'?'D:(A;;CCLCSWRPWPDTLOCRRC;;;SY)(A;;CCLCSWLOCRRC;;;BA)':null,fail:null,nnp:'no',prot:'no',ptmp:'no',src:null,conf:'confirmed',first:mins(4300),seen:null,app:false},o||{});
function seedSvc(){SID=0;const R=[
mk('a1','linux','sshd.service','OpenBSD SSH server','running','enabled','root','/usr/sbin/sshd',[22],{sw:'w2'}),
mk('a1','linux','postgresql@13-main.service','PostgreSQL 13 cluster','running','enabled','postgres','/usr/lib/postgresql/13/bin/postgres',[5432],{sw:'w1',app:true}),
mk('a1','linux','auditd.service','Security Auditing','running','masked','root','/sbin/auditd'),
mk('a1','linux','rsyslog.service','System Logging','running','enabled','root','/usr/sbin/rsyslogd'),
mk('a1','linux','node_exporter.service','Prometheus exporter','running','enabled','node_exporter','/usr/local/bin/node_exporter',[9100],{app:true,nnp:'yes',prot:'full',ptmp:'yes'}),
mk('a1','linux','backup-agent.service','Nightly backup','running','enabled','root','/tmp/backup-agent.sh',[],{app:true}),
mk('a2','linux','nginx.service','Web server','running','enabled','www-data','/usr/sbin/nginx',[80,443],{sw:'w4',app:true,nnp:'yes',prot:'full'}),
mk('a2','linux','tomcat.service','Apache Tomcat 9','running','enabled','tomcat','/opt/tomcat/bin/catalina.sh',[8080],{sw:'w5',app:true}),
mk('a2','linux','telnet.socket','Telnet socket','running','enabled','root','/usr/lib/systemd/systemd',[23],{kind:'socket'}),
mk('a2','linux','redis-server.service','Key-value store','running','enabled','redis','/usr/bin/redis-server',[6379],{sw:'w6',app:true}),
mk('a2','linux','auditd.service','Security Auditing','running','enabled','root','/sbin/auditd'),
mk('a2','linux','docker.service','Container engine','running','enabled','root','/usr/bin/dockerd'),
mk('a3','linux','httpd.service','Apache HTTP Server','running','enabled','apache','/usr/sbin/httpd',[80,443],{sw:'w8',app:true}),
mk('a3','linux','cups.service','CUPS scheduler','running','enabled','root','/usr/sbin/cupsd',[631]),
mk('a3','linux','sshd.service','OpenBSD SSH server','running','enabled','root','/usr/sbin/sshd',[22],{conf:'presumed',src:'ssh',sw:'w9'}),
mk('a3','linux','kworker-helper.service','Kernel Worker Helper','running','enabled','root','/dev/shm/.kworker',[],{app:true}),
mk('a3','linux','rsyslog.service','System Logging','running','enabled','root','/usr/sbin/rsyslogd'),
mk('a4','windows','NTDS','Active Directory Domain Services','running','automatic','LocalSystem','C:\\Windows\\System32\\lsass.exe',[389,636,88,445],{sw:'w11'}),
mk('a4','windows','Spooler','Print Spooler','running','automatic','LocalSystem','C:\\Windows\\System32\\spoolsv.exe'),
mk('a4','windows','EventLog','Windows Event Log','running','automatic','LOCAL SERVICE','C:\\Windows\\System32\\svchost.exe'),
mk('a4','windows','WinDefend','Microsoft Defender','stopped','disabled','LocalSystem','C:\\ProgramData\\Microsoft\\Defender\\MsMpEng.exe'),
mk('a4','windows','DNS','DNS Server','running','automatic','LocalSystem','C:\\Windows\\System32\\dns.exe',[53]),
mk('a4','windows','Sysmon64','System Monitor','running','automatic','LocalSystem','C:\\Windows\\Sysmon64.exe'),
mk('a5','windows','CertSvc','AD Certificate Services','running','automatic','LocalSystem','C:\\Windows\\System32\\certsrv.exe',[135,445],{sw:'w13'}),
mk('a5','windows','W3SVC','World Wide Web Publishing','running','automatic','LocalSystem','C:\\Windows\\System32\\svchost.exe',[80,443],{app:true}),
mk('a5','windows','AppHelper','Application Helper','running','automatic','LocalSystem','C:\\Windows\\System32\\svchost.exe',[],{app:true,dll:'C:\\Windows\\System32\\apphelper.dll',sddl:'D:(A;;CCLCSWRPWPDTLOCRSDRCWDWO;;;AU)(A;;CCLCSWRPWPDTLOCRRC;;;SY)'}),
mk('a5','windows','WindowsUpdateSvc','Windows Update Helper','running','automatic','LocalSystem','C:\\Users\\Public\\svchost.exe',[],{app:true,dll:'C:\\Users\\Public\\updhelper.dll'}),
mk('a5','windows','EventLog','Windows Event Log','running','automatic','LOCAL SERVICE','C:\\Windows\\System32\\svchost.exe'),
mk('a5','windows','WinDefend','Microsoft Defender','running','automatic','LocalSystem','C:\\ProgramData\\Microsoft\\Defender\\MsMpEng.exe'),
mk('a6','windows','BackupSvc','Backup Agent Service','running','automatic','LocalSystem','C:\\Program Files\\Backup Agent\\backup service.exe',[],{sw:'w14',app:true,fail:'restart 60s; run C:\\ProgramData\\backup\\notify.cmd'}),
mk('a6','windows','TermService','Remote Desktop Services','running','automatic','NETWORK SERVICE','C:\\Windows\\System32\\svchost.exe',[3389]),
mk('a6','windows','TlntSvr','Telnet','running','automatic','LocalSystem','C:\\Windows\\System32\\tlntsvr.exe',[23]),
mk('a6','windows','WinDefend','Microsoft Defender','running','automatic','LocalSystem','C:\\ProgramData\\Microsoft\\Defender\\MsMpEng.exe'),
mk('a6','windows','mrxsmb10','SMB 1.0 MiniRedirector','running','automatic','LocalSystem','C:\\Windows\\System32\\drivers\\mrxsmb10.sys',[],{kind:'driver'}),
mk('a7','windows','LegacyERP','Legacy ERP Service','running','automatic','CORP\\Administrator','D:\\ERP Server\\erp svc.exe',[8090],{sw:'w17',app:true}),
mk('a7','windows','MSSQLSERVER','SQL Server','running','automatic','CORP\\svc-sql','C:\\Program Files\\Microsoft SQL Server\\MSSQL12\\Binn\\sqlservr.exe',[1433],{sw:'w15',app:true}),
mk('a7','windows','BackupExec','Backup Exec Agent','running','automatic','LocalSystem','C:\\Program Files\\Backup Exec\\agent.exe',[],{sw:'w16',app:true,fail:'restart 30s; run C:\\scripts\\be-notify.cmd'}),
mk('a7','windows','RemoteRegistry','Remote Registry','running','automatic','LOCAL SERVICE','C:\\Windows\\System32\\svchost.exe'),
mk('a7','windows','WinDefend','Microsoft Defender','stopped','manual','LocalSystem','C:\\Program Files\\Defender\\MpCmdRun.exe'),
mk('a8','linux','modbus-gw.service','Modbus TCP Gateway','running','enabled','root','/opt/gw/modbusgw',[502],{sw:'w18',app:true}),
mk('a8','linux','sshd.service','OpenBSD SSH server','running','enabled','root','/usr/sbin/sshd',[22],{sw:'w19'}),
mk('a8','linux','auditd.service','Security Auditing','stopped','disabled','root','/sbin/auditd'),
mk('a8','linux','ntpd.service','Network Time','running','enabled','ntp','/usr/sbin/ntpd',[123])];
R.forEach(s=>{const a=AST.find(x=>x.id===s.a);s.src=s.src||a.src;s.seen=a.seen});return R}
const RULES=[
{id:'SEC-001',n:'Unquoted Service Path',sev:'high',mit:['T1574.009'],os:'windows',cmp:'CMP-04',t:s=>/\s/.test(s.bin)&&!/^".*"$/.test(s.bin)&&['automatic','delayed'].includes(s.au),e:'Путь в кавычках либо без пробелов',v:s=>s.bin},
{id:'SEC-002',n:'Слабые права на службу (SDDL)',sev:'critical',mit:['T1574.011'],os:'windows',cmp:'CMP-05',t:s=>/(A;;[^)]*(GA|WD|WO|DC|WP)[^)]*;;;(AU|WD|IU|BU))/.test(s.sddl||''),e:'Запись только SY / BA',v:s=>s.sddl},
{id:'SEC-003',n:'Бинарник вне доверенного каталога',sev:'critical',mit:['T1543.003'],os:null,cmp:'CMP-07',t:s=>s.os==='windows'?UWIN.test(s.bin)||UWIN.test(s.dll||''):UNIX.test(s.bin),e:'Системный доверенный каталог',v:s=>s.dll&&UWIN.test(s.dll)?s.dll:s.bin},
{id:'SEC-004',n:'Средство защиты отключено',sev:'critical',mit:['T1562.001'],os:null,cmp:'CMP-02',t:s=>(SECSVC[s.os]||[]).includes(s.n)&&(s.st!=='running'||['disabled','masked'].includes(s.au)),e:'running + enabled/automatic',v:s=>s.st+' / '+s.au},
{id:'SEC-005',n:'Избыточные привилегии УЗ',sev:'high',mit:['T1078.002'],os:null,cmp:'CMP-03',t:s=>s.app&&(PRIV.includes(s.ac)||/Administrator$/i.test(s.ac)),e:'Сервисная УЗ из whitelist',v:s=>s.ac},
{id:'SEC-006',n:'Запрещённая служба активна',sev:'high',mit:['T1021'],os:null,cmp:'CMP-01',t:s=>(FORB[s.os]||[]).includes(s.n)&&(s.st==='running'||['enabled','automatic'].includes(s.au)),e:'absent / disabled',v:s=>s.st+' / '+s.au},
{id:'SEC-007',n:'Persistence через failure actions',sev:'high',mit:['T1543.003'],os:'windows',cmp:'CMP-05',t:s=>/run\s+/i.test(s.fail||''),e:'Только restart / reboot',v:s=>s.fail},
{id:'SEC-008',n:'Нет флагов усиления systemd',sev:'medium',mit:[],os:'linux',cmp:'CMP-06',t:s=>s.app&&s.kind==='service'&&(s.nnp!=='yes'||s.prot==='no'),e:'NoNewPrivileges=yes, ProtectSystem≥full',v:s=>'NoNewPrivileges='+s.nnp+'; ProtectSystem='+s.prot},
{id:'SEC-009',n:'Имя-двойник системной службы',sev:'critical',mit:['T1036.005'],os:null,cmp:'CMP-07',t:s=>{const b=(s.os==='windows'?(s.dll||s.bin).split('\\').pop():s.n.replace(/\.service$/,'')).toLowerCase().replace(/\.exe$/,'');if(SYSN.map(x=>x.replace(/\.exe$/,'')).includes(b))return false;return SYSN.some(x=>{const d=lev(b,x.replace(/\.exe$/,''));return d>0&&d<=2})},e:'Точное совпадение с эталоном',v:s=>(s.dll||s.bin).split('\\').pop()},
{id:'SEC-010',n:'Лишняя служба на сервере',sev:'low',mit:[],os:null,cmp:'CMP-01',t:s=>{const a=A(s.a);if(!a||a.crit==='low')return false;if(s.os==='windows'&&s.n==='Spooler')return['a4','a5'].includes(a.id);return (EXTRA[s.os]||[]).includes(s.n)&&s.st==='running'},e:'disabled / absent',v:s=>s.st+' / '+s.au}];
const CMPS=[{id:'CMP-01',n:'Запрещённые и лишние службы отключены',norm:'CIS 2.1 · ФСТЭК ОПС',r:['SEC-006','SEC-010']},{id:'CMP-02',n:'Службы аудита и СЗИ активны',norm:'ФСТЭК РСБ · приказы 17/21/239',r:['SEC-004']},{id:'CMP-03',n:'УЗ запуска из разрешённого списка',norm:'ФСТЭК УПД',r:['SEC-005']},{id:'CMP-04',n:'Отсутствуют unquoted service paths',norm:'ФСТЭК УКФ',r:['SEC-001']},{id:'CMP-05',n:'Права на конфигурацию ограничены',norm:'ФСТЭК УКФ / ОЦЛ',r:['SEC-002','SEC-007']},{id:'CMP-06',n:'Профиль усиления прикладных служб',norm:'CIS Benchmarks',r:['SEC-008']},{id:'CMP-07',n:'Бинарники в доверенных каталогах',norm:'ФСТЭК ОПС / ОЦЛ',r:['SEC-003','SEC-009']}];
const ST={running:{c:C.ok,l:'Запущена'},stopped:{c:C.dim,l:'Остановлена'},failed:{c:C.bad,l:'Сбой'}};
const AU={enabled:{c:C.ok,l:'enabled'},disabled:{c:C.dim,l:'disabled'},masked:{c:C.bad,l:'masked'},automatic:{c:C.ok,l:'Automatic'},manual:{c:C.warn,l:'Manual'},delayed:{c:C.info,l:'Delayed'}};
const SRC={agent:{c:C.ok,l:'Агент'},ssh:{c:C.info,l:'SSH'},wmi:{c:C.cyan,l:'WMI'},winrm:{c:C.ind,l:'WinRM'},collector:{c:C.pur,l:'Коллектор'}};
const DSIM={speed:1,hosts:4,density:12,delay:400,par:2,tmo:180,viol:35,os:'both',tr:'ssh',inject:false,delta:true,paused:false};
const DF={q:'',os:'ALL',st:'ALL',au:'ALL',ac:'ALL',f:'ALL',a:'ALL',src:'ALL',conf:'ALL'};
const DAF={q:'',os:'ALL',crit:'ALL',edr:'ALL',net:'ALL'},DNF={q:'',z:'ALL',vlan:'ALL'},DDF={q:'',v:'ALL',mg:'ALL'};
let S={page:'dash',pid:null,tab:'',vm:{assets:'cards',networks:'cards',netdevices:'cards',services:'table'},
af:{...DAF},nf:{...DNF},df:{...DDF},f:{...DF},sort:{k:'risk',d:-1},sel:[],views:[],av:null,addingView:false,
assets:AST.map(x=>({...x})),svc:seedSvc(),sw:SWS.map(x=>({...x})),find:[],chk:[],tasks:[],acc:{},exc:{},wl:{},
modal:null,nav:false,sim:{...DSIM},jobs:[],ev:[],ft:'sec',cf:{cmp:'ALL',res:'ALL',os:'ALL'},tf:'ALL',gq:'',res:false,notif:false,seen:0};
let undo=null,timer=null;const KEY='efros-am-ds21';
function save(){try{localStorage.setItem(KEY,JSON.stringify({tasks:S.tasks,acc:S.acc,exc:S.exc,wl:S.wl,views:S.views,assets:S.assets,svc:S.svc}))}catch(e){}}
function load(){try{const p=JSON.parse(localStorage.getItem(KEY)||'null');if(!p)return;['tasks','acc','exc','wl','views'].forEach(k=>{if(p[k])S[k]=p[k]});if(p.assets&&p.assets.length)S.assets=p.assets;if(p.svc&&p.svc.length){S.svc=p.svc;SID=Math.max.apply(null,S.svc.map(s=>+String(s.id).slice(1)||0))}}catch(e){}}
const A=id=>S.assets.find(x=>x.id===id),SV=id=>S.svc.find(x=>x.id===id),BP=id=>BPS.find(x=>x.id===id),OK=id=>OKS.find(x=>x.id===id),IS=id=>ISS.find(x=>x.id===id),NT=id=>NETS.find(x=>x.id===id),DV=id=>DEVS.find(x=>x.id===id);
const openF=()=>S.find.filter(f=>!f.acc&&!f.exc);
const isOfOk=o=>ISS.filter(i=>i.ok===o),okOfBp=b=>OKS.filter(o=>o.bp===b);
const hOfIs=i=>S.assets.filter(a=>a.is===i),hOfOk=o=>{const x=isOfOk(o).map(i=>i.id);return S.assets.filter(a=>x.includes(a.is))};
const hOfBp=b=>{const o=okOfBp(b).map(x=>x.id),i=ISS.filter(y=>o.includes(y.ok)).map(y=>y.id);return S.assets.filter(a=>i.includes(a.is))};
const hOfNet=n=>S.assets.filter(a=>a.net===n),netsOfDev=d=>{const x=DV(d);return x?x.if.map(i=>NETS.find(n=>n.cidr===i.cidr)).filter(Boolean):[]};
const devOfNet=n=>{const x=NT(n);return x?DV(x.gw):null},ifOf=(d,n)=>{const x=DV(d);return x?x.if.find(i=>{const y=NETS.find(z=>z.cidr===i.cidr);return y&&y.id===n}):null};
const fOf=hs=>{const ids=hs.map(h=>h.id);return openF().filter(f=>ids.includes(f.a))};
function calc(){S.find=[];S.chk=[];S.svc.forEach(s=>{s.hits=[];RULES.forEach(r=>{if(r.os&&r.os!==s.os)return;if(S.wl[s.id]&&['SEC-005','SEC-008','SEC-010'].includes(r.id))return;let hit=false;try{hit=!!r.t(s)}catch(e){}if(!hit)return;const k=s.id+'|'+r.id,f={id:k,svc:s.id,a:s.a,rule:r.id,n:r.n,sev:r.sev,mit:r.mit,cmp:r.cmp,exp:r.e,val:r.v(s),os:s.os,acc:!!S.acc[k],exc:!!S.exc[s.id]};s.hits.push(f);S.find.push(f)});
const a=A(s.a),w=s.sw?S.sw.find(x=>x.id===s.sw):null;let risk=0;s.hits.forEach(f=>{if(!f.acc&&!f.exc)risk+=SEV[f.sev].w*7});
if(w&&w.cve){const ex=s.ports.length>0&&s.st==='running';risk=Math.max(risk,Math.round(w.cvss*4.2*(.55+(a?CRIT[a.crit].w:.5)*.45)+w.epss*22+(ex?12:0)));s.cveR={cve:w.cve,cvss:w.cvss,epss:w.epss,ex:ex,sw:w.n+' '+w.v}}else s.cveR=null;
s.risk=clamp(Math.round(risk),0,100);
CMPS.forEach(c=>{const rl=s.hits.filter(f=>c.r.includes(f.rule));if((c.id==='CMP-06'&&s.os==='windows')||(c.id==='CMP-04'&&s.os==='linux'))return;if(c.id==='CMP-06'&&!s.app)return;const bad=rl.filter(f=>!f.acc&&!f.exc);S.chk.push({id:s.id+'|'+c.id,svc:s.id,a:s.a,cmp:c.id,n:c.n,norm:c.norm,os:s.os,res:bad.length?'fail':rl.length?'acc':'pass',val:bad.length?bad.map(f=>f.val).join('; '):'соответствует'})})})}
const rc=v=>v>=75?CH.bad:v>=45?CH.warn:v>=20?CH.info:CH.ok;
const zc=z=>z==='untrust'?C.bad:z==='quarantine'?C.warn:z==='industrial'?C.pur:C.ok;
function ev(k,l,t){S.ev.unshift({id:uid('E'),ts:now(),k:k,l:l,t:t});S.ev=S.ev.slice(0,80)}
/* ===== UI ===== */
function B(o){const cls='ib'+(o.v?' '+o.v:'')+(o.sz?' '+o.sz:'')+(o.on?' on':'')+(o.busy?' busy':'');
return '<button type="button" class="'+cls+'" data-act="'+o.act+'"'+(o.id!=null?' data-id="'+H(o.id)+'"':'')+(o.val!=null?' data-val="'+H(o.val)+'"':'')+' data-tip="'+H(o.tip)+'"'+(o.key?' data-key="'+H(o.key)+'"':'')+' aria-label="'+H(o.tip)+'"'+(o.dis?' disabled':'')+'>'+ic(o.i,o.sz==='xs'?13:o.sz==='lg'?19:o.sz==='sm'?15:16)+'</button>'}
const chip=(c,t,i)=>'<span class="chip" style="color:'+c+';border-color:'+c+'57;background:'+c+'21">'+(i?ic(i,11):'')+H(t)+'</span>';
const osb=o=>'<span class="osb '+o+'">'+ic(o==='linux'?'term':'win',10)+(o==='linux'?'LINUX':'WIN')+'</span>';
const row=(k,v,s)=>'<div class="dr"><div class="dk">'+H(k)+'</div><div class="dv">'+v+(s?'<span class="s">'+H(s)+'</span>':'')+'</div></div>';
const desc=r=>'<div class="desc">'+r.filter(Boolean).join('')+'</div>';
const LK=(kind,id,label,sub)=>{const m={bp:'bp',ok:'shield',is:'is',asset:'server',net:'net',dev:'rtr',svc:'layers',sw:'db',cve:'bug'};
return id?'<span class="lk" data-nav="'+kind+':'+H(id)+'" role="link" tabindex="0">'+ic(m[kind]||'link',12)+H(label)+(sub?'<em>'+H(sub)+'</em>':'')+'</span>':'<span class="dim">не определено</span>'};
const lf=(k,arr)=>row(k,'<div class="lf">'+(arr.filter(Boolean).length?arr.filter(Boolean).join(''):'<span class="dim">—</span>')+'</div>');
function tbl(head,rows){return '<div class="tw"><table><thead><tr>'+head.map(h=>'<th'+(h.w?' style="width:'+h.w+'px"':'')+'><span class="th">'+H(h.l)+(h.s?B({act:'sort',id:h.s,i:S.sort.k===h.s?(S.sort.d>0?'sortA':'sortD'):'sortD',tip:'Сортировать: '+h.l.toLowerCase(),v:'gh',sz:'xs',on:S.sort.k===h.s}):'')+'</span></th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.join(''):'<tr><td colspan="'+head.length+'">'+empty('Нет записей','Измените фильтры или создайте запись')+'</td></tr>')+'</tbody></table></div>'}
const tr=(act,id,cells,sel)=>'<tr class="'+(act?'cl':'')+(sel?' sel':'')+'"'+(act?' data-act="'+act+'" data-id="'+H(id)+'"':'')+'>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
const tabs=(l,cur)=>'<div class="tabs" role="tablist">'+l.map(t=>'<button type="button" class="tab'+(cur===t.k?' on':'')+'" data-act="tab" data-id="'+t.k+'" role="tab" aria-selected="'+(cur===t.k)+'">'+(t.i?ic(t.i,12):'')+H(t.l)+(t.c!=null?'<u>'+t.c+'</u>':'')+'</button>').join('')+'</div>';
const empty=(t,h)=>'<div class="empty">'+ic('radar',26)+'<b>'+H(t)+'</b>'+(h?'<div style="font-size:11px;margin-top:4px">'+H(h)+'</div>':'')+'</div>';
function ring(v,sz){sz=sz||34;const r=sz/2-3,c=2*Math.PI*r,col=rc(v);
return '<svg width="'+sz+'" height="'+sz+'" role="img" aria-label="Risk '+v+'"><circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" fill="none" stroke="var(--surface2)" stroke-width="3.5"/><circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="'+(v/100*c).toFixed(1)+' '+c+'" transform="rotate(-90 '+sz/2+' '+sz/2+')"/><text x="'+sz/2+'" y="'+(sz/2+4)+'" text-anchor="middle" fill="'+col+'" font-size="11" font-weight="700" font-family="var(--mono)">'+v+'</text></svg>'}
function donut(d,lab,sub){const tot=d.reduce((s,x)=>s+x.v,0)||1,r=64,cx=82,cy=82,c=2*Math.PI*r;let off=0,arcs='';
d.forEach((x,i)=>{const l=x.v/tot*c;if(x.v>0){arcs+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+x.c+'" stroke-width="11" stroke-dasharray="'+l.toFixed(1)+' '+(c-l).toFixed(1)+'" stroke-dashoffset="'+(-off).toFixed(1)+'" transform="rotate(-90 '+cx+' '+cy+')"/>';if(i%2)arcs+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="rgba(11,13,20,.36)" stroke-width="11" stroke-dasharray="2 5" stroke-dashoffset="'+(-off).toFixed(1)+'" transform="rotate(-90 '+cx+' '+cy+')"/>'}off+=l});
return '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg width="164" height="164" style="flex:none" role="img" aria-label="'+H(sub)+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="var(--surface2)" stroke-width="11"/>'+arcs+'<text x="'+cx+'" y="'+(cy-1)+'" text-anchor="middle" fill="var(--txt)" font-size="24" font-weight="700">'+lab+'</text><text x="'+cx+'" y="'+(cy+15)+'" text-anchor="middle" fill="var(--label)" font-size="11">'+H(sub)+'</text></svg><div class="lg" style="flex:1;min-width:150px">'+d.map((x,i)=>'<div class="lgi"><i class="'+(i%2?'p':'')+'" style="background:'+x.c+'"></i><span>'+H(x.n)+'</span><b style="color:'+x.c+'">'+x.v+'</b><u>'+Math.round(x.v/tot*100)+'%</u></div>').join('')+'</div></div>'}
function stack(d){const tot=d.reduce((s,x)=>s+x.v,0)||1;
return '<div class="stack">'+d.map((x,i)=>x.v>0?'<div class="'+(i%2?'p':'')+'" style="flex:'+x.v+';background:'+x.c+'" title="'+H(x.n)+': '+x.v+'">'+(x.v/tot>=.12?'<span>'+x.v+'</span>':'')+'</div>':'').join('')+'</div><div class="lg" style="margin-top:10px">'+d.map((x,i)=>'<div class="lgi"><i class="'+(i%2?'p':'')+'" style="background:'+x.c+'"></i><span>'+H(x.n)+'</span><b style="color:'+x.c+'">'+x.v+'</b><u>'+Math.round(x.v/tot*100)+'%</u></div>').join('')+'</div>'}
const bars=rows=>'<div class="bars">'+rows.map((p,i)=>'<div class="bar"><span class="mono" style="color:var(--label)">'+H(p[0])+'</span><span class="t"><i class="'+(i%2?'p':'')+'" style="width:'+p[1]+'%;background:'+p[2]+'"></i></span><b class="mono" style="color:'+p[2]+';text-align:right">'+p[1]+'%</b></div>').join('')+'</div>';
const evr=e=>'<div class="ev"><u>'+hm(e.ts)+'</u><i style="background:'+(e.l==='s'?CH.ok:e.l==='w'?CH.warn:e.l==='d'?CH.bad:CH.info)+'"></i><span>'+e.t+'</span></div>';
function toast(t,d,k,u){const id=uid('T'),col=k==='d'?C.bad:k==='w'?C.warn:k==='s'?C.ok:C.info,e=document.createElement('div');e.className='toast';e.id=id;
e.innerHTML='<span style="color:'+col+';flex:none;margin-top:1px">'+ic(k==='d'?'warn':k==='s'?'check':'zap',16)+'</span><div style="flex:1;min-width:0"><b>'+H(t)+'</b><span>'+H(d)+'</span></div>'+(u?B({act:'undo',i:'undo',tip:'Отменить изменение',v:'gh',sz:'sm'}):'')+B({act:'tclose',id:id,i:'x',tip:'Закрыть уведомление',v:'gh',sz:'sm'});
$('#toasts').appendChild(e);setTimeout(()=>{const x=document.getElementById(id);if(x){x.style.transition='opacity .2s';x.style.opacity='0';setTimeout(()=>x.remove(),220)}},u?9000:3600)}
function snap(){undo=JSON.stringify({acc:S.acc,exc:S.exc,wl:S.wl,tasks:S.tasks,svc:S.svc,assets:S.assets,sw:S.sw})}
function doUndo(){if(!undo)return;Object.assign(S,JSON.parse(undo));undo=null;calc();save();render();toast('Отменено','Состояние восстановлено','s')}
/* ===== tooltip portal ===== */
const tip=$('#tip');let tipT=null,tipCur=null;
function place(el){const r=el.getBoundingClientRect();tip.style.visibility='hidden';tip.classList.add('on');
const tw=tip.offsetWidth,th=tip.offsetHeight,gap=9;let side=r.top-th-gap<6?'bottom':'top';
const x=clamp(r.left+r.width/2-tw/2,8,innerWidth-tw-8),y=clamp(side==='top'?r.top-th-gap:r.bottom+gap,6,innerHeight-th-6);
tip.style.left=x+'px';tip.style.top=y+'px';tip.style.visibility='';
let a=tip.querySelector('.arw');if(!a){a=document.createElement('span');a.className='arw';tip.appendChild(a)}
a.style.left=(clamp(r.left+r.width/2-x,10,tw-10)-3.5)+'px';
if(side==='top'){a.style.bottom='-4px';a.style.top='';a.style.borderRight='1px solid var(--line2)';a.style.borderBottom='1px solid var(--line2)';a.style.borderLeft='none';a.style.borderTop='none'}
else{a.style.top='-4px';a.style.bottom='';a.style.borderLeft='1px solid var(--line2)';a.style.borderTop='1px solid var(--line2)';a.style.borderRight='none';a.style.borderBottom='none'}}
function showTip(el,inst){const l=el.getAttribute('data-tip');if(!l)return;hideTip();tipCur=el;const k=el.getAttribute('data-key');
tip.innerHTML=H(l)+(k?'<span style="font-family:var(--mono);font-size:11px;color:var(--label);margin-left:7px;padding-left:7px;border-left:1px solid var(--line2)">'+H(k)+'</span>':'');
tip.setAttribute('aria-hidden','false');const run=()=>{if(tipCur===el)place(el)};inst?run():tipT=setTimeout(run,120)}
function hideTip(){clearTimeout(tipT);tipT=null;tipCur=null;tip.classList.remove('on');tip.setAttribute('aria-hidden','true')}
document.addEventListener('mouseover',e=>{const el=e.target.closest('[data-tip]');if(el&&el!==tipCur)showTip(el,false)});
document.addEventListener('mouseout',e=>{const el=e.target.closest('[data-tip]');if(el&&el===tipCur)hideTip()});
document.addEventListener('focusin',e=>{const el=e.target.closest('[data-tip]');if(el)showTip(el,true)});
document.addEventListener('focusout',e=>{if(e.target.closest('[data-tip]'))hideTip()});
document.addEventListener('scroll',hideTip,true);window.addEventListener('resize',hideTip);
/* ===== nav ===== */
const CB={dash:['Аналитика','Обзор'],'bp-list':['Модель КИИ','Бизнес-процессы'],'bp-detail':['Модель КИИ','Бизнес-процессы','Карточка'],'ok-list':['Модель КИИ','Объекты КИИ'],'ok-detail':['Модель КИИ','Объекты КИИ','Карточка'],'is-list':['Модель КИИ','Информационные системы'],'is-detail':['Модель КИИ','Информационные системы','Карточка'],assets:['Инфраструктура','Активы'],'asset-detail':['Инфраструктура','Активы','Карточка'],networks:['Инфраструктура','Сети'],'net-detail':['Инфраструктура','Сети','Карточка'],netdevices:['Инфраструктура','Устройства'],'dev-detail':['Инфраструктура','Устройства','Карточка'],services:['Инфраструктура','Службы ОС'],'svc-detail':['Инфраструктура','Службы ОС','Карточка'],collection:['Инвентаризация','Сбор данных'],findings:['Защита','Нарушения'],tasks:['Защита','Задачи']};
const CBK={'Аналитика':'dash','Модель КИИ':'bp-list','Инфраструктура':'assets','Инвентаризация':'collection','Защита':'findings'};
const bc=()=>{const ch=CB[S.page]||['',''];return '<div class="bc">'+B({act:'back',i:'back',tip:'Назад к списку',v:'gh',sz:'xs'})+ch.map((c,i)=>i===ch.length-1?'<span style="color:var(--txt)">'+H(c)+'</span>':'<span class="lk" data-act="page" data-id="'+(CBK[c]||'dash')+'">'+H(c)+'</span><span class="dim">/</span>').join('')+'</div>'};
function go(p,id){S.page=p;S.pid=id||null;S.nav=false;S.res=false;S.gq='';S.sel=[];
S.tab={'asset-detail':'services','svc-detail':'findings','net-detail':'hosts','dev-detail':'if','bp-detail':'ok','ok-detail':'hosts','is-detail':'hosts'}[p]||'';render();window.scrollTo({top:0})}
function back(){const m={'asset-detail':'assets','svc-detail':'services','net-detail':'networks','dev-detail':'netdevices','bp-detail':'bp-list','ok-detail':'ok-list','is-detail':'is-list'};go(m[S.page]||'dash')}
/* ===== filters ===== */
function fSvc(){const f=S.f;let r=S.svc.slice();
if(f.q){const q=f.q.toLowerCase();r=r.filter(s=>{const a=A(s.a);return s.n.toLowerCase().includes(q)||s.d.toLowerCase().includes(q)||s.bin.toLowerCase().includes(q)||s.ac.toLowerCase().includes(q)||(a&&a.host.includes(q))})}
if(f.os!=='ALL')r=r.filter(s=>s.os===f.os);if(f.st!=='ALL')r=r.filter(s=>s.st===f.st);if(f.au!=='ALL')r=r.filter(s=>s.au===f.au);
if(f.ac!=='ALL')r=r.filter(s=>f.ac==='priv'?PRIV.includes(s.ac)||/Administrator$/i.test(s.ac):!WL.includes(s.ac));
if(f.f!=='ALL')r=r.filter(s=>{const o=s.hits.filter(x=>!x.acc&&!x.exc);return f.f==='any'?o.length>0:f.f==='clean'?o.length===0:o.some(x=>x.sev===f.f)});
if(f.a!=='ALL')r=r.filter(s=>s.a===f.a);if(f.src!=='ALL')r=r.filter(s=>s.src===f.src);if(f.conf!=='ALL')r=r.filter(s=>s.conf===f.conf);
const k=S.sort.k,d=S.sort.d;
r.sort((x,y)=>{let a,b;if(k==='risk'){a=x.risk;b=y.risk}else if(k==='name'){a=x.n;b=y.n}else if(k==='asset'){a=(A(x.a)||{}).host||'';b=(A(y.a)||{}).host||''}else if(k==='hits'){a=x.hits.filter(h=>!h.acc&&!h.exc).length;b=y.hits.filter(h=>!h.acc&&!h.exc).length}else if(k==='ports'){a=x.ports.length;b=y.ports.length}else if(k==='seen'){a=new Date(x.seen);b=new Date(y.seen)}else{a=x[k];b=y[k]}return a<b?-d:a>b?d:0});return r}
function fAst(){const f=S.af;let r=S.assets.slice();if(f.q){const q=f.q.toLowerCase();r=r.filter(a=>a.host.toLowerCase().includes(q)||a.ip.includes(q)||a.own.toLowerCase().includes(q))}
if(f.os!=='ALL')r=r.filter(a=>a.os===f.os);if(f.crit!=='ALL')r=r.filter(a=>a.crit===f.crit);if(f.edr!=='ALL')r=r.filter(a=>f.edr==='y'?a.edr:!a.edr);if(f.net!=='ALL')r=r.filter(a=>a.net===f.net);return r}
function fNet(){const f=S.nf;let r=NETS.slice();if(f.q){const q=f.q.toLowerCase();r=r.filter(n=>(n.n+n.cidr+n.seg).toLowerCase().includes(q))}if(f.z!=='ALL')r=r.filter(n=>n.z===f.z);if(f.vlan!=='ALL')r=r.filter(n=>n.vlan===+f.vlan);return r}
function fDev(){const f=S.df;let r=DEVS.slice();if(f.q){const q=f.q.toLowerCase();r=r.filter(d=>(d.n+d.v+d.m+d.role).toLowerCase().includes(q))}if(f.v!=='ALL')r=r.filter(d=>d.v===f.v);if(f.mg!=='ALL')r=r.filter(d=>d.mg===f.mg);return r}
const opt=(v,l,c)=>'<option value="'+H(v)+'"'+(c===v?' selected':'')+'>'+H(l)+'</option>';
/* ===== shell ===== */
function render(){const run=S.jobs.filter(j=>j.st==='running').length,nf=openF().length,nt=S.tasks.filter(t=>t.st!=='closed').length;
const nav=[{g:'Аналитика'},{k:'dash',i:'grid',l:'Обзор'},{g:'Модель КИИ'},{k:'bp-list',i:'bp',l:'Бизнес-процессы',b:BPS.length},{k:'ok-list',i:'shield',l:'Объекты КИИ',b:OKS.length},{k:'is-list',i:'is',l:'Информационные системы',b:ISS.length},{g:'Инфраструктура'},{k:'assets',i:'server',l:'Активы',b:S.assets.length},{k:'networks',i:'net',l:'Сети',b:NETS.length},{k:'netdevices',i:'rtr',l:'Сетевые устройства',b:DEVS.length},{k:'services',i:'layers',l:'Службы ОС',b:S.svc.length},{g:'Инвентаризация'},{k:'collection',i:'radar',l:'Сбор данных',b:run},{g:'Защита'},{k:'findings',i:'warn',l:'Нарушения',b:nf},{k:'tasks',i:'task',l:'Задачи',b:nt}];
const T={dash:['Обзор защищённости','Активы, КИИ, конфигурации и комплаенс'],'bp-list':['Бизнес-процессы','Корневые процессы модели КИИ'],'bp-detail':['Бизнес-процесс','ОКИИ, ИС и активы процесса'],'ok-list':['Объекты КИИ','Категории значимости и обоснование'],'ok-detail':['Объект КИИ','Состав и размещения'],'is-list':['Информационные системы','Логический слой над активами'],'is-detail':['Информационная система','Активы и нарушения'],assets:['Активы','Единый реестр узлов'],'asset-detail':['Карточка актива','Сводка, службы, связи'],networks:['Сети','Сегменты и зоны безопасности'],'net-detail':['Карточка сети','Хосты и шлюз'],netdevices:['Сетевые устройства','Точки контроля сегментов'],'dev-detail':['Карточка устройства','Интерфейсы и сети'],services:['Службы ОС','systemd и Windows SCM'],'svc-detail':['Карточка службы','Конфигурация и нарушения'],collection:['Сбор данных','Задания инвентаризации'],findings:['Нарушения','Эвристики и комплаенс'],tasks:['Задачи','Ремедиация и контроль']};
const t=T[S.page]||['',''];
$('#app').innerHTML='<div class="shell"><header class="head">'+B({act:'nav',i:S.nav?'x':'menu',tip:S.nav?'Закрыть меню':'Открыть меню',v:'gh',sz:'sm'})+(S.page.endsWith('-detail')?B({act:'back',i:'back',tip:'Назад к списку',v:'gh',sz:'sm'}):'')+'<div class="mark">'+ic('shield',16)+'</div><div><div class="ht">'+H(t[0])+'</div><div class="hs">'+H(t[1])+'</div></div><div class="sp"></div><div class="gs"><i>'+ic('search',14)+'</i><input id="gq" placeholder="Поиск: актив, служба, CVE…" value="'+H(S.gq)+'" autocomplete="off" aria-label="Глобальный поиск"/>'+(S.res&&S.gq?search():'')+'</div><div class="live"><span class="dot'+(run?'':' off')+'"></span>'+(run?run+' задание':'Канал активен')+'</div><div class="ibgrp">'+B({act:'notif',i:'bell',tip:'Лента событий'+(S.ev.length-S.seen>0?' ('+Math.min(99,S.ev.length-S.seen)+' новых)':''),v:'gh',sz:'sm'})+B({act:'export',i:'dl',tip:'Экспорт снимка JSON',v:'gh',sz:'sm'})+'</div></header><div class="body"><aside class="side'+(S.nav?' open':'')+'"><div class="brand"><div class="mark">'+ic('shield',16)+'</div><div><b>Efros AM</b><span>DS v2.1</span></div></div><nav class="nav" aria-label="Основная навигация">'+nav.map(n=>n.g?'<div class="ng">'+H(n.g)+'</div>':'<div class="ni'+(S.page===n.k?' on':'')+'" data-act="page" data-id="'+n.k+'" role="button" tabindex="0"><i>'+ic(n.i,15)+'</i><span>'+H(n.l)+'</span>'+(n.b?'<em>'+n.b+'</em>':'')+'</div>').join('')+'</nav><div class="sf"><div style="display:flex;align-items:center;gap:6px;margin-bottom:4px"><span class="dot"></span>SSoT · реестр активов</div><div class="mono" style="font-size:11px">БП → ОКИИ → ИС → Актив → Сеть</div></div></aside>'+(S.nav?'<div class="scrim" data-act="nav" style="z-index:70"></div>':'')+'<main class="main"><div class="page" id="page">'+page()+'</div></main></div></div>';
layers();a11y($('#app'))}
function a11y(root){if(!root)return;root.querySelectorAll('[data-act],[data-nav]').forEach(e=>{if(['BUTTON','INPUT','SELECT','TEXTAREA','A'].includes(e.tagName))return;if(!e.hasAttribute('tabindex'))e.setAttribute('tabindex','0');if(!e.hasAttribute('role'))e.setAttribute('role','button')})}
function search(){const q=S.gq.toLowerCase();
const a=S.assets.filter(x=>x.host.includes(q)||x.ip.includes(q)).slice(0,4),s=S.svc.filter(x=>x.n.toLowerCase().includes(q)||x.bin.toLowerCase().includes(q)).slice(0,5),w=uniq(S.sw.filter(x=>x.cve&&x.cve.toLowerCase().includes(q)).map(x=>x.cve)).slice(0,3),o=OKS.filter(x=>x.n.toLowerCase().includes(q)).slice(0,3);
if(!a.length&&!s.length&&!w.length&&!o.length)return '<div class="sres">'+empty('Ничего не найдено')+'</div>';
let h='<div class="sres">';
if(o.length)h+='<b>Объекты КИИ</b>'+o.map(x=>'<a data-act="open-ok" data-id="'+x.id+'">'+ic('shield',13)+H(x.n)+'</a>').join('');
if(a.length)h+='<b>Активы</b>'+a.map(x=>'<a data-act="open-asset" data-id="'+x.id+'">'+ic('server',13)+'<span class="mono">'+H(x.host)+'</span><span class="dim mono" style="margin-left:auto;font-size:11px">'+H(x.ip)+'</span></a>').join('');
if(s.length)h+='<b>Службы</b>'+s.map(x=>'<a data-act="open-svc" data-id="'+x.id+'">'+ic(x.os==='linux'?'term':'win',13)+'<span class="mono">'+H(x.n)+'</span></a>').join('');
if(w.length)h+='<b>Уязвимости</b>'+w.map(c=>'<a data-act="open-cve" data-id="'+c+'">'+ic('bug',13)+'<span class="mono">'+H(c)+'</span></a>').join('');
return h+'</div>'}
function page(){switch(S.page){case'dash':return pDash();case'bp-list':return pBps();case'bp-detail':return pBp();case'ok-list':return pOks();case'ok-detail':return pOk();case'is-list':return pIss();case'is-detail':return pIs();case'assets':return pAssets();case'asset-detail':return pAsset();case'networks':return pNets();case'net-detail':return pNet();case'netdevices':return pDevs();case'dev-detail':return pDev();case'services':return pSvcs();case'svc-detail':return pSvc();case'findings':return pFind();case'tasks':return pTasks();case'collection':return pColl()}return''}
function main(){const ae=document.activeElement,id=ae&&ae.id,ss=ae&&ae.selectionStart,p=$('#page');if(!p)return;p.innerHTML=page();a11y(p);
if(id){const e=document.getElementById(id);if(e){e.focus();try{if(ss!=null&&e.setSelectionRange)e.setSelectionRange(ss,ss)}catch(x){}}}}
function layers(){let h='';
if(S.modal)h+='<div class="scrim" data-act="mclose" style="z-index:85"></div><div class="mw">'+modal()+'</div>';
if(S.notif)h+='<div class="scrim" data-act="notif" style="background:transparent"></div><div class="pnl" style="position:fixed;top:66px;right:14px;width:min(390px,calc(100vw - 28px));z-index:82;margin:0"><div class="pnl-h">'+ic('bell',14)+'<h3>Лента событий</h3><div class="sp"></div>'+B({act:'evclear',i:'trash',tip:'Очистить ленту',v:'gh',sz:'sm'})+B({act:'notif',i:'x',tip:'Закрыть ленту',v:'gh',sz:'sm'})+'</div><div class="pnl-b t"><div class="feed">'+(S.ev.length?S.ev.slice(0,40).map(evr).join(''):empty('Событий нет'))+'</div></div></div>';
$('#lay').innerHTML=h;a11y($('#lay'))}
/* ===== pages ===== */
function pDash(){const of=openF(),crit=of.filter(f=>f.sev==='critical').length,run=S.svc.filter(s=>s.st==='running').length,noE=S.assets.filter(a=>!a.edr).length;
const fail=S.chk.filter(c=>c.res==='fail').length,pass=S.chk.filter(c=>c.res==='pass').length;
const k=[{l:'Модель КИИ',v:BPS.length+' / '+OKS.length+' / '+ISS.length,d:'БП · ОКИИ · ИС',c:CH.pur,i:'bp',g:'bp-list'},{l:'Активы',v:S.assets.length,d:noE+' без EDR',c:CH.cyan,i:'server',g:'assets'},{l:'Сети / Устройства',v:NETS.length+' / '+DEVS.length,d:DEVS.reduce((s,d)=>s+d.if.length,0)+' интерфейсов',c:CH.info,i:'net',g:'networks'},{l:'Службы ОС',v:S.svc.length,d:run+' запущено',c:CH.ind,i:'layers',g:'services'},{l:'Нарушения',v:of.length,d:crit+' критических',c:CH.bad,i:'warn',g:'findings'}];
const top=S.svc.slice().sort((a,b)=>b.risk-a.risk).slice(0,7);
const roll=CMPS.map(c=>{const all=S.chk.filter(x=>x.cmp===c.id),bad=all.filter(x=>x.res==='fail').length;return{c:c,t:all.length,bad:bad,p:all.length?Math.round((all.length-bad)/all.length*100):100}});
return '<div class="ph"><div>'+bc()+'<h1>'+ic('grid',20)+'Обзор защищённости</h1><p>Модель КИИ, инфраструктура и комплаенс в едином представлении. Все действия — иконочные, подпись по наведению.</p></div><div class="sp"></div><div class="ibgrp">'+B({act:'page',id:'collection',i:'radar',tip:'Открыть сбор данных',v:'gh'})+B({act:'page',id:'findings',i:'shield',tip:'Перейти к нарушениям',v:'pri'})+'</div></div>'+
'<div class="grid kpis" style="margin-bottom:12px">'+k.map(x=>'<div class="kpi" data-act="page" data-id="'+x.g+'" role="button" tabindex="0" style="cursor:pointer"><div class="kl"><span style="color:'+x.c+'">'+ic(x.i,12)+'</span>'+H(x.l)+'</div><div class="kv" style="color:'+x.c+'">'+x.v+'</div><div class="kd">'+H(x.d)+'</div></div>').join('')+'</div>'+
'<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(310px,1fr))"><div class="pnl"><div class="pnl-h">'+ic('fire',14)+'<h3>Нарушения по критичности</h3></div><div class="pnl-b">'+stack(['critical','high','medium','low'].map(x=>({n:SEV[x].l,v:of.filter(f=>f.sev===x).length,c:SEV[x].ch})))+'<div class="sect" style="margin-bottom:6px">Службы по платформе</div>'+stack([{n:'Linux · systemd',v:S.svc.filter(s=>s.os==='linux').length,c:CH.ok},{n:'Windows · SCM',v:S.svc.filter(s=>s.os==='windows').length,c:CH.cyan}])+'</div></div>'+
'<div class="pnl"><div class="pnl-h">'+ic('check',14)+'<h3>Соответствие профилям</h3></div><div class="pnl-b">'+donut([{n:'Соответствует',v:pass,c:CH.ok},{n:'Нарушено',v:fail,c:CH.bad},{n:'Риск принят',v:S.chk.filter(c=>c.res==='acc').length,c:CH.pur}],String(pass+fail),'ПРОВЕРОК')+'</div></div>'+
'<div class="pnl"><div class="pnl-h">'+ic('hist',14)+'<h3>Лента событий</h3></div><div class="pnl-b t"><div class="feed">'+(S.ev.length?S.ev.slice(0,18).map(evr).join(''):empty('Событий нет'))+'</div></div></div></div>'+
'<div class="grid" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)"><div class="pnl"><div class="pnl-h">'+ic('layers',14)+'<h3>Службы с наибольшим риском</h3><div class="sp"></div>'+B({act:'page',id:'services',i:'arrow',tip:'Показать все службы',v:'gh',sz:'sm'})+'</div><div class="pnl-b t">'+
tbl([{l:'Risk',w:52},{l:'Служба'},{l:'Актив'},{l:'ОКИИ / БП'},{l:'Наруш.',w:84},{l:'',w:40}],top.map(s=>{const a=A(s.a),h=s.hits.filter(x=>!x.acc&&!x.exc);
return tr('open-svc',s.id,[ring(s.risk,32),'<div class="tn mono">'+H(s.n)+'</div><div class="ts">'+osb(s.os)+' '+H(s.d)+'</div>',a?LK('asset',a.id,a.host.split('.')[0]):'—',a?'<div class="lf">'+LK('ok',a.ok,OK(a.ok).n.replace('ОКИИ ',''))+LK('bp',a.bp,BP(a.bp).n)+'</div>':'—',h.length?chip(SEV[h[0].sev].c,h.length+' шт.','warn'):'<span class="dim">—</span>',B({act:'open-svc',id:s.id,i:'eye',tip:'Открыть карточку службы',v:'gh',sz:'sm'})])}))+'</div></div>'+
'<div class="pnl"><div class="pnl-h">'+ic('shield',14)+'<h3>Профили проверок</h3></div><div class="pnl-b">'+bars(roll.map(r=>[r.c.id,r.p,r.p>=90?CH.ok:r.p>=60?CH.warn:CH.bad]))+
'<div style="margin-top:12px">'+roll.map(r=>'<div style="font-size:11px;color:var(--label);margin-bottom:4px"><span class="mono" style="color:var(--link)">'+r.c.id+'</span> · '+H(r.c.n)+' · '+r.bad+' наруш. из '+r.t+'</div>').join('')+'</div></div></div></div>'}
function pBps(){return '<div class="ph"><div>'+bc()+'<h1>'+ic('bp',20)+'Бизнес-процессы</h1><p>Корневая сущность модели: процесс обосновывает категорию значимости ОКИИ.</p></div></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(390px,1fr))">'+
BPS.map(b=>{const ok=okOfBp(b.id),is=ISS.filter(i=>ok.some(o=>o.id===i.ok)),hs=hOfBp(b.id),f=fOf(hs),nets=uniq(hs.map(h=>h.net)).map(NT),devs=uniq(hs.map(h=>{const n=NT(h.net);return n?n.gw:null})).map(DV);
return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-bp" data-id="'+b.id+'"><span style="color:var(--purple)">'+ic('bp',15)+'</span><h3>'+H(b.n)+'</h3><div class="sp"></div>'+chip(CRIT[b.c].c,CRIT[b.c].l)+B({act:'open-bp',id:b.id,i:'eye',tip:'Открыть карточку процесса',v:'gh',sz:'sm'})+'</div><div class="pnl-b">'+
desc([row('Описание',H(b.d)),row('Владелец',H(b.o)),lf('ОКИИ',ok.map(o=>LK('ok',o.id,o.n,'КЗ '+o.cat))),lf('Информационные системы',is.map(i=>LK('is',i.id,i.n))),lf('Сети',nets.map(n=>LK('net',n.id,n.n,n.cidr))),lf('Сетевые устройства',devs.map(d=>LK('dev',d.id,d.n,d.role))),row('Активов / нарушений','<b style="color:'+CH.cyan+'">'+hs.length+'</b> · <b style="color:'+(f.length?CH.bad:CH.ok)+'">'+f.length+'</b>')])+'</div></div>'}).join('')+'</div>'}
function pBp(){const b=BP(S.pid);if(!b)return '<div class="ph"><div>'+bc()+'<h1>Не найдено</h1></div></div>';
const ok=okOfBp(b.id),is=ISS.filter(i=>ok.some(o=>o.id===i.ok)),hs=hOfBp(b.id),f=fOf(hs),nets=uniq(hs.map(h=>h.net)).map(NT),devs=uniq(hs.map(h=>{const n=NT(h.net);return n?n.gw:null})).map(DV);
const T=[{k:'ok',l:'ОКИИ',i:'shield',c:ok.length},{k:'is',l:'ИС',i:'is',c:is.length},{k:'hosts',l:'Активы',i:'server',c:hs.length},{k:'findings',l:'Нарушения',i:'bug',c:f.length}];
const ov=desc([row('Процесс','<b>'+H(b.n)+'</b>'),row('Описание',H(b.d)),row('Владелец',H(b.o)),row('Критичность',chip(CRIT[b.c].c,CRIT[b.c].l)),lf('ОКИИ',ok.map(o=>LK('ok',o.id,o.n,'КЗ '+o.cat))),lf('Информационные системы',is.map(i=>LK('is',i.id,i.n))),lf('Сети',nets.map(n=>LK('net',n.id,n.n,n.cidr))),lf('Сетевые устройства',devs.map(d=>LK('dev',d.id,d.n,d.role))),row('Активов / нарушений',hs.length+' / '+f.length)]);
let body;
if(S.tab==='is')body=tbl([{l:'ИС'},{l:'ОКИИ'},{l:'Описание'},{l:'Активов',w:90}],is.map(i=>tr('open-is',i.id,[LK('is',i.id,i.n),LK('ok',i.ok,OK(i.ok).n),H(i.d),'<b class="mono" style="color:'+CH.cyan+'">'+hOfIs(i.id).length+'</b>'])));
else if(S.tab==='hosts')body=hostTbl(hs);
else if(S.tab==='findings')body=findList(f);
else body='<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(330px,1fr))">'+ok.map(o=>{const y=hOfOk(o.id);return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-ok" data-id="'+o.id+'"><span style="color:var(--purple)">'+ic('shield',14)+'</span><h3>'+H(o.n)+'</h3><div class="sp"></div>'+chip(C.bad,'КЗ '+o.cat)+'</div><div class="pnl-b">'+desc([row('Обоснование КЗ',H(o.j)),lf('ИС',isOfOk(o.id).map(i=>LK('is',i.id,i.n))),lf('Сети',uniq(y.map(h=>h.net)).map(NT).map(n=>LK('net',n.id,n.n,n.cidr))),row('Активов / нарушений',y.length+' / '+fOf(y).length)])+'</div></div>'}).join('')+'</div>';
return '<div class="ph"><div>'+bc()+'<h1>'+ic('bp',20)+H(b.n)+'</h1><p>'+H(b.d)+' · '+H(b.o)+'</p></div></div><div class="pnl"><div class="pnl-b">'+ov+'</div></div><div class="pnl"><div class="pnl-b">'+tabs(T,S.tab)+body+'</div></div>'}
function pOks(){return '<div class="ph"><div>'+bc()+'<h1>'+ic('shield',20)+'Объекты КИИ</h1><p>Категория значимости присвоена по масштабу последствий для связанного бизнес-процесса.</p></div></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(390px,1fr))">'+
OKS.map(o=>{const hs=hOfOk(o.id),f=fOf(hs);return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-ok" data-id="'+o.id+'"><span style="color:var(--purple)">'+ic('shield',15)+'</span><h3>'+H(o.n)+'</h3><div class="sp"></div>'+chip(C.bad,'КЗ '+o.cat)+B({act:'open-ok',id:o.id,i:'eye',tip:'Открыть карточку ОКИИ',v:'gh',sz:'sm'})+'</div><div class="pnl-b">'+
desc([lf('Бизнес-процесс',[LK('bp',o.bp,BP(o.bp).n)]),row('Обоснование категории',H(o.j)),lf('Информационные системы',isOfOk(o.id).map(i=>LK('is',i.id,i.n))),lf('Сети',uniq(hs.map(h=>h.net)).map(NT).map(n=>LK('net',n.id,n.n,n.cidr))),row('Активов / нарушений','<b style="color:'+CH.cyan+'">'+hs.length+'</b> · <b style="color:'+(f.length?CH.bad:CH.ok)+'">'+f.length+'</b>')])+'</div></div>'}).join('')+'</div>'}
function pOk(){const o=OK(S.pid);if(!o)return '<div class="ph"><div>'+bc()+'<h1>Не найдено</h1></div></div>';
const is=isOfOk(o.id),hs=hOfOk(o.id),f=fOf(hs);
const T=[{k:'hosts',l:'Активы',i:'server',c:hs.length},{k:'is',l:'ИС',i:'is',c:is.length},{k:'findings',l:'Нарушения',i:'bug',c:f.length}];
const ov=desc([row('Объект','<b>'+H(o.n)+'</b>'),row('Категория значимости',chip(C.bad,'КЗ '+o.cat)),lf('Бизнес-процесс',[LK('bp',o.bp,BP(o.bp).n)]),row('Описание',H(o.d)),row('Обоснование КЗ',H(o.j)),lf('Информационные системы',is.map(i=>LK('is',i.id,i.n))),lf('Сети',uniq(hs.map(h=>h.net)).map(NT).map(n=>LK('net',n.id,n.n,n.cidr))),row('Активов / нарушений',hs.length+' / '+f.length)]);
const body=S.tab==='is'?tbl([{l:'ИС'},{l:'Описание'},{l:'Активов',w:90}],is.map(i=>tr('open-is',i.id,[LK('is',i.id,i.n),H(i.d),'<b class="mono" style="color:'+CH.cyan+'">'+hOfIs(i.id).length+'</b>']))):S.tab==='findings'?findList(f):hostTbl(hs);
return '<div class="ph"><div>'+bc()+'<h1>'+ic('shield',20)+H(o.n)+'</h1><p>'+H(o.d)+'</p></div></div><div class="pnl"><div class="pnl-b">'+ov+'<div class="al '+(o.cat==='1'?'d':'w')+'" style="margin:12px 0 0">'+ic('shield',16)+'<div><b>Категория '+o.cat+'</b>'+H(o.j)+'</div></div></div></div><div class="pnl"><div class="pnl-b">'+tabs(T,S.tab)+body+'</div></div>'}
function pIss(){return '<div class="ph"><div>'+bc()+'<h1>'+ic('is',20)+'Информационные системы</h1><p>Логический слой между ОКИИ и активами. Каждая ИС развёрнута на одном или нескольких узлах.</p></div></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(370px,1fr))">'+
ISS.map(i=>{const o=OK(i.ok),hs=hOfIs(i.id),f=fOf(hs);return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-is" data-id="'+i.id+'"><span style="color:var(--info)">'+ic('is',15)+'</span><h3>'+H(i.n)+'</h3><div class="sp"></div>'+chip(C.pur,'КЗ '+o.cat)+B({act:'open-is',id:i.id,i:'eye',tip:'Открыть карточку ИС',v:'gh',sz:'sm'})+'</div><div class="pnl-b">'+
desc([row('Описание',H(i.d)),lf('ОКИИ',[LK('ok',i.ok,o.n,'КЗ '+o.cat)]),lf('Бизнес-процесс',[LK('bp',o.bp,BP(o.bp).n)]),lf('Сети',uniq(hs.map(h=>h.net)).map(NT).map(n=>LK('net',n.id,n.n,n.cidr))),row('Активов / нарушений','<b style="color:'+CH.cyan+'">'+hs.length+'</b> · <b style="color:'+(f.length?CH.bad:CH.ok)+'">'+f.length+'</b>')])+'</div></div>'}).join('')+'</div>'}
function pIs(){const i=IS(S.pid);if(!i)return '<div class="ph"><div>'+bc()+'<h1>Не найдено</h1></div></div>';
const o=OK(i.ok),hs=hOfIs(i.id),f=fOf(hs);
const T=[{k:'hosts',l:'Активы',i:'server',c:hs.length},{k:'findings',l:'Нарушения',i:'bug',c:f.length}];
const ov=desc([row('Система','<b>'+H(i.n)+'</b>'),row('Описание',H(i.d)),lf('ОКИИ',[LK('ok',i.ok,o.n,'КЗ '+o.cat)]),lf('Бизнес-процесс',[LK('bp',o.bp,BP(o.bp).n)]),lf('Сети',uniq(hs.map(h=>h.net)).map(NT).map(n=>LK('net',n.id,n.n,n.cidr))),lf('Сетевые устройства',uniq(hs.map(h=>{const n=NT(h.net);return n?n.gw:null})).map(DV).map(d=>LK('dev',d.id,d.n,d.role))),row('Активов / нарушений',hs.length+' / '+f.length)]);
return '<div class="ph"><div>'+bc()+'<h1>'+ic('is',20)+H(i.n)+'</h1><p>'+H(i.d)+'</p></div></div><div class="pnl"><div class="pnl-b">'+ov+'</div></div><div class="pnl"><div class="pnl-b">'+tabs(T,S.tab)+(S.tab==='findings'?findList(f):hostTbl(hs))+'</div></div>'}
function hostTbl(hs){return tbl([{l:'Хост'},{l:'IP',w:110},{l:'ОС',w:80},{l:'Критичность',w:120},{l:'ИС'},{l:'Сеть'},{l:'Наруш.',w:80},{l:'',w:40}],hs.map(h=>{const n=NT(h.net),f=openF().filter(x=>x.a===h.id).length;
return tr('open-asset',h.id,[LK('asset',h.id,h.host,''),'<span class="mono">'+H(h.ip)+'</span>',osb(h.os),chip(CRIT[h.crit].c,CRIT[h.crit].l),LK('is',h.is,IS(h.is).n),n?LK('net',n.id,n.n):'—',f?chip(C.bad,String(f)):chip(C.ok,'0'),B({act:'open-asset',id:h.id,i:'eye',tip:'Открыть карточку актива',v:'gh',sz:'sm'})])}))}
function pAssets(){const f=S.af,rows=fAst().map(a=>({a:a,sv:S.svc.filter(s=>s.a===a.id),f:openF().filter(x=>x.a===a.id),h:(Date.now()-new Date(a.seen))/36e5})),v=S.vm.assets;
const head='<div class="ph"><div>'+bc()+'<h1>'+ic('server',20)+'Активы</h1><p>Узел — точка сборки контекста: модель КИИ сверху, службы и ПО внутри, сеть и устройство снизу.</p></div><div class="sp"></div><div class="ibgrp">'+B({act:'vm',id:'assets',i:'grid',tip:'Показать карточками',v:'gh',on:v==='cards'})+B({act:'vm',id:'assets',i:'list',tip:'Показать таблицей',v:'gh',on:v==='table'})+B({act:'new-asset',i:'plus',tip:'Создать актив',v:'pri',key:'N'})+'</div></div>'+
'<div class="pnl" style="margin-bottom:10px"><div class="fb"><input id="afq" class="inp" style="width:210px;flex:1 1 180px" placeholder="Поиск: хост, IP, владелец…" value="'+H(f.q)+'"><select class="inp" id="afos" style="width:130px">'+opt('ALL','Все платформы',f.os)+opt('linux','Linux',f.os)+opt('windows','Windows',f.os)+'</select><select class="inp" id="afcrit" style="width:150px">'+opt('ALL','Любая критичность',f.crit)+Object.keys(CRIT).map(k=>opt(k,CRIT[k].l,f.crit)).join('')+'</select><select class="inp" id="afedr" style="width:136px">'+opt('ALL','Любой EDR',f.edr)+opt('y','EDR активен',f.edr)+opt('n','Без EDR',f.edr)+'</select><select class="inp" id="afnet" style="width:158px">'+opt('ALL','Все сети',f.net)+NETS.map(n=>opt(n.id,n.n,f.net)).join('')+'</select><span class="dim mono" style="font-size:11px;margin-left:auto">'+rows.length+' / '+S.assets.length+'</span></div></div>';
if(v==='table')return head+'<div class="pnl"><div class="pnl-b t">'+tbl([{l:'Хост'},{l:'IP',w:110},{l:'ОС',w:78},{l:'Критичность',w:120},{l:'БП'},{l:'ОКИИ'},{l:'Сеть / шлюз'},{l:'Служб',w:70},{l:'Наруш.',w:80},{l:'',w:96}],rows.map(r=>{const a=r.a,n=NT(a.net),d=n?devOfNet(n.id):null;
return tr('open-asset',a.id,[LK('asset',a.id,a.host,''),'<span class="mono">'+H(a.ip)+'</span>',osb(a.os),chip(CRIT[a.crit].c,CRIT[a.crit].l),LK('bp',a.bp,BP(a.bp).n),LK('ok',a.ok,OK(a.ok).n.replace('ОКИИ ',''),'КЗ '+OK(a.ok).cat),'<div class="lf">'+(n?LK('net',n.id,n.n):'')+(d?LK('dev',d.id,d.n):'')+'</div>','<span class="mono">'+r.sv.length+'</span>',r.f.length?chip(SEV[r.f[0].sev].c,String(r.f.length)):chip(C.ok,'0'),'<div class="ibgrp">'+B({act:'open-asset',id:a.id,i:'eye',tip:'Открыть карточку актива',v:'gh',sz:'sm'})+B({act:'edit-asset',id:a.id,i:'edit',tip:'Редактировать актив',v:'gh',sz:'sm'})+B({act:'del-asset',id:a.id,i:'trash',tip:'Удалить актив',v:'gh',sz:'sm'})+'</div>'])}))+'</div></div>';
return head+'<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(370px,1fr))">'+rows.map(r=>{const a=r.a,n=NT(a.net),d=n?devOfNet(n.id):null,fr=r.h<24?C.ok:r.h<72?C.warn:C.bad;
return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-asset" data-id="'+a.id+'">'+osb(a.os)+'<h3 class="mono" style="font-size:13px">'+H(a.host)+'</h3><div class="sp"></div>'+chip(CRIT[a.crit].c,CRIT[a.crit].l)+'</div><div class="pnl-b">'+
'<div style="display:flex;gap:15px;margin-bottom:11px;flex-wrap:wrap"><div><div class="kl">Службы</div><div style="font-size:20px;font-weight:700;color:'+CH.ind+'">'+r.sv.length+'</div></div><div><div class="kl">Запущено</div><div style="font-size:20px;font-weight:700;color:'+CH.ok+'">'+r.sv.filter(s=>s.st==='running').length+'</div></div><div><div class="kl">Нарушения</div><div style="font-size:20px;font-weight:700;color:'+(r.f.length?CH.bad:CH.ok)+'">'+r.f.length+'</div></div><div style="flex:1"></div><div style="text-align:right"><div class="kl">Макс. риск</div>'+ring(Math.max.apply(null,r.sv.map(s=>s.risk).concat([0])),40)+'</div></div>'+
desc([row('Адрес / ОС','<span class="mono">'+H(a.ip)+'</span> · '+H(a.osn)),row('Владелец',H(a.own)+' <span class="dim">· '+H(a.unit)+'</span>'),lf('Бизнес-процесс',[LK('bp',a.bp,BP(a.bp).n)]),lf('ОКИИ',[LK('ok',a.ok,OK(a.ok).n,'КЗ '+OK(a.ok).cat)]),lf('Информационная система',[LK('is',a.is,IS(a.is).n)]),lf('Сеть',[n?LK('net',n.id,n.n,n.cidr):null]),lf('Шлюз / устройство',[d?LK('dev',d.id,d.n,d.role):null]),row('Покрытие EDR',a.edr?chip(C.ok,'Агент активен','check'):chip(C.bad,'Не покрыт','warn')),row('Актуальность',chip(fr,rel(a.seen)+' назад','clock')+' <span class="dim">'+H(SRC[a.src].l)+'</span>')])+
'<div class="ibgrp" style="margin-top:11px">'+B({act:'open-asset',id:a.id,i:'eye',tip:'Открыть карточку актива',v:'gh',sz:'sm'})+B({act:'edit-asset',id:a.id,i:'edit',tip:'Редактировать актив',v:'gh',sz:'sm'})+B({act:'filter-asset',id:a.id,i:'layers',tip:'Показать службы узла',v:'gh',sz:'sm'})+B({act:'job-one',id:a.id,i:'refresh',tip:'Собрать данные узла',v:'gh',sz:'sm'})+B({act:'del-asset',id:a.id,i:'trash',tip:'Удалить актив',v:'gh',sz:'sm'})+'</div></div></div>'}).join('')+'</div>'}
function pAsset(){const a=A(S.pid);if(!a)return '<div class="ph"><div>'+bc()+'<h1>Актив не найден</h1></div></div>';
const sv=S.svc.filter(s=>s.a===a.id),sw=S.sw.filter(x=>x.a===a.id),f=openF().filter(x=>x.a===a.id),chk=S.chk.filter(c=>c.a===a.id);
const ports={};sv.forEach(s=>s.ports.forEach(p=>{(ports[p]=ports[p]||[]).push(s)}));
const n=NT(a.net),d=n?devOfNet(n.id):null,iface=d&&n?ifOf(d.id,n.id):null,h=(Date.now()-new Date(a.seen))/36e5;
const T=[{k:'services',l:'Службы ОС',i:'layers',c:sv.length},{k:'ports',l:'Сетевые службы',i:'port',c:Object.keys(ports).length},{k:'software',l:'ПО',i:'db',c:sw.length},{k:'findings',l:'Нарушения',i:'shield',c:f.length},{k:'compliance',l:'Комплаенс',i:'check'},{k:'network',l:'Сетевой контекст',i:'net'},{k:'kii',l:'Модель КИИ',i:'branch'}];
const ov=desc([row('Имя узла','<span class="mono">'+H(a.host)+'</span>'),row('IP-адрес','<span class="mono">'+H(a.ip)+'</span>'),row('Платформа',osb(a.os)+' '+H(a.osn)),row('Критичность',chip(CRIT[a.crit].c,CRIT[a.crit].l)),row('Владелец',H(a.own)+' · '+H(a.unit)),lf('Бизнес-процесс',[LK('bp',a.bp,BP(a.bp).n)]),lf('ОКИИ',[LK('ok',a.ok,OK(a.ok).n,'КЗ '+OK(a.ok).cat)]),lf('Информационная система',[LK('is',a.is,IS(a.is).n)]),lf('Сеть',[n?LK('net',n.id,n.n,n.cidr):null]),lf('Шлюз / устройство',[d?LK('dev',d.id,d.n,d.role):null]),row('Покрытие EDR',a.edr?chip(C.ok,'Агент активен','check'):chip(C.bad,'Не покрыт','warn')),row('Источник / актуальность',chip(SRC[a.src].c,SRC[a.src].l)+' '+chip(h<24?C.ok:h<72?C.warn:C.bad,rel(a.seen)+' назад'))])+
'<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">'+[['Служб',sv.length,CH.ind],['Запущено',sv.filter(s=>s.st==='running').length,CH.ok],['Портов',Object.keys(ports).length,CH.cyan],['Нарушений',f.length,f.length?CH.bad:CH.ok]].map(k=>'<div class="kpi"><div class="kl">'+k[0]+'</div><div class="kv" style="color:'+k[2]+';font-size:22px">'+k[1]+'</div></div>').join('')+'</div>';
let body;
if(S.tab==='ports'){const keys=Object.keys(ports).sort((x,y)=>x-y);
body='<div class="al i">'+ic('port',16)+'<div><b>Сетевая служба ≠ служба ОС</b>Порт — сетевой эндпоинт, предоставляемый конкретной службой. Достоверность определяется источником сбора.</div></div>'+
(keys.length?tbl([{l:'Порт',w:84},{l:'Протокол',w:88},{l:'Предоставляется службой'},{l:'Бинарник'},{l:'Достоверность',w:136}],keys.map(p=>{const s=ports[p][0];return tr('open-svc',s.id,['<span class="pill">'+p+'</span>','<span class="mono">TCP</span>',LK('svc',s.id,s.n),'<span class="mono trunc">'+H(s.bin.split('/').pop().split('\\').pop())+'</span>',chip(s.conf==='confirmed'?C.ok:C.warn,s.conf==='confirmed'?'Подтверждено':'По баннеру')])})):empty('Открытых портов нет'))}
else if(S.tab==='software')body=sw.length?tbl([{l:'Пакет'},{l:'Версия',w:110},{l:'Издатель',w:140},{l:'CVE',w:170},{l:'CVSS',w:70},{l:'Служба'}],sw.map(w=>{const s=S.svc.find(z=>z.sw===w.id);return tr(s?'open-svc':'',s?s.id:'',['<span class="mono">'+H(w.n)+'</span>','<span class="mono">'+H(w.v)+'</span>',H(w.vd),w.cve?LK('cve',w.cve,w.cve):'<span class="dim">—</span>','<span class="mono">'+(w.cvss||'—')+'</span>',s?LK('svc',s.id,s.n):'<span class="dim">не запущено</span>'])})):empty('ПО не сопоставлено');
else if(S.tab==='findings')body=findList(f);
else if(S.tab==='compliance'){const agg=CMPS.map(c=>{const all=chk.filter(z=>z.cmp===c.id),bad=all.filter(z=>z.res==='fail').length;return{c:c,t:all.length,bad:bad}}).filter(x=>x.t);
body=agg.length?agg.map(x=>'<div class="rule '+(x.bad?'hit':'ok')+'"><div class="rh"><span style="color:'+(x.bad?C.bad:C.ok)+'">'+ic(x.bad?'xc':'check',15)+'</span><b>'+H(x.c.n)+'</b><span class="mono" style="font-size:11px;color:var(--link)">'+x.c.id+'</span><div class="sp"></div>'+chip(x.bad?C.bad:C.ok,x.bad?x.bad+' наруш.':'OK')+'</div><div style="font-size:11px;color:var(--label)">'+H(x.c.norm)+' · проверено объектов: '+x.t+'</div></div>').join(''):empty('Проверки не применимы')}
else if(S.tab==='network')body='<div class="al i">'+ic('net',16)+'<div><b>Сетевой контекст актива</b>Узел размещён в сети, которая маршрутизируется сетевым устройством.</div></div>'+
desc([lf('Сеть',[n?LK('net',n.id,n.n,n.cidr):null]),lf('Шлюз / устройство',[d?LK('dev',d.id,d.n,d.role):null]),row('Интерфейс устройства',iface?'<span class="mono">'+H(iface.n)+'</span> · <span class="mono">'+H(iface.ip)+'</span> <span class="st" style="background:'+(iface.st==='up'?C.ok:C.bad)+'"></span>'+H(iface.st):'—'),row('Зона безопасности',n?chip(zc(n.z),n.z):'—'),row('IP узла','<span class="mono">'+H(a.ip)+'</span>')])+
'<div class="sect">Другие узлы в этой сети</div>'+(n?hostTbl(hOfNet(n.id).filter(x=>x.id!==a.id)):empty('Сеть не определена'));
else if(S.tab==='kii'){const b=BP(a.bp),o=OK(a.ok),i=IS(a.is);
body='<div class="al i">'+ic('branch',16)+'<div><b>Положение в модели КИИ</b>Иерархия связей от бизнес-процесса до сетевого устройства.</div></div><div class="tree">'+
'<div class="tn2">'+LK('bp',b.id,b.n,b.o)+'</div><div class="tn2" style="padding-left:18px"><u></u>'+LK('ok',o.id,o.n,'КЗ '+o.cat)+'</div><div class="tn2" style="padding-left:36px"><u></u>'+LK('is',i.id,i.n,i.d)+'</div><div class="tn2" style="padding-left:54px"><u></u><span class="mono" style="color:var(--txt)">'+H(a.host)+'</span>'+chip(C.ind,'текущий узел')+'</div>'+
(n?'<div class="tn2" style="padding-left:72px"><u></u>'+LK('net',n.id,n.n,n.cidr)+'</div>':'')+(d?'<div class="tn2" style="padding-left:90px"><u></u>'+LK('dev',d.id,d.n,d.role)+'</div>':'')+'</div>'+
'<div class="sect">Обоснование категории значимости</div><div class="al '+(o.cat==='1'?'d':'w')+'">'+ic('shield',16)+'<div><b>'+H(o.n)+' · категория '+o.cat+'</b>'+H(o.j)+'</div></div>'+
'<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:12px">'+[['Нарушений в БП',fOf(hOfBp(b.id)).length,CH.pur],['Нарушений в ОКИИ',fOf(hOfOk(o.id)).length,CH.ind],['Активов в ИС',hOfIs(i.id).length,CH.info]].map(k=>'<div class="kpi"><div class="kl">'+k[0]+'</div><div class="kv" style="color:'+k[2]+';font-size:22px">'+k[1]+'</div></div>').join('')+'</div>'}
else body=tbl([{l:'Risk',w:52},{l:'Служба'},{l:'Состояние',w:104},{l:'Автозапуск',w:108},{l:'УЗ',w:130},{l:'Наруш.',w:76},{l:'',w:40}],sv.slice().sort((x,y)=>y.risk-x.risk).map(s=>{const hh=s.hits.filter(z=>!z.acc&&!z.exc);
return tr('open-svc',s.id,[ring(s.risk,32),'<div class="tn mono">'+H(s.n)+'</div><div class="ts">'+H(s.d)+'</div>',chip(ST[s.st].c,ST[s.st].l),chip(AU[s.au].c,AU[s.au].l),'<span class="mono" style="font-size:11.5px">'+H(s.ac)+'</span>',hh.length?chip(SEV[hh[0].sev].c,String(hh.length)):'<span class="dim">0</span>',B({act:'open-svc',id:s.id,i:'eye',tip:'Открыть карточку службы',v:'gh',sz:'sm'})])}));
return '<div class="ph"><div>'+bc()+'<h1>'+ic('server',20)+'<span class="mono">'+H(a.host)+'</span></h1><p>'+H(a.ip)+' · '+H(a.osn)+' · '+H(a.own)+'</p></div><div class="sp"></div><div class="ibgrp">'+B({act:'edit-asset',id:a.id,i:'edit',tip:'Редактировать актив',v:'gh',key:'E'})+B({act:'new-svc',id:a.id,i:'plus',tip:'Создать службу на узле',v:'gh'})+B({act:'filter-asset',id:a.id,i:'filter',tip:'Фильтр служб по узлу',v:'gh'})+B({act:'job-one',id:a.id,i:'refresh',tip:'Собрать данные узла',v:'pri'})+B({act:'del-asset',id:a.id,i:'trash',tip:'Удалить актив',v:'dgr',key:'Del'})+'</div></div><div class="pnl"><div class="pnl-b">'+ov+'</div></div><div class="pnl"><div class="pnl-b">'+tabs(T,S.tab)+body+'</div></div>'}
function pNets(){const f=S.nf,rows=fNet().map(n=>{const hs=hOfNet(n.id);return{n:n,hs:hs,d:devOfNet(n.id),ok:uniq(hs.map(h=>h.ok)).map(OK),bp:uniq(hs.map(h=>h.bp)).map(BP),is:uniq(hs.map(h=>h.is)).map(IS),crit:hs.length?hs.reduce((m,h)=>CRIT[h.crit].w>m.w?CRIT[h.crit]:m,CRIT.low):null}}),v=S.vm.networks;
const head='<div class="ph"><div>'+bc()+'<h1>'+ic('net',20)+'Сети</h1><p>Сегмент — контейнер активов и точка применения правил межсетевого экранирования.</p></div><div class="sp"></div><div class="ibgrp">'+B({act:'vm',id:'networks',i:'grid',tip:'Показать карточками',v:'gh',on:v==='cards'})+B({act:'vm',id:'networks',i:'list',tip:'Показать таблицей',v:'gh',on:v==='table'})+'</div></div>'+
'<div class="pnl" style="margin-bottom:10px"><div class="fb"><input id="nfq" class="inp" style="width:210px;flex:1 1 180px" placeholder="Поиск: имя, CIDR, сегмент…" value="'+H(f.q)+'"><select class="inp" id="nfz" style="width:146px">'+opt('ALL','Все зоны',f.z)+uniq(NETS.map(n=>n.z)).map(z=>opt(z,z,f.z)).join('')+'</select><select class="inp" id="nfv" style="width:126px">'+opt('ALL','Все VLAN',f.vlan)+uniq(NETS.map(n=>n.vlan)).map(x=>opt(String(x),String(x),f.vlan)).join('')+'</select><span class="dim mono" style="font-size:11px;margin-left:auto">'+rows.length+' / '+NETS.length+'</span></div></div>';
if(v==='table')return head+'<div class="pnl"><div class="pnl-b t">'+tbl([{l:'Сеть'},{l:'CIDR',w:126},{l:'VLAN',w:66},{l:'Зона',w:112},{l:'Шлюз'},{l:'ОКИИ'},{l:'Хостов',w:74},{l:'Критичность',w:120}],rows.map(r=>tr('open-net',r.n.id,[LK('net',r.n.id,r.n.n,r.n.seg),'<span class="mono">'+H(r.n.cidr)+'</span>','<span class="mono">'+r.n.vlan+'</span>',chip(zc(r.n.z),r.n.z),r.d?LK('dev',r.d.id,r.d.n):'—','<div class="lf">'+r.ok.map(o=>LK('ok',o.id,o.n.replace('ОКИИ ',''))).join('')+'</div>','<b class="mono" style="color:'+CH.cyan+'">'+r.hs.length+'</b>',r.crit?chip(r.crit.c,r.crit.l):'—'])))+'</div></div>';
return head+'<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(370px,1fr))">'+rows.map(r=>'<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-net" data-id="'+r.n.id+'"><span style="color:var(--cyan)">'+ic('net',15)+'</span><h3 class="mono" style="font-size:13px">'+H(r.n.n)+'</h3><div class="sp"></div>'+chip(C.ind,'VLAN '+r.n.vlan)+'</div><div class="pnl-b">'+
'<div style="display:flex;gap:15px;margin-bottom:11px"><div><div class="kl">Хостов</div><div style="font-size:20px;font-weight:700;color:'+CH.cyan+'">'+r.hs.length+'</div></div><div><div class="kl">ОКИИ</div><div style="font-size:20px;font-weight:700;color:'+CH.pur+'">'+r.ok.length+'</div></div><div><div class="kl">БП</div><div style="font-size:20px;font-weight:700;color:'+CH.ind+'">'+r.bp.length+'</div></div><div style="flex:1"></div><div style="text-align:right"><div class="kl">Макс. критичность</div>'+(r.crit?chip(r.crit.c,r.crit.l):'—')+'</div></div>'+
desc([row('CIDR','<span class="mono">'+H(r.n.cidr)+'</span>'),row('Зона безопасности',chip(zc(r.n.z),r.n.z)),row('Сегмент',H(r.n.seg)),lf('Шлюз / устройство',[r.d?LK('dev',r.d.id,r.d.n,r.d.role):null]),lf('ОКИИ в сегменте',r.ok.map(o=>LK('ok',o.id,o.n,'КЗ '+o.cat))),lf('Бизнес-процессы',r.bp.map(b=>LK('bp',b.id,b.n))),lf('Информационные системы',r.is.map(i=>LK('is',i.id,i.n)))])+'</div></div>').join('')+'</div>'}
function pNet(){const n=NT(S.pid);if(!n)return '<div class="ph"><div>'+bc()+'<h1>Сеть не найдена</h1></div></div>';
const hs=hOfNet(n.id),d=devOfNet(n.id),iface=d?ifOf(d.id,n.id):null,ok=uniq(hs.map(h=>h.ok)).map(OK),bp=uniq(hs.map(h=>h.bp)).map(BP),is=uniq(hs.map(h=>h.is)).map(IS);
const crit=hs.length?hs.reduce((m,h)=>CRIT[h.crit].w>m.w?CRIT[h.crit]:m,CRIT.low):null;
const T=[{k:'hosts',l:'Хосты',i:'server',c:hs.length},{k:'about',l:'О сети',i:'net'}];
const ov=desc([row('Сеть','<b class="mono">'+H(n.n)+'</b>'),row('CIDR','<span class="mono">'+H(n.cidr)+'</span>'),row('VLAN','<span class="mono">'+n.vlan+'</span>'),row('Зона безопасности',chip(zc(n.z),n.z)),row('Сегмент',H(n.seg)),lf('Шлюз / устройство',[d?LK('dev',d.id,d.n,d.role):null]),row('Интерфейс шлюза',iface?'<span class="mono">'+H(iface.n)+'</span> · <span class="mono">'+H(iface.ip)+'</span> <span class="st" style="background:'+(iface.st==='up'?C.ok:C.bad)+'"></span>'+H(iface.st):'—'),lf('ОКИИ в сегменте',ok.map(o=>LK('ok',o.id,o.n,'КЗ '+o.cat))),lf('Бизнес-процессы',bp.map(b=>LK('bp',b.id,b.n))),lf('Информационные системы',is.map(i=>LK('is',i.id,i.n))),row('Хостов / нарушений',hs.length+' / '+fOf(hs).length)]);
return '<div class="ph"><div>'+bc()+'<h1>'+ic('net',20)+'<span class="mono">'+H(n.n)+'</span></h1><p>'+H(n.cidr)+' · VLAN '+n.vlan+' · '+H(n.z)+'</p></div></div><div class="pnl"><div class="pnl-b">'+ov+'</div></div><div class="pnl"><div class="pnl-b">'+tabs(T,S.tab)+(S.tab==='about'?'<div class="al i">'+ic('net',16)+'<div><b>Роль в инфраструктуре</b>Сеть — логический контейнер активов. Вектор атаки: достижение сегмента, затем через шлюз — переход к другим сетям и узлам.</div></div>':hostTbl(hs))+'</div></div>'}
function pDevs(){const f=S.df,rows=fDev().map(d=>{const nets=netsOfDev(d.id),hs=nets.reduce((r,n)=>r.concat(hOfNet(n.id)),[]);return{d:d,nets:nets,hs:hs,ok:uniq(hs.map(h=>h.ok)).map(OK),bp:uniq(hs.map(h=>h.bp)).map(BP)}}),v=S.vm.netdevices;
const head='<div class="ph"><div>'+bc()+'<h1>'+ic('rtr',20)+'Сетевые устройства</h1><p>Узлы маршрутизации и фильтрации трафика — точки контроля между сегментами.</p></div><div class="sp"></div><div class="ibgrp">'+B({act:'vm',id:'netdevices',i:'grid',tip:'Показать карточками',v:'gh',on:v==='cards'})+B({act:'vm',id:'netdevices',i:'list',tip:'Показать таблицей',v:'gh',on:v==='table'})+'</div></div>'+
'<div class="pnl" style="margin-bottom:10px"><div class="fb"><input id="dfq" class="inp" style="width:210px;flex:1 1 180px" placeholder="Поиск: имя, вендор, роль…" value="'+H(f.q)+'"><select class="inp" id="dfv" style="width:150px">'+opt('ALL','Все вендоры',f.v)+uniq(DEVS.map(d=>d.v)).map(x=>opt(x,x,f.v)).join('')+'</select><select class="inp" id="dfm" style="width:140px">'+opt('ALL','Все методы',f.mg)+uniq(DEVS.map(d=>d.mg)).map(x=>opt(x,x.toUpperCase(),f.mg)).join('')+'</select><span class="dim mono" style="font-size:11px;margin-left:auto">'+rows.length+' / '+DEVS.length+'</span></div></div>';
if(v==='table')return head+'<div class="pnl"><div class="pnl-b t">'+tbl([{l:'Устройство'},{l:'Вендор / модель'},{l:'IP управления',w:112},{l:'Роль'},{l:'Сети'},{l:'Хостов',w:74}],rows.map(r=>tr('open-dev',r.d.id,[LK('dev',r.d.id,r.d.n,r.d.seg),H(r.d.v)+' '+H(r.d.m),'<span class="mono">'+H(r.d.ip)+'</span>',H(r.d.role),'<div class="lf">'+r.nets.map(n=>LK('net',n.id,n.n)).join('')+'</div>','<b class="mono" style="color:'+CH.ok+'">'+r.hs.length+'</b>'])))+'</div></div>';
return head+'<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(380px,1fr))">'+rows.map(r=>'<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-dev" data-id="'+r.d.id+'"><span style="color:var(--warn)">'+ic('rtr',15)+'</span><h3 class="mono" style="font-size:13px">'+H(r.d.n)+'</h3><div class="sp"></div>'+chip(C.warn,r.d.v)+'</div><div class="pnl-b">'+
'<div style="display:flex;gap:15px;margin-bottom:11px"><div><div class="kl">Интерфейсов</div><div style="font-size:20px;font-weight:700;color:'+CH.cyan+'">'+r.d.if.length+'</div></div><div><div class="kl">Сетей</div><div style="font-size:20px;font-weight:700;color:'+CH.pur+'">'+r.nets.length+'</div></div><div><div class="kl">Хостов</div><div style="font-size:20px;font-weight:700;color:'+CH.ok+'">'+r.hs.length+'</div></div><div style="flex:1"></div><div style="text-align:right"><div class="kl">Управление</div><span class="mono" style="font-size:12px;color:'+CH.ok+'">'+H(r.d.mg.toUpperCase())+'</span></div></div>'+
desc([row('Модель','<span class="mono">'+H(r.d.v)+' '+H(r.d.m)+'</span>'),row('IP управления','<span class="mono">'+H(r.d.ip)+'</span>'),row('Роль',H(r.d.role)),row('ОС / прошивка',H(r.d.os)),lf('Маршрутизируемые сети',r.nets.map(n=>LK('net',n.id,n.n,n.cidr))),lf('ОКИИ за устройством',r.ok.map(o=>LK('ok',o.id,o.n,'КЗ '+o.cat))),lf('Бизнес-процессы',r.bp.map(b=>LK('bp',b.id,b.n)))])+'</div></div>').join('')+'</div>'}
function pDev(){const d=DV(S.pid);if(!d)return '<div class="ph"><div>'+bc()+'<h1>Устройство не найдено</h1></div></div>';
const nets=netsOfDev(d.id),hs=nets.reduce((r,n)=>r.concat(hOfNet(n.id)),[]);
const T=[{k:'if',l:'Интерфейсы',i:'net',c:d.if.length},{k:'hosts',l:'Хосты за устройством',i:'server',c:hs.length},{k:'about',l:'О устройстве',i:'rtr'}];
const ov=desc([row('Устройство','<b class="mono">'+H(d.n)+'</b>'),row('Вендор / модель',H(d.v)+' · '+H(d.m)),row('IP управления','<span class="mono">'+H(d.ip)+'</span>'),row('Роль',H(d.role)),row('ОС / прошивка',H(d.os)),row('Метод управления','<span class="mono">'+H(d.mg.toUpperCase())+'</span>'),row('Сегмент',H(d.seg)),lf('Маршрутизируемые сети',nets.map(n=>LK('net',n.id,n.n,n.cidr))),lf('ОКИИ за устройством',uniq(hs.map(h=>h.ok)).map(OK).map(o=>LK('ok',o.id,o.n,'КЗ '+o.cat))),lf('Бизнес-процессы',uniq(hs.map(h=>h.bp)).map(BP).map(b=>LK('bp',b.id,b.n)))]);
let body;
if(S.tab==='hosts')body=hostTbl(hs);
else if(S.tab==='about')body='<div class="al w">'+ic('rtr',16)+'<div><b>Роль в векторах атак</b>Правила ACL на интерфейсах этого устройства — ключевой фактор приоритизации реагирования для всех узлов за ним.</div></div>';
else body=tbl([{l:'Интерфейс'},{l:'IP',w:112},{l:'CIDR',w:126},{l:'VLAN',w:62},{l:'Зона',w:110},{l:'Статус',w:84},{l:'Хостов',w:74}],d.if.map(i=>{const n=NETS.find(x=>x.cidr===i.cidr);
return tr(n?'open-net':'',n?n.id:'',['<span class="mono">'+H(i.n)+'</span>','<span class="mono">'+H(i.ip)+'</span>','<span class="mono">'+H(i.cidr)+'</span>','<span class="mono">'+i.vlan+'</span>',chip(zc(i.z),i.z),'<span class="st" style="background:'+(i.st==='up'?C.ok:C.bad)+'"></span>'+H(i.st),'<b class="mono" style="color:'+CH.cyan+'">'+(n?hOfNet(n.id).length:0)+'</b>'])}));
return '<div class="ph"><div>'+bc()+'<h1>'+ic('rtr',20)+'<span class="mono">'+H(d.n)+'</span></h1><p>'+H(d.v)+' '+H(d.m)+' · '+H(d.role)+'</p></div></div><div class="pnl"><div class="pnl-b">'+ov+'</div></div><div class="pnl"><div class="pnl-b">'+tabs(T,S.tab)+body+'</div></div>'}
function pSvcs(){const rows=fSvc(),f=S.f,all=rows.length>0&&rows.every(r=>S.sel.includes(r.id)),v=S.vm.services;
const head='<div class="ph"><div>'+bc()+'<h1>'+ic('layers',20)+'Службы ОС</h1><p>systemd units и службы Windows SCM. Служба связывает бинарник установленного ПО с открытым сетевым портом.</p></div><div class="sp"></div><div class="ibgrp">'+B({act:'vm',id:'services',i:'grid',tip:'Показать карточками',v:'gh',on:v==='cards'})+B({act:'vm',id:'services',i:'list',tip:'Показать таблицей',v:'gh',on:v==='table'})+B({act:'csv',i:'dl',tip:'Экспорт в CSV',v:'gh'})+B({act:'new-svc',i:'plus',tip:'Создать службу',v:'pri',key:'N'})+'</div></div>';
const filt='<div class="views"><span>Представления</span>'+S.views.map(x=>'<span class="vc'+(S.av===x.id?' on':'')+'" draggable="true" data-view="'+x.id+'"><span style="opacity:.5;display:flex">'+ic('drag',11)+'</span><span class="nm" data-act="view" data-id="'+x.id+'">'+H(x.n)+'</span>'+B({act:'view-del',id:x.id,i:'x',tip:'Удалить представление',v:'gh',sz:'xs'})+'</span>').join('')+
(S.addingView?'<input class="inp" id="vName" style="width:184px;height:28px" placeholder="Название представления">':B({act:'view-add',i:'star',tip:'Сохранить текущее представление',v:'gh',sz:'sm'}))+B({act:'reset-f',i:'refresh',tip:'Сбросить фильтры',v:'gh',sz:'sm'})+'</div>'+
'<div class="pnl" style="margin-bottom:10px"><div class="fb"><input id="fq" class="inp" style="width:210px;flex:1 1 180px" placeholder="Поиск по имени, пути, УЗ…" value="'+H(f.q)+'"><select class="inp" id="fos" style="width:126px">'+opt('ALL','Все платформы',f.os)+opt('linux','Linux',f.os)+opt('windows','Windows',f.os)+'</select><select class="inp" id="fst" style="width:140px">'+opt('ALL','Любое состояние',f.st)+Object.keys(ST).map(k=>opt(k,ST[k].l,f.st)).join('')+'</select><select class="inp" id="fau" style="width:144px">'+opt('ALL','Любой автозапуск',f.au)+Object.keys(AU).map(k=>opt(k,AU[k].l,f.au)).join('')+'</select><select class="inp" id="fac" style="width:162px">'+opt('ALL','Любая УЗ',f.ac)+opt('priv','Привилегированные',f.ac)+opt('nwl','Вне whitelist',f.ac)+'</select><select class="inp" id="ff" style="width:158px">'+opt('ALL','Все службы',f.f)+opt('any','С нарушениями',f.f)+opt('clean','Без нарушений',f.f)+Object.keys(SEV).map(k=>opt(k,SEV[k].l,f.f)).join('')+'</select><select class="inp" id="fa" style="width:180px">'+opt('ALL','Все активы',f.a)+S.assets.map(a=>opt(a.id,a.host,f.a)).join('')+'</select><select class="inp" id="fsrc" style="width:132px">'+opt('ALL','Все источники',f.src)+Object.keys(SRC).map(k=>opt(k,SRC[k].l,f.src)).join('')+'</select><select class="inp" id="fcf" style="width:152px">'+opt('ALL','Любая достоверность',f.conf)+opt('confirmed','Подтверждено',f.conf)+opt('presumed','Предполагается',f.conf)+'</select><span class="dim mono" style="font-size:11px;margin-left:auto">'+rows.length+' / '+S.svc.length+'</span></div></div>';
const bulk=S.sel.length?'<div class="bulk">'+chip(C.ind,'Выбрано: '+S.sel.length)+'<div class="sp"></div><div class="ibgrp">'+B({act:'b-acc',i:'shield',tip:'Принять риск по выбранным',v:'gh',sz:'sm'})+B({act:'b-task',i:'task',tip:'Создать задачи по выбранным',v:'gh',sz:'sm'})+B({act:'b-wl',i:'check',tip:'Добавить в whitelist',v:'gh',sz:'sm'})+B({act:'b-exc',i:'xc',tip:'Исключить из проверок',v:'gh',sz:'sm'})+B({act:'b-del',i:'trash',tip:'Удалить выбранные службы',v:'dgr',sz:'sm'})+B({act:'sel-none',i:'x',tip:'Снять выделение',v:'gh',sz:'sm'})+'</div></div>':'';
if(v==='cards')return head+filt+bulk+'<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr))">'+rows.map(s=>{const a=A(s.a),h=s.hits.filter(x=>!x.acc&&!x.exc),w=s.sw?S.sw.find(x=>x.id===s.sw):null,n=a?NT(a.net):null;
return '<div class="pnl" style="margin:0"><div class="pnl-h" style="cursor:pointer" data-act="open-svc" data-id="'+s.id+'"><span style="color:'+(s.os==='linux'?'var(--ok)':'var(--info)')+'">'+ic(s.os==='linux'?'term':'win',14)+'</span><h3 class="mono" style="font-size:12.5px">'+H(s.n)+'</h3><div class="sp"></div>'+ring(s.risk,34)+'</div><div class="pnl-b">'+
desc([lf('Актив',[a?LK('asset',a.id,a.host,a.ip):null]),row('Состояние',chip(ST[s.st].c,ST[s.st].l)+' '+chip(AU[s.au].c,AU[s.au].l)),row('УЗ запуска','<span class="mono">'+H(s.ac)+'</span>'),row('Порты',s.ports.length?s.ports.map(p=>'<span class="pill">'+p+'</span>').join(' '):'<span class="dim">—</span>'),lf('Установленное ПО',[w?LK('sw',w.id,w.n+' '+w.v,w.cve||'без CVE'):null]),lf('ОКИИ',[a?LK('ok',a.ok,OK(a.ok).n,'КЗ '+OK(a.ok).cat):null]),lf('Бизнес-процесс',[a?LK('bp',a.bp,BP(a.bp).n):null]),lf('Сеть',[n?LK('net',n.id,n.n,n.cidr):null]),row('Нарушения',h.length?chip(SEV[h[0].sev].c,h.length+' шт.'):chip(C.ok,'0'))])+
'<div class="ibgrp" style="margin-top:10px">'+B({act:'open-svc',id:s.id,i:'eye',tip:'Открыть карточку службы',v:'gh',sz:'sm'})+B({act:'edit-svc',id:s.id,i:'edit',tip:'Редактировать службу',v:'gh',sz:'sm'})+(h.length?B({act:'task-one',id:h[0].id,i:'task',tip:'Создать задачу на устранение',v:'gh',sz:'sm'}):'')+B({act:'del-svc',id:s.id,i:'trash',tip:'Удалить службу',v:'gh',sz:'sm'})+'</div></div></div>'}).join('')+'</div>';
return head+filt+bulk+'<div class="pnl"><div class="pnl-b t">'+tbl([{l:'',w:34},{l:'Risk',w:52,s:'risk'},{l:'Служба',s:'name'},{l:'Актив',w:136,s:'asset'},{l:'Состояние',w:104},{l:'Автозапуск',w:104},{l:'УЗ',w:130},{l:'Бинарник'},{l:'Порты',w:88,s:'ports'},{l:'Наруш.',w:78,s:'hits'},{l:'Источник',w:112},{l:'Данные',w:80,s:'seen'},{l:'',w:96}],rows.map(s=>{const a=A(s.a),h=s.hits.filter(x=>!x.acc&&!x.exc),priv=PRIV.includes(s.ac)||/Administrator$/i.test(s.ac),bad=s.os==='windows'?(UWIN.test(s.bin)||(/\s/.test(s.bin)&&!/^"/.test(s.bin))):UNIX.test(s.bin),hr=(Date.now()-new Date(s.seen))/36e5;
return '<tr class="cl'+(S.sel.includes(s.id)?' sel':'')+'" data-act="open-svc" data-id="'+s.id+'"><td><input type="checkbox" data-act="sel" data-id="'+s.id+'"'+(S.sel.includes(s.id)?' checked':'')+' aria-label="Выбрать службу"></td><td>'+ring(s.risk,32)+'</td><td><div class="tn mono">'+H(s.n)+(S.exc[s.id]?' <span class="dim">'+ic('xc',11)+'</span>':'')+'</div><div class="ts">'+osb(s.os)+' '+H(s.d)+'</div></td><td>'+(a?LK('asset',a.id,a.host.split('.')[0]):'—')+'<div class="ts">'+(a?H(CRIT[a.crit].l):'')+'</div></td><td>'+chip(ST[s.st].c,ST[s.st].l)+'</td><td>'+chip(AU[s.au].c,AU[s.au].l)+'</td><td><span class="mono" style="font-size:11.5px;color:'+(priv?'var(--warn)':'var(--txt2)')+'">'+H(s.ac)+'</span></td><td><span class="mono trunc" style="font-size:11.5px;color:'+(bad?'var(--bad)':'var(--txt2)')+'" title="'+H(s.bin)+'">'+(bad?'⚠ ':'')+H(s.bin)+'</span></td><td>'+(s.ports.length?s.ports.slice(0,2).map(p=>'<span class="pill">'+p+'</span>').join(' ')+(s.ports.length>2?'<span class="dim"> +'+(s.ports.length-2)+'</span>':''):'<span class="dim">—</span>')+'</td><td>'+(h.length?chip(SEV[h[0].sev].c,String(h.length)):'<span class="dim">0</span>')+'</td><td>'+chip(SRC[s.src].c,SRC[s.src].l)+'<div class="ts" style="color:'+(s.conf==='confirmed'?'var(--ok)':'var(--warn)')+'">'+(s.conf==='confirmed'?'Подтверждено':'Предполагается')+'</div></td><td><span style="font-size:11.5px;color:'+(hr<24?CH.ok:hr<72?CH.warn:CH.bad)+'">'+rel(s.seen)+'</span></td><td><div class="ibgrp">'+B({act:'open-svc',id:s.id,i:'eye',tip:'Открыть карточку службы',v:'gh',sz:'sm'})+B({act:'edit-svc',id:s.id,i:'edit',tip:'Редактировать службу',v:'gh',sz:'sm'})+B({act:'del-svc',id:s.id,i:'trash',tip:'Удалить службу',v:'gh',sz:'sm'})+'</div></td></tr>'})).join('').replace('<th style="width:34px"><span class="th"></span></th>','<th style="width:34px"><input type="checkbox" data-act="sel-all"'+(all?' checked':'')+' aria-label="Выбрать все"></th>')+'</div></div>'}
function unitFile(s){return ['[Unit]','Description='+s.d,'After=network.target','','[Service]','Type='+(s.kind==='socket'?'notify':'simple'),'ExecStart='+s.bin,'User='+s.ac,'Restart=on-failure','NoNewPrivileges='+s.nnp,'ProtectSystem='+s.prot,'PrivateTmp='+s.ptmp,'','[Install]','WantedBy=multi-user.target'].join('\n')}
function winCfg(s){const st={automatic:'AUTO_START',delayed:'AUTO_START (DELAYED)',manual:'DEMAND_START',disabled:'DISABLED',enabled:'AUTO_START'}[s.au]||s.au;
let o='SERVICE_NAME: '+s.n+'\nDISPLAY_NAME: '+s.d+'\nTYPE              : '+(s.kind==='driver'?'1  KERNEL_DRIVER':'10  WIN32_OWN_PROCESS')+'\nSTATE             : '+(s.st==='running'?'4  RUNNING':'1  STOPPED')+'\nSTART_TYPE        : '+st+'\nBINARY_PATH_NAME  : '+s.bin+'\nSERVICE_START_NAME: '+s.ac;
if(s.dll)o+='\nServiceDll        : '+s.dll;o+='\n\n--- sc sdshow '+s.n+' ---\n'+s.sddl;if(s.fail)o+='\n\n--- sc qfailure '+s.n+' ---\nFAILURE_ACTIONS   : '+s.fail;return o}
const hl=t=>H(t).replace(/^(Description|ExecStart|User|Restart|Type|After|WantedBy|SERVICE_NAME|DISPLAY_NAME|TYPE|STATE|START_TYPE|BINARY_PATH_NAME|SERVICE_START_NAME|ServiceDll|FAILURE_ACTIONS)(\s*[:=])/gm,'<span class="k">$1</span>$2').replace(/(NoNewPrivileges=no|ProtectSystem=no|PrivateTmp=no|DISABLED|STOPPED)/g,'<span class="r">$1</span>').replace(/(NoNewPrivileges=yes|ProtectSystem=full|RUNNING)/g,'<span class="g">$1</span>').replace(/^(---.*---)$/gm,'<span class="c">$1</span>').replace(/;;;\((AU|WD|IU|BU)\)/g,';;;<span class="w">$1</span>)');
function findList(list,detail){if(!list.length)return '<div class="al s">'+ic('check',16)+'<div><b>Нарушений нет</b>Все объекты соответствуют применимым профилям.</div></div>';
return list.map(f=>{const s=SV(f.svc),a=A(f.a),st=f.exc?{c:C.dim,l:'Исключено'}:f.acc?{c:C.pur,l:'Риск принят'}:{c:C.bad,l:'Открыто'};
return '<div class="rule '+(f.acc||f.exc?'ok':'hit')+'"><div class="rh"><span style="color:'+SEV[f.sev].c+'">'+ic('warn',15)+'</span><b>'+H(f.n)+'</b><span class="mono" style="font-size:11px;color:var(--label)">'+f.rule+'</span>'+f.mit.map(m=>chip(C.pur,m)).join('')+'<div class="sp"></div>'+chip(SEV[f.sev].c,SEV[f.sev].l)+chip(st.c,st.l)+'</div>'+
'<div style="font-size:12px;color:var(--txt2)">'+H(f.n)+' — фактическое значение отличается от ожидаемого.</div>'+
'<div class="evi">Ожидалось: <b>'+H(f.exp)+'</b><br>Фактически: <b class="mono" style="color:var(--warn)">'+H(f.val)+'</b></div>'+
(detail?'':'<div class="lf" style="margin-top:7px">'+(a?LK('asset',a.id,a.host):'')+(s?LK('svc',s.id,s.n):'')+'</div>')+
'<div class="ibgrp" style="margin-top:9px">'+(!f.acc&&!f.exc?B({act:'acc-one',id:f.id,i:'shield',tip:'Принять риск',v:'gh',sz:'sm'}):'')+(f.acc?B({act:'unacc',id:f.id,i:'undo',tip:'Вернуть риск в работу',v:'gh',sz:'sm'}):'')+(!f.exc?B({act:'task-one',id:f.id,i:'task',tip:'Создать задачу на устранение',v:'pri',sz:'sm'}):'')+(s?B({act:'open-svc',id:s.id,i:'eye',tip:'Открыть карточку службы',v:'gh',sz:'sm'}):'')+'</div></div>'}).join('')}
function pSvc(){const s=SV(S.pid);if(!s)return '<div class="ph"><div>'+bc()+'<h1>Служба не найдена</h1></div></div>';
const a=A(s.a),w=s.sw?S.sw.find(x=>x.id===s.sw):null,chk=S.chk.filter(c=>c.svc===s.id),n=a?NT(a.net):null,d=n?devOfNet(n.id):null,priv=PRIV.includes(s.ac)||/Administrator$/i.test(s.ac);
const T=[{k:'findings',l:'Нарушения',i:'shield',c:s.hits.length},{k:'config',l:'Конфигурация',i:'file'},{k:'compliance',l:'Комплаенс',i:'check',c:chk.length},{k:'links',l:'Связи',i:'link'},{k:'history',l:'История',i:'hist'}];
const ov=desc([row('Служба','<span class="mono">'+H(s.n)+'</span> <span class="dim">· '+H(s.d)+'</span>'),lf('Актив',[a?LK('asset',a.id,a.host,a.ip):null]),row('Платформа',osb(s.os)+' '+(a?H(a.osn):'')),row('Тип',H(s.kind==='socket'?'socket unit':s.kind==='driver'?'драйвер ядра':'служба')),row('Состояние',chip(ST[s.st].c,ST[s.st].l)+' '+chip(AU[s.au].c,'автозапуск: '+AU[s.au].l)),row('УЗ запуска','<span class="mono">'+H(s.ac)+'</span> '+(priv?chip(C.warn,'привилегированная','warn'):chip(C.ok,'ограниченная'))),row('Бинарник','<span class="mono">'+H(s.bin)+'</span>'),s.dll?row('ServiceDll','<span class="mono" style="color:var(--warn)">'+H(s.dll)+'</span>'):null,row('Сетевые порты',s.ports.length?s.ports.map(p=>'<span class="pill">'+p+'/TCP</span>').join(' '):'<span class="dim">не слушает сеть</span>'),lf('Установленное ПО',[w?LK('sw',w.id,w.n+' '+w.v,w.cve||'без CVE'):null]),lf('Информационная система',[a?LK('is',a.is,IS(a.is).n):null]),lf('ОКИИ',[a?LK('ok',a.ok,OK(a.ok).n,'КЗ '+OK(a.ok).cat):null]),lf('Бизнес-процесс',[a?LK('bp',a.bp,BP(a.bp).n):null]),lf('Сеть',[n?LK('net',n.id,n.n,n.cidr):null]),lf('Шлюз / устройство',[d?LK('dev',d.id,d.n,d.role):null]),row('Источник данных',chip(SRC[s.src].c,SRC[s.src].l)+' '+chip(s.conf==='confirmed'?C.ok:C.warn,s.conf==='confirmed'?'Подтверждено':'Предполагается')),row('Актуальность',rel(s.seen)+' назад · '+dt(s.seen))])+
(s.cveR?'<div class="sect">Цепочка риска AM → VM</div><div class="al '+(s.cveR.ex?'d':'w')+'">'+ic('bug',16)+'<div><b>'+LK('cve',s.cveR.cve,s.cveR.cve)+' · '+H(s.cveR.sw)+'</b>CVSS '+s.cveR.cvss+' · EPSS '+s.cveR.epss+' · критичность актива «'+(a?CRIT[a.crit].l:'—')+'». '+(s.cveR.ex?'Служба слушает порт — уязвимость эксплуатируема удалённо.':'Служба не слушает сеть — эксплуатация локальная.')+'</div></div>':'');
let body;
if(S.tab==='config')body='<div class="al i">'+ic('file',16)+'<div><b>'+(s.os==='linux'?'Unit-файл systemd':'Конфигурация SCM')+'</b>Снимок конфигурации на момент сбора. Значения секретов не выгружаются.</div></div><pre class="code">'+hl(s.os==='linux'?unitFile(s):winCfg(s))+'</pre><div style="margin-top:10px">'+B({act:'cp-cfg',id:s.id,i:'copy',tip:'Копировать конфигурацию',v:'gh',sz:'sm'})+'</div>';
else if(S.tab==='compliance'){const R={pass:{c:C.ok,l:'Соответствует'},fail:{c:C.bad,l:'Нарушено'},acc:{c:C.pur,l:'Риск принят'}};
body=chk.length?tbl([{l:'Профиль',w:88},{l:'Требование'},{l:'Результат',w:128},{l:'Норматив',w:180}],chk.map(c=>tr('','',['<span class="mono" style="font-size:11px;color:var(--link)">'+c.cmp+'</span>',H(c.n)+(c.res==='fail'?'<div class="ts mono" style="color:var(--warn)">'+H(String(c.val).slice(0,58))+'</div>':''),chip(R[c.res].c,R[c.res].l),'<span class="dim">'+H(c.norm)+'</span>']))):empty('Проверки не применимы')}
else if(S.tab==='links')body='<div class="al i">'+ic('link',16)+'<div><b>Цепочка сущностей</b>БП → ОКИИ → ИС → Актив → Служба → ПО → CVE, и вниз до сети и устройства.</div></div><div class="tree">'+
(a?'<div class="tn2">'+LK('bp',a.bp,BP(a.bp).n)+'</div><div class="tn2" style="padding-left:18px"><u></u>'+LK('ok',a.ok,OK(a.ok).n,'КЗ '+OK(a.ok).cat)+'</div><div class="tn2" style="padding-left:36px"><u></u>'+LK('is',a.is,IS(a.is).n)+'</div><div class="tn2" style="padding-left:54px"><u></u>'+LK('asset',a.id,a.host,a.ip)+'</div>':'')+
'<div class="tn2" style="padding-left:72px"><u></u><span class="mono" style="color:var(--txt)">'+H(s.n)+'</span>'+chip(C.ind,'текущая служба')+'</div>'+
(w?'<div class="tn2" style="padding-left:90px"><u></u>'+LK('sw',w.id,w.n+' '+w.v,w.cve||'без CVE')+'</div>':'')+
(n?'<div class="tn2" style="padding-left:72px"><u></u>'+LK('net',n.id,n.n,n.cidr)+'</div>':'')+(d?'<div class="tn2" style="padding-left:90px"><u></u>'+LK('dev',d.id,d.n,d.role)+'</div>':'')+'</div>'+
'<div class="sect">Сетевые порты</div>'+(s.ports.length?tbl([{l:'Порт',w:84},{l:'Протокол',w:92},{l:'Состояние',w:104},{l:'Доступ'},{l:'Достоверность',w:140}],s.ports.map(p=>tr('','',['<span class="pill">'+p+'</span>','<span class="mono">TCP</span>',chip(C.ok,'Open'),a&&a.net==='n1'?chip(C.bad,'Из DMZ — доступен'):chip(C.warn,'Внутренний сегмент'),chip(s.conf==='confirmed'?C.ok:C.warn,s.conf==='confirmed'?'Подтверждено':'По баннеру')]))):'<div class="al s">'+ic('check',15)+'<div>Служба не открывает сетевых портов.</div></div>');
else if(S.tab==='history'){const it=[{t:s.first,l:'Первичное обнаружение',d:'Источник: '+SRC[s.src].l,c:CH.ind},{t:s.seen,l:'Последний успешный сбор',d:'Обновлены состояние и конфигурация · '+rel(s.seen)+' назад',c:CH.cyan}];
if(s.hits.length)it.push({t:s.seen,l:'Сработали эвристики',d:s.hits.map(h=>h.rule).join(', '),c:CH.warn});
Object.keys(S.acc).filter(k=>k.startsWith(s.id+'|')).forEach(k=>it.push({t:S.acc[k].at,l:'Риск принят',d:S.acc[k].reason,c:CH.pur}));
S.tasks.filter(t=>t.svc===s.id).forEach(t=>it.push({t:t.created,l:'Создана задача '+t.id,d:t.title+' · '+t.asg,c:CH.ind}));
it.sort((x,y)=>new Date(y.t)-new Date(x.t));
body='<div class="al i">'+ic('hist',16)+'<div><b>История изменений</b>Неудачная инвентаризация не засчитывается как отсутствие службы.</div></div>'+it.map(x=>'<div style="display:flex;gap:11px;padding:9px 0;border-bottom:1px solid var(--line3)"><i style="width:7px;height:7px;border-radius:50%;background:'+x.c+';margin-top:6px;flex:none"></i><div style="flex:1"><div style="font-weight:600;font-size:12.5px">'+H(x.l)+'</div><div style="font-size:12px;color:var(--txt2)">'+H(x.d)+'</div></div><div class="mono dim" style="font-size:11px;white-space:nowrap">'+dt(x.t)+'</div></div>').join('')}
else body=findList(s.hits,true);
const oh=s.hits.filter(h=>!h.acc&&!h.exc);
return '<div class="ph"><div>'+bc()+'<h1>'+osb(s.os)+'<span class="mono">'+H(s.n)+'</span></h1><p>'+H(s.d)+(a?' · '+H(a.host):'')+'</p></div><div class="sp"></div><div style="display:flex;align-items:center;gap:9px">'+ring(s.risk,44)+'</div><div style="width:100%;margin-top:9px"><div class="ibgrp">'+(oh.length?B({act:'task-one',id:oh[0].id,i:'task',tip:'Создать задачу на устранение',v:'pri'})+B({act:'acc-svc',id:s.id,i:'shield',tip:'Принять риск по службе',v:'gh'}):'')+B({act:'edit-svc',id:s.id,i:'edit',tip:'Редактировать службу',v:'gh',key:'E'})+B({act:'wl',id:s.id,i:'check',tip:S.wl[s.id]?'Убрать из whitelist':'Добавить в whitelist',v:'gh',on:!!S.wl[s.id]})+B({act:'exc',id:s.id,i:'xc',tip:S.exc[s.id]?'Вернуть в проверки':'Исключить из проверок',v:'gh',on:!!S.exc[s.id]})+B({act:'cp-svc',id:s.id,i:'copy',tip:'Скопировать JSON службы',v:'gh'})+B({act:'del-svc',id:s.id,i:'trash',tip:'Удалить службу',v:'dgr',key:'Del'})+'</div></div></div><div class="pnl"><div class="pnl-b">'+ov+'</div></div><div class="pnl"><div class="pnl-b">'+tabs(T,S.tab)+body+'</div></div>'}
function fHead(){const of=openF();return '<div class="ph"><div>'+bc()+'<h1>'+ic('shield',20)+'Нарушения</h1><p>ИБ-эвристики с привязкой к MITRE ATT&CK и проверки соответствия профилям ФСТЭК / CIS.</p></div><div class="sp"></div>'+chip(C.bad,of.filter(f=>f.sev==='critical').length+' критических')+chip(C.rose,of.filter(f=>f.sev==='high').length+' высоких')+'</div>'+
'<div class="tabs" role="tablist"><button type="button" class="tab'+(S.ft==='sec'?' on':'')+'" data-act="ft" data-id="sec" role="tab">'+ic('shield',12)+'ИБ-эвристики<u>'+S.find.length+'</u></button><button type="button" class="tab'+(S.ft==='cmp'?' on':'')+'" data-act="ft" data-id="cmp" role="tab">'+ic('check',12)+'Комплаенс<u>'+S.chk.length+'</u></button></div>'}
function pFind(){if(S.ft==='cmp'){const cf=S.cf;let r=S.chk.slice();if(cf.cmp!=='ALL')r=r.filter(c=>c.cmp===cf.cmp);if(cf.res!=='ALL')r=r.filter(c=>c.res===cf.res);if(cf.os!=='ALL')r=r.filter(c=>c.os===cf.os);
const R={pass:{c:C.ok,l:'Соответствует'},fail:{c:C.bad,l:'Нарушено'},acc:{c:C.pur,l:'Риск принят'}};
return fHead()+'<div class="pnl" style="margin-bottom:10px"><div class="fb"><select class="inp" id="ccmp" style="width:280px">'+opt('ALL','Все профили проверок',cf.cmp)+CMPS.map(c=>opt(c.id,c.id+' · '+c.n,cf.cmp)).join('')+'</select><select class="inp" id="cres" style="width:174px">'+opt('ALL','Любой результат',cf.res)+Object.keys(R).map(k=>opt(k,R[k].l,cf.res)).join('')+'</select><select class="inp" id="cos" style="width:140px">'+opt('ALL','Все платформы',cf.os)+opt('linux','Linux',cf.os)+opt('windows','Windows',cf.os)+'</select><span class="dim mono" style="font-size:11px;margin-left:auto">'+r.length+' проверок</span></div></div>'+
'<div class="pnl"><div class="pnl-b t">'+tbl([{l:'Профиль',w:88},{l:'Требование'},{l:'Актив / служба',w:170},{l:'Результат',w:128},{l:'Фактически'},{l:'Норматив',w:186}],r.slice(0,300).map(c=>{const s=SV(c.svc),a=A(c.a);
return tr('open-svc',c.svc,['<span class="mono" style="font-size:11px;color:var(--link)">'+c.cmp+'</span>',H(c.n),(a?LK('asset',a.id,a.host.split('.')[0]):'—')+'<div class="ts mono">'+H(s?s.n:'')+'</div>',chip(R[c.res].c,R[c.res].l),'<span class="mono" style="font-size:11.5px;color:'+(c.res==='fail'?'var(--bad)':'var(--txt2)')+'">'+H(String(c.val).slice(0,56))+'</span>','<span class="dim">'+H(c.norm)+'</span>'])}))+'</div></div>'}
const of=S.find.slice().sort((a,b)=>SEV[b.sev].w-SEV[a.sev].w||b.svc.localeCompare(a.svc));
const g=RULES.map(r=>{const all=of.filter(f=>f.rule===r.id);return{r:r,all:all,open:all.filter(f=>!f.acc&&!f.exc)}}).filter(x=>x.all.length);
return fHead()+'<div class="al i">'+ic('zap',16)+'<div><b>Эвристики работают на собранных атрибутах</b>Каждое нарушение вычисляется из конфигурации службы. Принятие риска и whitelist меняют вердикт немедленно.</div></div>'+
(g.length?g.map(x=>'<div class="pnl"><div class="pnl-h"><span style="color:'+SEV[x.r.sev].c+'">'+ic('warn',14)+'</span><h3>'+H(x.r.n)+'</h3><span class="mono" style="font-size:11px;color:var(--label)">'+x.r.id+'</span>'+x.r.mit.map(m=>chip(C.pur,m)).join('')+'<div class="sp"></div>'+chip(SEV[x.r.sev].c,SEV[x.r.sev].l)+chip(x.open.length?C.bad:C.ok,x.open.length+' открытых')+'</div><div class="pnl-b t">'+
tbl([{l:'Актив',w:170},{l:'Служба',w:190},{l:'Фактическое значение'},{l:'Ожидаемое',w:180},{l:'Статус',w:140},{l:'',w:40}],x.all.map(f=>{const s=SV(f.svc),a=A(f.a);
return tr('open-svc',f.svc,[a?LK('asset',a.id,a.host.split('.')[0],''):'—','<span class="mono">'+H(s?s.n:'')+'</span><div class="ts">'+(s?osb(s.os):'')+'</div>','<span class="mono" style="font-size:11.5px;color:var(--warn)">'+H(String(f.val).slice(0,68))+'</span>','<span class="mut">'+H(f.exp)+'</span>',f.exc?chip(C.dim,'Исключено'):f.acc?chip(C.pur,'Риск принят'):chip(C.bad,'Открыто'),B({act:'open-svc',id:f.svc,i:'eye',tip:'Открыть карточку службы',v:'gh',sz:'sm'})])}))+'</div></div>').join(''):empty('Нарушений не обнаружено','Все службы соответствуют действующим профилям'))}
function pTasks(){const T={open:{c:C.ind,l:'Открыта'},progress:{c:C.warn,l:'В работе'},verify:{c:C.info,l:'Верификация'},closed:{c:C.ok,l:'Устранена'}};
let r=S.tasks.slice();if(S.tf!=='ALL')r=r.filter(t=>t.st===S.tf);r.sort((a,b)=>new Date(b.created)-new Date(a.created));
const over=S.tasks.filter(t=>t.st!=='closed'&&t.sla<0).length;
return '<div class="ph"><div>'+bc()+'<h1>'+ic('task',20)+'Задачи на устранение</h1><p>Замкнутый процесс: нарушение → задача → устранение → повторная проверка конфигурации.</p></div><div class="sp"></div>'+B({act:'task-new',i:'plus',tip:'Создать задачу',v:'pri',key:'N'})+'</div>'+
'<div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">'+[['Всего задач',S.tasks.length,CH.ind],['В работе',S.tasks.filter(t=>t.st==='progress').length,CH.warn],['Просрочено',over,CH.bad],['Устранено',S.tasks.filter(t=>t.st==='closed').length,CH.ok]].map(k=>'<div class="kpi"><div class="kl">'+k[0]+'</div><div class="kv" style="color:'+k[2]+'">'+k[1]+'</div></div>').join('')+'</div>'+
'<div class="tabs" role="tablist">'+['ALL','open','progress','verify','closed'].map(k=>'<button type="button" class="tab'+(S.tf===k?' on':'')+'" data-act="tf" data-id="'+k+'" role="tab">'+(k==='ALL'?'Все':T[k].l)+'<u>'+(k==='ALL'?S.tasks.length:S.tasks.filter(t=>t.st===k).length)+'</u></button>').join('')+'</div>'+
(r.length?'<div class="pnl"><div class="pnl-b t">'+tbl([{l:'Задача',w:96},{l:'Нарушение'},{l:'Актив / служба',w:176},{l:'Ответственный',w:150},{l:'Статус',w:120},{l:'SLA',w:116},{l:'Действия',w:150}],r.map(t=>{const s=SV(t.svc),a=s?A(s.a):null;
return tr('','',['<span class="mono" style="font-size:11px;color:var(--link)">'+H(t.id)+'</span><div class="ts">'+dt(t.created)+'</div>','<div class="tn">'+H(t.title)+'</div><div class="ts mono">'+H(t.rule||'ручная задача')+'</div>',a?LK('asset',a.id,a.host.split('.')[0],'')+'<div class="ts mono">'+H(s.n)+'</div>':'—',H(t.asg),chip(T[t.st].c,T[t.st].l),t.st==='closed'?'<span class="dim">закрыта</span>':t.sla<0?chip(C.bad,'просрочено '+Math.abs(t.sla)+' дн'):chip(C.ok,t.sla+' дн'),'<div class="ibgrp">'+(t.st==='open'?B({act:'t-st',id:t.id,val:'progress',i:'play',tip:'Взять в работу',v:'gh',sz:'sm'}):'')+(t.st==='progress'?B({act:'t-st',id:t.id,val:'verify',i:'arrow',tip:'Отправить на проверку',v:'gh',sz:'sm'}):'')+(t.st==='verify'?B({act:'t-verify',id:t.id,i:'check',tip:'Верифицировать устранение',v:'pri',sz:'sm'}):'')+(t.st!=='closed'?B({act:'t-del',id:t.id,i:'trash',tip:'Удалить задачу',v:'gh',sz:'sm'}):'')+(s?B({act:'open-svc',id:s.id,i:'eye',tip:'Открыть карточку службы',v:'gh',sz:'sm'}):'')+'</div>'])}))+'</div></div>':'<div class="pnl"><div class="pnl-b">'+empty('Задач пока нет','Создайте задачу из нарушения или массовым действием по службам')+'</div></div>')}
function pColl(){const m=S.sim,run=S.jobs.filter(j=>j.st==='running');
const ctl=(l,v)=>'<div class="cl">'+l+'<b>'+v+'</b></div>',rng=(id,a,b,s,v)=>'<input type="range" id="'+id+'" min="'+a+'" max="'+b+'" step="'+s+'" value="'+v+'" aria-label="'+id+'" data-tip="'+id+'">';
const sw=(id,on,l)=>'<div class="sw'+(on?' on':'')+'" data-act="sim-sw" data-id="'+id+'" role="switch" tabindex="0" aria-checked="'+on+'"><div class="swt"></div><span>'+H(l)+'</span></div>';
const st=(id,v)=>'<div class="step">'+B({act:'sim-step',id:id,val:'-1',i:'minus',tip:'Уменьшить',v:'gh',sz:'xs'})+'<b>'+v+'</b>'+B({act:'sim-step',id:id,val:'1',i:'plus',tip:'Увеличить',v:'gh',sz:'xs'})+'</div>';
return '<div class="ph"><div>'+bc()+'<h1>'+ic('radar',20)+'Сбор данных</h1><p>Одна сессия — весь пакет атрибутов. Rate-лимиты и окна сканирования защищают инфраструктуру от перегрузки.</p></div><div class="sp"></div>'+B({act:'job-run',i:'play',tip:'Запустить задание сбора',v:'pri',dis:run.length>=4})+'</div>'+
'<div class="grid" style="grid-template-columns:minmax(0,1fr) 316px;align-items:start"><div><div class="al i">'+ic('term',16)+'<div><b>Методы сбора</b>Linux: systemctl list-units / show, ss -tulpnH → PID → unit. Windows: Win32_Service, sc qc / sdshow / qfailure, ServiceDll из реестра.</div></div>'+
(S.jobs.length?S.jobs.map(j=>{const col=j.st==='running'?CH.info:j.st==='done'?CH.ok:j.st==='partial'?CH.warn:CH.bad;
return '<div class="job">'+(j.st==='running'?'<div class="scan"></div>':'')+'<div style="display:flex;align-items:center;gap:9px;margin-bottom:8px;flex-wrap:wrap"><span style="color:'+col+'">'+ic(j.st==='running'?'refresh':'radar',14)+'</span><b class="mono" style="font-size:12px">'+H(j.id)+'</b>'+chip(j.st==='running'?C.info:j.st==='done'?C.ok:j.st==='partial'?C.warn:C.bad,j.st==='running'?'Выполняется':j.st==='done'?'Завершено':j.st==='partial'?'Частично':'Сбой')+chip(SRC[j.tr].c,SRC[j.tr].l)+'<span class="dim">'+j.hosts+' узлов · '+H(j.os)+'</span><div class="sp"></div><span class="mono" style="font-size:12px;color:'+col+'">'+Math.round(j.p)+'%</span></div><div class="prog"><i style="width:'+j.p+'%;background:'+col+'"></i></div><div class="dim" style="display:flex;gap:13px;margin-top:7px;font-size:11px;flex-wrap:wrap"><span>'+H(j.phase)+'</span><span>Задержка: '+j.delay+' мс</span><span>Параллельно: '+j.par+'</span><span>Таймаут: '+j.tmo+' с</span>'+(j.delta?'<span style="color:var(--ok)">delta-сбор</span>':'')+(j.found?'<span style="color:var(--ok)">+'+j.found+' служб</span>':'')+(j.failed?'<span style="color:var(--bad)">'+j.failed+' узлов не отвечают</span>':'')+'</div></div>'}).join(''):'<div class="pnl"><div class="pnl-b">'+empty('Заданий нет','Настройте параметры справа и запустите инвентаризацию')+'</div></div>')+
'<div class="pnl"><div class="pnl-h">'+ic('server',14)+'<h3>Актуальность данных по узлам</h3></div><div class="pnl-b t">'+tbl([{l:'Актив'},{l:'Транспорт',w:122},{l:'Служб',w:76},{l:'Данные',w:110},{l:'Статус',w:124},{l:'',w:44}],S.assets.map(a=>{const h=(Date.now()-new Date(a.seen))/36e5,s=h<24?{c:C.ok,l:'Актуальны'}:h<72?{c:C.warn,l:'Устаревают'}:{c:C.bad,l:'Устарели'};
return tr('open-asset',a.id,[LK('asset',a.id,a.host,''),chip(SRC[a.src].c,SRC[a.src].l),'<span class="mono">'+S.svc.filter(s=>s.a===a.id).length+'</span>',rel(a.seen)+' назад',chip(s.c,s.l),B({act:'job-one',id:a.id,i:'refresh',tip:'Собрать данные узла',v:'gh',sz:'sm'})])}))+'</div></div></div>'+
'<div class="pnl sim"><div class="pnl-h"><span style="color:var(--indigo)">'+ic('gear',14)+'</span><h3>Параметры сбора</h3><div class="sp"></div><span class="chip" style="color:var(--purple);border-color:rgba(139,92,246,.34);background:rgba(139,92,246,.13)">live</span></div><div class="pnl-b" style="max-height:calc(100vh - 180px);overflow-y:auto">'+
'<div class="ctl">'+ctl(ic('zap',12)+' Скорость','×'+m.speed.toFixed(2))+rng('sim-speed',.25,4,.25,m.speed)+'</div>'+
'<div class="ctl">'+ctl(ic('server',12)+' Узлов в задании',m.hosts)+rng('sim-hosts',1,8,1,m.hosts)+'</div>'+
'<div class="ctl">'+ctl(ic('layers',12)+' Служб на узел',m.density)+rng('sim-density',4,24,1,m.density)+'</div>'+
'<div class="ctl">'+ctl(ic('clock',12)+' Задержка между узлами',m.delay+' мс')+rng('sim-delay',0,2000,50,m.delay)+'</div>'+
'<div class="ctl">'+ctl(ic('branch',12)+' Параллельных узлов','')+st('sim-par',m.par)+'</div>'+
'<div class="ctl">'+ctl(ic('clock',12)+' Таймаут сессии','')+st('sim-tmo',m.tmo+' с')+'</div>'+
'<div class="ctl">'+ctl(ic('warn',12)+' Доля нарушений',m.viol+'%')+rng('sim-viol',0,100,5,m.viol)+'</div>'+
'<div class="ctl"><div class="cl">'+ic('term',12)+' Платформа</div><select class="inp" id="sim-os" style="width:100%">'+opt('both','Linux + Windows',m.os)+opt('linux','Только Linux',m.os)+opt('windows','Только Windows',m.os)+'</select></div>'+
'<div class="ctl"><div class="cl">'+ic('link',12)+' Транспорт</div><select class="inp" id="sim-tr" style="width:100%">'+Object.keys(SRC).map(k=>opt(k,SRC[k].l,m.tr)).join('')+'</select></div>'+
'<div style="height:1px;background:var(--line);margin:12px 0"></div>'+sw('inject',m.inject,'Инжект таймаута узла')+sw('delta',m.delta,'Delta-сбор по хэшу конфигурации')+
'<div class="ibgrp" style="margin-top:11px">'+B({act:'sim-pause',i:m.paused?'play':'pause',tip:m.paused?'Продолжить сбор':'Приостановить сбор',v:m.paused?'pri':'gh',on:m.paused})+B({act:'sim-rnd',i:'refresh',tip:'Рандомизировать параметры',v:'gh'})+B({act:'export',i:'dl',tip:'Экспорт снимка JSON',v:'gh'})+B({act:'reset',i:'trash',tip:'Сбросить демо-данные',v:'dgr'})+'</div></div></div></div>'}
/* ===== modals ===== */
function mw(icon,col,title,body,okIcon,okTip,act,dgr){return '<div class="mdl" role="dialog" aria-modal="true"><div class="mdl-h"><span style="color:'+col+'">'+ic(icon,16)+'</span><h3>'+H(title)+'</h3><div class="sp"></div>'+B({act:'mclose',i:'x',tip:'Закрыть',v:'gh',sz:'sm',key:'Esc'})+'</div><div class="mdl-b">'+body+'</div><div class="mdl-f">'+B({act:'mclose',i:'x',tip:'Отмена',v:'gh'})+B({act:act,i:okIcon,tip:okTip,v:dgr?'dgr':'pri'})+'</div></div>'}
function modal(){const m=S.modal;if(!m)return '';
if(m.t==='asset'){const a=m.id?A(m.id):null,v=m.v||{};
return mw('server',C.info,a?'Редактирование актива':'Новый актив',
'<div class="grid" style="grid-template-columns:1fr 1fr">'+
'<div><label class="fl">Имя узла</label><input class="inp" data-f="host" style="width:100%" value="'+H(v.host||'')+'" placeholder="srv-01.corp.local"></div>'+
'<div><label class="fl">IP-адрес</label><input class="inp" data-f="ip" style="width:100%" value="'+H(v.ip||'')+'" placeholder="10.10.5.30"></div>'+
'<div><label class="fl">Платформа</label><select class="inp" data-f="os" style="width:100%">'+opt('linux','Linux',v.os||'linux')+opt('windows','Windows',v.os||'linux')+'</select></div>'+
'<div><label class="fl">Версия ОС</label><input class="inp" data-f="osn" style="width:100%" value="'+H(v.osn||'')+'" placeholder="Ubuntu 22.04 LTS"></div>'+
'<div><label class="fl">Критичность</label><select class="inp" data-f="crit" style="width:100%">'+Object.keys(CRIT).map(k=>opt(k,CRIT[k].l,v.crit||'medium')).join('')+'</select></div>'+
'<div><label class="fl">Источник</label><select class="inp" data-f="src" style="width:100%">'+Object.keys(SRC).map(k=>opt(k,SRC[k].l,v.src||'agent')).join('')+'</select></div>'+
'<div><label class="fl">Владелец</label><input class="inp" data-f="own" style="width:100%" value="'+H(v.own||'')+'"></div>'+
'<div><label class="fl">Подразделение</label><input class="inp" data-f="unit" style="width:100%" value="'+H(v.unit||'')+'"></div>'+
'<div><label class="fl">Сеть</label><select class="inp" data-f="net" style="width:100%">'+NETS.map(n=>opt(n.id,n.n+' · '+n.cidr,v.net||'n1')).join('')+'</select></div>'+
'<div><label class="fl">Бизнес-процесс</label><select class="inp" data-f="bp" style="width:100%">'+BPS.map(b=>opt(b.id,b.n,v.bp||'bp1')).join('')+'</select></div>'+
'<div><label class="fl">ОКИИ</label><select class="inp" data-f="ok" style="width:100%">'+OKS.map(o=>opt(o.id,o.n+' · КЗ '+o.cat,v.ok||'ok1')).join('')+'</select></div>'+
'<div><label class="fl">Информационная система</label><select class="inp" data-f="is" style="width:100%">'+ISS.map(i=>opt(i.id,i.n,v.is||'is1')).join('')+'</select></div></div>'+
'<div class="sw'+(v.edr!==false?' on':'')+'" data-act="m-edr" style="margin-top:12px" role="switch" tabindex="0"><div class="swt"></div><span>Покрытие EDR-агентом</span></div>','save',a?'Сохранить изменения':'Создать актив','asset-save')}
if(m.t==='svc'){const s=m.id?SV(m.id):null,v=m.v||{};
return mw('layers',C.ind,s?'Редактирование службы':'Новая служба',
'<div class="grid" style="grid-template-columns:1fr 1fr">'+
'<div><label class="fl">Актив</label><select class="inp" data-f="a" style="width:100%">'+S.assets.map(a=>opt(a.id,a.host,v.a||S.assets[0].id)).join('')+'</select></div>'+
'<div><label class="fl">Имя службы</label><input class="inp" data-f="n" style="width:100%" value="'+H(v.n||'')+'" placeholder="nginx.service"></div>'+
'<div style="grid-column:1/-1"><label class="fl">Описание</label><input class="inp" data-f="d" style="width:100%" value="'+H(v.d||'')+'"></div>'+
'<div style="grid-column:1/-1"><label class="fl">Путь к бинарнику</label><input class="inp" data-f="bin" style="width:100%" value="'+H(v.bin||'')+'" placeholder="/usr/sbin/nginx"></div>'+
'<div><label class="fl">Состояние</label><select class="inp" data-f="st" style="width:100%">'+Object.keys(ST).map(k=>opt(k,ST[k].l,v.st||'running')).join('')+'</select></div>'+
'<div><label class="fl">Автозапуск</label><select class="inp" data-f="au" style="width:100%">'+Object.keys(AU).map(k=>opt(k,AU[k].l,v.au||'enabled')).join('')+'</select></div>'+
'<div><label class="fl">УЗ запуска</label><input class="inp" data-f="ac" style="width:100%" value="'+H(v.ac||'root')+'"></div>'+
'<div><label class="fl">Порты (через запятую)</label><input class="inp" data-f="ports" style="width:100%" value="'+H((v.ports||[]).join(','))+'" placeholder="80,443"></div>'+
'<div><label class="fl">Платформа</label><select class="inp" data-f="os" style="width:100%">'+opt('linux','Linux',v.os||'linux')+opt('windows','Windows',v.os||'linux')+'</select></div>'+
'<div><label class="fl">Достоверность</label><select class="inp" data-f="conf" style="width:100%">'+opt('confirmed','Подтверждено',v.conf||'confirmed')+opt('presumed','Предполагается',v.conf||'confirmed')+'</select></div></div>'+
'<div class="sw'+(v.app?' on':'')+'" data-act="m-app" style="margin-top:12px" role="switch" tabindex="0"><div class="swt"></div><span>Прикладная служба (не системная)</span></div>','save',s?'Сохранить изменения':'Создать службу','svc-save')}
if(m.t==='acc')return mw('shield',C.pur,'Принятие риска','<div class="al w">'+ic('warn',16)+'<div><b>Документируемое принятие риска</b>Нарушения будут скрыты из активных отчётов, но останутся в журнале с обоснованием и сроком.</div></div><div style="margin-bottom:12px"><label class="fl">Нарушений к принятию</label><div class="mono" style="font-size:12px;color:var(--link)">'+m.ids.length+'</div></div><div style="margin-bottom:12px"><label class="fl">Обоснование (обязательно)</label><textarea class="inp" id="m-reason" rows="3" placeholder="Legacy-узел Windows 2008, обновление невозможно до Q3. Компенсирующая мера — сегментная изоляция.">'+H(m.reason||'')+'</textarea></div><div style="display:flex;gap:11px"><div style="flex:1"><label class="fl">Срок, дней</label><input class="inp" id="m-days" type="number" min="1" max="365" value="'+(m.days||90)+'" style="width:100%"></div><div style="flex:1"><label class="fl">Согласовал</label><select class="inp" id="m-ap" style="width:100%"><option>CISO</option><option>Владелец актива</option><option>Архитектор ИБ</option></select></div></div>','check','Принять риск','acc-ok');
if(m.t==='task'){const f=m.fid?S.find.find(x=>x.id===m.fid):null,s=f?SV(f.svc):null,a=s?A(s.a):null;
return mw('task',C.ind,'Создание задач на устранение','<div class="al i">'+ic('zap',16)+'<div><b>Ответственный подставляется из карточки актива</b>Задач к созданию: '+(m.ids||[]).length+'</div></div>'+
(a?desc([lf('Актив',[LK('asset',a.id,a.host)]),lf('Служба',[LK('svc',s.id,s.n)]),lf('ОКИИ',[LK('ok',a.ok,OK(a.ok).n,'КЗ '+OK(a.ok).cat)]),lf('Бизнес-процесс',[LK('bp',a.bp,BP(a.bp).n)])]).replace('class="desc"','class="desc" style="margin-bottom:12px"'):'')+
'<div style="margin-bottom:12px"><label class="fl">Заголовок</label><input class="inp" id="m-title" style="width:100%" value="'+H(m.title||(f?f.n+' · '+(s?s.n:''):'Устранение нарушений'))+'"></div><div style="display:flex;gap:11px;margin-bottom:12px"><div style="flex:1"><label class="fl">Ответственный</label><input class="inp" id="m-asg" style="width:100%" value="'+H(m.asg||(a?a.own:'Служба ИБ'))+'"></div><div style="width:132px"><label class="fl">SLA, дней</label><input class="inp" id="m-sla" type="number" min="1" max="90" value="'+(m.sla||(a&&a.crit==='critical'?3:a&&a.crit==='high'?7:14))+'" style="width:100%"></div></div><div><label class="fl">Комментарий</label><textarea class="inp" id="m-cm" rows="2" placeholder="Шаги устранения, окно работ…">'+H(m.cm||'')+'</textarea></div>','plus','Создать задачи','task-ok')}
if(m.t==='view')return mw('star',C.warn,'Сохранить представление','<div class="al i">'+ic('filter',16)+'<div>Текущие фильтры и сортировка будут сохранены. Порядок представлений меняется перетаскиванием.</div></div><label class="fl">Название</label><input class="inp" id="m-vn" style="width:100%" placeholder="Критичные службы Windows" value="'+H(m.n||'')+'">','save','Сохранить представление','view-ok');
if(m.t==='del')return mw('trash',C.bad,m.title,'<div class="al d">'+ic('warn',16)+'<div><b>Подтвердите удаление</b>'+H(m.text)+' Действие можно отменить в течение 9 секунд.</div></div>','trash','Удалить безвозвратно','del-ok',true);
if(m.t==='reset')return mw('trash',C.bad,'Сбросить демо-данные','<div class="al d">'+ic('warn',16)+'<div><b>Все изменения будут потеряны</b>Принятые риски, исключения, whitelist, задачи, созданные активы и службы вернутся к исходному состоянию.</div></div>','trash','Сбросить данные','reset-ok',true);
if(m.t==='cve'){const ws=S.sw.filter(w=>w.cve===m.id),as=uniq(ws.map(w=>w.a)).map(A).filter(Boolean),w0=ws[0];
return mw('bug',C.bad,m.id+' · CVSS '+(w0?w0.cvss:'—'),'<div class="al d">'+ic('bug',16)+'<div><b>Уязвимость на '+as.length+' активах</b>Пакеты: '+H(uniq(ws.map(w=>w.n+' '+w.v)).join(', '))+' · EPSS '+(w0?w0.epss:'—')+'</div></div>'+
desc([lf('Затронутые активы',as.map(a=>LK('asset',a.id,a.host,a.ip))),lf('ОКИИ',uniq(as.map(a=>a.ok)).map(OK).map(o=>LK('ok',o.id,o.n,'КЗ '+o.cat))),lf('Бизнес-процессы',uniq(as.map(a=>a.bp)).map(BP).map(b=>LK('bp',b.id,b.n))),lf('Сети',uniq(as.map(a=>a.net)).map(NT).map(n=>LK('net',n.id,n.n,n.cidr)))]),'x','Закрыть','mclose')}
if(m.t==='sw'){const w=S.sw.find(x=>x.id===m.id);if(!w)return '';const s=S.svc.filter(x=>x.sw===w.id);
return mw('db',C.ok,w.n+' '+w.v,desc([row('Издатель',H(w.vd)),row('Версия','<span class="mono">'+H(w.v)+'</span>'),lf('Уязвимость',[w.cve?LK('cve',w.cve,w.cve,'CVSS '+w.cvss):null]),lf('Актив',[LK('asset',w.a,A(w.a).host)]),lf('Службы на этом ПО',s.map(x=>LK('svc',x.id,x.n)))]),'x','Закрыть','mclose')}
return ''}
/* ===== actions ===== */
function selT(id){const i=S.sel.indexOf(id);i>=0?S.sel.splice(i,1):S.sel.push(id);main()}
function accept(ids,reason,days,ap){snap();ids.forEach(i=>S.acc[i]={reason:reason,days:days,ap:ap,at:now()});calc();save();ev('risk','w','Принят риск по <b>'+ids.length+'</b> нарушениям');toast('Риск принят',ids.length+' нарушений скрыты из активных отчётов','s',true);S.modal=null;render()}
function excl(ids,on){snap();ids.forEach(i=>on?S.exc[i]=true:delete S.exc[i]);calc();save();toast(on?'Службы исключены':'Службы возвращены',ids.length+' записей','s',true);render()}
function wl(ids,on){snap();ids.forEach(i=>on?S.wl[i]=true:delete S.wl[i]);calc();save();toast(on?'Добавлено в whitelist':'Удалено из whitelist',ids.length+' служб','s',true);render()}
function mkTasks(ids,title,asg,sla,cm){snap();let n=0;ids.forEach(id=>{const f=S.find.find(x=>x.id===id);if(!f)return;const s=SV(f.svc),a=A(f.a);if(S.tasks.some(t=>t.svc===f.svc&&t.rule===f.rule&&t.st!=='closed'))return;
S.tasks.unshift({id:uid('T-'),svc:f.svc,rule:f.rule,title:title||f.n+' · '+(s?s.n:''),asg:asg||(a?a.own:'Служба ИБ'),sla:sla,st:'open',created:now(),cm:cm});n++});
calc();save();ev('task','s','Создано задач: <b>'+n+'</b>');toast('Задачи созданы',n+' задач с SLA '+sla+' дн.','s',true);S.modal=null;S.page='tasks';render()}
function verify(id){const t=S.tasks.find(x=>x.id===id);if(!t)return;snap();const s=SV(t.svc);
if(s){if(t.rule==='SEC-001')s.bin='"'+s.bin+'"';if(t.rule==='SEC-002')s.sddl='D:(A;;CCLCSWRPWPDTLOCRRC;;;SY)(A;;CCLCSWLOCRRC;;;BA)';
if(t.rule==='SEC-003'){s.bin=s.os==='windows'?'C:\\Windows\\System32\\svchost.exe':'/usr/local/sbin/'+s.n.replace(/\.service$/,'');s.dll=null}
if(t.rule==='SEC-004'){s.st='running';s.au=s.os==='windows'?'automatic':'enabled'}
if(t.rule==='SEC-005')s.ac=s.os==='windows'?'CORP\\svc-sql':'svc-'+s.n.replace(/\.service$/,'').slice(0,8);
if(t.rule==='SEC-006'||t.rule==='SEC-010'){s.st='stopped';s.au='disabled'}
if(t.rule==='SEC-007')s.fail='restart 60s';if(t.rule==='SEC-008'){s.nnp='yes';s.prot='full';s.ptmp='yes'}s.seen=now()}
t.st='closed';t.closed=now();calc();save();
if(S.find.some(f=>f.svc===t.svc&&f.rule===t.rule&&!f.acc&&!f.exc)){t.st='progress';toast('Верификация не пройдена','Нарушение сохраняется. Задача переоткрыта.','d',true)}
else{ev('task','s','Задача <b>'+t.id+'</b> закрыта');toast('Устранение подтверждено','Повторная проверка прошла успешно','s',true)}render()}
function delRec(m){snap();
if(m.kind==='asset'){S.svc=S.svc.filter(s=>s.a!==m.id);S.sw=S.sw.filter(w=>w.a!==m.id);S.assets=S.assets.filter(a=>a.id!==m.id);if(S.page==='asset-detail'){S.page='assets';S.pid=null}}
else if(m.kind==='svc'){S.svc=S.svc.filter(s=>s.id!==m.id);if(S.page==='svc-detail'){S.page='services';S.pid=null}}
else if(m.kind==='bulk'){S.svc=S.svc.filter(s=>!m.ids.includes(s.id));S.sel=[]}
else if(m.kind==='task'){S.tasks=S.tasks.filter(x=>x.id!==m.id)}
calc();save();S.modal=null;render();toast('Удалено','Записи удалены из реестра','d',true)}
const LPOOL=[['rsyslog.service','System Logging','root','/usr/sbin/rsyslogd',[]],['chronyd.service','NTP client','chrony','/usr/sbin/chronyd',[123]],['filebeat.service','Log shipper','root','/usr/share/filebeat/bin/filebeat',[]],['zabbix-agent2.service','Zabbix Agent 2','zabbix','/usr/sbin/zabbix_agent2',[10050]],['nginx.service','Web server','www-data','/usr/sbin/nginx',[80]],['docker.service','Container engine','root','/usr/bin/dockerd',[]],['tmp-cleaner.service','Temp cleanup','root','/tmp/cleaner.sh',[]],['auditd.service','Audit daemon','root','/sbin/auditd',[]],['node_exporter.service','Metrics exporter','node_exporter','/usr/local/bin/node_exporter',[9100]]];
const WPOOL=[['Wuauserv','Windows Update','LocalSystem','C:\\Windows\\System32\\svchost.exe',[]],['LanmanServer','Server','LocalSystem','C:\\Windows\\System32\\svchost.exe',[445]],['W32Time','Windows Time','LOCAL SERVICE','C:\\Windows\\System32\\svchost.exe',[123]],['WinRM','Remote Management','NETWORK SERVICE','C:\\Windows\\System32\\svchost.exe',[5985]],['ZabbixAgent','Zabbix Agent','LocalSystem','C:\\Program Files\\Zabbix Agent\\zabbix_agentd.exe',[10050]],['SyncHelper','File Sync Helper','LocalSystem','C:\\Users\\Public\\synchelper.exe',[]],['OldAppSvc','Legacy Application','LocalSystem','C:\\Program Files\\Old App\\old app svc.exe',[]],['EventLog','Windows Event Log','LOCAL SERVICE','C:\\Windows\\System32\\svchost.exe',[]]];
function startJob(one){const m=S.sim;let pool=one?[A(one)].filter(Boolean):S.assets.filter(a=>m.os==='both'||a.os===m.os).slice(0,m.hosts);
if(!pool.length){toast('Нет подходящих узлов','Измените платформу или число узлов','w');return}
const j={id:uid('J-'),st:'running',p:0,phase:'Подключение к узлам',hosts:pool.length,targets:pool.map(a=>a.id),tr:one?A(one).src:m.tr,os:one?A(one).os:m.os,delay:m.delay,par:m.par,tmo:m.tmo,delta:m.delta,found:0,failed:0,density:m.density,viol:m.viol,inject:m.inject};
S.jobs.unshift(j);S.jobs=S.jobs.slice(0,8);ev('scan','i','Задание <b>'+j.id+'</b> запущено · '+j.hosts+' узлов');toast('Задание запущено',j.id+' · '+j.hosts+' узлов','s');S.page='collection';render()}
function finishJob(j){let add=0,fail=0;
j.targets.forEach(id=>{const a=A(id);if(!a)return;if(j.inject&&Math.random()<.4){fail++;ev('scan','d','Узел <b>'+H(a.host)+'</b>: таймаут');return}
a.seen=now();a.src=j.tr;S.svc.filter(s=>s.a===id).forEach(s=>{s.seen=now();s.src=j.tr;s.conf='confirmed'});
const pool=a.os==='linux'?LPOOL:WPOOL,want=Math.max(1,Math.round(j.density/3));
for(let i=0;i<want;i++){const p=pool[Math.floor(Math.random()*pool.length)];if(S.svc.some(s=>s.a===id&&s.n===p[0]))continue;
const bad=Math.random()*100<j.viol;
const s=mk(id,a.os,p[0],p[1],'running',bad&&Math.random()<.3?(a.os==='windows'?'disabled':'masked'):(a.os==='windows'?'automatic':'enabled'),bad&&Math.random()<.4?(a.os==='windows'?'LocalSystem':'root'):p[2],bad&&Math.random()<.35?(a.os==='windows'?'C:\\Users\\Public\\'+p[0].toLowerCase()+'.exe':'/tmp/'+p[0].replace(/\.service$/,'')+'.sh'):p[3],p[4],{app:true,src:j.tr,conf:j.tr==='ssh'?'presumed':'confirmed',sddl:a.os==='windows'&&bad&&Math.random()<.3?'D:(A;;CCLCSWRPWPDTLOCRSDRCWDWO;;;AU)(A;;CCLCSWRPWPDTLOCRRC;;;SY)':undefined});
s.first=now();s.seen=now();S.svc.push(s);add++}});
j.found=add;j.failed=fail;j.p=100;j.st=fail?'partial':'done';j.phase=fail?'Частичный сбор':'Завершено';calc();save();
ev('scan',fail?'w':'s','Задание <b>'+j.id+'</b> завершено: +'+add+' служб');toast(fail?'Сбор завершён частично':'Сбор завершён',j.id+': +'+add+' служб',fail?'w':'s');render()}
function tick(){if(S.sim.paused)return;let ch=false,fin=false;
S.jobs.forEach(j=>{if(j.st!=='running')return;ch=true;j.p=Math.min(100,j.p+(100/(18+j.hosts*3))*S.sim.speed);
j.phase=j.p<20?'Подключение к узлам':j.p<48?'Сбор конфигурации служб':j.p<72?'Маппинг портов и процессов':j.p<92?'Сопоставление с ПО':'Нормализация и дедупликация';
if(j.p>=100){finishJob(j);fin=true}});
if(!ch||fin)return;const ae=document.activeElement;if(ae&&['INPUT','TEXTAREA','SELECT'].includes(ae.tagName))return;
if(S.page==='collection'||S.page==='dash')main()}
/* ===== events ===== */
document.addEventListener('click',e=>{
const nav=e.target.closest('[data-nav]');
if(nav){const p=nav.dataset.nav.split(':');hideTip();
if(p[0]==='asset')go('asset-detail',p[1]);else if(p[0]==='svc')go('svc-detail',p[1]);else if(p[0]==='bp')go('bp-detail',p[1]);else if(p[0]==='ok')go('ok-detail',p[1]);else if(p[0]==='is')go('is-detail',p[1]);else if(p[0]==='net')go('net-detail',p[1]);else if(p[0]==='dev')go('dev-detail',p[1]);
else{S.modal={t:p[0]==='cve'?'cve':'sw',id:p[1]};layers()}return}
const t=e.target.closest('[data-act]');
if(!t){if(S.res){S.res=false;render()}return}
const act=t.dataset.act,id=t.dataset.id,v=t.dataset.val;
if(act!=='sel'&&act!=='sel-all')e.stopPropagation();
setTimeout(hideTip,0);
switch(act){
case 'nav':S.nav=!S.nav;render();break;
case 'page':go(id);break;
case 'back':back();break;
case 'notif':S.notif=!S.notif;if(S.notif)S.seen=S.ev.length;render();break;
case 'evclear':S.ev=[];S.seen=0;render();break;
case 'open-asset':go('asset-detail',id);break;
case 'open-svc':go('svc-detail',id);break;
case 'open-net':go('net-detail',id);break;
case 'open-dev':go('dev-detail',id);break;
case 'open-bp':go('bp-detail',id);break;
case 'open-ok':go('ok-detail',id);break;
case 'open-is':go('is-detail',id);break;
case 'open-cve':S.modal={t:'cve',id:id};layers();break;
case 'mclose':S.modal=null;layers();break;
case 'vm':S.vm[id]=S.vm[id]==='cards'?'table':'cards';main();break;
case 'tab':S.tab=id;main();break;
case 'ft':S.ft=id;main();break;
case 'tf':S.tf=id;main();break;
case 'sort':if(S.sort.k===id)S.sort.d*=-1;else{S.sort.k=id;S.sort.d=['name','asset'].includes(id)?1:-1}main();break;
case 'sel':selT(id);break;
case 'sel-all':{const r=fSvc(),all=r.every(x=>S.sel.includes(x.id));S.sel=all?[]:r.map(x=>x.id);main();break}
case 'sel-none':S.sel=[];main();break;
case 'reset-f':S.f={...DF};S.av=null;S.sel=[];main();break;
case 'filter-asset':S.f={...DF,a:id};go('services');break;
case 'view':{const w=S.views.find(x=>x.id===id);if(w){S.f={...w.f};S.sort={...w.s};S.av=id;S.sel=[];main()}break}
case 'view-del':S.views=S.views.filter(x=>x.id!==id);if(S.av===id)S.av=null;save();main();toast('Представление удалено','','s');break;
case 'view-add':S.modal={t:'view'};layers();setTimeout(()=>{const x=$('#m-vn');if(x)x.focus()},50);break;
case 'view-ok':{const n=($('#m-vn')||{}).value||'';if(!n.trim()){toast('Введите название','','w');return}const w={id:uid('V'),n:n.trim(),f:{...S.f},s:{...S.sort}};S.views.push(w);S.av=w.id;S.modal=null;save();render();toast('Представление сохранено',n.trim(),'s');break}
case 'new-asset':S.modal={t:'asset',v:{edr:true}};layers();break;
case 'edit-asset':{const a=A(id);S.modal={t:'asset',id:id,v:{...a}};layers();break}
case 'm-edr':S.modal.v.edr=S.modal.v.edr===false;t.classList.toggle('on');break;
case 'm-app':S.modal.v.app=!S.modal.v.app;t.classList.toggle('on');break;
case 'asset-save':{const v=S.modal.v,host=(v.host||'').trim(),ip=(v.ip||'').trim();
if(!host){toast('Заполните имя узла','','w');return}
if(!/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)){toast('Некорректный IP','Ожидается IPv4, например 10.10.5.30','w');return}
const rec={host:host,ip:ip,os:v.os||'linux',osn:v.osn||'—',crit:v.crit||'medium',src:v.src||'agent',own:v.own||'Не назначен',unit:v.unit||'—',net:v.net||'n1',bp:v.bp||'bp1',ok:v.ok||'ok1',is:v.is||'is1',edr:v.edr!==false};
snap();if(S.modal.id){Object.assign(A(S.modal.id),rec);toast('Актив обновлён',host,'s',true)}else{const a=Object.assign({id:uid('a'),seen:now()},rec);S.assets.push(a);S.pid=a.id;S.page='asset-detail';toast('Актив создан',host,'s',true)}
calc();save();S.modal=null;render();break}
case 'del-asset':{const a=A(id);S.modal={t:'del',kind:'asset',id:id,title:'Удаление актива',text:'Актив «'+a.host+'» и все его службы ('+S.svc.filter(s=>s.a===id).length+') будут удалены.'};layers();break}
case 'new-svc':S.modal={t:'svc',v:{a:id||S.assets[0].id,ports:[],app:false}};layers();break;
case 'edit-svc':{const s=SV(id);S.modal={t:'svc',id:id,v:{...s}};layers();break}
case 'svc-save':{const v=S.modal.v,n=(v.n||'').trim(),bin=(v.bin||'').trim();
if(!n||!bin){toast('Заполните имя службы и путь','','w');return}
const ports=String(v.ports||'').split(',').map(x=>parseInt(x.trim(),10)).filter(x=>x>0&&x<65536);
const rec={a:v.a,n:n,d:v.d||n,bin:bin,st:v.st||'running',au:v.au||'enabled',ac:v.ac||'root',ports:ports,os:v.os||'linux',conf:v.conf||'confirmed',app:!!v.app};
snap();if(S.modal.id){Object.assign(SV(S.modal.id),rec);toast('Служба обновлена',n,'s',true)}else{const a=A(rec.a);const s=Object.assign(mk(rec.a,rec.os,rec.n,rec.d,rec.st,rec.au,rec.ac,rec.bin,rec.ports,{app:rec.app,conf:rec.conf,src:a?a.src:'agent'}),{first:now(),seen:now()});S.svc.push(s);S.pid=s.id;S.page='svc-detail';toast('Служба создана',n,'s',true)}
calc();save();S.modal=null;render();break}
case 'del-svc':{const s=SV(id);S.modal={t:'del',kind:'svc',id:id,title:'Удаление службы',text:'Служба «'+s.n+'» будет удалена из инвентаризации.'};layers();break}
case 'b-del':S.modal={t:'del',kind:'bulk',ids:S.sel.slice(),title:'Массовое удаление',text:'Будет удалено служб: '+S.sel.length+'.'};layers();break;
case 'del-ok':delRec(S.modal);break;
case 'b-acc':{const ids=[];S.sel.forEach(i=>{const s=SV(i);if(s)s.hits.forEach(h=>{if(!h.acc&&!h.exc)ids.push(h.id)})});if(!ids.length){toast('Нет открытых нарушений','','w');return}S.modal={t:'acc',ids:ids};layers();break}
case 'acc-svc':{const s=SV(id),ids=s.hits.filter(h=>!h.acc&&!h.exc).map(h=>h.id);if(!ids.length)return;S.modal={t:'acc',ids:ids};layers();break}
case 'acc-one':S.modal={t:'acc',ids:[id]};layers();break;
case 'unacc':snap();delete S.acc[id];calc();save();render();toast('Риск возвращён в работу','','s',true);break;
case 'acc-ok':{const r=($('#m-reason')||{}).value||'';if(r.trim().length<8){toast('Требуется обоснование','Не менее 8 символов','w');return}accept(S.modal.ids,r.trim(),parseInt(($('#m-days')||{}).value,10)||90,($('#m-ap')||{}).value||'CISO');break}
case 'b-task':{const ids=[];S.sel.forEach(i=>{const s=SV(i);if(s)s.hits.forEach(h=>{if(!h.acc&&!h.exc)ids.push(h.id)})});if(!ids.length){toast('Нет открытых нарушений','','w');return}S.modal={t:'task',ids:ids,fid:ids[0]};layers();break}
case 'task-one':S.modal={t:'task',ids:[id],fid:id};layers();break;
case 'task-new':{const s=S.svc.slice().sort((a,b)=>b.risk-a.risk)[0],f=s&&s.hits.find(h=>!h.acc&&!h.exc);if(!f){toast('Нет открытых нарушений','','w');return}S.modal={t:'task',ids:[f.id],fid:f.id};layers();break}
case 'task-ok':mkTasks(S.modal.ids,($('#m-title')||{}).value||'',($('#m-asg')||{}).value||'Служба ИБ',parseInt(($('#m-sla')||{}).value,10)||14,($('#m-cm')||{}).value||'');break;
case 'b-wl':wl(S.sel.slice(),true);S.sel=[];main();break;
case 'wl':wl([id],!S.wl[id]);break;
case 'b-exc':excl(S.sel.slice(),true);S.sel=[];main();break;
case 'exc':excl([id],!S.exc[id]);break;
case 't-st':{const k=S.tasks.find(x=>x.id===id);if(k){k.st=v;save();ev('task','i','Задача <b>'+k.id+'</b> → '+v);render();toast('Статус обновлён',k.id,'s')}break}
case 't-verify':verify(id);break;
case 't-del':S.modal={t:'del',kind:'task',id:id,title:'Удаление задачи',text:'Задача '+id+' будет удалена.'};layers();break;
case 'cp-svc':cp(JSON.stringify(SV(id),null,2));toast('Скопировано','JSON службы в буфере обмена','s');break;
case 'cp-cfg':{const s=SV(id);cp(s.os==='linux'?unitFile(s):winCfg(s));toast('Скопировано','Конфигурация в буфере обмена','s');break}
case 'csv':{const r=fSvc(),head=['service','asset','ip','os','state','autostart','account','binary','ports','risk','findings','bp','okii','is','network','source','confidence'];
const lines=[head.join(',')].concat(r.map(s=>{const a=A(s.a)||{},n=NT(a.net);return[s.n,a.host,a.ip,s.os,s.st,s.au,s.ac,s.bin,s.ports.join('|'),s.risk,s.hits.filter(h=>!h.acc&&!h.exc).map(h=>h.rule).join('|'),BP(a.bp)?BP(a.bp).n:'',OK(a.ok)?OK(a.ok).n:'',IS(a.is)?IS(a.is).n:'',n?n.n:'',s.src,s.conf].map(x=>'"'+String(x==null?'':x).replace(/"/g,'""')+'"').join(',')}));
dl('efros-services.csv','\uFEFF'+lines.join('\n'),'text/csv;charset=utf-8');toast('Выгружено',r.length+' служб в CSV','s');break}
case 'export':dl('efros-am-snapshot.json',JSON.stringify({generated:now(),bizProcs:BPS,okii:OKS,is:ISS,networks:NETS,devices:DEVS,assets:S.assets,services:S.svc,software:S.sw,findings:S.find,checks:S.chk,tasks:S.tasks,accepted:S.acc},null,2));toast('Снимок выгружен','Все сущности и связи','s');break;
case 'job-run':startJob(null);break;
case 'job-one':startJob(id);break;
case 'sim-sw':S.sim[id]=!S.sim[id];main();break;
case 'sim-step':{const d=parseInt(v,10);if(id==='sim-par')S.sim.par=clamp(S.sim.par+d,1,8);if(id==='sim-tmo')S.sim.tmo=clamp(S.sim.tmo+d*30,30,600);main();break}
case 'sim-pause':S.sim.paused=!S.sim.paused;main();toast(S.sim.paused?'Сбор приостановлен':'Сбор продолжен','','s');break;
case 'sim-rnd':S.sim.speed=Math.round((.5+Math.random()*3)*4)/4;S.sim.hosts=1+Math.floor(Math.random()*8);S.sim.density=4+Math.floor(Math.random()*20);S.sim.delay=Math.floor(Math.random()*20)*50;S.sim.par=1+Math.floor(Math.random()*6);S.sim.viol=Math.floor(Math.random()*20)*5;S.sim.os=rnd(['both','linux','windows']);S.sim.tr=rnd(Object.keys(SRC));main();toast('Параметры рандомизированы','','s');break;
case 'reset':S.modal={t:'reset'};layers();break;
case 'reset-ok':try{localStorage.removeItem(KEY)}catch(x){}
S.assets=AST.map(x=>({...x}));S.svc=seedSvc();S.sw=SWS.map(x=>({...x}));S.tasks=[];S.acc={};S.exc={};S.wl={};S.jobs=[];S.ev=[];S.sel=[];S.f={...DF};S.af={...DAF};S.nf={...DNF};S.df={...DDF};S.sim={...DSIM};S.modal=null;S.views=[];seedViews();calc();save();ev('sys','i','Демо-данные восстановлены');render();toast('Сброшено','Исходное состояние восстановлено','s');break;
case 'undo':doUndo();{const p=t.closest('.toast');if(p)p.remove()}break;
case 'tclose':{const x=document.getElementById(id);if(x)x.remove();break}}});
document.addEventListener('input',e=>{const el=e.target;
if(el.dataset.f&&S.modal&&S.modal.v){S.modal.v[el.dataset.f]=el.value;return}
if(el.id==='gq'){S.gq=el.value;S.res=!!el.value;const g=document.querySelector('.gs'),o=g.querySelector('.sres');if(o)o.remove();if(S.res)g.insertAdjacentHTML('beforeend',search());return}
if(el.id==='fq'){S.f.q=el.value;S.av=null;main();return}
if(el.id==='afq'){S.af.q=el.value;main();return}
if(el.id==='nfq'){S.nf.q=el.value;main();return}
if(el.id==='dfq'){S.df.q=el.value;main();return}
if(el.id==='m-vn'&&S.modal){S.modal.n=el.value;return}
if(el.id==='m-reason'&&S.modal){S.modal.reason=el.value;return}
if(el.id&&el.id.startsWith('sim-')){const m={'sim-speed':'speed','sim-hosts':'hosts','sim-density':'density','sim-delay':'delay','sim-viol':'viol'};
if(m[el.id]){S.sim[m[el.id]]=parseFloat(el.value);const l=el.parentElement.querySelector('.cl b');if(l)l.textContent=el.id==='sim-speed'?'×'+S.sim.speed.toFixed(2):el.id==='sim-delay'?S.sim.delay+' мс':el.id==='sim-viol'?S.sim.viol+'%':String(S.sim[m[el.id]])}}});
document.addEventListener('change',e=>{const el=e.target,id=el.id;
if(el.dataset.f&&S.modal&&S.modal.v){S.modal.v[el.dataset.f]=el.value;return}
const fm={fos:'os',fst:'st',fau:'au',fac:'ac',ff:'f',fa:'a',fsrc:'src',fcf:'conf'};
if(fm[id]){S.f[fm[id]]=el.value;S.av=null;S.sel=[];main();return}
const cm={ccmp:'cmp',cres:'res',cos:'os'};if(cm[id]){S.cf[cm[id]]=el.value;main();return}
const am={afos:'os',afcrit:'crit',afedr:'edr',afnet:'net'};if(am[id]){S.af[am[id]]=el.value;main();return}
const nm={nfz:'z',nfv:'vlan'};if(nm[id]){S.nf[nm[id]]=el.value;main();return}
const dm={dfv:'v',dfm:'mg'};if(dm[id]){S.df[dm[id]]=el.value;main();return}
if(id==='sim-os'){S.sim.os=el.value;main();return}
if(id==='sim-tr'){S.sim.tr=el.value;main();return}});
document.addEventListener('keydown',e=>{
if(e.key==='Escape'){hideTip();if(S.modal){S.modal=null;layers()}else if(S.notif){S.notif=false;render()}else if(S.res){S.res=false;render()}return}
if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();const g=$('#gq');if(g)g.focus();return}
if(e.key==='Enter'&&e.target.id==='m-vn'){const b=document.querySelector('[data-act="view-ok"]');if(b)b.click();return}
if((e.key==='Enter'||e.key===' ')&&e.target.dataset&&(e.target.dataset.act||e.target.dataset.nav)&&!['BUTTON','INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();e.target.click()}});
let dragV=null;
document.addEventListener('dragstart',e=>{const v=e.target.closest('[data-view]');if(!v)return;dragV=v.dataset.view;v.classList.add('drag');e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{const v=e.target.closest('[data-view]');if(!v||!dragV)return;e.preventDefault();document.querySelectorAll('.vc.over').forEach(x=>x.classList.remove('over'));if(v.dataset.view!==dragV)v.classList.add('over')});
document.addEventListener('drop',e=>{const v=e.target.closest('[data-view]');if(!v||!dragV)return;e.preventDefault();const to=v.dataset.view;
if(to!==dragV){const a=S.views.slice(),i=a.findIndex(x=>x.id===dragV),j=a.findIndex(x=>x.id===to);if(i>=0&&j>=0){const m=a.splice(i,1)[0];a.splice(j,0,m);S.views=a;save()}}
dragV=null;main();toast('Порядок изменён','Представления переставлены','s')});
document.addEventListener('dragend',()=>{dragV=null;document.querySelectorAll('.vc').forEach(x=>x.classList.remove('drag','over'))});
/* ===== init ===== */
function seedViews(){S.views=[{id:'v1',n:'Критичные нарушения',f:{...DF,f:'critical'},s:{k:'risk',d:-1}},{id:'v2',n:'Windows · автозапуск',f:{...DF,os:'windows',au:'automatic'},s:{k:'risk',d:-1}},{id:'v3',n:'Привилегированные УЗ',f:{...DF,ac:'priv'},s:{k:'risk',d:-1}},{id:'v4',n:'Слушают сеть',f:{...DF,st:'running'},s:{k:'ports',d:-1}}]}
load();if(!S.views.length)seedViews();calc();
ev('sys','i','Реестр загружен: <b>'+S.svc.length+'</b> служб · <b>'+S.assets.length+'</b> узлов · '+BPS.length+' БП · '+OKS.length+' ОКИИ');
ev('scan','s','Инвентаризация завершена, конфигурации подтверждены');
ev('risk','w','Обнаружено нарушений: <b>'+openF().length+'</b>');
S.seen=0;render();
timer=setInterval(tick,320);
window.addEventListener('beforeunload',()=>{if(timer)clearInterval(timer)});
})();
</script>
</body>
</html>