import os, json, pathlib
from playwright.sync_api import sync_playwright

out = pathlib.Path('qa-output')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('MECHOS_CHROMIUM'))
    p = browser.new_page()
    p.set_default_timeout(15000)
    errors = []
    p.on('pageerror', lambda e: (print(str(e), flush=True),errors.append(str(e))))
    print(browser.version, os.getenv('GITHUB_SHA'), flush=True)
    results = []
    violations = []
    for route in ['', 'unit-lab', 'material-compare', 'saved-runs', 'about']:
        p.goto('http://127.0.0.1:4173/' + route)
        p.locator('main h1').wait_for()
        p.locator('#locale:enabled').wait_for()
        p.evaluate('document.fonts.ready')
        print('checking',route or 'home',flush=True)
        for lang in ['en','id']:
            if p.locator('#locale').count():
                p.select_option('#locale',lang)
                p.wait_for_function("l=>document.documentElement.lang===l",arg=lang)
            p.add_script_tag(path='/tmp/mlqa/node_modules/axe-core/axe.min.js')
            issues=p.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target])")
            violations.extend(issues)
            print('axe',route,lang,issues,flush=True)
            for w,h in [[320,568],[360,800],[375,667],[390,844],[412,915],[430,932],[568,320],[667,375],[812,375],[844,390],[932,430],[768,1024],[820,1180],[1024,768],[1024,1366],[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080],[2560,1440]]:
                p.set_viewport_size(dict(width=w,height=h))
                p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
                width = p.evaluate("document.documentElement.scrollWidth")
                results.append([route,lang,w,h,width])
                if width>w or w in [360,844,768,1366,1920]:
                    p.screenshot(path=str(out/f'{route or "home"}-{lang}-{w}.png'), full_page=True)
    (out/'matrix.json').write_text(json.dumps(results))
    print('views',len(results),'overflow',[x for x in results if x[-1]>x[2]],'errors',errors)
    assert len(results)==210
    p.on('dialog', lambda dialog: dialog.accept())
    for lang in ['en','id']:
        p.set_viewport_size(dict(width=360 if lang=='id' else 1366,height=800))
        p.goto('http://127.0.0.1:4173/')
        p.evaluate('localStorage.clear()')
        p.reload()
        p.wait_for_load_state('networkidle')
        p.select_option('#locale',lang)
        p.fill('#input-area','0')
        assert p.locator('#input-area').get_attribute('aria-invalid')=='true'
        p.fill('#input-area','50')
        p.fill('#input-load','6,5')
        p.click('#secant-toggle')
        p.get_by_text('81.25 GPa').first.wait_for()
        p.fill('#run-name-input','QA '+lang)
        p.locator('main button[type=submit]').first.click()
        p.select_option('#locale','id' if lang=='en' else 'en')
        assert p.input_value('#run-name-input')=='QA '+lang
        p.select_option('#locale',lang)
        p.reload()
        p.wait_for_load_state('networkidle')
        assert p.input_value('#input-load')=='6,5' and p.input_value('#locale')==lang
        save=p.get_by_text('Simpan di peramban' if lang=='id' else 'Save Run to Browser',exact=True).first
        save.dblclick()
        with p.expect_download() as dl:
            p.get_by_text('Ekspor CSV' if lang=='id' else 'Export CSV').first.click()
        csv=dl.value.path().read_text()
        assert 'user_entered' in csv and '81.25' in csv
        p.goto('http://127.0.0.1:4173/saved-runs')
        p.get_by_text('QA '+lang,exact=True).first.wait_for()
        assert p.evaluate('JSON.parse(localStorage.getItem("mechlabs.savedRuns.v1")).length')==1
        p.get_by_text('Buka di uji tarik' if lang=='id' else 'Load in Workbench',exact=True).click()
        p.wait_for_url('http://127.0.0.1:4173/')
        p.locator('#run-name-input').wait_for()
        p.goto('http://127.0.0.1:4173/unit-lab')
        p.wait_for_load_state('networkidle')
        p.fill('#force-value-input','abc')
        assert p.locator('#force-value-input').get_attribute('aria-invalid')=='true'
        p.goto('http://127.0.0.1:4173/material-compare')
        p.wait_for_load_state('networkidle')
        p.fill('#mat-name','QA sample')
        p.fill('#mat-density','7800')
        p.fill('#mat-prov','Simulation')
        p.locator('main button[type=submit]').first.click()
        p.reload()
        p.wait_for_load_state('networkidle')
        assert p.input_value('#mat-name')=='QA sample'
        print('PASS',lang,'input, language, refresh, save, export, archive, conversion, materials',flush=True)
    assert not violations, violations
    assert not errors and all(x[-1]<=x[2] for x in results)
