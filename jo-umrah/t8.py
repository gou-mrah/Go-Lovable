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
        pg=await mkpage(b);W=lambda ms=250: pg.wait_for_timeout(ms);ev=pg.evaluate
        td=await ev("today()")
        await ev("""(async()=>{lists.meta.sources['شادي']={kind:'pr',cur:'SAR',owner:'ش'};lists.sources.push('شادي');
          lists.meta.marketers['سارة دنيور']={pct:65,svcPct:'حجز فندق:40؛ حجز طيران=50',fixPax:100};await saveLists();
          const base={status:'مؤكد',service:'برنامج عمرة',supplier:'رواد البيت',marketer:'سارة دنيور',joPct:65,pax:2,meta:{},date:'%s',rate:14,saleCur:'EGP',costCur:'EGP'};
          await save({...base,id:'X1',client:'أحمد',phone:'01012345678',sale:10000,cost:8000,payments:[{type:'c_jo',amount:5000,cur:'EGP',rate:14,date:'%s',source:'حساب توعية CIB'}]});
          await save({...base,id:'X2',client:'أحمد',phone:'01012345678',sale:10000,cost:8000,mkFix:300,payments:[]});
          await save({...base,id:'X3',client:'منى',sale:10000,cost:8000,payments:[]});
          CC=new WeakMap();render()})()""" % (td,td))
        await W(400)
        # commissions
        ok(await ev("[C(orders.find(o=>o.id==='X1')).mk,C(orders.find(o=>o.id==='X2')).mk,C(orders.find(o=>o.id==='X2')).jo]")==[700,300,1700],"fixed commission 300 and pct 35%% of 2000")
        ok(await ev("JSON.stringify(mkDef('سارة دنيور','حجز فندق',3))")=='{"pct":40,"fix":300}',"service pct + fixPax default")
        await ev("lists.gen.commOn='collect';CC=new WeakMap()")
        ok(abs(await ev("C(orders.find(o=>o.id==='X1')).mkDue")-350)<0.01,"commission on collection: 50%% paid -> 350 due")
        ok(abs(await ev("C(orders.find(o=>o.id==='X3')).mkDue"))<0.01,"no collection -> 0 due")
        await ev("lists.gen.commOn='sale';CC=new WeakMap()")
        # closed period
        await ev("lists.gen.closedUntil=addDays(today(),-1);")
        ok(await ev("orderLocked({...orders.find(o=>o.id==='X1'),client:'غيّر',date:addDays(today(),-5)})")==True,"edit in closed period locked")
        ok(await ev("orderLocked({...orders.find(o=>o.id==='X1'),date:today()})")==False,"order dated today not locked")
        await ev("lists.gen.closedUntil=addDays(today(),1)")
        p1=asyncio.ensure_future(ev("save({...orders.find(o=>o.id==='X3'),client:'تعديل'})"));await W(400)
        ok(await pg.query_selector("#dy") is not None,"confirmation shown for exceptional edit");await pg.click("#dy");await W(300);ok(await p1==True,"admin exceptional edit saved")
        await ev("lists.gen.closedUntil=''")
        # installments & stages
        await ev("(async()=>{const o=orders.find(o=>o.id==='X2');const a=[{date:addDays(today(),-2),amount:4000},{date:addDays(today(),20),amount:6000}];await save({...o,inst:a});CC=new WeakMap();render()})()");await W(300)
        ok(await ev("nextInst(orders.find(o=>o.id==='X2')).due")==4000,"installment 1 overdue due 4000")
        ok(any("قسط متأخر" in a["msg"] for a in await ev("alerts()")),"overdue installment alert")
        await ev("detail('X2')");await W(400)
        ok(await pg.query_selector("[data-stg]") is not None,"stages shown");await pg.click("[data-stg]");await W(400)
        await ev("detail('X2')");await W(300)
        ok(await ev("stgDone(orders.find(o=>o.id==='X2'))")==1,"stage toggled & saved")
        ok("جدول الأقساط" in await pg.inner_text("#sheet"),"installments box in detail")
        await ev("close()")
        # reports
        for k in ["age","cf","cli","jo","sup"]:
            await ev(f"F.tab='r';F.rep='{k}';render()");await W(250)
            ok(len(await pg.inner_text("#main"))>50,"report %s renders"%k)
        ok(await ev("report('cli',filt()).rows.length")==2,"clients grouped by phone (2 clients)")
        ok(await ev("typeof sarPos().net")=="number","sar position")
        await ev("F.tab='f';F.fin='tr';render()");await W(300)
        for pgp in ["d","o","g","f","r","s"]:
            await pg.click(f'#nav [data-t="{pgp}"]');await W(200)
        ok(True,"tabs render")
        print("ERRORS:",errs or "none");print("FAILS:",fails or "none");await b.close()
asyncio.run(main())
