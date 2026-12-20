'use strict';
// Node 20+, Playwright and Chrome. Usage: node browser.cjs path/to/index.html evidenceName [legacy|studio]
// Optional BROWSER=firefox|webkit|msedge or BROWSER_PATH for a Chromium executable. No external HTTP required.
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url'), assert=require('node:assert/strict'), pw=require('playwright');
const [file,tag='audit',mode='legacy']=process.argv.slice(2), dst=path.join(__dirname,'shots');
fs.mkdirSync(dst,{recursive:true});
const engine=process.env.BROWSER||'chrome';
const report={id:tag,mode,sha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),engine,tests:[],errors:[],externalRequests:[]};
const record=(id,expected,actual,ok)=>{report.tests.push({id,expected,actual,status:ok?'PASS':'FAIL'});if(!ok){process.exitCode=1;console.error(id,actual)}};
const shot=(page,label)=>page.screenshot({path:path.join(dst,tag+'-'+label+'.png'),animations:'disabled'});
async function legacy(p) {
 const loc=s=>p.locator(s), txt=s=>loc(s).innerText(),click=s=>loc(s).click(),fill=(s,v)=>loc(s).fill(String(v));
 const has=async(s,v)=>assert.ok((await txt(s)).includes(v),s+' expected '+v);
 await has('#statusBadge','PASS');await has('#vonMises','49.91');await has('#factorOfSafety','5.01');
 await click('#ad-run'); await has('#ad-results','41.1383');await has('#ad-results','197.0923');
 record('legacy-metrics','Default yield & two-plane',await txt('#ad-results'),true);
 await fill('#diameter',0);await has('#statusBadge','INVALID');assert.ok(await loc('#exportSTL').isDisabled());
 await fill('#diameter',45);await has('#statusBadge','PASS');assert.ok(await loc('#exportSTL').isEnabled());
 await fill('#deflectionLimit',.001);await has('#statusBadge','REVIEW');await has('#yieldStatus','PASS');await has('#deflectionStatus','REVIEW');
 await loc('#material').selectOption('aluminium');assert.equal(await loc('#elasticModulus').inputValue(),'69');
 await fill('#force',3000);await click('#loadExample');assert.equal(await loc('#force').inputValue(),'1000');assert.equal(await loc('#elasticModulus').inputValue(),'200');
 record('legacy-interactions','Invalid → recovered, serviceability, aluminium → default','All assertions passed',true);
 await click('#toggleWire');assert.equal(await loc('#toggleWire').getAttribute('aria-pressed'),'true');await loc('#shaftCanvas').focus();
 const before=await txt('#viewTheta');await p.keyboard.press('ArrowRight');assert.notEqual(await txt('#viewTheta'),before);await click('#resetView');assert.equal(await txt('#viewTheta'),before);
 for(const [id,needle] of [['exportSTL','solid mech_os_shaft_mm'],['exportCSV','"vonMises"'],['exportJSON','"schema": "mech.os/shaft-report/v1"']]){
 const [dl]=await Promise.all([p.waitForEvent('download'),click('#'+id)]);const data=fs.readFileSync(await dl.path(),'utf8');record(id,needle,data.length+' chars',data.includes(needle))}
 await p.setViewportSize({width:375,height:812});await p.reload();await has('#statusBadge','PASS');
 assert.ok((await loc('#analysis-section').boundingBox()).y<(await loc('#inputs-section').boundingBox()).y);
 for(const g of ['material-properties','serviceability-and-cost'])assert.equal(await loc('details[data-group="'+g+'"]').evaluate(e=>e.open),false);
 await click('details[data-group="material-properties"] > summary');assert.ok(await loc('details[data-group="material-properties"]').evaluate(e=>e.open));
 const action=()=>loc('#shaftCanvas').evaluate(e=>getComputedStyle(e).touchAction);
 assert.equal(await action(),'pan-y');await click('#toggleTouchOrbit');assert.equal(await action(),'none');await click('#toggleTouchOrbit');assert.equal(await action(),'pan-y');
 assert.ok(await loc('#exportReport').isVisible());record('legacy-touch','Result first, mobile collapse, pan-y → none → pan-y','All assertions passed',true);
 await click('#saveStudy');await has('#historyCount','01');await p.reload();await has('#historyCount','01');await click('#setBaseline');await has('#baselineName','Shaft concept A');await p.reload();await has('#baselineName','Shaft concept A');
 record('legacy-persistence','File URL save, baseline after reload',await txt('#baselineName'),true);
 if(await loc('a[href="studio.html"]').count()){
  await click('a[href="studio.html"]');await p.waitForURL('**/studio.html');
  const fem=await txt('.metrics');assert.ok(fem.length>10);
  await click('a[href="index.html"]');await p.waitForURL('**/index.html');await has('#vonMises','49.91');
  record('R36-links','Classic to FEM and back',fem,true);
 }
}
async function hosted(browser) {
 const root=path.dirname(path.resolve(file));
 const server=require('node:http').createServer((req,res)=>{
   const part=req.url.split('?')[0];
   if(part!=='/'&&!/^\/src\/[a-z-]+\.(css|js)$/.test(part)){res.writeHead(204);res.end();return}
   const asset=part==='/'?path.resolve(file):path.join(root,part);
   if(!fs.existsSync(asset)){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',(part==='/'?'text/html':part.endsWith('.js')?'text/javascript':'text/css')+'; charset=utf-8');
   res.end(fs.readFileSync(asset));
 });
 await new Promise((resolve,reject)=>server.on('error',reject).listen(0,'127.0.0.1',resolve));
 try {
  const ctx=await browser.newContext({viewport:{width:375,height:812},deviceScaleFactor:2,hasTouch:true,isMobile:true});
  const p=await ctx.newPage();p.setDefaultTimeout(4000);
  await p.goto('http://127.0.0.1:'+server.address().port+'/');
  if(mode==='legacy'){
   await p.locator('#saveStudy').tap();await p.reload();assert.equal(await p.locator('#historyCount').innerText(),'01');
   await p.locator('#setBaseline').tap();await p.reload();assert.ok((await p.locator('#baselineName').innerText()).includes('Shaft concept A'));
  }else{
   const initial=await p.locator('#results').innerText();assert.ok(initial.trim());
   await p.locator('aside summary').first().tap();await p.reload();assert.equal(await p.locator('#results').innerText(),initial);
  }
  record('hosted-touch','Loopback HTTP, mobile touch action and reload on DPR 2',await p.evaluate(()=>[innerWidth,devicePixelRatio,navigator.maxTouchPoints]),true);
  await ctx.close();
 }finally{server.close()}
}
async function studio(p){
 const action=k=>p.locator('[data-action="'+k+'"]'), field=k=>p.locator('[data-path="'+k+'"]');
 const get=async()=>p.locator('.metrics').innerText();
 const edit=async(k,v)=>{await field(k).fill(String(v));await p.keyboard.press('Tab')};
 const base=await get();
 await action('lang').click();assert.equal(await p.locator('html').getAttribute('lang'),'id');await action('lang').click();
 await p.locator('#dist').selectOption('m');assert.equal(+await field('segments.0.D').inputValue(),.04);
 await p.locator('#dist').selectOption('mm');assert.equal(+await field('segments.0.D').inputValue(),40);
 await p.locator('#force').selectOption('kN');assert.equal(+await field('loads.0.Fy').inputValue(),-1);
 await p.locator('#force').selectOption('N');assert.equal(await get(),base);
 record('R32-units','Language, mm / m, N / kN unchanged physics','PASS',true);
 await edit('segments.0.D',45);const modified=await get();assert.notEqual(modified,base);
 await action('undo').click();assert.equal(await get(),base);await action('redo').click();assert.equal(await get(),modified);
 await action('save').click();await p.reload();await action('load').click();assert.equal(await get(),modified);
 record('R26-persist','Edit / undo / redo / save / reload / restore',modified,true);
 await edit('segments.0.D',10);assert.ok((await p.locator('#msg').innerText()).length);assert.equal(await p.locator('.metrics').count(),0);
 await action('undo').click();assert.equal(await get(),modified);
 record('R07-invalid','Reject smaller OD than bore, no stale results, recover','PASS',true);
 const download=async k=>{
  const [dl]=await Promise.all([p.waitForEvent('download'),action(k).click()]);
  const data=fs.readFileSync(await dl.path());record('R23-'+k,'Nonempty download',[dl.suggestedFilename(),data.length],data.length>50);return data;
 };
 const json=await download('json');
 const cases=[];
 for(let i=0;i<10;i++){
  const start=performance.now();await p.locator('#example').selectOption(String(i));
  const metrics=await get();assert.ok(metrics.length>10&&!/NaN|Infinity/.test(metrics));
  cases.push({case:i+1,metrics,interactionMs:Math.round(performance.now()-start)});
 }
 record('R27-examples','Ten cases, metrics rendered',cases,true);
 await p.locator('#file').setInputFiles({name:'project.json',mimeType:'application/json',buffer:json});
 await p.waitForFunction(t=>document.querySelector('.metrics')?.innerText===t,modified);
 record('R26-import','JSON reproduces edited metrics',await get(),true);
 for(const k of ['stl','dxf','svg','FCMacro','csv','curve','report','sweep','inp']){
 const data=await download(k);
 if(k==='report')assert.deepEqual(JSON.parse(data).project,JSON.parse(json));
 if(k==='inp')assert.ok(data.includes('C3D8I'));
 if(k==='csv')assert.ok(data.toString().split('\n').length>10);
 }
 const ch=p.locator('#chart');
 for(const value of await ch.locator('option').allTextContents()){
 await ch.selectOption(value);assert.ok((await p.locator('#cursor').innerText()).startsWith(value+' ='));
 }
 record('R11-plot','Every chart updates the readout',await ch.locator('option').count(),true);
 const canvas=p.locator('canvas'),snap=()=>canvas.evaluate(c=>c.toDataURL());
 const initial=await snap();await canvas.focus();await p.keyboard.press('w');await p.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));
 record('R22-canvas','Keyboard wireframe changes pixels','W',initial!==await snap());
 await action('compare').click();await edit('segments.0.E',212);assert.notEqual(await get(),modified);
 await p.locator('#loads summary').click();await action('add:loads').click();
 const n=await p.locator('#loads [data-path$=".Fy"]').count();assert.equal(n,3);await edit('loads.2.Fy',500);
 record('R09-load','Additional transverse force after material edit',await get(),true);
 await p.locator('#example').selectOption('9');const old=await get();p.once('dialog',d=>d.accept());await action('optimize').click();
 record('R21-optimization','Changed case 10 metrics',{before:old,after:await get()},old!==await get());
 await p.locator('#supports summary').click();await action('add:supports').click();
 assert.equal(await p.locator('#supports select').count(),3);record('R09-support','Third support',await get(),true);
 await p.locator('#drive summary').click();
 for(const k of ['gear','belt']){const m=await get();await action(k).click();record('R10-'+k,'Applied loads alter results',await get(),m!==await get())}
 const v1={schemaVersion:1,input:{name:'Illustrative two-plane shaft',d:30,L:400,E:200,Sy:250,rho:7850,torque:100,Kt:1,Kts:1,fos:2,limit:1.5,loads:'x_mm,fy_N,fz_N\n100,600,0\n250,400,300',fatigue:false,criterion:'goodman',Se:120,Sut:400,Kf:1,Kfs:1,Ma:100,Mm:0,Ta:0,Tm:100}};
 const upload=buffer=>p.locator('#file').setInputFiles({name:'case.json',mimeType:'application/json',buffer:Buffer.from(buffer)});
 p.once('dialog',d=>d.accept());await upload(JSON.stringify(v1));
 await p.waitForFunction(()=>document.querySelector('[data-path=name]').value.includes('Illustrative'));
 const v1out=await get();record('R26-legacy','41.138 MPa and 0.138 mm',v1out,/41\.138/.test(v1out)&&/0\.138/.test(v1out));
 for(const [name,blob] of [['badJSON','{'],['tooLarge',' '.repeat(151000)],['badSchema','{"schema":4}']]){
  const oldWarning=await p.locator('#msg').innerText();await upload(blob);
  await p.waitForFunction(before=>document.querySelector('#msg').innerText!==before,oldWarning);
  record('R33-'+name,'Reject and preserve model',await p.locator('#msg').innerText(),await get()===v1out);
 }
}
async function run(){
 const browser=await (engine==='firefox'||engine==='webkit'?pw[engine].launch():pw.chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:engine}));
 report.version=browser.version();
 try{
 const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900},reducedMotion:'reduce',acceptDownloads:true});
 const p=await ctx.newPage();p.setDefaultTimeout(4500);
 p.on('pageerror',e=>report.errors.push(e.message));p.on('console',msg=>{if(msg.type()==='error')report.errors.push(msg.text().split('file:')[0])});
 p.on('request',req=>{if(/^https?:/.test(req.url()))report.externalRequests.push(new URL(req.url()).origin)});
 const url=pathToFileURL(path.resolve(file)).href;
 await p.goto(url);
 report.title=await p.title();report.loadMs=await p.evaluate(()=>performance.getEntriesByType('navigation')[0].loadEventEnd);
 report.summary=(await p.locator('body').innerText()).slice(0,1300);
 await shot(p,'desktop');
 for(const width of [320,360,375,390,412,430,640,768,844,1024,1280,1366,1440,1920,2560]){
 const height=width===844?390:width<500?844:900;
 await p.setViewportSize({width,height});await p.reload();await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 const metrics=await p.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,controls:document.querySelectorAll('input,button,select').length,unlabelled:[...document.querySelectorAll('button,input,textarea,select')].filter(e=>e.clientWidth&&!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.title&&!e.textContent.trim()).map(e=>e.id||e.name||e.tagName).slice(0,10)}));
 record('R31-'+width+'x'+height,'page overflow ≤ 1 px and controls rendered',metrics,metrics.scroll<=metrics.width+1&&metrics.controls>0);
 if(width===390)await shot(p,'mobile');
 if(mode==='legacy'&&width<=430){assert.equal(await p.locator('.rail').evaluate(e=>getComputedStyle(e).position),'fixed');assert.ok((await p.locator('.rail-link').first().boundingBox()).width>=44);assert.ok((await p.locator('#vonMises').innerText()).includes('49.91'))}
 }
 await p.setViewportSize({width:1440,height:900});await p.reload();await p.keyboard.press('Tab');
 report.firstFocus=await p.evaluate(()=>[document.activeElement.tagName,document.activeElement.id,getComputedStyle(document.activeElement).outline]);
 for(const factor of [0.8,1,1.25,1.5,2]){
  await p.setViewportSize({width:Math.round(1280/factor),height:Math.round(900/factor)});
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  record('R31-effective-viewport-'+factor,'1280 viewport / zoom factor (CSS reflow proxy only), overflow ≤ 1 px',overflow,overflow<=1);
 }
 await p.setViewportSize({width:1440,height:900});await p.reload();
 await (mode==='legacy'?legacy(p):studio(p));
 if(!['firefox','webkit'].includes(engine))await hosted(browser);
 record('R34-errors','No page errors',report.errors,report.errors.length===0);record('R33-privacy','No HTTP(S) request',report.externalRequests,!report.externalRequests.length);
 }finally{await browser.close()}
}
run().catch(e=>{record('execution','all actions complete',e.message.split('Call log:')[0].split('file:')[0].slice(0,400),false);console.error(e.stack)}).finally(()=>{
 report.status=process.exitCode?'FAIL':'PASS';fs.writeFileSync(path.join(dst,tag+'.json'),JSON.stringify(report,null,2));console.log(tag,report.status,report.tests.length,report.loadMs,'ms',report.errors.slice(0,2));
});

