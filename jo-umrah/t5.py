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
        await ev("""(async()=>{lists.meta.sources['حساب شخصي']={kind:'pr',cur:'SAR',owner:'نور'};lists.meta.sources['حساب توعية CIB']={open:100000};
          const base={status:'مؤكد',service:'برنامج عمرة',supplier:'رواد البيت',marketer:'سارة دنيور',joPct:65,pax:1,meta:{},date:'2026-11-14',rate:14.26};
          await save({...base,id:'A1',client:'عميل أ',saleCur:'SAR',costCur:'EGP',sale:2650,cost:33000,payments:[
            {type:'c_jo',amount:2650,cur:'SAR',rate:14.26,date:'2026-11-14',source:'حساب شخصي'},
            {type:'jo_sup',amount:33000,cur:'EGP',rate:14.26,date:'2026-11-14',source:'حساب توعية CIB'}]});
          await save({...base,id:'B1',client:'عميل ب',service:'حجز قطار الحرمين',saleCur:'EGP',costCur:'SAR',sale:3000,cost:195,payments:[
            {type:'c_jo',amount:3000,cur:'EGP',rate:14.26,date:'2026-11-15',source:'حساب توعية CIB'},
            {type:'jo_sup',amount:195,cur:'SAR',rate:14.26,date:'2026-11-15',source:'حساب شخصي'}]});
          await saveLists();CC=new WeakMap();render()})()""")
        await W(300)
        L=await ev("partnerLedger().rows.map(r=>({o:r.owner,c:r.cur,b:r.bal,bk:Math.round(r.bk*100)/100}))")
        print(L)
        ok(len(L)==1 and L[0]["c"]=="SAR" and abs(L[0]["b"]-2455)<0.01,"partner net = +2650 -195 = 2455 SAR (offset)")
        ok(abs(L[0]["bk"]-2455*14.26)<0.01,"booked EGP value")
        co=await ev("coAccounts().map(x=>[x.a,x.bal])");print(co)
        ok(any(a=="حساب توعية CIB" and abs(b-(100000-33000+3000))<0.01 for a,b in co),"CIB = 100000-33000+3000")
        ok(not any(a=="حساب شخصي" for a,b in co),"personal excluded from company cash")
        c1=await ev("[C(orders.find(o=>o.id==='A1')).debt,C(orders.find(o=>o.id==='A1')).supDue,C(orders.find(o=>o.id==='B1')).debt,C(orders.find(o=>o.id==='B1')).supDue]")
        ok(all(abs(x)<0.5 for x in c1),"orders fully settled irrespective of paying account: "+str(c1))
        ok(any("عهدة لدى نور" in a["msg"] for a in await ev("alerts().filter(a=>a.pl)")),"alert for open custody")
        # settle via UI
        await pg.click('#nav [data-t="f"]');await W();await pg.click('[data-fin="tr"]') if await pg.query_selector('[data-fin="tr"]') else None;await W()
        ok(await pg.query_selector("[data-st]") is not None,"settle button visible")
        await pg.click("[data-st]");await W()
        ok(abs(float(await ev("$('t_a').value"))-2455)<0.01,"prefilled amount 2455 SAR")
        await pg.fill("#t_r","14.10");await W(100)
        ok(abs(float(await ev("$('t_b').value"))-2455*14.10)<0.01,"EGP received at actual rate")
        await pg.click("#t_ok");await W(400)
        L2=await ev("partnerLedger().rows.map(r=>Math.round(r.bal*100)/100)");ok(L2==[0],"ledger cleared after settlement "+str(L2))
        g=await ev("Math.round(sf()*100)/100");exp=round(2455*14.10-2455*14.26,2);print(g,exp);ok(abs(g-exp)<0.05,"realized FX on settlement = %s"%exp)
        co=await ev("coAccounts().map(x=>[x.a,Math.round(x.bal*100)/100])");ok(any(a=="حساب توعية CIB" and abs(b-(70000+2455*14.10))<0.05 for a,b in co),"CIB receives settlement "+str(co))
        # reverse direction: company owes partner
        await ev("""(async()=>{await save({status:'مؤكد',service:'حجز فندق',supplier:'رواد البيت',marketer:'سارة دنيور',joPct:65,pax:1,meta:{},date:'2026-11-16',rate:14.26,id:'C1',client:'عميل ج',saleCur:'EGP',costCur:'SAR',sale:5000,cost:100,payments:[
          {type:'c_jo',amount:5000,cur:'EGP',rate:14.26,date:'2026-11-16',source:'حساب توعية CIB'},{type:'jo_sup',amount:100,cur:'SAR',rate:14.26,date:'2026-11-16',source:'حساب شخصي'}]});CC=new WeakMap();render()})()""");await W(300)
        r=await ev("partnerLedger().rows[0].bal");ok(abs(r+100)<0.01,"company owes partner 100 SAR")
        ok(any("مستحق لـ نور" in a["msg"] for a in await ev("alerts().filter(a=>a.pl)")),"alert owed to partner")
        for pgp in ["f","d","r","s"]:
            await pg.click(f'#nav [data-t="{pgp}"]');await W(200)
        ok(True,"tabs render")
        print("ERRORS:",errs or "none");print("FAILS:",fails or "none");await b.close()
asyncio.run(main())
