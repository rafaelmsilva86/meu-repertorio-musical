from playwright.sync_api import sync_playwright
import sys,os,json,glob
from collections import Counter
songs=sum([json.load(open(p)) for p in sorted(glob.glob('catalogo/*.json'))],[])
print(len(songs),Counter(x['g'] for x in songs),len(set(x['id'] for x in songs)),len(set((x['t'],x['a']) for x in songs)))
print(Counter((i,l['status']) for x in songs for i,l in enumerate(x['links'])))
urls=[l['url'] for x in songs for l in x['links']]
assert len(urls)==1500 and all(u.startswith('https://') for u in urls)
print('URLs distintas',len(set(urls)))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':790},has_touch=True,is_mobile=True)
 p.set_default_timeout(2500)
 err=[]
 p.on("pageerror",lambda x:err.append(str(x)))
 def snap(s):p.wait_for_timeout(270);p.screenshot(path='/tmp/'+s+'.png')
 def tap(s):p.locator('[data-do="'+s+'"]').first.click()
 def fill(n,v):p.locator('dialog [name="'+n+'"]').fill(v)
 def sub():p.locator('dialog form button').click()
 def check():assert p.evaluate('document.documentElement.scrollWidth<=innerWidth') 
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8312/')
 p.wait_for_selector('.hero');p.evaluate('document.fonts.ready');snap('home');print('home ok',err)
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 p.context.set_offline(True);p.reload();p.wait_for_selector('.hero');print('offline ok');p.context.set_offline(False)
 for w in [320,360,390,412,1100]:
  p.set_viewport_size({'width':w,'height':800})
  for i in [0,1,2,3,4,5]:
   p.evaluate('go('+str(i)+')');check()
  print(w,'OK')
 p.set_viewport_size({'width':360,'height':800})
 p.evaluate('go(1)');p.locator('[name=q]').fill('raca negra')
 assert p.locator('.track').count()>0
 p.locator('[name=g]').select_option('Pagode e samba')
 p.locator('[name=level]').select_option('Fácil')
 p.locator('[name=era]').select_option('Anos 1990')
 assert 'Cheia' in p.locator('#tracks').inner_text()
 snap('list');tap('random');assert len(p.locator('.links a').all())==3;tap('close')
 tap('clear');tap('more');assert p.locator('.track').count()==48
 tap('song:m001');snap('song');tap('personal');fill('tone','G');fill('pitches','F3 G3');sub();tap('map');snap('map');tap('key:57');tap('oct:1');tap('close')
 tap('fav:m001');tap('go:3');assert p.locator('.track').count()==1
 tap('song:m001');tap('practice');fill('time','20');p.locator('[name=comfort]').select_option('Confortável');sub()
 p.reload();p.wait_for_selector('.hero');tap('go:5');assert '20 min' in p.locator('main').inner_text()
 tap('go:4');tap('check:2');tap('close');tap('voiceEdit');fill('min','A2');fill('max','C5');fill('low','C3');fill('high','F4');sub()
 tap('add');fill('t','Minha música');fill('a','Meu artista');fill('g','Nova categoria');sub()
 assert 'Minha música' in p.locator('dialog').inner_text()
 tap('edit');fill('t','Outra faixa');sub();tap('close')
 tap('settings')
 with p.expect_download() as info:tap('backup')
 path=info.value.path()
 p.on('dialog',lambda msg:msg.accept())
 tap('close');p.evaluate('song(Object.keys(state.edits)[0])');tap('delete');assert p.evaluate('all().length')==500
 tap('settings');p.locator('#restore').set_input_files(path);p.wait_for_function('all().length===501');print('restore ok')
 for i,t in enumerate(['Conforto Visual','Claro Suave','Escuro Suave']):
  tap('settings');p.locator('[name=theme]').select_option(t);p.locator('[name=size]').select_option('Extragrande');sub();check();snap('theme'+str(i))
 print('errors',err);assert not err
 print('pitch',p.evaluate('''[0,110,220,440,880].map(f=>frequency(Float32Array.from({length:4096},(_,i)=>Math.sin(2*Math.PI*f*i/48000)),48000))'''))
 p.evaluate('go(1)')
 p.locator('summary').first.click()
 for order in ['Prática recente','Artista','Título','Dificuldade']:
  p.locator('[name=sort]').select_option(order)
  assert p.locator('.track').count()==24
 p.locator('[name=status]').select_option('Praticadas');assert p.locator('.track').count()==1
 p.locator('[name=q]').fill('zzzzxxxx');assert p.locator('.track').count()==0
 tap('clear')
 tap('add');fill('t','cheia de manias');fill('a','raca negra');fill('g','A');sub()
 assert p.locator('dialog').is_visible();tap('close')
 p.evaluate('go(2)');tap('random')
 assert p.locator('.links a').first.inner_text().startswith('Cantar')
 tap('close')
 for w in [320,360,390,412,1100]:
  p.set_viewport_size({'width':w,'height':800})
  for i in [0,1,2,3,4,5]:
   p.evaluate('go('+str(i)+')');check()
  p.evaluate('song("m001")')
  assert p.evaluate('modal.scrollWidth<=modal.clientWidth')
  tap('map');assert p.evaluate('modal.scrollWidth<=modal.clientWidth')
  tap('close')
 assert p.evaluate('''(()=>{let c=structuredClone(state);c.edits[Object.keys(c.edits)[0]].links[0].url="javascript:noop";try{validate(c);return false}catch{return true}})()''')
 print('Filtros, ordenação, duplicata, karaoke, fonte extragrande, URL inválida OK')
 print('erros',err);assert not err
 b.close()
