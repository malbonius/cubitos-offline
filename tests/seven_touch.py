"""Race 7 on a touch screen with the network disabled."""
from pathlib import Path


def race_seven_touch(page, tmp):
    def tap(name):
        page.get_by_role("button", name=name, exact=True).first.tap()

    def widths():
        for width in [320, 375, 820, 1366, 375]:
            page.set_viewport_size(dict(width=width, height=800))
            assert page.evaluate("document.body.scrollWidth <= innerWidth")

    def resume():
        state = page.evaluate("JSON.stringify(g)")
        page.reload()
        page.wait_for_selector(".map img")
        assert page.evaluate("JSON.stringify(g)") == state

    def choose(action, colour):
        page.locator(f'button[onclick*="{action}"][aria-label^="{colour}"]').first.tap()

    def cross():
        board = page.locator(".map")
        size = board.bounding_box()
        board.tap(position={"x": size["width"] * .525, "y": size["height"] * .77})

    page.once("dialog", lambda dialog: dialog.accept())
    tap("Setup")
    tap("Race 7")
    tap("3 runners")
    widths()
    assert page.get_by_role("button", name="2 laps", exact=True).get_attribute("class") == "on"
    tap("Start race")
    assert page.evaluate("raceLaps()===2 && g.track===2 && g.set.green==='Punk Fruit'")
    page.evaluate("""() => {
      g.first=0;select(0);g.seed=7;
      p.state='Bust?';p.Roll=[die('orange'),die('red'),die('brown')];
      p.Draw=[die('dark')];p.Discard=[];
      p.Active=[{c:'green',f:'Skill'},{c:'dark',f:'1 step'},{c:'white',f:'Skill'}];
      for(const q of g.ps.slice(1)){q.state='Ready';q.Roll=[]}
      render();
    }""")
    tap("Punk Fruit · keep green and grey")
    tap("Ready")
    tap("Punk Fruit · choose dice")
    choose("pickPunk", "orange")
    choose("pickPunk", "red")
    widths()
    with page.expect_download() as save:
        tap("Export")
    exported = Path(tmp) / "punk.json"
    save.value.save_as(exported)
    tap("Setup")
    page.locator("#file").set_input_files(exported)
    page.wait_for_selector(".map img")
    assert page.evaluate("JSON.stringify(g)") == exported.read_text()
    tap("Roll selected")
    choose("choosePinch", "brown")
    page.locator('dialog').get_by_role('button', name='brown · Skill', exact=True).tap()
    resume()
    tap("Free rolls · 2")
    choose("freeRoll", "dark")
    choose("freeRoll", "white")
    tap("Use guided dice")
    assert page.evaluate("p.lostDie && p.coin===2 && swords(p)===1")
    tap("Lock swords · 1")
    tap("Lock swords · 0")
    tap("Lock swords · 0")
    tap("Gain 2 credits")
    tap("Start movement")
    page.evaluate("""() => {
      p.id='20,6';p.pos=grid[p.id];p.line=8;p.step=1;render()
    }""")
    cross()
    assert page.evaluate("p.lap===1 && !p.beyond && !finishedRace(p)")
    widths()
    resume()
    tap("End move")
    tap("Discard & finish")
    for _ in range(2):
        tap("End move")
        tap("Discard & finish")
    assert page.evaluate("g.round===2 && g.ps[1].limit===17 && g.ps[0].limit===9")
    page.evaluate("""() => {
      g.first=0;beginMove();
      p.id='20,6';p.pos=grid[p.id];p.line=8;p.step=1;
      p.Active=[{c:'white',f:'Skill'}];p.lostDie=true;render();
    }""")
    cross()
    tap("End move")
    tap("Gain 3 credits")
    tap("Discard & finish")
    for _ in range(2):
        tap("End move")
        tap("Discard & finish")
    assert page.evaluate("g.stage==='Finished' && i===0 && p.lap===2")
    print("Offline Race 7 touch, Punk Fruit save, chained Now, two crossings and Schmutz passed")
