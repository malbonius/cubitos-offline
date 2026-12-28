"""Offline Whatevs, Decision Pigeon and custom aqua touch flows."""
from pathlib import Path


def whatevs_touch(page, tmp):
    def tap(name):
        page.get_by_role("button", name=name, exact=True).first.tap()

    def widths():
        for width in [320, 375, 820, 1366, 375]:
            page.set_viewport_size(dict(width=width, height=800))
            assert page.evaluate("document.body.scrollWidth <= innerWidth")
            assert page.evaluate("!dlg.open || dlg.scrollWidth <= dlg.clientWidth+1")

    def resume():
        state = page.evaluate("JSON.stringify(g)")
        page.reload()
        page.wait_for_selector(".map img")
        assert page.evaluate("JSON.stringify(g)") == state

    def start(preset):
        tap(preset)
        tap("3 runners")
        page.once("dialog", lambda dialog: dialog.accept())
        tap("Start race")

    def space(cell):
        x, y = page.evaluate("id=>board().grid[id]", cell)
        board = page.locator(".map")
        page.wait_for_function("document.querySelector('.map img')?.naturalWidth > 0")
        board.wait_for(state="visible")
        size = board.bounding_box()
        board.tap(position={"x": size["width"] * x / 100, "y": size["height"] * y / 100})

    tap("Setup")
    start("Whatevs")
    page.evaluate("""() => {
        g.first=0;select(0);p.state="Push";g.seed=1;
        p.Roll=[die("white"),die("dark")];
        activateDie({c:"green",f:"Power"});render();
    }""")
    widths()
    picker = page.locator("button[onclick*=choosePinch]")
    assert picker.count()==1
    picker.tap()
    widths()
    tap("Close")
    picker.tap()
    page.locator("dialog").get_by_role("button", name="dark · 1 step", exact=True).tap()
    tap("Add Benjamin power to push")
    resume()
    assert page.get_by_role("button",name="Pass",exact=True).is_disabled()
    tap("Push")
    assert page.evaluate("!p.must && p.state==='Push'")
    page.evaluate("""() => {
        p.Active=[{c:"pink",f:"Power"}];p.Roll=[die("white")];p.risk=false;
        g.seed=1;render()
    }""")
    tap("Push")
    resume()
    tap("Skip Vant this push")
    assert page.evaluate("!p.pinkCost")
    tap("Undo")
    picker.tap()
    page.locator("dialog").get_by_role("button", name="white · Skill", exact=True).tap()
    assert page.evaluate("p.pinkCost===1 && active('white')")
    page.evaluate("""() => {
        g.stage="Run";for(const q of g.ps)q.state="Abilities";
        p.Active=[{c:"aqua",f:"Skill"},{c:"blue",f:"Skill"}];
        p.id="9,10";p.pos=board().grid[p.id];p.line=board().band(p.id);render()
    }""")
    tap("Use Decision Pigeon")
    tap("Use Undercover Fish")
    for _ in range(3):
        tap("Lock swords · 0")
    tap("Start movement")
    assert page.evaluate("p.coin===3 && p.step===1 && p.swim===1 && p.pinkLost===1")
    tap("Decision Pigeon · free move")
    widths()
    assert page.locator(".map .marker").count()==3
    space("9,9")
    assert page.evaluate("p.id==='9,10' && p.pigeonPicking")
    tap("Cancel flight")
    tap("Decision Pigeon · free move")
    resume()
    with page.expect_download() as save:
        tap("Export")
    exported = Path(tmp) / "pigeon.json"
    save.value.save_as(exported)
    space("8,11")
    assert page.evaluate("p.id==='8,11' && p.swim===1 && p.step===1 && !p.pending")
    tap("Undo")
    assert page.evaluate("p.pigeonPicking && p.id==='9,10'")
    tap("Setup")
    page.locator("#file").set_input_files(exported)
    page.wait_for_selector(".map img")
    assert page.evaluate("JSON.stringify(g)")==exported.read_text()
    page.get_by_role("button",name="Line 3 · Pitfall").tap()
    tap("End move · pitfall")
    tap("Dark grey")
    assert page.evaluate("p.Discard.at(-1).c==='dark'&&!p.bought.length")
    page.evaluate("""() => {
        g.stage="Roll";g.set.aqua=cooKey;g.set.white="Cat Now";
        p.state="Push";p.Active=[];p.Roll=[];p.id="S";p.pos=board().grid.S;p.line=0;
        activateDie({c:"aqua",f:"Skill"});activateDie({c:"white",f:"Skill"});render()
    }""")
    tap("Gain 1 credit")
    tap("Move 2 steps now")
    resume()
    tap("Plan route · 2 steps")
    space("9,2")
    assert page.evaluate("p.id==='9,2'&&!hasImmediate(p)")
    page.evaluate("""() => {
        g.stage="Compare";g.set.aqua=peggyKey;
        for(const q of g.ps){q.state="Locked";q.Active=[];}
        activateDie({c:"aqua",f:"Skill"});render()
    }""")
    widths()
    assert page.get_by_role("button",name="Choose a grey die first").is_disabled()
    tap("Use Justice Poopin Peggy")
    resume()
    page.get_by_role("button",name="Light grey ·").tap()
    assert page.evaluate("p.Discard.at(-1).c==='light'&&!p.peggyOwed")
    tap("Start movement")
    assert page.evaluate("p.state==='Move'")
    print("Whatevs touch, reroll, pink skip, saved flight, pitfall and custom aqua cards passed")
