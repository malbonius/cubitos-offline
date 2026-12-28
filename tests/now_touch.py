"""Do it NOW! touch tests on a cached copy of the game."""
from pathlib import Path


def now_touch(page, tmp):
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
        board.wait_for(state="visible")
        size = board.bounding_box()
        board.tap(position={"x": size["width"] * x / 100, "y": size["height"] * y / 100})

    tap("Setup")
    start("Do it NOW!")
    page.evaluate("""() => {
        g.first=0;select(0);p.state="Push";g.seed=7;
        p.Roll=[die("white"),die("red")];
        p.Draw=[die("yellow"),die("light"),die("dark")];
        activateDie({c:"aqua",f:"Skill"});
        activateDie({c:"pink",f:"Power"});
        activateDie({c:"white",f:"Skill"});render();
    }""")
    widths()
    assert page.locator("button[onclick*=choosePinch]").count()==1
    page.locator("button[onclick*=choosePinch]").tap()
    widths()
    tap("Close")
    assert page.evaluate("p.Roll.length===2 && !p.Active.some(responding)")
    page.locator("button[onclick*=choosePinch]").tap()
    page.locator("dialog").get_by_role("button", name="red · Power", exact=True).tap()
    assert page.evaluate("p.Active[0].responses===1 && p.Active[1].responses===1")
    widths()
    tap("Gain 1 credit and roll 2 dice")
    tap("yellow")
    resume()
    assert page.evaluate("p.batch[0].c==='yellow' && p.free===1 && p.pinkCost===1")
    tap("light")
    tap("Move 6 steps now")
    widths()
    tap("Plan route · 6 steps")
    space("9,2")
    assert page.evaluate("p.instant===4 && p.id==='9,2' && !p.step && p.credit===1")
    tap("Undo")
    assert page.evaluate("p.id==='S' && p.instant===6")
    space("9,1")
    with page.expect_download() as save:
        tap("Export")
    exported = Path(tmp) / "cheese.json"
    save.value.save_as(exported)
    tap("Setup")
    page.locator("#file").set_input_files(exported)
    page.wait_for_selector(".map img")
    assert page.evaluate("JSON.stringify(g)")==exported.read_text()
    assert page.evaluate("p.instant===5 && p.Active[0].responses===2")
    tap("Forfeit steps")
    tap("Free roll · 1 die")
    tap("dark")
    tap("Skip this bonus")
    assert page.evaluate("!hasImmediate(p) && p.pinkCost===1 && p.credit===1")
    page.evaluate("""() => {
        g.stage="Run"; g.seed=8;
        for (const q of g.ps) q.state="Abilities";
        p.Active=[{c:"blue",f:"Skill"},{c:"aqua",f:"Skill"}];
        p.Roll=[die("yellow"),die("light")];p.Draw=[die("light")];render()
    }""")
    tap("Chilly McChillster · 2 money and two rolls")
    tap("Move 3 steps now")
    resume()
    assert page.evaluate("p.chilly && p.instant===3")
    tap("Forfeit steps")
    tap("Free roll · 1 die")
    tap("light")
    tap("Second roll · 2")
    tap("Use Justice Flappy Pants")
    assert page.evaluate("p.coin===5 && !hasImmediate(p)")
    print("Do it NOW! touch, grouped roll, route, undo, reload, export and Chilly passed")
