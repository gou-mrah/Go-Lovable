# Regression tests for the deep-audit fixes. Self-contained: runs on mock.js only.
# Usage: LIBS=<path>/node_modules python3 t_audit.py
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
SETUP=r"""(async()=>{window.ask=async()=>true;
 lists.meta.sources['حساب شخصي']={kind:'pr',cur:'SAR',owner:'نور'};lists.meta.sources['حساب توعية CIB']={open:100000};
 window.B={status:'مؤكد',service:'برنامج عمرة',supplier:'رواد البيت',marketer:'سارة دنيور',joPct:65,pax:1,meta:{},date:'2026-11-14',rate:14.26,saleCur:'EGP',costCur:'EGP',payments:[]};
 window.ext=async o=>{await db.collection('orders').doc(o.id).set(o);await new Promise(r=>setTimeout(r,30))};})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CH if os.path.exists(CH) else None,args=["--no-sandbox"])
        pg=await (await b.new_context(locale="ar-EG")).new_page()
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.add_init_script(MOCK);await pg.route("**/*",rt);await pg.goto("file://"+os.path.join(D,"jo-umrah-v4.html"));await pg.wait_for_timeout(700)
        ev=pg.evaluate;await ev(SETUP)

        # 1 bulk prepayment leaves the bank
        r=await ev("""(async()=>{await save({...B,id:'GU-0001',client:'أ',sale:10000,cost:8000});const a0=accounts().find(a=>a.a==='حساب توعية CIB').bal;
          const b={id:'B1',type:'sup',party:'رواد البيت',amount:20000,cur:'EGP',rate:14.26,date:'2026-11-15',source:'حساب توعية CIB',note:''};const {plan,left}=allocPlan('sup','رواد البيت',20000,'EGP',14.26);
          await bulkExec(b,plan,left);return{drop:a0-accounts().find(a=>a.a==='حساب توعية CIB').bal,credit:ST.bulk[0].credit,paid:C(orders.find(o=>o.id==='GU-0001')).js}})()""")
        ok(abs(r["drop"]-20000)<0.01 and abs(r["credit"]-12000)<0.01 and abs(r["paid"]-8000)<0.01,f"bulk: full amount leaves bank, 12000 stays as credit {r}")

        # 2 partner ledger refreshes after editing an amount
        r=await ev("""(async()=>{await save({...B,id:'GU-0002',client:'ب',saleCur:'SAR',sale:1000,cost:10000,payments:[{type:'c_jo',amount:1000,cur:'SAR',rate:14.26,date:'2026-11-14',source:'حساب شخصي'}]});
          const a=partnerLedger().rows[0].bal;const o=clone(orders.find(o=>o.id==='GU-0002'));o.payments[0].amount=1500;await save(o);return[a,partnerLedger().rows[0].bal]})()""")
        ok(r==[1000,1500],f"partner ledger updates on amount edit {r}")

        # 3 closed period: back-dated payment on a later order is locked; normal later payment is not
        r=await ev("""(async()=>{lists.gen.closedUntil='2026-11-10';await save({...B,id:'GU-0003',client:'ج',date:'2026-11-20',sale:5000,cost:4000});
          const o=clone(orders.find(o=>o.id==='GU-0003'));o.payments=[{type:'c_jo',amount:500,cur:'EGP',date:'2026-11-05',source:'حساب توعية CIB'}];
          const o2=clone(orders.find(o=>o.id==='GU-0003'));o2.payments=[{type:'c_jo',amount:500,cur:'EGP',date:'2026-11-21',source:'حساب توعية CIB'}];
          const r=[orderLocked(o),orderLocked(o2)];lists.gen.closedUntil='';return r})()""")
        ok(r==[True,False],f"closed period: back-dated payment locked, current one allowed {r}")

        # 4 totals = rows when there are refunds
        r=await ev("""(async()=>{await save({...B,id:'GU-0004',client:'د',sale:3000,cost:2000,payments:[{type:'c_jo',amount:3000,cur:'EGP',date:'2026-11-15',source:'حساب توعية CIB'},{type:'jo_cli',amount:1000,cur:'EGP',date:'2026-11-16',source:'حساب توعية CIB'},{type:'jo_sup',amount:2000,cur:'EGP',date:'2026-11-16',source:'حساب توعية CIB'},{type:'sup_jo',amount:500,cur:'EGP',date:'2026-11-17',source:'حساب توعية CIB'}]});
          const o=orders.find(o=>o.id==='GU-0004'),r=orderRow(o),t=orderTotal([o]);return[r[22],t[22],r[23],t[23]]})()""")
        ok(r[0]==r[1] and r[2]==r[3],f"order totals match rows with refunds {r}")

        # 5 cancelled excluded from sales/profit everywhere, kept in balances
        r=await ev("""(async()=>{await save({...B,id:'GU-0005',client:'هـ',status:'ملغي',sale:9000,cost:8000,cancel:{fee:700,pen:200},payments:[{type:'c_jo',amount:1000,cur:'EGP',date:'2026-11-15',source:'حساب توعية CIB'}]});
          const L=filt(),T=S(L),c=C(orders.find(o=>o.id==='GU-0005')),rowSum=L.filter(o=>!isC(o)).reduce((a,o)=>a+C(o).profit,0);
          return{tp:T.profit,rows:rowSum,jo:c.jo,mk:c.mk,debt:c.debt,cx:T.cx}})()""")
        ok(abs(r["tp"]-r["rows"])<0.01 and r["jo"]==0 and r["mk"]==0 and abs(r["debt"]+300)<0.01 and r["cx"]==1,f"cancelled excluded from profit, refund still tracked {r}")

        # 6 duplicate does not carry the platform link / installments / stages
        r=await ev("""(async()=>{await save({...B,id:'GU-0006',client:'و',sale:1000,cost:500,plat:{no:'777'},inst:[{date:'2026-12-01',amount:1000}],stg:{'دفع العميل':'2026-11-14'}});
          form('GU-0006',true);const x={plat:'plat' in W.o,inst:'inst' in W.o,stg:'stg' in W.o};close();return x})()""")
        ok(r=={"plat":False,"inst":False,"stg":False},f"duplicate is independent {r}")

        # 7 editing keeps the travel date
        r=await ev("""(async()=>{await save({...B,id:'GU-0007',client:'ز',sale:1000,cost:500,travel:'2026-12-20',details:'x'});form('GU-0007');W.step=4;await next();return orders.find(o=>o.id==='GU-0007').travel})()""")
        ok(r=="2026-12-20",f"edit keeps travel date ({r})")

        # 8 wizard edit keeps a payment another user added meanwhile
        r=await ev("""(async()=>{await save({...B,id:'GU-0008',client:'ح',sale:1000,cost:500});form('GU-0008');
          const x=clone(orders.find(o=>o.id==='GU-0008'));x.payments=[{type:'c_jo',amount:400,cur:'EGP',date:'2026-11-15',source:'حساب توعية CIB'}];await ext(x);
          W.o.details='edited';W.step=4;await next();const o=orders.find(o=>o.id==='GU-0008');return[o.payments.length,o.payments[0]&&o.payments[0].amount]})()""")
        ok(r==[1,400],f"wizard edit keeps concurrent payment {r}")

        # 9 order detail refuses to overwrite a newer copy
        r=await ev("""(async()=>{await save({...B,id:'GU-0009',client:'ط',sale:1000,cost:500});detail('GU-0009');
          const x=clone(orders.find(o=>o.id==='GU-0009'));x.payments=[{type:'c_jo',amount:300,cur:'EGP',date:'2026-11-15',source:'حساب توعية CIB'}];await ext(x);
          $('p_a').value='200';$('p_t').value='c_jo';await $('p_add').onclick();await new Promise(r=>setTimeout(r,50));
          const o=orders.find(o=>o.id==='GU-0009');const kept=o.payments.map(p=>p.amount);
          $('p_a').value='200';await $('p_add').onclick();await new Promise(r=>setTimeout(r,50));close();
          return[kept,orders.find(o=>o.id==='GU-0009').payments.map(p=>p.amount)]})()""")
        ok(r==[[300],[300,200]],f"detail: stale save refused, retry after reopen works {r}")

        # 10 trashed synced order is not re-imported
        r=await ev("""(async()=>{await save({...B,id:'GU-0010',client:'ي',sale:1000,cost:500,plat:{no:'555',st:'pending'}});await trashOrder('GU-0010');
          window.__mcpRows=[{order_number:555,order_date:'2026-11-14',customer_name:'ي',section:'umrah',status:'pending',selling_price:1000,cost_price:500,adults_count:1}];
          let html='';const od=dlgOpen;window.dlgOpen=(h,i)=>{html=h;return Promise.resolve(null)};await syncRun();window.dlgOpen=od;
          return{inOrders:orders.some(o=>o.plat&&o.plat.no==='555'),dlg:html.includes('سلة المحذوفات'),newBox:html.includes('id="sn0"')}})()""")
        ok(not r["inOrders"] and not r["newBox"],f"sync skips trashed order {r}")

        # 11 unknown viewer is pending, not admin
        r=await ev("""(()=>{const u=U;U=null;const x=myRole();U=u;return x})()""")
        ok(r=="pending",f"unknown identity -> pending ({r})")

        # 12 backup contains bank data
        r=await ev("""(async()=>{await put('bank',{id:'bx_2026-11',acct:'حساب توعية CIB',m:'2026-11',lines:[]});window.__dl=[];let blob=null;const od=dl;window.dl=async(n,d)=>{blob=d};
          F.tab='s';F.ss='data';renderNow();$('d_ex').onclick();await new Promise(r=>setTimeout(r,30));window.dl=od;const j=JSON.parse(await blob.text());return[j.v,Array.isArray(j.bank)&&j.bank.length,!!j.bankrules]})()""")
        ok(r==[5,1,True],f"backup includes bank statements and rules {r}")

        # 13 renaming a marketer updates the user role link and bulk records
        r=await ev("""(async()=>{ROLES={u:{u_mk:{role:'mk',mk:'سارة دنيور'}}};await db.doc('settings/roles').set(ROLES);
          await put('bulk',{id:'B2',type:'mk',party:'سارة دنيور',amount:100,cur:'EGP',rate:1,date:'2026-11-15',source:'',credit:100,alloc:[]});
          await rename('marketers','سارة دنيور','سارة محمد دنيور');return[ROLES.u.u_mk.mk,ST.bulk.find(b=>b.id==='B2').party,orders.filter(o=>o.marketer==='سارة دنيور').length]})()""")
        ok(r==["سارة محمد دنيور","سارة محمد دنيور",0],f"marketer rename propagates {r}")

        # 14 failed save is not reported as saved
        r=await ev("""(async()=>{window.__failWrites=1;const ok=await saveLists('x');const st=$('stc').className;window.__failWrites=0;return[ok,st]})()""")
        ok(r[0] is False and "err" in r[1],f"settings save failure surfaces {r}")

        # 15 all tabs render with this data
        r=await ev("""(async()=>{for(const t of['d','o','g','f','r','s']){F.tab=t;renderNow()}for(const f of['tr','st','ex','bk','tf','rc']){F.tab='f';F.fin=f;renderNow()}
          for(const k of['jo','cmp','mk','sup','srv','exp','fx','age','cf','cli']){F.tab='r';F.rep=k;renderNow()}return 1})()""")
        ok(r==1,"all tabs render")
        await b.close()
    print("ERRORS:",errs or "none");print("FAILS:",fails or "none")
asyncio.run(main())
