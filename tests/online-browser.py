# Two independent real browsers against the test-only mock contract, not the live PHP server.
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
proc=subprocess.Popen(['node',str(Path(__file__).with_name('mock-server.cjs'))],stdout=subprocess.PIPE,text=True)
port=proc.stdout.readline().strip()
url='http://127.0.0.1:'+port+'/'
errors=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  a,c=[b.new_context(viewport={'width':1366,'height':768}) for _ in range(2)]
  pages=[a.new_page(),c.new_page()]
  for p in pages:
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and 'Rat Trumps online animation' in msg.text else None)
   p.add_init_script("""const realAnimate=Element.prototype.animate;Element.prototype.animate=function(f,o){return realAnimate.call(this,f,{...o,duration:Math.min(o.duration,15),delay:0})}""")
   p.goto(url)
  host,guest=pages
  host.locator('#landingOnline').click();host.locator('#createRoom').click()
  host.locator('#roomDisplay').wait_for()
  guest.locator('#landingOnline').click();guest.locator('#onlineLanguage').click()
  guest.locator('#roomCode').fill('ABC234');guest.locator('#joinRoom').click()
  for p in pages:p.locator('#onlineReady').wait_for();p.wait_for_function("!document.getElementById('onlineReady').disabled")
  host.locator('#onlineReady').click();guest.locator('#onlineReady').click()
  for p in pages:p.wait_for_function("s && !locked && onlineMode",timeout=12000)
  assert host.locator('#rat0 .name').inner_text()=='Crumb'
  assert guest.locator('#rat1').get_attribute('class')=='rat back'
  assert guest.locator('#playerName').inner_text()=='Вы'
  assert host.evaluate('s.decks[1].every(c=>c===null)')
  assert guest.evaluate('s.decks[1].every(c=>c===null)')
  host.locator('[data-spell="Foresight"]').click()
  for p in pages:p.wait_for_function("s.casts.some(c=>c.k==='Foresight')&&!locked",timeout=12000)
  guest.locator('[data-spell="Pickpocket"]').click()
  for p in pages:p.wait_for_function("s.casts.some(c=>c.k==='Pickpocket')&&!locked",timeout=12000)
  assert host.evaluate('s.decks[0].length')==15
  assert guest.evaluate('s.decks[0].length')==17
  host.locator('#rat0 [data-stat="0"]').click()
  host.wait_for_function("!document.getElementById('play').disabled",timeout=12000)
  host.locator('#play').click()
  for p in pages:p.wait_for_function("s.round>=2&&!locked",timeout=20000)
  assert host.evaluate('s.decks[0].length')==guest.evaluate('s.decks[1].length')
  assert host.evaluate('s.decks[1].length')==guest.evaluate('s.decks[0].length')
  assert host.evaluate('s.decks[0].length+s.decks[1].length+s.pot.length')==32
  guest.reload();guest.wait_for_function("s&&s.round>=2&&onlineMode&&!locked",timeout=12000)
  assert guest.locator('#playerName').inner_text()=='Вы'
  guest.locator('#home').click();guest.locator('#yes').click()
  host.wait_for_function("document.getElementById('onlineNotice').textContent.includes('left')",timeout=12000)
  print('Two separate browser sessions: lobby, English/Russian, hidden cards, both casts, comparison, collection, refresh and peer departure passed.')
  print('Browser errors:',errors)
  assert not errors,errors
  b.close()
finally:
 proc.terminate();proc.wait()
