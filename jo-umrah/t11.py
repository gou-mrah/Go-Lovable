import os,asyncio,json,glob
from playwright.async_api import async_playwright
exec(open("t9.py").read().split("async def main")[0])
async def main():
    docs={}
    for f,idn in [("bankdoc","b1ncaomu_2026-11"),("bank2","b1yibl1m_2026-11"),("bank3","b43n56_2026-11"),("bank8","b1k68nva_2026-11")]:
        docs["bank/"+idn]=json.load(open("/tmp/%s.json"%f))
    docs["settings/lists"]=json.load(open("/tmp/imp/lists_new2.json"))
    for f in sorted(glob.glob("/tmp/imp/o??.json")):
        o=json.load(open(f));docs["orders/"+o["id"]]=o
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        pg=await mkpage(b,"window.__seedObj=%s;"%json.dumps(docs))
        r=await pg.evaluate("""(()=>{const all=bkLines(),out=[];all.forEach(l=>{const ss=bkSuggest(l,bkEntries(l.acct),all.filter(x=>x.acct!==l.acct))||[];const s=ss[0];const o=s&&s.o&&s.o.id?orders.find(x=>x.id===s.o.id):(s&&s.oid?orders.find(x=>x.id===s.oid):null);out.push([l.acct.slice(0,12),l.d.slice(5),l.a,l.desc.replace(/^[A-Z0-9]+ - /,"").slice(0,34),s?s.k:"-",s?s.score:0,s?(s.label||"").slice(0,40):"",o?o.id+" "+o.client.slice(0,14)+" "+o.sale:""])});return out})()""")
        for x in r:print(x)
        print(errs)
asyncio.run(main())
