import os,asyncio,json,glob
from playwright.async_api import async_playwright
exec(open("t9.py").read().split("async def main")[0])
async def main():
    docs={"settings/lists":json.load(open("/tmp/imp/lists_v12.json"))}
    for f in sorted(glob.glob("/tmp/imp/o??.json")):
        o=json.load(open(f));docs["orders/"+o["id"]]=o
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        pg=await mkpage(b,"window.__seedObj=%s;"%json.dumps(docs));await pg.set_viewport_size({"width":1049,"height":700})
        await pg.click('#nav button[data-t="o"]');await pg.wait_for_timeout(500)
        res=await pg.evaluate("""(()=>{const out=[];for(const o of orders){try{detail(o.id);out.push(o.id+':'+(document.querySelector('#sheet')||document.body).innerText.length);close&&close()}catch(e){out.push(o.id+' ERR '+e.message)}}return out})()""")
        print(res[:30]);print(errs)
        await pg.screenshot(path="a_tbl.png");print(await pg.evaluate("JSON.stringify([...document.querySelectorAll('#main tbody tr')].map(r=>[r.firstElementChild.getBoundingClientRect().width,r.firstElementChild.innerText.slice(0,20),r.className]).sort((a,b)=>b[0]-a[0]).slice(0,3))"));print(await pg.evaluate("JSON.stringify([...document.querySelectorAll('#main thead th')].map(t=>Math.round(t.getBoundingClientRect().width))) + document.querySelector('#main table').getBoundingClientRect().width+' / '+document.querySelector('.xl').clientWidth"))
        print(await pg.evaluate("[...document.querySelectorAll('#main table tr')].slice(0,2).map(r=>r.innerText.slice(0,200))"))
        await pg.keyboard.press("Escape");await pg.evaluate("close()")
        await pg.mouse.click(500,396);await pg.wait_for_timeout(400)
        print("click blank:",await pg.evaluate("document.body.innerText.includes('من دفع لمن')"))
        # click row
        await pg.evaluate("document.querySelector('#main table tbody tr td:nth-child(2)').click()");await pg.wait_for_timeout(400)
        print(await pg.evaluate("document.body.innerText.includes('من دفع لمن')"),errs)
asyncio.run(main())
