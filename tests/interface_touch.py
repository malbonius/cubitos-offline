"""Race layout checks in the offline, touch-enabled Chromium context."""


def interface_touch(page, tmp):
    def tap(name):
        page.get_by_role("button", name=name, exact=True).first.tap()

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    def reachable(selector):
        return page.locator(selector).first.evaluate("""el=>{
          const rect=el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
        }""")

    def resize(w,h):
        page.set_viewport_size(dict(width=w,height=h))
        # Wait for the resized frame and the layout observers before hit testing.
        page.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))")

    screens = [(320,640),(375,800),(541,780),(667,375),(768,1024),(820,1180),
               (850,800),(851,800),(950,800),(951,800),(1024,768),(1051,768),(1366,768)]
    page.evaluate("""() => {
        g=undefined; count=3; victory(3); start(); g.first=0; select(0); g.round=0; round();
        for(const q of g.ps) q.state='Push';
        p.Roll=[die('light'),die('dark')];
        p.Active=Array.from({length:8},()=>({c:'light',f:'1 coin'}));render()
    }""")
    before = page.evaluate("JSON.stringify(g)")
    for w,h in screens:
        resize(w,h)
        page.evaluate("window.scrollTo(0,0)")
        fits()
        assert reachable(".risk"), w
        assert reachable("#decision button.go"), w
    page.set_viewport_size(dict(width=375,height=800))
    for label, target in [('Market','#store'),('Dice','#trays'),('Turn','#decision'),('Track','#course')]:
        tap(label)
        assert page.evaluate("document.activeElement.id")==target[1:]
        assert reachable(target+' h2' if label!='Dice' else '#trays .tray-label'), label
        assert reachable(".tabs button") and reachable(".stats"), label
    tap('Find runner')
    assert page.evaluate("zoom===2")
    tap('Zoom in')
    page.evaluate("""() => {
        const sc=document.querySelector('.scroll');sc.scrollLeft=sc.scrollWidth*.49;
    }""")
    def centre():
        return page.locator(".scroll").evaluate("s=>(s.scrollLeft+s.clientWidth/2)/s.scrollWidth")
    saved=centre()
    assert saved>.64
    page.locator('.tabs button').nth(1).tap()
    assert page.evaluate("zoom===1")
    page.locator('.tabs button').first.tap()
    assert page.evaluate("zoom===3") and abs(centre()-saved)<.01
    page.set_viewport_size(dict(width=820,height=1000))
    page.wait_for_function("activeView.w===document.querySelector('.scroll').clientWidth")
    assert abs(centre()-saved)<.01
    tap("Track")
    tap("Split view")
    assert page.locator('.scroll').bounding_box()['width'] < 410
    assert abs(centre()-saved)<.01
    tap("Stack view")
    assert page.locator('.scroll').bounding_box()['width'] > 700
    resize(1366,768)
    tap("Track")
    box=page.locator(".scroll").bounding_box()
    x,y=box["x"]+170,box["y"]+90
    old=centre()
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+100,y,steps=6)
    page.mouse.up()
    assert centre()<old-.03
    tap("Fit track")
    tap("Expand track")
    assert page.locator('.map').bounding_box()['width'] > 1100
    tap("Restore layout")
    assert page.locator('.map').bounding_box()['width'] < 800
    assert page.evaluate("JSON.stringify(g)")==before
    page.evaluate("beginMove();p.step=5;p.coin=3;p.credit=1;render()")
    for w,h in screens:
        resize(w,h)
        fits()
        tap("Turn")
        assert reachable("#decision button.go"), w
    page.set_viewport_size(dict(width=375,height=800))
    tap("End move")
    for w,h in screens:
        resize(w,h)
        page.evaluate("window.scrollTo(0,0)")
        fits()
        assert reachable('.market button'), w
    page.set_viewport_size(dict(width=320,height=640))
    assert page.locator(".budget").inner_text().strip()=="4 available"
    buttons=page.locator('.market button')
    assert buttons.nth(5).is_disabled()
    buttons.first.tap()
    assert buttons.first.is_disabled()
    assert page.evaluate("p.coin===1 && p.credit===1 && p.bought.length===1")
    buttons.nth(1).tap()
    assert page.locator('.market button:enabled').count()==0
    assert page.evaluate("p.coin+p.credit===0 && p.bought.length===2")
    page.locator(".checkout").scroll_into_view_if_needed()
    assert reachable(".budget")
    tap("Undo")
    assert page.evaluate("p.coin===1 && p.credit===1 && p.bought.length===1")
    tap("Discard & finish")
    assert page.evaluate("i===1 && p.state==='Move'")
    print('Offline interface passed at 13 viewport sizes, navigation, zoom, switching hands, layouts and shopping')
