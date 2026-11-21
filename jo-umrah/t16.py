import os,asyncio,json,glob,os
from playwright.async_api import async_playwright
exec(open("t9.py").read().split("async def main")[0])
async def main():
    docs={"settings/lists":json.load(open("/tmp/imp/lists_v14.json"))}
    for f in sorted(glob.glob("/tmp/imp/o??.json")):
        o=json.load(open(f));q="/tmp/imp/ord_"+o["id"]+".json"
        if os.path.exists(q):o=json.load(open(q))
        docs["orders/"+o["id"]]=o
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        pg=await mkpage(b,"window.__seedObj=%s;"%json.dumps(docs));await pg.set_viewport_size({"width":900,"height":900})
        await pg.wait_for_timeout(500)
        await pg.screenshot(path="a_dash_full.png",full_page=True)
        print((await pg.inner_text("#main"))[:2500]);print(errs)
asyncio.run(main())
