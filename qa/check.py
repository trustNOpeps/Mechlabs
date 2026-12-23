import os, json, pathlib
from playwright.sync_api import sync_playwright

out = pathlib.Path('qa-output')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('MECHOS_CHROMIUM'))
    p = browser.new_page()
    p.set_default_timeout(9000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    print(browser.version, os.getenv('GITHUB_SHA'), flush=True)
    results = []
    for route in ['', 'unit-lab', 'material-compare', 'saved-runs', 'about']:
        p.goto('http://127.0.0.1:4173/' + route)
        p.locator('main h1').wait_for()
        p.evaluate('document.fonts.ready')
        for lang in ['en','id'] if p.locator('#locale').count() else ['en']:
            if p.locator('#locale').count():
                p.select_option('#locale',lang)
                p.wait_for_function("l=>document.documentElement.lang===l",arg=lang)
            for w,h in [[320,568],[360,800],[375,667],[390,844],[412,915],[430,932],[568,320],[667,375],[812,375],[844,390],[932,430],[768,1024],[820,1180],[1024,768],[1024,1366],[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080],[2560,1440]]:
                p.set_viewport_size(dict(width=w,height=h))
                p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
                width = p.evaluate("document.documentElement.scrollWidth")
                results.append([route,lang,w,h,width])
                if width>w or w in [360,844,768,1366,1920]:
                    p.screenshot(path=str(out/f'{route or "home"}-{lang}-{w}.png'), full_page=True)
    (out/'matrix.json').write_text(json.dumps(results))
    print('views',len(results),'overflow',[x for x in results if x[-1]>x[2]],'errors',errors)
    assert not errors and all(x[-1]<=x[2] for x in results)
