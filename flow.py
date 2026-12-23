"""Local checkout integration and order JSON test."""
from pathlib import Path
import os, json
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    engine=os.getenv("ENGINE","chromium")
    options={}
    if engine=="chromium" and os.getenv("CHROMIUM_PATH"):
        options["executable_path"]=os.environ["CHROMIUM_PATH"]
    b=getattr(p,engine).launch(**options)
    for w in map(int,os.getenv("WIDTHS","390 320 768 1280").split()):
        t=b.new_page(viewport={"width":w,"height":844},timezone_id="America/Chicago")
        t.set_default_timeout(4500)
        errors=[]
        t.on("pageerror",lambda e:errors.append(str(e)))
        t.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
        t.goto(Path(os.getenv("PAGE","index.html")).resolve().as_uri())
        L=t.locator
        def click(s):L(s).first.click()
        def check(stage):
            assert t.evaluate("document.body.scrollWidth<=innerWidth && Array.from(document.querySelectorAll('dialog[open]')).every(x=>x.scrollWidth<=x.clientWidth+1)"),stage
            if os.getenv("CAPTURE"): t.screenshot(path=f"{stage}-{w}.png")
        def download():
            with t.expect_download() as dl:click("dialog .cta")
            return json.loads(dl.value.path().read_text())
        t.wait_for_selector("article")
        check("home")
        click(".add");check("cart")
        click(".pair button")
        assert L(".pair").count()==0 and L("dialog h3").inner_text().endswith("$21.84")
        click("dialog .cta")
        check("checkout")
        L("[name=name]").fill("DummyTest")
        assert L("[name=pickup] option").count()>=42
        click("form .cta");t.wait_for_selector(".ticket")
        check("ticket")
        first=download()
        assert "DummyTest" not in json.dumps(first)
        assert first["total_cents"]==2184 and first["fee_cents"]==84 and len(first["items"])==2
        assert first["order_id"].startswith("PZ-") and first["event_id"].startswith("PZ-E-")
        if os.getenv("SAVE_EVENT") and w==390:Path("PZ-sample.json").write_text(json.dumps(first,indent=2))
        click(".close");t.reload()
        click(".ticket-link");assert download()==first
        click("button:text('Reorder these items')");assert L(".item").count()==2
        click(".close");click(".ticket-link");assert L("button:text('Empty cart')").is_disabled()
        click("button:text('Forget this ticket')");assert not L(".ticket-link").count()
        t.reload();assert L(".bag span").inner_text()=="2"
        t.evaluate("localStorage.setItem('lp.v3.PizzApp','[{}]')")
        t.reload();assert L(".bag span").inner_text()=="0"
        assert not errors,errors
        print("PASS",engine,w,"checkout, JSON, restore, reorder, corrupt cart",flush=True)
        t.close()
    b.close()
