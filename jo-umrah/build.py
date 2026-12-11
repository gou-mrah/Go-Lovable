import os
D=os.path.dirname(os.path.abspath(__file__))+"/"
# head.html = <head> + all CSS (extracted from the built v4; the extra CSS below is already inside it)
head=open(D+"head.html",encoding="utf8").read()
js="".join(open(D+f,encoding="utf8").read()+"\n" for f in ["1-core.js","2-io.js","3-views.js","4-fin.js","5-reports.js","6-settings.js","7-forms.js","9-bank.js","10-sync.js","11-dash.js","12-quests.js","13-home.js","8-boot.js"])
js=js.replace("__LOGO__","data:image/png;base64,"+open(D+"logo.b64").read())
def rep(a,b):
    global js
    if b in js: return  # already applied in source
    assert a in js,"MISSING "+a[:60];js=js.replace(a,b,1)
# fixes
rep("المحصّل من العميل حتى الآن ${fc(c.cliPaid/(c.sc===\"SAR\"?c.r:1),c.sc)}","المحصّل من العميل حتى الآن ${fc(c.saleN-c.debtNat,c.sc)}")
rep('root.querySelectorAll("[data-grp]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();','root.querySelectorAll("[data-grp]").forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();')
rep('const setRange=','const isoL=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),lastDay=m=>{const[y,mo]=m.split("-").map(Number);return isoL(new Date(y,mo,0))};\nconst setRange=')
rep('else if(v==="pm"){const p=addM(m,-1);setRange(p+"-01",m+"-01"<=t?new Date(Date.parse(m+"-01T00:00:00")-864e5).toISOString().slice(0,10):t)}','else if(v==="pm"){const p=addM(m,-1);setRange(p+"-01",lastDay(p))}')
rep('setRange(new Date(Date.parse(t+"T00:00:00")-29*864e5).toISOString().slice(0,10),t)','setRange(isoL(new Date(Date.now()-29*864e5)),t)')
css="""
.pg3{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:10px 0}.pc{border:1px solid var(--bd);border-radius:12px;padding:10px;background:var(--card);min-width:0;overflow-wrap:anywhere}.pc b{display:block;font-size:16px;margin:2px 0 4px}
.kps{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:8px 0}.kps.k2{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}.kp{border:1px solid var(--bd);border-radius:12px;padding:8px 10px;background:var(--zb);display:flex;flex-direction:column;gap:2px;min-width:0}.kp b{font-size:17px;font-variant-numeric:tabular-nums}
.pgb{height:10px;border-radius:99px;background:var(--bd);overflow:hidden;margin:6px 0}.pgb i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),var(--pr2))}.tt{display:flex;justify-content:space-between;gap:8px;border-top:1px dashed var(--bd);padding:8px 0 0;margin-top:8px}
[hidden]{display:none!important}
.stg{display:flex;flex-wrap:wrap;gap:8px}.stg .chip{border:1px solid var(--bd);background:transparent;color:var(--tx);border-radius:99px;padding:8px 14px;font:inherit;cursor:pointer}.stg .chip.on{background:var(--pr2);color:#fff;border-color:var(--pr2)}.stg .chip:disabled{opacity:.6;cursor:default}
.strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:10px}.strip .card{margin:0;cursor:pointer}
.al{cursor:pointer;border-inline-start:4px solid var(--bd)}.al.e{border-inline-start-color:var(--bad)}.al.w{border-inline-start-color:var(--gold)}
.cx td,.oc.cx{opacity:.6}tr.sub td{background:var(--goldbg);font-weight:700}
.gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px}.gg .card{margin:0}.gc,.acc{cursor:pointer}
.acc .big{font-size:22px;font-weight:800;margin:6px 0 2px;font-variant-numeric:tabular-nums}
.pg{height:10px;border-radius:99px;background:var(--bd);overflow:hidden;margin:6px 0}.pg i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),var(--pr2));border-radius:99px}
.qa{justify-content:flex-start;margin:4px 0 6px}.qa .btn{padding:8px 11px;font-size:13.5px}
.files{display:flex;flex-wrap:wrap;gap:8px}.fl{display:flex;flex-direction:column;align-items:center;gap:4px;width:96px;font-size:11px;text-align:center;word-break:break-word}
.fl img{width:96px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--bd)}.fi{display:grid;place-items:center;width:96px;height:72px;border-radius:8px;border:1px solid var(--bd);font-size:30px;text-decoration:none}
.up{display:inline-block;margin-top:8px;cursor:pointer}.warn-b{border-color:var(--gold);background:var(--goldbg)}.sel{user-select:all}
.rl{display:inline-block;margin-inline-start:6px;padding:3px 10px;border-radius:99px;background:#e5ba8340;font-size:12px;font-weight:700}
.pills button small{opacity:.7;margin-inline-start:2px}.pay .ac{align-items:center}
#fQk{min-width:0}
nav button{font-size:11px;padding:4px 2px}nav button span{font-size:19px}
@media (max-width:520px){.fb>div{flex:1 1 40%;min-width:0}#qbox{flex-basis:100%}.qa .btn{flex:1 1 calc(50% - 8px)}.strip{grid-template-columns:1fr}}
"""
if css.strip() not in head: head=head.replace("</style>",css+"</style>")
# additions after v4 (kept separate so head.html stays the base)
QCSS=(".qban{cursor:pointer;border:2px solid var(--gold);background:linear-gradient(135deg,var(--goldbg),var(--card))}"
".qbar{height:10px;border-radius:99px;background:var(--bd);overflow:hidden;margin:8px 0}.qbar.big{height:16px}.qbar i{display:block;height:100%;background:linear-gradient(90deg,var(--pr2),var(--gold));border-radius:99px;transition:width .8s}"
".qhd{border:2px solid var(--pr2)}.qdots{display:flex;gap:4px;flex-wrap:wrap;margin-top:8px}.qdots i{width:18px;height:8px;border-radius:4px;background:var(--bd)}.qdots i.on{background:var(--gold)}"
".qc{border-inline-start:5px solid var(--gold)}.qc.qok{border-inline-start-color:var(--pr2);opacity:.8}.qc.qlock{opacity:.6;filter:grayscale(.6)}"
".qn{display:inline-grid;place-items:center;min-width:26px;height:26px;border-radius:99px;background:var(--gold);color:#2a2102;font-weight:800;margin-inline-end:6px}.qok .qn{background:var(--pr2);color:#fff}"
".qxp{font-weight:800;color:#b8893f;white-space:nowrap}.qs{line-height:1.9;margin:6px 0}.qa{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.qa .btn{flex:1 1 auto}.qsm{margin-top:6px}"
".qt{width:100%;border-collapse:collapse;margin-top:6px;font-size:14px}.qt th,.qt td{padding:6px;border-bottom:1px solid var(--bd);text-align:center}.qt td:first-child{text-align:start}"
".pendc{cursor:pointer;border:2px dashed #d99a2b;background:var(--goldbg)}tr.pend td{color:var(--mu);background:repeating-linear-gradient(45deg,transparent 0 8px,#d99a2b14 8px 16px)}"
".qwin{text-align:center;font-size:17px;border:2px solid var(--gold);background:var(--goldbg)}"
".qboom{position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden}.qboom span{position:absolute;top:-40px;animation:qfall 2.2s ease-in forwards}"
".qboom b{position:absolute;top:40%;left:50%;transform:translate(-50%,-50%);font-size:44px;color:#b8893f;text-shadow:0 2px 12px #fff;animation:qpop 2.4s ease-out forwards}"
"@keyframes qfall{to{transform:translateY(110vh) rotate(540deg);opacity:.2}}@keyframes qpop{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}20%{transform:translate(-50%,-50%) scale(1.15);opacity:1}80%{opacity:1}100%{transform:translate(-50%,-90%) scale(1);opacity:0}}")
HCSS=(".hero{background:linear-gradient(135deg,#17403f,var(--pr) 55%,#2f7370);color:#fff;border-radius:18px;padding:18px 18px 14px;box-shadow:var(--sh);border-bottom:4px solid var(--gold);margin-bottom:10px}"
".hero small{color:#ffffffc0;font-size:13px}.hero>b{display:block;font-size:36px;font-weight:800;line-height:1.25;font-variant-numeric:tabular-nums;margin:2px 0}"
".hch{display:inline-block;font-size:12px;font-weight:700;border-radius:99px;padding:2px 10px;background:#ffffff26}.hch.up{color:#b9f5c8}.hch.dn{color:#ffc9c0}"
".hsub{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;font-size:13px;color:#ffffffd9}"
".tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}.ht1{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:8px 10px;box-shadow:var(--sh)}.ht1.clk{cursor:pointer}.ht1 small{display:block;color:var(--mu);font-size:11px}.ht1 b{display:block;font-size:15px;font-weight:800;font-variant-numeric:tabular-nums}"
".act{padding:6px 12px}.acth{display:block;font-size:13px;color:var(--mu);margin:4px 0}.ai{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--bd);cursor:pointer}.ai span:nth-child(2){flex:1}.ai.bad{color:var(--bad)}"
".mkr{display:grid;grid-template-columns:minmax(90px,1.2fr) auto minmax(60px,2fr) auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--bd);cursor:pointer}.mkr:last-of-type{border-bottom:0}.mkn{font-weight:700}.mkb{height:8px;background:var(--bd);border-radius:99px;overflow:hidden}.mkb i{display:block;height:100%;background:linear-gradient(90deg,var(--pr2),var(--gold))}.mkr b{font-variant-numeric:tabular-nums}"
".trp{padding:8px 12px}"
".oc{padding:10px 12px;cursor:pointer}.oc.opn{border-style:dashed;border-color:#d99a2b}.ocn{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ocd{margin:4px 0 6px;font-size:12px}.ocm{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;border-top:1px solid var(--bd);padding-top:6px}.ocm small{display:block;color:var(--mu);font-size:11px}.ocm b{font-variant-numeric:tabular-nums}"
"@media(max-width:520px){.hd{padding-block:8px 10px;gap:10px}.lg{padding:3px 8px;border-radius:12px}.lg img{height:36px!important}.ht h1{font-size:17px!important}.ht p{display:none}#fbar{display:grid!important;grid-template-columns:1fr auto auto;gap:6px;align-items:end}#fbar>div{min-width:0}#fbar label{display:none}#fbar #qbox{grid-column:1/-1;order:5}#fbar .fd:not([hidden]){display:block}.vtg{display:none!important}}"
"@media(max-width:520px){.hero>b{font-size:30px}.ht1 b{font-size:13px}.mkr{grid-template-columns:1fr auto auto}.mkr .mkb{display:none}}")
css2=".st.err i{background:#ef4444;box-shadow:0 0 0 3px #ef444455}\n"+".more{margin-top:12px;border:1px solid var(--bd);border-radius:12px;padding:0 10px 10px}.more>summary{cursor:pointer;padding:10px 0 4px;font-weight:700;color:var(--pr2)}.svg.sm{grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px}.svg.sm .svb{padding:6px 2px;font-size:12px}.svg.sm .svb span{font-size:18px}tr.adj td{color:#b8893f;font-style:italic}"+QCSS+HCSS+"\n"
if css2.strip() not in head: head=head.replace("</style>",css2+"</style>")
body='''<body>
<header><div class="w hd"><div class="lg"><img id="logo" alt="شعار جو عمرة" src="data:,"></div><div class="ht"><h1 id="hT">جو عمرة</h1><p>نظام متابعة الطلبات والماليات والتقارير</p><span class="st sv" id="stc"><i></i><b>جارٍ الاتصال…</b></span><span class="rl" id="rlc"></span></div></div></header>
<div class="w"><div class="fb" id="fbar">
  <div><label for="fQk">الفترة</label><select id="fQk"><option value="">كل الفترات</option><option value="m">هذا الشهر</option><option value="pm">الشهر الماضي</option><option value="30">آخر 30 يومًا</option><option value="y">هذه السنة</option><option value="c">فترة مخصصة…</option></select></div>
  <div class="fd" hidden><label for="fFrom">من تاريخ</label><input type="date" id="fFrom"></div>
  <div class="fd" hidden><label for="fTo">إلى تاريخ</label><input type="date" id="fTo"></div>
  <div id="qbox"><label for="fQ">بحث</label><input id="fQ" placeholder="رقم / عميل / مورد / مسوق / معتمر"></div>
  <button class="btn s" id="fClr">مسح</button>
</div>
<main id="main"></main></div>
<button class="btn fab" id="add">＋ طلب جديد</button>
<nav id="nav">
  <button data-t="d" class="on"><span>📊</span>اللوحة</button>
  <button data-t="o"><span>📋</span>الطلبات</button>
  <button data-t="g"><span>🕋</span>الأفواج</button>
  <button data-t="f"><span>💰</span>المالية</button>
  <button data-t="r"><span>📑</span>التقارير</button>
  <button data-t="s"><span>⚙️</span>الإعدادات</button>
</nav>
<div class="toast" id="toast" role="status"></div><div id="dlg"></div><div class="modal" id="m"><div class="sheet" id="sheet"></div></div>
<script>
'''
out=head+body+js+"</script>\n</body>\n</html>\n"
open(D+"jo-umrah-v4.html","w",encoding="utf8").write(out)
print("ok",len(out))
