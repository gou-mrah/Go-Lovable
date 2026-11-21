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

SEED={"settings/lists":json.load(open("/tmp/seed.json"))}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        pg=await mkpage(b,"window.__seedObj="+json.dumps(SEED)+";")
        await pg.evaluate("form()");await pg.wait_for_timeout(300);await pg.evaluate("W.step=3;step()");await pg.wait_for_timeout(300)
        await pg.select_option("#w_supplier","قطار الحرمين");await pg.wait_for_timeout(300)
        print("COSTCUR",await pg.evaluate("W.o.costCur"),await pg.evaluate("document.querySelector('[data-w=costCur]').value"),await pg.evaluate("document.getElementById('sheet').innerText.includes('SA123')"))
        await pg.select_option("#w_supplier","رواد البيت");await pg.wait_for_timeout(300);print("COSTCUR2",await pg.evaluate("W.o.costCur"))
        print(await pg.evaluate("lists.sources.map(a=>[a,acKind(a),acCur(a),acOwner(a)])"))
        print(await pg.evaluate("[coAccounts().map(x=>x.a),partnerLedger().rows.length]"))
        print(errs);await b.close()
asyncio.run(main())
