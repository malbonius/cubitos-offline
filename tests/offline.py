from setup_touch import setup_touch
from components_touch import components_touch
from interface_touch import interface_touch
from audit_touch import audit_touch
from whatevs_touch import whatevs_touch
from now_touch import now_touch
from cult_touch import cult_touch
from fowl_touch import fowl_touch
from tour_touch import tour_touch
from seven_touch import race_seven_touch
from six_touch import race_six_touch
from five_touch import race_five_touch
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,re
import threading,http.server,shutil,tempfile,os
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 path=Path(tmp)/'cubitos'
 shutil.copytree('docs',path)
 class Handler(http.server.SimpleHTTPRequestHandler):
  def __init__(self,*a,**kw):super().__init__(*a,directory=tmp,**kw)
  def log_message(self,*a):pass
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 c=b.new_context(has_touch=True)
 def load():
  p=c.new_page();p.set_default_timeout(30000);p.on('pageerror',lambda e:print(e));p.goto('http://127.0.0.1:%d/cubitos/'%server.server_port);return p
 p=load()
 p.locator('#pack').set_input_files(sys.argv[1])
 p.locator('#dicePack').set_input_files(sys.argv[2])
 p.wait_for_function('Object.keys(sheetURLs).length===13')
 p.get_by_text('Start race').click();p.get_by_text('Fill & roll everyone').click()
 p.get_by_text('Offline ready').wait_for()
 state=p.evaluate('JSON.stringify(g)')
 c.set_offline(True);p.reload();p.wait_for_selector('.map img')
 assert p.evaluate("JSON.stringify(g)")==state
 assert p.evaluate("document.querySelector('.map img').naturalWidth")>0
 p.wait_for_selector('.die.pictured')
 p.evaluate('''() => {let div=document.createElement("section");div.id="samples";div.className="row";div.innerHTML=Object.keys(faces).flatMap(c=>[...new Set(faces[c]),"Blank"].map(f=>dieButton({c,f},"Active",0))).join("");document.body.append(div)}''')
 if os.getenv('PREVIEW'):p.locator('#samples').screenshot(path='/tmp/preview.png')
 p.evaluate("document.querySelector('#samples').remove()")
 print('offline OK')
 for width in [375,820,1366]:
  p.set_viewport_size(dict(width=width,height=850))
  assert p.evaluate("document.body.scrollWidth<=innerWidth")
 print('Mapped spaces',p.evaluate(Path('tests/race.js').read_text()))
 print(p.evaluate(Path('tests/waters.js').read_text()))
 print(p.evaluate(Path('tests/curve.js').read_text()))
 print(p.evaluate(Path('tests/still.js').read_text()))
 print(p.evaluate(Path('tests/abilities.js').read_text()))
 print(p.evaluate(Path('tests/five.js').read_text()))
 print(p.evaluate(Path('tests/six.js').read_text()))
 print(p.evaluate(Path('tests/seven.js').read_text()))
 print(p.evaluate(Path('tests/tour.js').read_text()))
 print(p.evaluate(Path('tests/fowl.js').read_text()))
 print(p.evaluate(Path('tests/cult.js').read_text()))
 print(p.evaluate(Path("tests/do-it-now.js").read_text()))
 print(p.evaluate(Path("tests/whatevs.js").read_text()))
 print(p.evaluate(Path("tests/audit.js").read_text()))
 print(p.evaluate(Path('tests/presets.js').read_text()))
 print(p.evaluate(Path('tests/presets.js').read_text(),True))
 race_five_touch(p,tmp)
 race_six_touch(p,tmp)
 race_seven_touch(p,tmp)
 tour_touch(p,tmp)
 fowl_touch(p,tmp)
 cult_touch(p,tmp)
 now_touch(p,tmp)
 whatevs_touch(p,tmp)
 audit_touch(p,tmp)
 interface_touch(p,tmp)
 components_touch(p,tmp)
 setup_touch(p)
 # Exercise an actual export and import with a pending destination reward.
 p.evaluate("""() => {
   g=undefined; raceFour(); start(); beginMove();
   p.id="5,18"; p.pos=board().grid[p.id]; p.line=board().band(p.id);
   endMove(); render();
 }""")
 with p.expect_download() as save:
  p.get_by_role('button',name='Export').click()
 exported=Path(tmp)/'move.json'
 save.value.save_as(exported)
 p.evaluate("resolveChoice();lobby()")
 p.locator('#file').set_input_files(exported)
 p.wait_for_selector('.map img')
 assert p.evaluate("JSON.stringify(g)")==exported.read_text()
 assert p.evaluate("p.pending==='lose' && p.rewards.length===2 && g.stage==='Move & buy'")
 print('Move & buy import OK')
 p.evaluate("(state)=>{g=JSON.parse(state);defaults();render()}",state)
 c.set_offline(False)
 v=path/'version.js';v.write_text('const VERSION="test-update";')
 p.locator('#check').click();p.get_by_text('Update downloaded',exact=False).wait_for()
 p.close();p=load();p.wait_for_selector('.map img');p.get_by_text('Cubitos Offline · vtest-update').wait_for();assert p.evaluate('JSON.stringify(g)')==state
 print('save OK')
