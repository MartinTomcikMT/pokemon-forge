"""Optional developer E2E test: Python Playwright + Chromium; no external traffic."""
import json, os, threading, functools, pathlib, http.server
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
key='pokemon-forge-v04'
legacy={'id':'old','name':'Iwamax','created':'2026-12-26','rulesVersion':'1.0','answers':{'primaryType':'Rock','secondaryType':'None','rarity':'Common','class':'Fossil','ability':'Aerilate','depth':2,'structure':'Linear','formCount':1,'form0':'Regional Form','region0':'Unova','power':'Average','traitStatus':'Yes','trait':'Time Sense','shiny':'Normal'},'bst':327,'stats':{'HP':64,'Attack':66,'Defense':49,'Sp. Attack':50,'Sp. Defense':49,'Speed':49},'nodes':[{'id':'base','parent':None,'stage':0},{'id':'n1','parent':'base','stage':1,'trigger':'Level Up'},{'id':'n2','parent':'n1','stage':2,'trigger':'Trade'}],'forms':[{'type':'Regional Form','target':'n1','region':'Unova','variants':[],'bstBonus':0}],'convergentOf':None}
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1100,'height':900})
    errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script('Math.random=()=>0.999')
    page.goto(url)
    page.wait_for_function("typeof document.querySelector('#begin').onclick === 'function'")
    page.evaluate('(args)=>localStorage.setItem(args.key,JSON.stringify({draft:null,collection:[args.legacy]}))',{'key':key,'legacy':legacy})
    page.reload()
    page.locator('#count').wait_for()
    page.wait_for_function("document.querySelector('#count').textContent==='1'")
    page.locator('#dexTab').click()
    page.locator('.entry summary').click()
    assert 'Neurčený (pravidlá v1.0)' in page.locator('#entries').inner_text()
    assert 'Iwamax' in page.locator('#entries').inner_text()
    page.locator('#createTab').click()
    page.locator('#name').fill('Iwamax');page.locator('#begin').click()
    assert 'unikátne' in page.locator('#error').inner_text()
    page.locator('#name').fill('Chronox');page.locator('#begin').click()
    page.locator('#spin').click()
    page.reload()
    page.locator('#step').wait_for()
    assert page.locator('#step').inner_text()=='Sekundárny typ'
    page.clock.install()
    n=0
    while page.locator('#spin').is_visible():
        page.locator('#spin').click()
        page.clock.run_for(3100)
        n+=1;assert n<30
    page.locator('#familyPreview').wait_for()
    assert 'Evolučná rodina' in page.locator('#familyPreview').inner_text()
    assert page.locator('#familyPreview .family-node').count()==7
    assert 'God' in page.locator('#properties').inner_text()
    assert page.locator('#profile').get_attribute('class')=='god'
    record=page.evaluate('(key)=>JSON.parse(localStorage.getItem(key)).draft.completed',key)
    assert record['answers']['originRegion']=='Hisui'
    assert all(f['region']!='Hisui' for f in record['forms'] if f['type']=='Regional Form')
    page.locator('#renameDraft').click()
    page.locator('#renameName').fill('Iwamax');page.locator('#renameConfirm').click()
    assert 'unikátne' in page.locator('#renameError').inner_text()
    page.locator('#renameName').fill('Chronox Prime');page.locator('#renameConfirm').click()
    assert page.locator('#cardName').inner_text()=='Chronox Prime'
    renamed=page.evaluate('(key)=>JSON.parse(localStorage.getItem(key)).draft.completed',key)
    assert renamed=={**record,'name':'Chronox Prime'}
    page.screenshot(path='/tmp/forge-v042-desktop.png',full_page=True)
    page.locator('#save').click()
    assert page.locator('#count').inner_text()=='2'
    page.reload();page.wait_for_function("document.querySelector('#count').textContent==='2'")
    page.clock.install()
    page.locator('#dexTab').click()
    assert 'Iwamax' in page.locator('#entries').inner_text() and 'Chronox' in page.locator('#entries').inner_text()
    after=page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',key)
    assert after['collection'][0]==legacy,'Legacy family modified'
    page.locator('.entry').filter(has=page.get_by_role('heading',name='Chronox Prime')).get_by_role('button',name='Zmeniť meno').click()
    page.locator('#renameName').fill('Eonix');page.locator('#renameConfirm').click()
    card=page.locator('.entry').filter(has=page.get_by_role('heading',name='Eonix'))
    assert card.count()==1
    page.once('dialog',lambda dialog:dialog.dismiss())
    card.get_by_role('button',name='Vymazať Pokémona a rodinu').click()
    assert page.locator('#count').inner_text()=='2'
    page.once('dialog',lambda dialog:dialog.accept())
    card.get_by_role('button',name='Vymazať Pokémona a rodinu').click()
    assert page.locator('#count').inner_text()=='1'
    page.locator('#createTab').click()
    page.locator('#name').fill('WithoutSave');page.locator('#begin').click()
    rounds=0
    while page.locator('#spin').is_visible():
        page.locator('#spin').click();page.clock.run_for(3100);rounds+=1;assert rounds<30
    page.locator('#discard').wait_for()
    page.once('dialog',lambda dialog:dialog.accept());page.locator('#discard').click()
    assert page.locator('#start').is_visible() and page.locator('#count').inner_text()=='1'
    page.locator('#name').fill('Draft');page.locator('#begin').click()
    page.once('dialog',lambda dialog:dialog.dismiss());page.locator('#cancel').click()
    assert page.locator('#game').is_visible()
    page.once('dialog',lambda dialog:dialog.accept());page.locator('#cancel').click()
    assert page.locator('#start').is_visible()
    page.locator('#name').fill('KeepDraft');page.locator('#begin').click()
    page.locator('#dexTab').click()
    with page.expect_download() as downloaded: page.locator('#backup').click()
    assert downloaded.value.suggested_filename.endswith('.json')
    page.once('dialog',lambda dialog:dialog.accept());page.locator('#reset').click()
    assert page.locator('#count').inner_text()=='0'
    after=page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',key)
    assert after['draft']['name']=='KeepDraft' and not after['collection']
    page.locator('#createTab').click()
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path='/tmp/forge-v042-mobile.png',full_page=True)
    assert not errors,errors
    browser.close()
    print('PASS: legacy collection, duplicate names, reload during spin, God/region/full family, save/reload, rename, discard, delete/cancel confirmation, backup, reset preserving draft, mobile viewport, no JS errors.')
server.shutdown()
