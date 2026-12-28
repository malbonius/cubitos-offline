"""Private artwork, decisions, grey supply and draw-boundary checks."""
from pathlib import Path


def components_touch(page,tmp):
    def tap(name):
        page.get_by_role('button',name=name,exact=True).first.tap()
    def fits():
        assert page.evaluate("""document.documentElement.scrollWidth<=innerWidth &&
           (!dlg.open || dlg.scrollWidth<=dlg.clientWidth+1)""")
    def sizes():
        for w,h in [(320,640),(375,800),(667,375),(820,1180),(1024,768),(1366,800),(375,800)]:
            page.set_viewport_size(dict(width=w,height=h))
            fits()
    page.evaluate("g=undefined;count=3;raceTwo();lobby()")
    assert page.locator('.tracks button').all_inner_texts()==[
        'Nothing Goes Right','Ahead Of The Curve','Testing The Waters','Still Waters Run Deep','Pits And Perils','Island Hopper']
    sizes()
    page.locator('.seats button').first.tap()
    assert page.locator('.cast button').count()==8
    sizes()
    page.locator('.cast button').nth(1).tap()
    assert page.evaluate('seats.join()==="1,0,2"')
    for j,k in enumerate([3,5,4]):
        page.locator('.seats button').nth(j).tap()
        page.locator('.cast button').nth(k).tap()
    tap("Start race")
    assert page.evaluate('names.join()==="Elephant,Octopus,Monkey" && g.characters.join()==="3,5,4"')
    assert page.evaluate('g.stock.light===7 && g.stock.dark===6')
    if page.evaluate("!!extras"):
        assert page.evaluate("""async()=>{
          const images=[extras.fans,...Object.values(extras.pieces),...Object.values(extras.notes).flatMap(n=>n.parts)];
          await Promise.all(images.map(src=>{let img=new Image();img.src=src;return img.decode()}));
          return images.length===78 && Object.keys(extras.notes).length===68 &&
            Object.keys(extras.notes).every(n=>Object.hasOwn(cards,n)) &&
            extras.notes["Batter Beaver"].parts.length===2;
        }""")
        assert page.locator(".map .runner .figure").count()==3
        assert page.locator(".tabs .figure").count()==3
    page.evaluate('select(0);render()')
    tap('Track')
    page.locator('#fan-track summary').tap()
    page.wait_for_function('fanOpen')
    assert page.locator('.fan-key b').all_inner_texts()==['Elephant · 0','Octopus · 0','Monkey · 0']
    for n in range(14):
        page.evaluate("n=>{for(let q of g.ps)q.fan=n;render()}",n)
        assert page.locator('#fan-track').evaluate('el=>el.open')
        if page.evaluate("!!extras"):
            assert page.evaluate("""()=>{
              const list=[...document.querySelectorAll('.fan-piece')];
              return list.length===3&&new Set(list.map(el=>el.style.left+','+el.style.top)).size===3 &&
              list.every(el=>parseFloat(el.style.left)>0&&parseFloat(el.style.left)<100);
            }""")
    page.evaluate("p.credit=0;act(()=>fan())")
    assert page.evaluate("p.credit===6 && p.fan===13")
    tap("Undo")
    assert page.evaluate("p.credit===0 && p.fan===13")
    sizes()
    page.locator('#fan-track summary').tap()
    with page.expect_download() as save:
        tap('Export')
    exported=Path(tmp)/'runners.json'
    save.value.save_as(exported)
    page.evaluate("g=undefined;seats=[0,1,2];defaults();start();lobby()")
    page.locator('#file').set_input_files(exported)
    page.wait_for_selector('.map img')
    assert page.evaluate('JSON.stringify(g)')==exported.read_text()
    assert page.evaluate('names.join()==="Elephant,Octopus,Monkey"')
    page.reload()
    page.wait_for_selector('.map img')
    assert page.evaluate('names.join()==="Elephant,Octopus,Monkey"')
    page.evaluate("""()=>{
        select(0);p.limit=4;p.Roll=[];p.Draw=[die('light'),die('light')];
        p.Discard=['yellow','green','dark'].map(die);render()
    }""")
    assert page.locator('#decision .quantity').inner_text()=='×2'
    tap("Fill remaining")
    assert page.evaluate("p.Roll.length===2&&p.Draw.length===3&&!p.Discard.length")
    assert page.locator('#trays [data-zone=Roll] .die').count()==2
    page.locator('#decision').get_by_role('button',name='dark',exact=True).tap()
    tap("Fill remaining")
    assert page.evaluate("p.Roll[2].c==='dark'&&p.Draw[0].c==='green'&&!need()")
    page.evaluate("""()=>{
        p.state='Push';p.risk=false;p.Active=[];p.Roll=[die('light')];
        let seed=0;for(;;seed++){g.seed=seed;if(diceRandom()>0&&diceRandom()>0)break;}
        g.seed=seed;render()
    }""")
    tap("Push")
    old=page.locator('#roll-receipt').inner_text()
    assert '0 hits from 1' in old and page.locator('.rolled').count()==1
    tap("Push")
    assert page.locator('#roll-receipt').inner_text()!=old
    assert page.evaluate("p.Roll[0].f==='Blank'")
    page.evaluate("""()=>{
        g.stage="Run";for(const q of g.ps)q.state="Abilities";
        p.Active=[{c:"white",f:"Skill"},{c:"white",f:"Skill"}];p.fan=5;render()
    }""")
    assert page.locator('#decision .quantity').first.inner_text()=='×2'
    page.locator('#trays [data-zone=Active] .die').first.tap()
    assert page.locator('dialog details[open]').count()==0
    assert page.locator('#manual,#set-face').count()==2
    if page.evaluate('!!extras'):
        page.locator('dialog .clarification summary').tap()
        assert 'page 17' in page.locator('.clarification').inner_text()
        sizes()
    tap('Close')
    page.locator('#decision').get_by_role('button',name='Cat Tastrophy',exact=True).tap()
    before=page.evaluate("JSON.stringify(g)")
    tap("View Captain Bark")
    sizes()
    assert page.locator('.cat-info .card').is_visible()
    assert page.evaluate("JSON.stringify(g)")==before
    page.locator('.cat-item').filter(has_text='Captain Bark').locator('button').first.tap()
    assert page.evaluate("p.Discard.at(-1).c==='brown'&&p.Active.filter(d=>d.used).length===1")
    page.evaluate("""()=>{
        g.stage="Compare";g.compare="Tied";
        g.ps[1].Active=[{c:'yellow',f:'Skill'}];g.ps[2].Active=[];
        for(const q of g.ps)q.state='Locked';render()
    }""")
    tap('Start movement')
    assert page.locator('.outstanding').count()==2
    assert 'Cat Tastrophy' in page.locator('.outstanding').first.inner_text()
    assert 'The Big Cheese' in page.locator('.outstanding').last.inner_text()
    tap('Review Octopus')
    assert page.evaluate("i===1 && g.stage==='Compare'")
    tap('Start movement')
    tap('Skip unused effects')
    assert page.evaluate("g.stage==='Move & buy'")
    page.evaluate("g=undefined;count=2;victory(3);start()")
    assert page.evaluate("g.stock.light===28 && g.stock.dark===12")
    page.evaluate("""()=>{g.stock.dark=1;gain('dark');gain('dark');render()}""")
    assert page.evaluate("g.stock.dark===0&&p.Discard.length===1")
    assert page.evaluate("""()=>{const d=die('red');
        return decisionMap([d,d,{...d,picked:true},{...d,borrowed:true},{...d,used:true}],
            (v,k)=>db(v,'Active',k)).length===4}""")
    page.evaluate("seats=[0,1,2];count=2")
    print("Components, reserves, empty Draw, repeat rolls, grouping, cat previews and Run review passed")
