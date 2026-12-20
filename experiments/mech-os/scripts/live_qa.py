"""Verify production alias and exact static source; browser acceptance on public app."""
import hashlib, json, pathlib, time, urllib.request, shutil, tempfile, os
from playwright.sync_api import sync_playwright

BASE='https://mech-os-shaft-studio-preview.vercel.app/'
ROOT=pathlib.Path(__file__).resolve().parents[1]
FILES=('index.html','src/styles.css','src/engine.js','src/app.js','src/advanced.js','src/advanced-ui.js','studio.html')
for attempt in range(12):
    try:
        for name in FILES:
            with urllib.request.urlopen(BASE+name+'?release=shaft-v2',timeout=20) as response:
                assert response.status==200,name
                assert hashlib.sha256(response.read()).digest()==hashlib.sha256((ROOT/name).read_bytes()).digest(),name
        print('PASS public runtime bytes',len(FILES),flush=True)
        break
    except Exception as e:
        if attempt==11: raise
        print('Publication check:',str(e),flush=True)
        time.sleep(5)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium') or p.chromium.executable_path,args=['--no-sandbox','--disable-dev-shm-usage'])
    for width in (320,390,768,1440):
        c=browser.new_context(viewport={'width':width,'height':900},accept_downloads=True,is_mobile=width<=390,has_touch=width<=390)
        page=c.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        response=page.goto(BASE+'?release=shaft-v2',wait_until='domcontentloaded')
        assert response and response.ok
        assert 'PASS' in page.locator('#statusBadge').inner_text()
        assert page.locator('#ad-results > div').count()==8
        assert page.locator('#ad-reactions tr').count()==2
        page.locator('#ad-loads').fill('x_mm,fy_N,fz_N\n100,1000,0')
        assert page.locator('#ad-json').is_disabled()
        page.locator('#ad-run').click()
        with tempfile.TemporaryDirectory() as td:
            path=pathlib.Path(td)
            for filename,selector in [('report.json','#ad-json'),('backup.json','#ad-save'),('shaft.stl','#ad-stl'),('report.csv','#ad-csv')]:
                with page.expect_download() as event:
                    page.locator(selector).click()
                event.value.save_as(path/filename)
            r=json.loads((path/'report.json').read_text())
            assert abs(r['reactions']['Ay']-750)<1e-8
            assert abs(r['reactions']['By']-250)<1e-8
            assert abs(r['maxM']['M']-75000)<1e-7
            assert (path/'shaft.stl').read_text().count('facet normal')==384
            assert 'max_bending_Nmm' in (path/'report.csv').read_text()
            page.locator('#ad-d').fill('0')
            page.locator('#ad-run').click()
            assert page.locator('#ad-json').is_disabled()
            page.locator('#ad-restore').set_input_files(path/'backup.json')
            page.wait_for_function("document.querySelector('#ad-results').children.length===8")
            page.locator('.adv-fatigue summary').click()
            page.locator('#ad-fatigue').check()
            page.locator('#ad-run').click()
            assert page.locator('#ad-results > div').count()==12
            with page.expect_download() as event:
                page.locator('#ad-json').click()
            event.value.save_as(path/'fatigue.json')
            r=json.loads((path/'fatigue.json').read_text())
            assert r['fatigue']['method']=='goodman' and r['fatigue']['n']>0
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
        page.screenshot(path=f'mech-os-v1-live-{width}.png',full_page=True)
        if width==1440:
            page.evaluate("document.body.classList.add('adv-print')")
            pdf=page.pdf(path='mech-os-v1-live-report.pdf',format='A4',print_background=True)
            assert pdf.startswith(b'%PDF') and len(pdf)>1000
            page.evaluate("document.body.classList.remove('adv-print')")
        assert not errors,errors
        print('PASS live viewport',width,'legacy, reactions, fatigue, JSON, CSV, STL, restore, responsive',flush=True)
        page.goto(BASE+'studio.html',wait_until='load')
        page.wait_for_selector('canvas',timeout=8000)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
        page.select_option('#example','0')
        assert '0.339531' in page.locator('.metrics').inner_text()
        assert not errors,errors
        page.screenshot(path=f'mech-os-v1-live-fem-{width}.png')
        c.close()
    browser.close()
