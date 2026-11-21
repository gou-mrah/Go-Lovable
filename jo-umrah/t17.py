import os,asyncio,json,glob,os
from playwright.async_api import async_playwright
exec(open("t9.py").read().split("async def main")[0])
async def main():
    docs={"settings/lists":json.load(open("/tmp/imp/lists_v14.json"))}
    for f in glob.glob("/tmp/imp/fresh/orders/*.json"):
        o=json.load(open(f));docs["orders/"+o["id"]]=o
    for w in json.load(open("/tmp/imp/out/writes.json")):
        d=json.load(open(w["file_path"]));docs[w["collection"]+"/"+w["doc_id"]]=d
    for f in glob.glob("/tmp/imp/fresh/bank/*.json"):
        d=json.load(open(f))
        if "bank/"+d["id"] not in docs:docs["bank/"+d["id"]]=d
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        pg=await mkpage(b,"window.__seedObj=%s;"%json.dumps(docs));await pg.set_viewport_size({"width":900,"height":900})
        await pg.wait_for_timeout(600)
        r=await pg.evaluate("""JSON.stringify({acc:coAccounts().map(a=>[a.name,Math.round(a.balE)]),T:(t=>({debt:t.debt,supDue:t.supDue,mkDue:t.mkDue,cs:t.cs,cj:t.cj,js:t.js,jm:t.jm}))(S(filt())),
         per:orders.filter(o=>(o.payments||[]).length).map(o=>{const c=C(o);return [o.id,c.saleE,c.cliPaid,c.debt,c.costE,c.js,Math.round(c.supDue),c.cash]}), lines:ST.bank.flatMap(d=>d.lines).filter(l=>l.st==='new').length,exp:ST.expenses.length,trf:ST.transfers.length})""")
        j=json.loads(r);print(j["acc"],j["T"],"unlinked:",j["lines"],j["exp"],j["trf"])
        for x in j["per"]:print(x)
        print(errs)
asyncio.run(main())
