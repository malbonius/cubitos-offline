"""Equal setup grids and stable positions while reducing a group."""


def setup_touch(page):
    page.evaluate("g=undefined; count=2; defaults(); lobby()")
    for size in (8,10):
        if size == 10:
            page.get_by_role("button", name="Fowl Play off", exact=True).tap()
        for w in [320,375,430,540,667,739,740,768,820,950,951,1024,1051,1366,1536]:
            page.set_viewport_size(dict(width=w,height=800))
            rows,buttons,fits=page.evaluate("""()=>{
                const lengths={};
                for(const card of document.querySelectorAll('.choices > div')){
                    lengths[card.offsetTop]=(lengths[card.offsetTop]||0)+1;
                }
                const widths=[...document.querySelectorAll('.presets .row')].map(
                  row=>[...row.querySelectorAll('button')].map(b=>b.offsetWidth));
                return [Object.values(lengths),widths,document.documentElement.scrollWidth<=innerWidth];
            }""")
            assert rows==([2]*(size//2) if w<740 else [size//2]*2), (size,w,rows)
            assert [len(row) for row in buttons]==[7,3,6]
            assert all(max(row)-min(row)<=1 for row in buttons), (w,buttons)
            assert fits, w

    def positions():
        return page.locator('#decision .die:not(.selected)').evaluate_all("""dice=>dice.map(el=>[
            el.getAttribute("aria-label"),el.getBoundingClientRect().x,
            el.getBoundingClientRect().y+scrollY])""")

    for w in [320,375,820,1366]:
        page.set_viewport_size(dict(width=w,height=800))
        page.evaluate("""()=>{
            g=undefined;defaults();start();g.first=0;select(0);p.Roll=[];
            p.Draw=['light','dark','light','red','light','blue'].map(die);render();
        }""")
        expected=positions()
        assert len(expected)==4 and len(set(d[2] for d in expected))==1, expected
        for remaining in [2,1]:
            page.locator('#decision').get_by_role('button',name='light',exact=True).tap()
            assert positions()==expected, (w,remaining,expected,positions())
            assert page.locator('#decision .quantity').all_inner_texts()==(['×2'] if remaining==2 else [])
        assert page.evaluate("p.Draw.map(d=>d.c).join()==='dark,red,light,blue' && p.Roll.length===2")
        page.evaluate("""()=>{
            p.state='Push';p.Draw=['dark','blue','dark','dark','red'].map(die);
            startFree('Dugout',3);render()
        }""")
        expected=positions()
        for _ in range(2):
            page.locator('#decision').get_by_role('button',name='dark',exact=True).tap()
            assert positions()==expected, (w,expected,positions())
        page.evaluate("""()=>{
            p.free=0;p.batch=[];p.state='Cull';
            p.Roll=['red','blue','red','white','red'].map(die);render()
        }""")
        expected=positions()
        assert len(expected)==3 and len(set(d[2] for d in expected))==1
        for _ in range(2):
            page.locator('#decision .die').first.tap()
            assert positions()==expected
        assert page.evaluate("p.Discard.map(d=>d.c).join()==='red,red'")
    page.set_viewport_size(dict(width=375,height=800))
    print("Both setup grids at 15 widths and stable grouped Draw, free roll and Cull choices passed")
