"""Browser smoke test for music, language and same-tab gallery."""
from pathlib import Path
import functools, http.server, threading
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=user-gesture-required'])
  page=browser.new_page(viewport={'width':1366,'height':768})
  errors=[]; mp3=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('request',lambda r:mp3.append(r.url) if '.mp3' in r.url else None)
  page.goto(url);assert not mp3
  page.locator('#landingAudio').click()
  page.wait_for_function("Music.stage==='menu' && performance.getEntriesByType('resource').some(x=>x.name.includes('Enchanted-Kingdom.mp3'))")
  page.locator('#musicVolume').fill('0')
  assert page.evaluate('Music.volume')==0
  page.locator('#effectVolume').fill('35')
  assert page.evaluate('Music.effects')==.35
  page.locator('#musicVolume').fill('42')
  page.locator('#close').click()
  page.locator('#landingTrack').click()
  assert page.evaluate('Music.index')==1
  page.locator('#landingGallery').click()
  frame=page.frame_locator('#galleryFrame')
  frame.locator('#backMenu').wait_for()
  assert len(browser.contexts[0].pages)==1
  assert frame.locator('#grid .tile').count()==32
  frame.locator('#lang').click()
  assert frame.locator('#backMenu').inner_text()=='← Назад'
  frame.locator('#backMenu').click()
  page.wait_for_function('!panel.open')
  assert page.evaluate('s===null')
  page.reload()
  assert page.evaluate('Music.volume')==.42
  assert page.evaluate('Music.effects')==.35
  page.locator('#landingPlay').click()
  page.wait_for_function("Music.stage==='battle' && s && !locked",timeout=20000)
  page.wait_for_function("performance.getEntriesByType('resource').some(x=>x.name.includes('The-Rat-Tavern.mp3'))")
  page.locator('#gameTrack').click()
  assert page.evaluate('Music.index')==2
  page.locator('#sound').click()
  assert page.evaluate('Music.muted')
  page.locator('#sound').click()
  assert not page.evaluate('Music.muted')
  page.evaluate('Music.cue()')
  assert page.evaluate('Music.cueActive')
  page.evaluate('Music.endCue()')
  assert not page.evaluate('Music.cueActive')
  page.locator('#help').click()
  page.locator('#rulesGallery').click()
  page.frame_locator('#galleryFrame').locator('#backMenu').click()
  page.wait_for_function('!panel.open')
  assert page.evaluate('s.round')==1
  page.evaluate("Music.setScene('victory')")
  assert page.evaluate('Music.stage')=='victory'
  page.evaluate("Music.setScene('defeat')")
  assert page.evaluate('Music.stage')=='defeat'
  assert not errors,errors
  print('PASS: real-browser audio requests, independent volumes, persistence, gallery opens in current tab, RU back arrow, active match retained, cue and ending transitions.')
  browser.close()
finally: server.shutdown()
