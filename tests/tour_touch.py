"""Grand Finale transitions and mixed-market choices with touch input."""
from pathlib import Path


def tour_touch(page, tmp):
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
        tap("Setup")
        tap(preset)
        tap("3 runners")
        page.once("dialog", lambda dialog: dialog.accept())
        tap("Start race")

    def space(x, y):
        board = page.locator(".map")
        size = board.bounding_box()
        board.tap(position={"x": size["width"] * x, "y": size["height"] * y})

    start("Combotastic")
    assert page.evaluate("g.track===5 && g.set.brown==='Captain Bark'")
    page.evaluate("""() => {
        g.first=0;select(0);g.stage="Run";
        for(const q of g.ps)q.state="Abilities";
        p.Active=["white","brown","red","yellow","purple","green"].map(c=>({c,f:"Skill"}));
        p.fan=2;render();
    }""")
    tap("Lock swords · 1")
    tap("Choose effect")
    tap("Gain fan now · keep brown active")
    tap("Dope Cat · 2 money")
    tap("Use guided dice")
    tap("Captain Bark")
    tap("2 credits · return brown")
    assert page.evaluate("p.step===7 && p.fan===3 && p.credit===2 && p.coin===5 && !active('brown')")
    start("Such Much Fans")
    assert page.evaluate("g.track===0 && g.set.brown==='Rich Dog'")
    tap("Setup")
    assert not page.get_by_role("button", name="Race 2 cards · Testing the Waters", exact=True).count()
    tap("Race 2")
    assert page.evaluate("track===0 && setup.white==='Cat Tastrophy'")
    tap("Testing The Waters")
    assert page.evaluate("track===5 && secondSet.every(n=>setup[col(n)]===n)")
    for label in [*(f"Race {n}" for n in range(1,8)), "Combotastic", "Such Much Fans", "Grand Finale"]:
        tap(label)
        assert page.get_by_role("button", name=label, exact=True).evaluate("el => el.classList.contains('on')"), label
    widths()
    assert page.evaluate("plannedFinale && !expanded")
    page.once("dialog", lambda dialog: dialog.accept())
    tap("Start race")
    page.evaluate("""() => {
        g.first=0;beginMove();
        p.step=2;p.id='18,17';p.pos=board().grid[p.id];p.line=board().band(p.id);
        render();
    }""")
    space(.853, .0525)
    assert page.evaluate("atLink() && p.step===1 && !p.lap")
    widths()
    resume()
    tap("Enter track 2 · 1 step")
    assert page.evaluate("p.leg===2 && p.id==='S' && p.step===0")
    tap("Undo")
    assert page.evaluate("atLink() && p.step===1")
    tap("Enter track 2 · 1 step")
    tap("Both tracks")
    widths()
    assert page.locator(".overview-map").nth(0).locator(".runner").count() == 2
    assert page.locator(".overview-map").nth(1).locator(".runner").count() == 1
    tap("Close")
    page.locator(".tabs button").nth(1).tap()
    assert page.evaluate("board()===stillWaters && document.querySelectorAll('.map .runner').length===2")
    page.locator(".tabs button").nth(0).tap()
    assert page.evaluate("board()===testingWaters && document.querySelectorAll('.map .runner').length===1")
    with page.expect_download() as save:
        tap("Export")
    exported = Path(tmp) / "finale.json"
    save.value.save_as(exported)
    tap("Setup")
    page.locator("#file").set_input_files(exported)
    page.wait_for_selector(".map img")
    assert page.evaluate("JSON.stringify(g)") == exported.read_text()
    page.evaluate("""() => {
        p.step=1;p.id="7,1";p.pos=board().grid[p.id];p.line=board().band(p.id);
        render();
    }""")
    space(.08, .23)
    assert page.evaluate("p.lap===1 && p.id==='F' && p.leg===2")
    for _ in range(3):
        tap("End move")
        tap("Discard & finish")
    assert page.evaluate("g.stage==='Finished' && i===0")
    print("Tour de Cube touch, both maps, transfer, save and exact finish passed")
