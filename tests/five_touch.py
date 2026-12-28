"""Exercise the Race 5 touch controls with the network disabled."""
from pathlib import Path
import re


def race_five_touch(p, tmp):
    def tap(name):
        p.get_by_role('button',name=name,exact=True).first.tap()
    def die(css=".die"):
        p.locator(css).first.tap()
    def check():
        assert p.evaluate("document.body.scrollWidth <= innerWidth")
    p.set_viewport_size(dict(width=375,height=850))
    p.once('dialog',lambda d:d.accept())
    tap('Setup')
    tap('Race 5')
    tap('3 runners')
    tap('Start race')
    assert p.evaluate("g.set.white==='Broken Cow' && g.track===0")
    p.evaluate("""() => {
            g.first=0;select(0);g.stage="Run"
            g.ps.forEach(q=>{q.state='Abilities';q.Roll=[]});
            p.Active=[{c:'white',f:'Skill'},{c:'white',f:'Skill'},{c:'green',f:'Power'},{c:'orange',f:'Power'},{c:'brown',f:'Skill'},{c:'yellow',f:'Power'},{c:'purple',f:'Skill'}];p.fan=5;
            p.Discard=[die("red"),die("blue"),die("dark")];
            g.ps[1].Active=[{c:'red',f:'Skill'}];render()
    }""")
    def sizes():
        for width in [320,375,820,1366,375]:
            p.set_viewport_size(dict(width=width,height=850))
            check()
            assert p.evaluate("!document.querySelector('dialog[open]') || document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1")
    sizes()
    tap("Broken Cow · borrow a die")
    sizes()
    p.locator('dialog').get_by_role('button',name='red · Power',exact=True).tap()
    tap("Gain 2 credits")
    tap("You Bet Jurassican · choose steps")
    tap('5 steps')
    tap('Use guided dice')
    assert p.evaluate("p.coin===3 && p.credit===2 && p.step===9 && swords(p)===2")
    tap('Up to 11 · skip doubling')
    tap('Up to 11 · double swords')
    tap('Lock swords · 2')
    tap('Lock swords · 1')
    tap('Lock swords · 0')
    assert p.evaluate("p.returnRed && g.swordTotals[0]===2")
    p.reload()
    p.wait_for_selector('.map img')
    die('button[onclick*="returnRedDie"][aria-label*="temporary"]')
    tap('Start movement')
    for j in range(3):
        tap('End move')
        tap('Discard & finish')
    p.get_by_role('button',name=re.compile('1 Fox')).first.tap()
    sizes()
    die('button[onclick*="pickChampion"][aria-label="blue"]')
    with p.expect_download() as save:
        tap('Export')
    exported=Path(tmp)/'selection.json'
    save.value.save_as(exported)
    tap("Setup")
    p.locator('#file').set_input_files(exported)
    p.wait_for_selector('.map img')
    assert p.evaluate('JSON.stringify(g)')==exported.read_text()
    tap('Roll selection · 1')
    assert p.evaluate("p.Roll.length+p.Active.length===1 && p.state==='Push'")
    tap("Undo")
    tap("Roll all my dice")
    assert p.evaluate("p.Roll.length+p.Active.length>9 && p.state==='Push'")
    print("Offline 3-runner Race 5 touch, red loss, next draw, selection export/import, undo and roll all passed")
