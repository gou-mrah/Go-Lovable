import os,asyncio,json,glob
from playwright.async_api import async_playwright
exec(open("t9.py").read().split("async def main")[0])
async def main():
    docs={"settings/lists":json.load(open("/tmp/imp/lists_v12.json"))}
    for f in sorted(glob.glob("/tmp/imp/o??.json")):
        o=json.load(open(f));docs["orders/"+o["id"]]=o
    docs["orders/GU-0022"]["payments"]=[{"id":"p1","type":"c_jo","amount":100000,"cur":"EGP","date":"2026-11-17","source":"شادي لاشين CIB"},{"id":"p2","type":"jo_sup","amount":50000,"cur":"EGP","date":"2026-11-18","source":"توعية وضيافة CIB"}]
    docs["orders/GU-0022"]["email"]="x@y.com"
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        for name,vp in [("w",{"width":1000,"height":1500}),("m",{"width":400,"height":1700})]:
            pg=await mkpage(b,"window.__seedObj=%s;"%json.dumps(docs));await pg.set_viewport_size(vp)
            await pg.evaluate("detail('GU-0022')");await pg.wait_for_timeout(500)
            await pg.screenshot(path="a_sum_%s.png"%name)
            print(await pg.evaluate("document.documentElement.scrollWidth"),errs)
asyncio.run(main())
