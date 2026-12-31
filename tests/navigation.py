"""Run against a locally served project URL with Python Playwright."""
from playwright.sync_api import sync_playwright
import sys, os

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox'])
    p=b.new_page(viewport={'width':360,'height':800},has_touch=True,is_mobile=True)
    p.set_default_timeout(3500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    loc=p.locator
    def tap(name):loc('[data-do="'+name+'"]:visible').first.tap()
    def snap(name):
        p.wait_for_timeout(300)
        p.screenshot(path='/tmp/'+name+'.png')
    def rotation():return loc('.vinyl').evaluate('el=>getComputedStyle(el).transform')
    def check():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth && (!document.querySelector("dialog").open || document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth)')
    p.goto(sys.argv[1])
    p.wait_for_selector('.turntable')
    p.evaluate('document.fonts.ready')
    a=rotation()
    p.wait_for_timeout(350)
    assert a!=rotation()
    tap('spin')
    p.wait_for_timeout(180)
    a=rotation()
    p.wait_for_timeout(300)
    assert a==rotation()
    tap('spin')
    p.emulate_media(reduced_motion='reduce')
    p.wait_for_selector('.turntable.paused')
    tap('spin')
    a=rotation()
    p.wait_for_timeout(350)
    assert a!=rotation()
    p.emulate_media(reduced_motion='no-preference')
    print('Rotação, pausa, movimento reduzido OK')
    def theme():return loc('html').get_attribute('data-theme')
    assert theme()=='claro'
    tap('theme')
    assert theme()=='escuro'
    snap('dark360')
    assert loc('.mode svg').evaluate('el=>getComputedStyle(el).color !== getComputedStyle(el.parentElement).backgroundColor')
    p.reload()
    p.wait_for_selector('.turntable')
    assert theme()=='escuro'
    tap('cat:Forró e piseiro')
    loc('main [name=q]').fill('mastruz')
    p.evaluate('window.scrollTo(0,360)')
    y=p.evaluate('scrollY')
    tap('theme')
    assert theme()=='claro' and p.evaluate('scrollY')==y
    assert loc('main [name=q]').input_value()=='mastruz'
    snap('whitelist')
    tap('back')
    p.wait_for_selector('.hero')
    print('Tema, persistência, busca e posição OK')
    for w in [320,360,390,412,480,600,1100]:
        p.set_viewport_size({'width':w,'height':800})
        check()
        snap('start'+str(w))
        tap('picker')
        check()
        snap('pick'+str(w))
        assert '500' in loc('#matches').inner_text()
        tap('up')
    p.set_viewport_size({'width':360,'height':800})
    cats=loc('.cats button').all_text_contents()
    for i in range(len(cats)):
        loc('.cats button').nth(i).tap()
        p.wait_for_selector('#tracks')
        group=loc('main [name=g]').input_value()
        assert loc('h1').inner_text()==group
        tap('picker')
        assert loc('dialog [name=g]').input_value()==group
        tap('up')
        tap('back')
        p.wait_for_selector('.hero')
    print('Voltar e seletor nas oito categorias OK')
    tap('cat:Forró e piseiro')
    tap('picker')
    loc('dialog [name=q]').fill('meu vaqueiro')
    snap('forro')
    loc('.hit').first.tap()
    assert 'Meu Vaqueiro' in loc('dialog').inner_text()
    tap('map')
    tap('up')
    assert 'Meu Vaqueiro' in loc('dialog').inner_text()
    tap('up')
    assert loc('dialog [name=q]').input_value()=='meu vaqueiro'
    tap('resetPicker')
    tap('onlyFav')
    assert loc('#matches').inner_text()=='0 resultados'
    tap('onlyFav')
    loc('dialog [name=g]').select_option('Pagode e samba')
    loc('dialog [name=q]').fill('raca negra')
    loc('dialog [name=level]').select_option('Fácil')
    loc('dialog [name=era]').select_option('Anos 1990')
    assert loc('#matches').inner_text()=='4 resultados'
    tap('pickRandom')
    assert 'Raça Negra' in loc('dialog').inner_text()
    tap('up')
    tap('resetPicker')
    tap('quickMore')
    assert loc('.hit').count()==48
    loc('.hit').nth(32).tap()
    tap('up')
    assert loc('dialog').evaluate('el=>el.scrollTop')>1000
    tap('close')
    assert loc('main [name=g]').input_value()=='Forró e piseiro'
    loc('main [name=q]').fill('mastruz')
    p.evaluate('window.scrollTo(0,420)')
    y=p.evaluate('scrollY')
    tap('go:4')
    tap('back')
    p.wait_for_selector('#tracks')
    assert loc('main [name=q]').input_value()=='mastruz'
    assert p.evaluate('scrollY')==y
    tap('back')
    p.wait_for_selector('.hero')
    for n in [2,3,4,5]:
        tap('go:'+str(n))
        tap('back')
        p.wait_for_selector('.hero')
    print('Busca, filtros, sorteio, retorno do mapa, da ficha e das páginas, posição da lista OK')
    assert not errors,errors
    b.close()
