# Tests for marketer bonuses/deductions. Usage: LIBS=<path>/node_modules python3 t_adj.py
import os,asyncio,json
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
MOCK=open(os.path.join(D,"mock.js")).read()
LIB=os.environ.get("LIBS","node_modules")
L={"xlsx":LIB+"/xlsx/dist/xlsx.full.min.js","html2canvas":LIB+"/html2canvas/dist/html2canvas.min.js","jspdf":LIB+"/jspdf/dist/jspdf.umd.min.js"}
CH=os.environ.get("CHROME","/opt/pw-browsers/chromium")
fails=[];errs=[]
def ok(c,m):
    print(("PASS " if c else "FAIL ")+m)
    if not c: fails.append(m)
async def rt(route):
    u=route.request.url
    for k,v in L.items():
        if "cdnjs" in u and k in u and os.path.exists(v): return await route.fulfill(path=v,content_type="application/javascript")
    if "fonts.g" in u or "cdnjs" in u: return await route.abort()
    await route.continue_()
SETUP=r"""(async()=>{window.ask=async()=>true;F.from='';F.to='';
 lists.meta.sources['حساب شخصي']={kind:'pr',cur:'SAR',owner:'نور'};lists.meta.sources['حساب توعية CIB']={open:100000};
 window.B={status:'مؤكد',service:'برنامج عمرة',supplier:'رواد البيت',marketer:'سارة دنيور',joPct:65,pax:1,meta:{},date:'2026-11-14',rate:14.26,saleCur:'EGP',costCur:'EGP',payments:[]};
 window.ext=async o=>{await db.collection('orders').doc(o.id).set(o);await new Promise(r=>setTimeout(r,30))};})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CH if os.path.exists(CH) else None,args=["--no-sandbox"])
        pg=await (await b.new_context(locale="ar-EG",viewport={"width":390,"height":844})).new_page()
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.add_init_script(MOCK);await pg.route("**/*",rt);await pg.goto("file://"+os.path.join(D,"jo-umrah-v4.html"));await pg.wait_for_timeout(700)
        ev=pg.evaluate;await ev(SETUP);W=lambda t=250:pg.wait_for_timeout(t)
        # Karima: profit 2000 at 50% -> commission 1000; bonus +1000. Abdelrahman: commission 1500, deduction -700
        r=await ev("""(async()=>{F.from='';F.to='';
          await save({...B,id:'GU-0101',client:'ك',marketer:'كريمة',joPct:50,sale:12000,cost:10000});
          await save({...B,id:'GU-0102',client:'ع',marketer:'عبدالرحمن',joPct:50,sale:13000,cost:10000});
          const before=report('jo',VO().filter(LIVE));
          await put('adj',{id:'A1',mk:'كريمة',date:'2026-11-30',amount:1000,note:'مكافأة نوفمبر'});
          await put('adj',{id:'A2',mk:'عبدالرحمن',date:'2026-11-30',amount:-700,note:'خصم'});
          await new Promise(r=>setTimeout(r,50));
          const jo=report('jo',VO().filter(LIVE)),mk=report('mk',VO().filter(LIVE));
          const net=s=>s.total[s.total.length-1];
          const row=(s,k)=>s.rows.find(x=>x[0]===k);
          const st=stmt('marketer','كريمة')[0].close,st2=stmt('marketer','عبدالرحمن')[0].close;
          return{dNet:net(before)-net(jo),k:row(mk,'كريمة').slice(4,8),a:row(mk,'عبدالرحمن').slice(4,8),st,st2}})()""")
        ok(abs(r["dNet"]-300)<0.01,f"company net profit reduced by net bonuses (1000-700=300) {r['dNet']}")
        ok(r["k"]==[1000,1000,0,2000] and r["a"]==[1500,-700,0,800],f"marketer report: commission, bonus, paid, remaining {r['k']} {r['a']}")
        ok(abs(r["st"]-2000)<0.01 and abs(r["st2"]-800)<0.01,f"marketer statements include bonus/deduction {r['st']} {r['st2']}")
        r=await ev("""(()=>{const s=report('stl',VO());const k=s.kpis;return{tot:s.total,sub:s.rows.filter(r=>r._cls==='sub').map(r=>[r[1],r[5],r[6]]),kp:[k[0][1],k[1][1]]}})()""")
        ok(r["sub"]==[["صافي عبدالرحمن",2200,800],["صافي كريمة",0,2000]] and r["kp"]==[2200,2800] and r["tot"][4:]==[5000,2200,2800],f"monthly settlement mirrors the paper sheet {r}")
        # paying Karima 2000 as one bulk payment: 1000 to the order, 1000 stays as credit and settles the bonus
        r=await ev("""(async()=>{const bb={id:'BK1',type:'mk',party:'كريمة',amount:2000,cur:'EGP',rate:14.5,date:'2026-12-01',source:'حساب توعية CIB',note:''};
          const {plan,left}=allocPlan('mk','كريمة',2000,'EGP',14.5);await bulkExec(bb,plan,left);await new Promise(r=>setTimeout(r,50));
          const mk=report('mk',VO().filter(LIVE)),k=mk.rows.find(x=>x[0]==='كريمة');return[k[6],k[7],stmt('marketer','كريمة')[0].close]})()""")
        ok(r==[2000,0,0],f"bulk payment covers commission + bonus -> nothing left {r}")
        # UI: statement shows the list and the form saves a deduction
        await ev("F.tab='f';F.fin='st';F.stK='marketer';F.stP='كريمة';renderNow()");await W()
        ok(await pg.is_visible("#adjN") and await ev("document.querySelectorAll('[data-ajd]').length")==1,"statement lists bonuses with add button")
        await pg.click("#adjN");await W();await pg.select_option("#aj_t","-");await pg.fill("#aj_a","250");await pg.fill("#aj_n","تأخير");await pg.click("#aj_s");await W(400)
        r=await ev("ST.adj.filter(x=>x.mk==='كريمة').map(x=>x.amount).sort((a,b)=>a-b)")
        ok(r==[-250,1000],f"form saves a deduction as negative {r}")
        r=await ev("""(async()=>{F.tab='d';renderNow();F.tab='r';F.rep='mk';renderNow();F.tab='r';F.rep='jo';renderNow();F.tab='r';F.rep='cmp';renderNow();
          const od=window.dl;let blob;window.dl=(n,b)=>{blob=b};F.tab='s';F.ss='data';renderNow();$('d_ex').onclick();await new Promise(r=>setTimeout(r,30));window.dl=od;return JSON.parse(await blob.text()).adj.length})()""")
        ok(r==3,f"screens render and backup includes bonuses ({r})")
        # quests: auto-solve when the order matches the paper, progress + XP update
        r=await ev("""(async()=>{window.ask=async()=>true;await save({...B,id:'GU-0201',client:'ق',marketer:'كريمة',joPct:50,mkFix:450,sale:45000,cost:33500});
          await put('quests',{id:'q01',n:1,xp:20,title:'t',order:'GU-0201',paper:{p:1500,j:1050,m:450},check:{type:'order'},fixes:[{label:'x',patch:{cost:43500}}]});
          await put('quests',{id:'q02',n:2,xp:10,title:'i',info:'ok'});await new Promise(r=>setTimeout(r,50));F.tab='d';renderNow();
          const a=qStats(),ban=[...document.querySelectorAll('[data-ai]')].some(e=>e.textContent.includes('مهام المطابقة'));qOpen();document.querySelector('[data-qf="q01"]').click();await new Promise(r=>setTimeout(r,500));
          document.querySelector('[data-qi="q02"]').click();await new Promise(r=>setTimeout(r,500));const b=qStats();
          return[ban,a.left,b.left,b.xp,C(orders.find(o=>o.id==='GU-0201')).profit,!!document.querySelector('.qwin')]})()""")
        ok(r==[True,2,0,30,1500,True],f"quests: fix solves, progress and XP update {r}")
        # pending: order without supplier is out of every calculation until its supplier is set
        r=await ev("""(async()=>{F.from='';F.to='';const s0=S(filt()).sale,a0=accounts().find(a=>a.a==='حساب توعية CIB').bal;
          await save({...B,id:'GU-0301',client:'م',supplier:'',sale:9000,cost:0,payments:[{type:'c_jo',amount:2000,cur:'EGP',date:'2026-11-20',source:'حساب توعية CIB'}]});
          const s1=S(filt()).sale,a1=accounts().find(a=>a.a==='حساب توعية CIB').bal,inStl=report('stl',filt()).rows.some(r=>r._id==='GU-0301');
          F.tab='d';renderNow();const banner=[...document.querySelectorAll('[data-ai]')].some(e=>e.textContent.includes('معلق'));F.tab='o';F.st=PN;renderNow();const listed=curOrders().map(o=>o.id);
          const o=clone(orders.find(o=>o.id==='GU-0301'));o.supplier='رواد البيت';o.cost=7000;await save(o);const s2=S(filt()).sale;F.st='';
          return[s1-s0,a1-a0,inStl,banner,listed,s2-s0]})()""")
        ok(r==[0,2000,False,True,["GU-0301"],9000],f"pending order excluded until supplier set; cash still counted {r}")
        # sync must not auto-revert a locally corrected commission
        r=await ev("""(()=>{const o={id:'X',sale:1000,cost:500,mkFix:300,plat:{no:'P',sale:1000,cost:500,comm:200}},x={sale:1000,cost:500,comm:200,joPct:60,pax:1,status:'جديد',raw:'',supplier:'',marketer:''};
          const d=syncDiff(o,x).find(z=>z.k==='comm'),o2={...o,mkFix:200,plat:{...o.plat,comm:200}},d2=syncDiff(o2,{...x,comm:250}).find(z=>z.k==='comm');return[!!d&&d.on,!!d2&&d2.on]})()""")
        ok(r==[False,True],f"sync: local commission edits stay unchecked, untouched ones update {r}")
        r=await ev("""(()=>{['بوابة حجز طيران','قطار الحرمين الشريفين','عمرو نجيب'].forEach(x=>{if(!lists.suppliers.includes(x))lists.suppliers.push(x)});
          const m=x=>syncNewOrder({no:'n',date:'2026-12-01',client:'c',phone:'',service:x.s,supplier:'',marketer:'',sale:10,cost:5,comm:0,net:5,joPct:100,pax:1,status:'جديد',raw:'',paid:0,pay:'',upd:'',desc:x.d||''},'GU-9').supplier;
          return[m({s:'حجز طيران'}),m({s:'حجز قطار الحرمين'}),m({s:'إصدار تأشيرة',d:'تأشيرة المرور (الترانزيت)'}),m({s:'إصدار تأشيرة'})]})()""")
        ok(r==["بوابة حجز طيران","قطار الحرمين الشريفين","عمرو نجيب",""],f"default suppliers by service {r}")
        r=await ev("""(()=>{lists.sources.push('محفظة اختبار');lists.meta.sources['محفظة اختبار']={cur:'SAR',kind:'pr',off:'1'};const a=srcL().includes('محفظة اختبار'),b=srcL('محفظة اختبار').includes('محفظة اختبار'),c=accounts().some(x=>x.a==='محفظة اختبار');lists.sources.pop();delete lists.meta.sources['محفظة اختبار'];return[a,b,c]})()""")
        ok(r==[False,True,True],f"inactive account hidden from new choices, kept in treasury {r}")
        # platform receipts: parts become separate payments, matching bank line gives the account, existing payment is adopted
        r=await ev("""(async()=>{await save({...B,id:'GU-0401',client:'ر',sale:10000,cost:8000,plat:{no:'PX'},payments:[{id:'a',type:'c_jo',amount:3000,cur:'EGP',date:'2026-11-10',source:'حساب توعية CIB'}]});
          await put('bank',{id:'bTEST_2026-11',acct:'حساب توعية CIB',m:'2026-11',lines:[{k:'L1#0',d:'2026-11-12',a:5000,desc:'حوالة'},{k:'L2#0',d:'2026-11-14',a:-8000,desc:'تحويل للمورد'}]});await new Promise(r=>setTimeout(r,50));
          const P=[payMap({id:1,no:'PX',amount:3000,cur:'EGP',d:'2026-11-10',m:'bank_egp',t:'platform'},'op'),payMap({id:2,no:'PX',amount:5000,cur:'EGP',d:'2026-11-13',m:'bank_egp',t:'platform'},'op'),payMap({id:3,no:'PX',amount:2000,cur:'EGP',d:'2026-10-20',m:'cash',t:'platform'},'op'),payMap({id:9,no:'PX',amount:8000,cur:'EGP',d:'2026-11-14',m:'bank_transfer'},'sp')];
          const R=payPlan(P),ps=R.plan[0].pays;return[R.add,R.adopt,R.link,R.pre,ps.find(p=>p.pid==='op2').source,ps.find(p=>p.pid==='sp9').bk,ps.length,ps.find(p=>p.id==='a').pid]})()""")
        ok(r==[3,1,2,1,"حساب توعية CIB","L2#0",4,"op1"],f"platform receipts: parts, adopt, bank auto-link, pre-live {r}")
        r=await ev("""(async()=>{F.from='';F.to='';const T=S(filt()),n0=joNet(T),a0=accounts().find(a=>a.a==='حساب توعية CIB').bal;
          await put('expenses',{id:'XD1',date:'2026-11-29',cat:'مسحوبات شادي الشخصية',amount:300,cur:'EGP',rate:1,source:'حساب توعية CIB',note:'Trendyol'});
          await put('expenses',{id:'XD2',date:'2026-11-30',cat:'اشتراكات إدارية',amount:100,cur:'EGP',rate:1,source:'حساب توعية CIB',note:'GoDaddy'});await new Promise(r=>setTimeout(r,60));
          return[Math.round(n0-joNet(S(filt()))),Math.round(a0-accounts().find(a=>a.a==='حساب توعية CIB').bal),DRWF().length]})()""")
        ok(r==[100,400,1],f"partner drawings leave cash but not profit; admin subscriptions reduce profit {r}")
        r=await ev("""(()=>{lists.fx.rate=14.5;const o=syncNewOrder(syncMap({order_number:'T1',order_date:'2026-12-04',customer_name:'x',section:'transport',status:'confirmed',selling_price:600,cost_price:500,marketer_commission:50,platform_net:50,adults_count:2,supplier_name:'',marketer_name:''}),'GU-9');return[o.service,o.saleCur,o.costCur,o.mkFix]})()""")
        ok(r==["نقل ومواصلات","SAR","SAR",725],f"transport orders import in SAR with SAR commission {r}")
        r=await ev("""(()=>{const nov={date:'2026-11-20'},dec={date:'2026-12-02'};return[(nov.date||'')<=syncLock(),(dec.date||'')<=syncLock()]})()""")
        ok(r==[True,False],f"sync lock covers paper-reconciled November only {r}")
        r=await ev("""(async()=>{F.from='';F.to='';const n0=joNet(S(filt()));await put('expenses',{id:'XP1',date:'2026-11-01',cat:'تسويات ما قبل النظام',amount:1000,cur:'EGP',rate:1,source:'حساب توعية CIB',note:'عمولات أكتوبر'});await new Promise(r=>setTimeout(r,60));return Math.round(n0-joNet(S(filt())))})()""")
        ok(r==0,f"pre-system settlements leave cash but not this period's profit {r}")
        r=await ev("""(async()=>{await save({...B,id:'GU-0501',client:'د',sale:1000,cost:500,plat:{no:'PZ'},pidIgn:['op77'],payments:[]});await new Promise(r=>setTimeout(r,40));
          const R=payPlan([payMap({id:77,no:'PZ',amount:1000,cur:'EGP',d:'2026-11-10',m:'cash',t:'platform'},'op')]);
          const a0=accounts().find(a=>a.a==='حساب توعية CIB').bal;await put('expenses',{id:'XNC',date:'2026-11-30',cat:'مسحوبات شادي الشخصية',amount:-500,cur:'EGP',rate:1,source:'حساب توعية CIB',pre:1,note:'غير نقدي'});await new Promise(r=>setTimeout(r,40));
          return[R.add,Math.round(accounts().find(a=>a.a==='حساب توعية CIB').bal-a0)]})()""")
        ok(r==[0,0],f"ignored platform receipts stay out; non-cash entries skip treasury {r}")
        r=await ev("""(async()=>{const id=nextId();await db.collection('orders').doc(id).set({...B,id,client:'م',sale:1,cost:1,plat:{no:'PDUP'},payments:[]});
          const a=await freshId('PDUP'),b=await freshId('POTHER');return[a,b&&b!==id]})()""")
        ok(r==[None,True],f"import from a second device does not duplicate a platform order {r}")
        await b.close()
    print("ERRORS:",errs or "none");print("FAILS:",fails or "none")
asyncio.run(main())
