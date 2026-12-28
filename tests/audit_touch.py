"""Offline cross-hand timing, start die preservation and compact screen checks."""
from pathlib import Path


def audit_touch(page, tmp):
    def tap(name):
        page.get_by_role("button", name=name, exact=True).first.tap()

    def fits():
        assert page.evaluate("document.body.scrollWidth <= innerWidth")

    def resume():
        state = page.evaluate("JSON.stringify(g)")
        page.reload()
        page.wait_for_selector(".map img")
        assert page.evaluate("JSON.stringify(g)") == state

    def hand(j):
        page.locator(".tabs button").nth(j).tap()

    page.set_viewport_size(dict(width=375, height=800))
    page.evaluate("""() => {
        g=undefined; count=3; raceTwo(); start(); g.first=1;select(1);
        for(const q of g.ps) {
          q.state="Push"; q.Draw=[];q.Roll=[die("light")];q.Active=[];q.coin=10;
        }
        p.Roll.push(die("start"));p.state="Cull";render()
    }""")
    tap("Discard all misses")
    assert page.evaluate("p.Roll.length===1 && p.Roll[0].c==='start' && p.Discard.length===1")
    tap("Ready")
    assert page.evaluate("rollPriority()===2 && i===2")
    hand(0)
    tap("Switch to Lion")
    assert page.evaluate("i===2")
    page.evaluate("""() => {
        g.stage="Run";for(const q of g.ps)q.state="Abilities";
        select(1);p.Active=[{c:"red",f:"Skill"}];p.Roll.push(die("red"));
        g.stock.red=1; lock();lock();lock();render()
    }""")
    for w,h in [(320,640),(375,800),(667,375),(768,1024),(820,1180),
                (850,800),(851,800),(1024,768),(1366,768),(375,800)]:
        page.set_viewport_size(dict(width=w,height=h))
        fits()
        assert page.get_by_text("Decline reward",exact=True).is_visible()
    resume()
    tap("Decline reward")
    assert page.evaluate("p.returnRed && !p.punchNext && g.swordTotals[1]===1")
    tap("Undo")
    tap("White and green dice are free next draw")
    page.locator(".table section").filter(has_text="return one red die").get_by_role(
        "button",name="red · Blank",exact=True).first.tap()
    assert page.evaluate("p.punchNext && active('red') && g.stock.red===2")
    tap("Start movement")
    page.evaluate("g.stock.red=1;g.ps[2].step=3;render()")
    hand(2)
    fits()
    assert not page.get_by_text("End move",exact=True).count()
    assert not page.get_by_text("Plan route · 3 steps",exact=True).count()
    resume()
    tap("Return to Turtle")
    tap("End move")
    buy_red=page.locator('button[onclick*="gain(\'red\',true)"]')
    buy_red.tap()
    assert page.evaluate("p.bought.join()==='red' && g.stock.red===0")
    tap("Discard & finish")
    assert page.evaluate("i===2 && p.state==='Move'")
    tap("End move")
    assert buy_red.is_disabled()
    tap("Discard & finish")
    assert page.evaluate("i===0")
    # Use the real export and import for the new push counter.
    page.evaluate("""() => {
        g=undefined;raceSix();start();p.state="Push";p.Roll=[die("light")];
        for(let n=0;n<2;n++){g.seed=0;rollBonus([die("yellow")],"Free group")}
        g.seed=1;render()
    }""")
    with page.expect_download() as save:
        tap("Export")
    exported = Path(tmp) / "forced.json"
    save.value.save_as(exported)
    tap("Setup")
    page.locator("#file").set_input_files(exported)
    page.wait_for_selector(".map img")
    assert page.evaluate("JSON.stringify(g)") == exported.read_text()
    assert page.evaluate("pushesDue()===2")
    tap("Push")
    assert page.evaluate("pushesDue()===1 && p.state==='Push'")
    assert page.get_by_role("button", name="Pass", exact=True).is_disabled()
    tap("Undo")
    assert page.evaluate("pushesDue()===2")
    print("Offline audit touch passed across nine viewport sizes, red choice, clockwise stock, forced push import and undo")
