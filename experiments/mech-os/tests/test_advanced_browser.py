import json, os, pathlib, tempfile, unittest
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class AdvancedChecks(unittest.TestCase):
    def test_workflow(self):
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get('MECHOS_CHROMIUM') or p.chromium.executable_path,args=['--no-sandbox'])
            for width in (320,390,768,1440):
                c=browser.new_context(viewport={'width':width,'height':900},accept_downloads=True)
                page=c.new_page(); errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('dialog',lambda d:d.accept())
                page.set_content((ROOT/'MECH-OS-standalone.html').read_text(),wait_until='domcontentloaded')
                assert page.locator('#ad-results > div').count()==8
                assert page.locator('#ad-reactions tr').count()==2
                page.locator('#ad-loads').fill('x_mm,fy_N,fz_N\n200,1000,0')
                assert page.locator('#ad-json').is_disabled()
                page.locator('#ad-run').click()
                with tempfile.TemporaryDirectory() as td:
                    path=pathlib.Path(td)
                    for name,sel in [('report.json','#ad-json'),('backup.json','#ad-save'),('results.csv','#ad-csv'),('shaft.stl','#ad-stl')]:
                        with page.expect_download() as d: page.locator(sel).click()
                        d.value.save_as(path/name)
                    r=json.loads((path/'report.json').read_text())
                    assert abs(r['reactions']['Ay']-500)<1e-8
                    assert abs(r['maxD']['x']-200)<1e-7
                    assert 'My_Nmm' in (path/'results.csv').read_text()
                    assert (path/'shaft.stl').read_text().startswith('solid mech_os_shaft_mm')
                    page.locator('#ad-d').fill('0')
                    page.locator('#ad-run').click()
                    assert page.locator('#ad-json').is_disabled()
                    page.locator('#ad-restore').set_input_files(path/'backup.json')
                    page.wait_for_function("document.querySelector('#ad-results').children.length===8")
                    path.joinpath('loads.csv').write_text('x_mm,fy_N,fz_N\n100,1000,0')
                    page.locator('#ad-import').set_input_files(path/'loads.csv')
                    page.wait_for_function("document.querySelector('#ad-status').textContent.includes('imported')")
                    page.locator('#ad-run').click()
                    assert page.locator('#ad-reactions tr').first.inner_text().find('750')>=0
                page.locator('.adv-fatigue summary').click()
                page.locator('#ad-fatigue').check()
                page.locator('#ad-run').click()
                assert page.locator('#ad-results > div').count()==12
                page.evaluate("window.print=()=>{window.__advancedPrint=document.body.classList.contains('adv-print')}")
                page.locator('#ad-print').click()
                assert page.evaluate('window.__advancedPrint===true')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
                assert not errors,errors
                page.screenshot(path=f'mech-os-advanced-{width}.png',full_page=True)
                print('PASS advanced viewport',width,'loads, reactions, fatigue, CSV/STL/JSON, restore, print',flush=True)
                c.close()
            browser.close()
