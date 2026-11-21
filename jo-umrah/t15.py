import os,asyncio,json,glob
from playwright.async_api import async_playwright
exec(open("t9.py").read().split("async def main")[0])
async def main():
    docs={"settings/lists":json.load(open("/tmp/imp/lists_v14.json"))}
    rows=[]
    for f in sorted(glob.glob("/tmp/imp/o??.json")):
        o=json.load(open(f));o=json.load(open("/tmp/imp/ord_"+o["id"]+".json")) if __import__("os").path.exists("/tmp/imp/ord_"+o["id"]+".json") else o;docs["orders/"+o["id"]]=o;p=o["plat"]
        rows.append(dict(order_number=p["no"],order_date=o["date"],customer_name=o["client"],customer_phone=o["phone"],section="umrah",description="x",status="pending",payment_status=p["status"],selling_price=o["sale"],cost_price=o["cost"],marketer_commission=p["comm"],platform_net=p["net"],amount_paid=p["paid"],adults_count=o["pax"],children_count=0,infants_count=0,updated_at="t",supplier_name=o["supplier"] or None,marketer_name=o["marketer"]))
    r22=[r for r in rows if r["order_number"].startswith("ORD-1794951391335")][0]
    r22.update(selling_price=143600,cost_price=121600,marketer_commission=8800,platform_net=13200)
    rows.append(dict(order_number="NEW-1",order_date="2026-11-19",customer_name="عميل جديد",customer_phone="⁦+20 10 1⁩",section="visa",description="تأشيرة",status="confirmed",payment_status="paid",selling_price=10000,cost_price=9000,marketer_commission=300,platform_net=700,amount_paid=10000,adults_count=1,children_count=0,infants_count=0,updated_at="t2",supplier_name="مورد جديد XYZ",marketer_name="Salma Elkhouly"))
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/opt/pw-browsers/chromium") if os.path.exists(os.environ.get("CHROME","/opt/pw-browsers/chromium")) else None,args=["--no-sandbox"])
        pg=await mkpage(b,"window.__seedObj=%s;window.__mcpRows=%s;"%(json.dumps(docs),json.dumps(rows)))
        await pg.click('#nav button[data-t="o"]');await pg.wait_for_selector("#sy")
        await pg.click("#sy");await pg.wait_for_selector(".dbox")
        print((await pg.inner_text(".dbox"))[:700])
        print(await pg.evaluate("JSON.stringify(window.__mcpCalls.map(c=>[c.sv,c.t,c.inp.sql.slice(-90)]))"))
        await pg.click("#dy");await pg.wait_for_timeout(1200)
        print(await pg.evaluate("""JSON.stringify({n:orders.length,o22:(o=>[o.sale,o.cost,o.mkFix,o.joPct,o.plat.upd])(orders.find(x=>x.id==='GU-0022')),nw:(o=>[o.id,o.supplier,o.phone,o.mkFix,o.joPct,o.pax])(orders[orders.length-1]),sup:lists.suppliers.includes('مورد جديد XYZ')})"""))
        await pg.click("#sy");await pg.wait_for_timeout(800)
        print("again:",await pg.evaluate("document.getElementById('toast').textContent"),await pg.evaluate("!!document.querySelector('.dbox')"))
        await pg.evaluate("window.__mcpErr={code:'needs_reauth'}");await pg.click("#sy");await pg.wait_for_timeout(500)
        print(await pg.evaluate("document.getElementById('toast').textContent"))
        print(errs)
asyncio.run(main())
