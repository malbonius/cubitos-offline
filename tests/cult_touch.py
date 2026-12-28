"""Offline touch coverage for Cult of the New."""
from pathlib import Path


def cult_touch(page, tmp):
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
    start("Cult of the New")
    page.evaluate("""() => {
        g.first=0;select(0);p.state="Push";p.Roll=[die("light")];
        p.Draw=[die("light"),die("light"),die("dark")];
        activateDie({c:"green",f:"Power"});activateDie({c:"aqua",f:"Skill"});
        activateDie({c:"orange",f:"Skill"});render();
    }""")
    widths()
    tap("Move 1 step now")
    space("9,1")
    tap("Free rolls · 3")
    tap("light")
    resume()
    tap("light")
    tap("dark")
    tap("PiNOWple power · repeat")
    widths()
    page.locator("dialog").get_by_role("button", name="The Honorable Feathers McDoo").tap()
    resume()
    tap("Move 1 step now")
    space("9,2")
    assert page.evaluate("p.id==='9,2'&&p.protectedNext&&p.credit===2")
    tap("Protected push")
    assert page.evaluate("p.state==='Push'&&!p.protectedNext")
    page.evaluate("""() => {
        p.id="0,4";p.pos=board().grid[p.id];p.line=board().band(p.id);
        activateDie({c:"aqua",f:"Skill"});render();
    }""")
    tap("Move 1 step now")
    space("0,5")
    tap("Decline")
    resume()
    assert page.evaluate("p.pending==='lose'&&p.rewards.length===1")
    tap("Decline")
    tap("Decline")
    page.evaluate("""() => {
        g.stage="Run"; g.first=0;select(0);
        for (const q of g.ps){for (const z of zones) q[z]=[];q.state="Abilities"}
        p.Active=[{c:"red",f:"Skill"},{c:"purple",f:"Skill"}];
        g.ps[1].Active=[{c:"aqua",f:"Skill"}];g.ps[2].Draw=[die("dark")];
        lock();lock();lock();render()
    }""")
    tap("Choose Turtle")
    tap("Use remaining guided dice")
    widths()
    assert page.evaluate("p.coin===3 && g.takeThat.donor===1")
    with page.expect_download() as save:
        tap("Export")
    exported = Path(tmp) / "donor.json"
    save.value.save_as(exported)
    tap("Setup")
    page.locator("#file").set_input_files(exported)
    page.wait_for_selector(".map img")
    assert page.evaluate("JSON.stringify(g)") == exported.read_text()
    give = page.locator("button[onclick*=giveToWinner]")
    give.tap()
    tap("Undo")
    assert page.evaluate("i===1 && p.Active[0].used && g.ps[0].hand===1")
    give.tap()
    tap("Spend 1 token · 6 steps")
    assert page.evaluate("!p.hand && p.step===6 && p.Discard[0].c==='aqua'")
    print("Offline Cult of the New touch, repeat, rewards, gift, undo and token spend passed")
    page.evaluate("""() => {
        p.hand=1;p.Active=[{c:"white",f:"Skill"},{c:"brown",f:"Skill"}];render()
    }""")
    tap("Spend 1 token · gain a die")
    widths()
    tap("Close")
    assert page.evaluate("p.hand===1 && !p.Active[0].used")
    tap("Spend 1 token · gain a die")
    page.locator("dialog").get_by_role("button", name="blue ·").tap()
    assert page.evaluate("!p.hand && !p.bought.length && p.Discard.at(-1).c==='blue'")
    page.evaluate("beginMove();endMove();p.coin=30;render()")
    # Feathers landed on the triple loss space. End Move offers all three again.
    for _ in range(3):
        tap("Decline")
    page.locator('button[onclick*="gain(\'blue\',true)"]').tap()
    assert page.evaluate("smartPups().length===1")
    page.locator('button[onclick*="gain(\'pink\',true)"]').tap()
    assert page.evaluate("!smartPups().length && p.bought.length===2")
    tap("Undo")
    assert page.evaluate("smartPups().length===1 && p.bought.length===1")
    print("Scrappy Cat cancellation, gain, purchase and Smart Pup loss passed")
