# UI test for the simplified one-screen order form. Usage: LIBS=<path>/node_modules python3 t_form.py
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
        # minimal new order: service, client, supplier, sale only
        await ev("form()");await W()
        ok(await pg.is_hidden("#w_email") and await pg.is_hidden("#w_joPct"),"extras folded away")
        await pg.click('[data-svc="حجز فندق"]');await W()
        await pg.fill("#w_client","عميل بسيط");await pg.select_option("#w_supplier","رواد البيت");await W()
        await pg.fill("#w_sale","5000");await pg.fill("#w_cost","4200");await pg.fill("#m_travel","2026-12-20");await W()
        await pg.screenshot(path=os.path.join(D,"a_form.png"),full_page=True)
        nid=await ev("W.o.id");await pg.click("#wn");await W(600)
        o=await ev(f"orders.find(o=>o.id==='{nid}')")
        ok(o and o["sale"]==5000 and o["cost"]==4200 and o["travel"]=="2026-12-20" and o["pax"]==1 and o["status"]=="جديد",f"minimal order saved {o and [o['sale'],o['cost'],o['travel'],o['pax'],o['status']]}")
        # required checks
        await ev("form()");await W();await pg.click('[data-svc="حجز فندق"]');await W();await pg.click("#wn");await W()
        ok(await ev("!!document.getElementById('wz')"),"missing client blocks save")
        await ev("close()");await W()
        # SAR: rate row shows, change service keeps date
        await ev("form()");await W();await pg.click('[data-svc="برنامج عمرة"]');await W();await pg.fill("#m_travel","2027-01-05");await W()
        await pg.click('[data-svc="حجز طيران"]');await W()
        ok(await pg.input_value("#m_dep")=="2027-01-05","travel date kept when switching service")
        await pg.select_option('[data-w="saleCur"]',"SAR");await W()
        ok(not await pg.is_hidden("#rtrow"),"rate row shown for SAR")
        await pg.fill("#w_client","عميل ريال");await pg.select_option("#w_supplier","رواد البيت");await pg.fill("#w_sale","1000");await pg.fill("#w_cost","13000")
        await pg.fill("#w_rate","14.5");await W()
        await pg.click("#more summary");await pg.fill("#p2","1000");await W()
        nid=await ev("W.o.id");await pg.click("#wn");await W(600)
        o=await ev(f"orders.find(o=>o.id==='{nid}')")
        ok(o and o["rate"]==14.5 and o["travel"]=="2027-01-05" and len(o["payments"])==1,f"SAR order with rate + initial payment {o and [o['rate'],o['travel'],len(o['payments'])]}")
        # edit keeps hidden fields
        await ev(f"(()=>{{const x=orders.find(o=>o.id==='{nid}');x.email='a@b.co';x.mkFix=300}})()")
        await ev(f"form('{nid}')");await W();await pg.fill("#w_sale","1100");await pg.click("#wn");await W(600)
        o=await ev(f"orders.find(o=>o.id==='{nid}')")
        ok(o["sale"]==1100 and o["email"]=="a@b.co" and o["mkFix"]==300 and len(o["payments"])==1,"edit keeps hidden fields and payments")
        # invalid email opens extras
        await ev("form()");await W();await pg.click('[data-svc="حجز فندق"]');await W();await pg.fill("#w_client","س");await pg.select_option("#w_supplier","رواد البيت");await pg.fill("#w_sale","10")
        await ev("W.o.email='bad'");await pg.click("#wn");await W()
        ok(await ev("document.getElementById('more').open"),"invalid hidden field opens extras")
        await b.close()
    print("ERRORS:",errs or "none");print("FAILS:",fails or "none")
asyncio.run(main())
