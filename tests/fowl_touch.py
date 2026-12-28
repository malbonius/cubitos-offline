"""Offline touch coverage for both Fowl Play tracks and the linked marathon."""
from pathlib import Path


def fowl_touch(page, tmp):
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
        size = board.bounding_box()
        board.tap(position={"x": size["width"] * x / 100, "y": size["height"] * y / 100})

    tap("Setup")
    tap("Race 1")
    tap("Fowl Play off")
    assert page.locator("select").count() == 10
    tap("Fowl Play on")
    assert page.locator("select").count() == 8
    for name in ["Cult of the New", "Do it NOW!", "Flying High", "Whatevs", "The Grand Birdy Cup Off!", "Birdy Cup marathon"]:
        tap(name)
        assert page.locator("select").count() == 10
        assert page.get_by_role("button", name=name, exact=True).evaluate("el=>el.classList.contains('on')")
    widths()
    start("Cult of the New")
    page.evaluate("""() => {
        g.first=0;select(0);p.state="Push";
        activateDie({c:"pink",f:"Power"});render();
    }""")
    widths()
    assert page.locator(".map .marker").count() == 1
    space("8,1")
    assert page.evaluate("p.credit===3 && p.pinkCost===1 && p.id==='8,1'")
    tap("Undo")
    page.evaluate('activateDie({c:"pink",f:"Skill"});render()')
    space("8,1")
    page.locator("dialog").get_by_role("button", name="pink · Skill", exact=True).tap()
    assert page.evaluate("!p.pinkCost && p.Active[0].now")
    tap("Undo")
    page.evaluate("p.Active.pop(); render()")
    tap("Water 1 · move and gain 3 credits")
    page.evaluate("""() => {
        p.step=2;beginMove();
        p.id="7,11";p.pos=board().grid[p.id];p.line=board().band(p.id);render();
    }""")
    space("8,11")
    tap("End move · pitfall")
    widths()
    resume()
    assert not page.get_by_role("button",name="Decline",exact=True).count()
    tap("Dark grey")
    assert page.evaluate("p.Discard.at(-1).c==='dark'&&!p.bought.length")
    tap("Undo")
    tap("Light grey")
    assert page.evaluate("p.Discard.at(-1).c==='light'")
    tap("Setup")
    start("Flying High")
    page.evaluate("""() => {
        g.first=0;select(0);g.stage="Run";p.state="Abilities";
        p.Draw=[die("brown")];p.Active=[{c:"pink",f:"Power"}];
        activateDie({c:"aqua",f:"Skill"});render();
    }""")
    tap("Gain 2 credits")
    tap("Count Flapula · power · exchange")
    tap("brown · 3")
    widths()
    tap("Close")
    assert page.evaluate("!p.pinkCost && p.Draw.length===1")
    tap("Count Flapula · power · exchange")
    tap("brown · 3")
    tap("pink · 6")
    tap("Use guided dice")
    assert page.evaluate("p.pinkCost===1 && !p.bought.length && p.credit===2 && p.coin===2")
    resume()
    tap("Setup")
    start("Birdy Cup marathon")
    page.evaluate("""() => {
        g.first=0;select(0);p.state="Push";p.Draw=[die("light"),die("dark"),die("white")];
        activateDie({c:"orange",f:"Skill"});render();
    }""")
    tap("Roll two grey dice")
    tap("light")
    resume()
    assert page.evaluate("p.freeGreys&&p.free===1&&p.batch.length===1")
    tap("dark")
    assert page.evaluate("!p.free&&p.Draw[0].c==='white'")
    page.evaluate("""() => {beginMove();p.step=5;render()}""")
    for cell in ["2,1","2,2","2,3"]:
        space(cell)
    widths()
    tap("Pink to 1 credit · 2 steps")
    assert page.evaluate("p.id==='4,0'&&p.step===0")
    tap("Undo")
    tap("Pink to 2 credits · 2 steps")
    assert page.evaluate("p.id==='0,5'&&p.step===0")
    page.evaluate("""() => {
        p.step=2;p.id="8,17";p.pos=board().grid[p.id];p.line=board().band(p.id);render()
    }""")
    space("F")
    tap("Enter track 2 · 1 step")
    assert page.evaluate("board()===aheadCurve && raceProgress(p)===9")
    tap("Both tracks")
    widths()
    assert page.locator(".overview-map .runner").count() == 3
    tap("Close")
    with page.expect_download() as save:
        tap("Export")
    exported = Path(tmp) / "birdy.json"
    save.value.save_as(exported)
    tap("Setup")
    page.locator("#file").set_input_files(exported)
    page.wait_for_selector(".map img")
    assert page.evaluate("JSON.stringify(g)") == exported.read_text()
    print("Offline Victory Tours touch, grey draw, trade, water, pits, both exits and marathon save passed")
