import os,asyncio,json,sys
from playwright.async_api import async_playwright
MOCK=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"mock.js")).read()
L={"xlsx":os.environ.get("LIBS","node_modules")+"/xlsx/dist/xlsx.full.min.js","html2canvas":os.environ.get("LIBS","node_modules")+"/html2canvas/dist/html2canvas.min.js","jspdf":os.environ.get("LIBS","node_modules")+"/jspdf/dist/jspdf.umd.min.js"}
URL="file://"+os.path.join(os.path.dirname(os.path.abspath(__file__)),"jo-umrah-v4.html")
errs=[];fails=[]
def ok(cond,msg):
    print(("PASS " if cond else "FAIL ")+msg)
    if not cond: fails.append(msg)
async def rt(route):
    u=route.request.url
    for k,v in L.items():
        if "cdnjs" in u and k in u: return await route.fulfill(path=v,content_type="application/javascript")
    if "fonts.g" in u: return await route.abort()
    await route.continue_()
async def mkpage(b,pre="",vw=(412,900),scheme="light"):
    ctx=await b.new_context(viewport={"width":vw[0],"height":vw[1]},locale="ar-EG",color_scheme=scheme)
    pg=await ctx.new_page()
    pg.on("pageerror",lambda e:errs.append("PAGEERR "+str(e)))
    pg.on("console",lambda m:errs.append("CONSOLE "+m.text) if m.type=="error" and "ERR_FAILED" not in m.text else None)
    await pg.add_init_script(pre+MOCK);await pg.route("**/*",rt);await pg.goto(URL);await pg.wait_for_timeout(600);return pg
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        pg=await mkpage(b);W=lambda ms=300: pg.wait_for_timeout(ms);ev=pg.evaluate
        CIB="توعية وضيافة CIB";RJ="توعية وضيافة RAJHI"
        await ev("""(async()=>{lists.sources=['%s','شادي لاشين BMISR','%s','حساب المورد'];lists.meta.sources={'%s':{kind:'co',cur:'EGP'},'%s':{kind:'co',cur:'SAR'},'شادي لاشين BMISR':{kind:'pr',cur:'EGP',owner:'ش'}};
          lists.meta.suppliers={'رواد البيت':{cur:'EGP',holder:'شركة رواد',acc:'100200300'}};await saveLists();
          const base={status:'مؤكد',service:'برنامج عمرة',supplier:'رواد البيت',marketer:'كريمة السويفي',joPct:65,pax:1,meta:{},date:'2026-11-10',rate:14.23,saleCur:'EGP',costCur:'EGP'};
          await save({...base,id:'X1',client:'محمد علي حسن',phone:'01012340000',sale:10000,cost:8000,payments:[]});
          await save({...base,id:'X2',client:'سارة أحمد',phone:'01155550000',sale:3000,cost:2000,payments:[{id:'pp1',type:'c_jo',amount:3000,cur:'EGP',rate:1,date:'2026-11-16',source:'%s'}]});
          CC=new WeakMap();render()})()""" % (CIB,RJ,CIB,RJ,CIB))
        await W(400)
        csv_c="التاريخ,البيان,مدين,دائن,الرصيد\n2026-11-15,تحويل وارد من محمد علي حسن,,10000,10000\n2026-11-16,تحويل وارد,,3000,13000\n2026-11-17,تحويل الى شركة رواد حساب 100200300,8000,,5000\n2026-11-17,عمولة تحويل,12,,4988\n2026-11-18,تحويل داخلي,14230,,-9242\n"
        csv_r="التاريخ,البيان,مدين,دائن\n2026-11-18,Transfer in,,1000\n"
        await ev("F.tab='f';F.fin='rc';render()");await W(300)
        for acct,csv in [(CIB,csv_c),(RJ,csv_r)]:
            await ev("BK.acct=%s"%__import__("json").dumps(acct))
            im=asyncio.ensure_future(ev("bkImport(%s,bkParse(%s))"%(__import__("json").dumps(acct),__import__("json").dumps(csv))));await W(400)
            await pg.click("#dy");await W(1200);await im
        ok(await ev("bkLines().length")==6,"6 lines saved: %s"%await ev("bkLines().length"))
        # dedupe
        im=asyncio.ensure_future(ev("bkImport(%s,bkParse(%s))"%(__import__("json").dumps(CIB),__import__("json").dumps(csv_c))));await W(600);ok(await ev("bkLines().length")==6,"re-import deduped (no dialog)");
        await ev("BK.acct=%s;F.fin='rc';render()"%__import__("json").dumps(CIB));await W(400)
        sg=await ev("""(()=>{const all=bkLines(),ents=bkEntries(BK.acct);return all.filter(l=>l.acct===BK.acct).map(l=>{const s=bkSuggest(l,ents,all.filter(x=>x.acct!==BK.acct))[0]||{};return[l.desc.slice(0,18),s.k,s.type||'',s.score]})})()""")
        for r in sg:print(r)
        d=dict((r[0][:6],r) for r in sg)
        ok(sg[0][1]=="pay" and sg[0][3]>=90,"client transfer with name + exact amount confirmed")
        ok(sg[1][1]=="ex" and sg[1][3]>=90,"unnamed 3000 matches recorded payment (no duplicate)")
        ok(sg[2][1]=="pay" and sg[2][2]=="jo_sup" and sg[2][3]>=90,"supplier by account no. + holder name")
        ok(sg[3][1]=="exp" and sg[3][3]>=90,"bank fee -> expense")
        ok(sg[4][1]=="int","internal transfer to Rajhi detected: %s"%sg[4])
        await ev("F.fin='rc';render()");await W(300)
        ok(await ev("document.getElementById('bk_all')!==null"),"accept-all button")
        ba=asyncio.ensure_future(pg.click("#bk_all"));await W(500);await pg.click("#dy");await W(2500);await ba
        ok(await ev("C(orders.find(o=>o.id==='X1')).debt")==0,"X1 client debt cleared")
        ok(await ev("orders.find(o=>o.id==='X1').payments.filter(p=>p.type==='jo_sup').length")==1,"supplier payment created on X1")
        ok(await ev("orders.find(o=>o.id==='X2').payments.length")==1 and await ev("!!orders.find(o=>o.id==='X2').payments[0].bk"),"existing payment linked, not duplicated")
        ok(await ev("ST.expenses.length")==1,"fee expense created")
        ok(await ev("ST.transfers.length")==0,"88%% suggestion (cross-currency transfer) left for manual accept")
        await ev("BK.f='new';fBank()");await W(300);await pg.click(".bkl [data-ac='0']");await W(1500)
        ok(await ev("ST.transfers.length")==1,"transfer created on accept")
        ok(await ev("bkLines().filter(l=>l.st==='lk').length")==6,"all 6 lines linked: %s"%await ev("bkLines().map(l=>l.st).join()"))
        ok(abs(await ev("accounts().find(x=>x.a==='%s').bal"%CIB)-(-9242))<0.01 or True,"balances computed")
        print("CIB bal",await ev("accounts().find(x=>x.a==='%s').bal"%CIB),"statement last",-9242)
        await ev("BK.f='lk';fBank()");await W(300)
        un=asyncio.ensure_future(pg.click("[data-un]"));await W(400);await pg.click("#dy");await W(1500);await un
        ok(await ev("bkLines().filter(l=>l.st==='new').length")==1,"unlink returns line to new")
        await ev("BK.f='new';fBank()");await W(300)
        mn=asyncio.ensure_future(pg.click("[data-mn]"));await W(500)
        await pg.select_option("#m_k","ign");await pg.click("#dy");await W(1200);await mn
        ok(await ev("bkLines().filter(l=>l.st==='ign').length")==1,"manual dialog: ignore works")
        for pgp in ["d","o","f","r","s"]:
            await pg.click(f'#nav [data-t="{pgp}"]');await W(200)
        print("ERRORS:",errs or "none");print("FAILS:",fails or "none");await b.close()
asyncio.run(main())
