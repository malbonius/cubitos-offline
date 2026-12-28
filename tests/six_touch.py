"""Offline touch paths for Race 6 and saved decisions."""
from pathlib import Path


def race_six_touch(page, tmp):
    def tap(name):
        page.get_by_role("button", name=name, exact=True).first.tap()

    def choose(action, label):
        page.locator(f'button[onclick*="{action}"][aria-label^="{label}"]').first.tap()

    def widths():
        for width in [320, 375, 820, 1366, 375]:
            page.set_viewport_size(dict(width=width, height=800))
            assert page.evaluate("document.body.scrollWidth <= innerWidth")

    def resume():
        state = page.evaluate("JSON.stringify(g)")
        page.reload()
        page.wait_for_selector(".map img")
        assert page.evaluate("JSON.stringify(g)") == state

    page.once("dialog", lambda dialog: dialog.accept())
    tap("Setup")
    tap("Race 6")
    tap("3 runners")
    tap("Start race")
    assert page.evaluate("g.set.white==='Fast Cat' && g.track===5 && mapped()")
    page.evaluate("""() => {
      g.first=0;select(0);g.seed=7;
      p.state='Push';p.Draw=[die('white'),die('dark'),die('orange')];
      p.Roll=[die('light')];p.Discard=[die('brown')];
      activateDie({c:'blue',f:'Skill'});activateDie({c:'yellow',f:'Skill'});
      render();
    }""")
    widths()
    tap("Roll 3 dice")
    tap("Free rolls · 2")
    choose("freeRoll", "orange")
    resume()
    choose("freeRoll", "brown")
    assert page.get_by_role("button", name="Pass", exact=True).is_disabled()
    tap("Push")
    assert page.evaluate("!p.must")

    page.evaluate("""() => {
      g.seed=5;p.state='Push';p.Active=[{c:'green',f:'Power'},
        {c:'green',f:'Skill'},{c:'dark',f:'1 step'}];
      p.Draw=[die('blue')];p.Roll=[die('light')];p.Discard=[die('dark')];render();
    }""")
    tap("Push")
    choose("pickRescue('Active'", "dark")
    widths()
    with page.expect_download() as save:
        tap("Export")
    exported = Path(tmp) / "rescue.json"
    save.value.save_as(exported)
    tap("Setup")
    page.locator("#file").set_input_files(exported)
    page.wait_for_selector(".map img")
    assert page.evaluate("JSON.stringify(g)") == exported.read_text()
    tap("Roll selected")
    assert page.evaluate("rescues().length===1 && p.state==='Bust?'")
    choose("pickRescue('Discard'", "dark")
    tap("Roll selected")
    assert page.evaluate("p.state==='Push' && p.risk && !p.fan")
    tap("Undo")
    tap("Roll selected")
    tap("Pass")

    page.evaluate("""() => {
      g.stage='Run';select(0);
      for(const q of g.ps)q.state='Abilities';
      p.Active=[{c:'red',f:'Power'},{c:'orange',f:'Power'},{c:'brown',f:'Skill'}];
      p.Draw=[die('light')];p.Discard=[die('red')];p.credit=p.step=p.coin=0;
      render();
    }""")
    tap("Lock swords · 2")
    tap("Lock swords · 0")
    tap("Lock swords · 0")
    tap("Lion · 0 swords")
    widths()
    resume()
    choose("resolveCrabby('Draw'", "light")
    assert page.evaluate("g.ps[2].Discard[0].c==='light' && p.returnRed")
    choose("returnRedDie('Discard'", "red")
    tap("Use Mr. Dog")
    tap("Use The Babe · power")
    tap("Start movement")
    assert page.evaluate("g.stage==='Move & buy' && p.coin===5 && p.credit===2 && p.step===1")
    print("Offline Race 6 touch, nested Now, rescue import, undo and Crabby gift passed")
