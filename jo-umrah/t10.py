import os,asyncio,json
from playwright.async_api import async_playwright
exec(open("t9.py").read().split("async def main")[0])
async def main():
    docs={}
    for f in ["bank","bank2","bank3","bank4","bank5","bank6","bank7","bank8"]:pass
    for f,idn in [("bankdoc","b1ncaomu_2026-11"),("bank2","b1yibl1m_2026-11"),("bank3","b43n56_2026-11"),("bank8","b1k68nva_2026-11")]:
        d=json.load(open("/tmp/%s.json"%f));docs["bank/"+idn]=d
    lists={"sources":["توعية وضيافة CIB","شادي لاشين CIB","شادي لاشين BMISR","توعية وضيافة RAJHI","شادي لاشين RAJHI"],
     "meta":{"sources":{"توعية وضيافة CIB":{"kind":"co","cur":"EGP"},"شادي لاشين CIB":{"kind":"co","cur":"EGP"},"شادي لاشين BMISR":{"kind":"pr","cur":"EGP","owner":"شادي"},"توعية وضيافة RAJHI":{"kind":"co","cur":"SAR"},"شادي لاشين RAJHI":{"kind":"pr","cur":"SAR","owner":"شادي"}},"suppliers":{},"marketers":{}},
     "suppliers":["رواد البيت","قطار الحرمين الشريفين"],"marketers":["سارة دنيور","كريمة السويفي"],"gen":{"company":"جو عمرة","defPct":65},"fx":{"rate":14.23}}
    docs["settings/lists"]=lists
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        pg=await mkpage(b,"window.__seedObj=%s;"%json.dumps(docs))
        r=await pg.evaluate("""(()=>{const all=bkLines();const out={};all.forEach(l=>{const ents=bkEntries(l.acct);const s=(bkSuggest(l,ents,all.filter(x=>x.acct!==l.acct))[0])||{};(out[l.acct]=out[l.acct]||[]).push([l.d.slice(8),l.a,l.desc.slice(0,28),s.k||'-',s.score||0])});return out})()""")
        for a,v in r.items():
            print("==",a,len(v))
            for x in v:print(x)
        print(errs)
asyncio.run(main())
