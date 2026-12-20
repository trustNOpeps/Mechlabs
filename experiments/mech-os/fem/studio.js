(()=>{
'use strict';
const $=s=>document.querySelector(s),clone=structuredClone,examples=Project.examples(Strength.defaults),undo=[],redo=[],key='mechos.fem.2';
let p=clone(examples[1]),id=new URLSearchParams(location.search).get('lang')==='id',r,s,o,ref,chart='M',open=['segments'],dist='mm',force='N';
const t=(a,b)=>id?b:a,fmt=x=>Number.isFinite(x)?Number(x.toPrecision(6)):'—',esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const button=(a,b,c='')=>'<button class="'+c+'" data-action="'+a+'">'+b+'</button>',opt=(l,v)=>l.map(a=>'<option '+(a===v?'selected':'')+'>'+a+'</option>').join('');
const keys={segments:'L D d E G rho kappa',supports:'x type k c kr y z sy sz',loads:'x Fy Fz Fx T My Mz mass end qy qz qyEnd qzEnd Id Ip unbalance phase',blocks:'n N',drive:Object.keys(p.drive).join(' '),design:Object.keys(p.design).join(' ')};
function unit(k){
 if('L D d x end notchX y z diameter keyWidth keyLength keyHeight maxDeflection'.split(' ').includes(k))return dist;
 if('Fy Fx Fz C C0 tight slack'.split(' ').includes(k))return force;
 return ({G:'GPa',E:'GPa',Sy:'MPa',Sut:'MPa',Se:'MPa',k:'N/m',kr:'Nm/rad',c:'Ns/m',rho:'kg/m³',mass:'kg',T:'Nm',My:'Nm',Mz:'Nm',qy:'N/m',qz:'N/m',qyEnd:'N/m',qzEnd:'N/m',power:'W',pressure:'°',helix:'°',angle:'°',unbalance:'kg m',phase:'rad',Ip:'kg m²',Id:'kg m²',alpha:'1/K',deltaT:'K',maxTwist:'rad',sy:'rad',sz:'rad'})[k]||'';
}
const factor=k=>({...Project.units,MPa:1e6,GPa:1e9})[unit(k)]||1;
function fields(a,path,list){
 return '<div class="fields">'+list.split(' ').map(k=>'<label>'+k+' '+unit(k)+'<br>'+(k==='type'?'<select data-path="'+path+k+'">'+opt(['pin','fixed','spring'],a[k])+'</select>':'<input type="number" step="any" data-path="'+path+k+'" value="'+(!Number.isFinite(a[k])?'':Number((a[k]/factor(k)).toPrecision(13)))+'">')+'</label>').join('')+'</div>'
}
function group(k,title,help){
 let rows=Array.isArray(p[k]);
 return '<details id="'+k+'" '+(open.includes(k)?'open':'')+'><summary>'+title+(rows?' · '+p[k].length:'')+'</summary><p>'+help+'</p>'+(rows?p[k].map((a,i)=>'<hr><nav><b>#'+(i+1)+'</b>'+button('copy:'+k+':'+i,t('Copy','Salin'))+(i?button('up:'+k+':'+i,'↑'):'')+button('remove:'+k+':'+i,t('Remove','Hapus'))+'</nav>'+fields(a,k+'.'+i+'.',keys[k])).join('')+'<br>'+button('add:'+k,'+ '+t('Add','Tambah')):fields(p[k],k+'.',keys[k]))+(k==='drive'?'<nav>'+button('gear','+ Gear')+button('belt','+ Belt')+'</nav><div id="calc"></div>':'')+'</details>'
}
function edit(){
 document.documentElement.lang=t('en','id');
 $('header').innerHTML='<strong>MECH<b>.</b>OS</strong><small> / Shaft Studio &nbsp; / &nbsp; FEM</small><span style="flex:1"></span><a href="index.html">'+t('Classic','Klasik')+'</a>'+button('lang',t('ID','EN'));
 $('#top').innerHTML='<div class="row"><h1>'+t('Shaft','Poros')+' <em>Studio.</em></h1><select aria-label="Examples" id="example"><option value="">'+t('Load example','Muat contoh')+'</option>'+examples.map((a,i)=>'<option value="'+i+'">'+a.name+'</option>').join('')+'</select></div><nav><a href="#results">'+t('Results ↓','Hasil ↓')+'</a>'+button('undo','↶ '+t('Undo','Urung'))+button('redo','↷ '+t('Redo','Ulang'))+button('save',t('Save locally','Simpan lokal'),'go')+button('load',t('Restore','Pulihkan'))+button('import',t('Open JSON','Buka JSON'))+'<input hidden type="file" id="file" accept=".json">'+button('json','↓ JSON')+button('compare',t('Pin baseline','Bandingkan'))+button('print',t('Print / PDF','Cetak / PDF'))+'<output id="status"></output></nav>';
 $('aside').innerHTML='<article><h2>01 / '+t('Project','Proyek')+'</h2><label>'+t('Study','Studi')+'<input data-path="name" maxlength="80" value="'+esc(p.name)+'"></label><nav><label>'+t('Length','Panjang')+' <select id="dist">'+opt(['mm','m','in'],dist)+'</select></label><label>'+t('Force','Gaya')+' <select id="force">'+opt(['N','kN','lbf'],force)+'</select></label></nav>'+fields(p,'','rpm')+'<nav><select aria-label="Beam" data-path="theory">'+opt(['EB','Timoshenko'],p.theory)+'</select><label><input data-path="gravity" type="checkbox" '+(p.gravity?'checked':'')+'> '+t('Self weight','Berat sendiri')+'</label></nav><small>'+t('Example properties · verify all inputs','Data contoh · verifikasi semua input')+'</small></article>'+
 group('segments',t('Geometry & material','Geometri & material'),t('D outside, d bore. kappa is the shear correction.','D luar, d lubang. kappa untuk koreksi geser.'))+
 group('supports',t('Supports','Tumpuan'),t('Pin, fixed or radial spring k. First support locates axially.','Sendi, jepit atau pegas radial k. Tumpuan pertama menahan aksial.'))+
 group('loads',t('Loads','Beban'),t('x from left. +Fy up. My acts on y slope. Balance T. For q enter end position, blank end intensity means constant. Mass adds weight.','x dari kiri. +Fy ke atas. My pada kemiringan y. Seimbangkan T. Untuk q isi end, intensitas akhir kosong berarti konstan. Massa menambah berat.'))+
 group('drive',t('Transmission','Transmisi'),t('Add at x with opposite torque at 0. Helix sign sets thrust. Belt angle between pulls.','Tambahkan di x dengan torsi lawan di 0. Tanda heliks menentukan arah aksial. Sudut antar tarikan sabuk.'))+
 group('design',t('Design checks','Kriteria desain'),t('Corrected Se. Set notchX at a node. C, C0 and load factors require vendor data. Prices in one currency.','Se terkoreksi. notchX di titik simpul. C, C0 dan faktor beban perlu data pabrikan. Pakai satu mata uang.'))+
 group('blocks',t('Miner damage','Kerusakan Miner'),t('Independent history. n applied cycles, N allowable at each amplitude.','Riwayat terpisah. n siklus aktual, N umur pada tiap amplitudo.'))+
 button('optimize',t('Optimize outer diameters','Optimasi diameter luar'),'go');
 run()
}
const pair=(k,v)=>'<div class="pair"><span>'+esc(k)+'</span><code>'+fmt(v)+'</code></div>',pairs=a=>Object.entries(a).filter(([,v])=>Number.isFinite(v)).map(([k,v])=>pair(k,v)).join('');
const graphs={M:['Nm',a=>Math.hypot(a.My,a.Mz)],V:['N',a=>Math.hypot(a.Vy,a.Vz)],δ:['mm',a=>1000*Math.hypot(a.y,a.z)]};
for(const k of ['My','Mz','Vy','Vz','N','T','twist','y','z','u','sy','sz'])graphs[k]=[({y:'m',z:'m',u:'m',sy:'rad',sz:'rad',twist:'rad',My:'Nm',Mz:'Nm',T:'Nm'})[k]||'N',a=>a[k]];
function plot(){
 let [u,f]=graphs[chart],pts=r.points,vs=pts.map(f),lo=Math.min(0,...vs),hi=Math.max(0,...vs),Y=v=>155-130*(v-lo)/(hi-lo||1),X=a=>20+560*a.x/r.length,i=vs.reduce((j,v,i)=>Math.abs(v)>Math.abs(vs[j])?i:j,0);
 $('#graph').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 190"><rect width="600" height="190" fill="#131e16"/><path d="M20 '+Y(0)+'H580" stroke="#889787"/><polyline fill="none" stroke="#c3f268" stroke-width="2.5" points="'+pts.map(a=>X(a)+','+Y(f(a))).join(' ')+'"/><circle cx="'+X(pts[i])+'" cy="'+Y(vs[i])+'" r="5" fill="#ffa87a"/><text x="20" y="181" fill="#bacab8" font-family="monospace">0</text><text x="580" y="181" text-anchor="end" fill="#bacab8">'+fmt(r.length*1000)+' mm</text></svg>';
 function read(j){$('#cursor').textContent=chart+' = '+fmt(vs[j])+' '+u+'  /  x = '+fmt(pts[j].x*1000)+' mm · '+pts[j].side}
 read(i);$('#graph').onpointermove=e=>{let b=e.currentTarget.getBoundingClientRect(),x=(e.clientX-b.left)*600/b.width;read(pts.reduce((j,a,i)=>Math.abs(X(a)-x)<Math.abs(X(pts[j])-x)?i:j,0))};
}
function run(){
 $('#results').innerHTML='';$('#msg').textContent='';$('#status').textContent='';$('#calc').innerHTML='';r=null;
 try{
 for(const [i,a] of p.segments.entries())if(i&&Math.max(a.d,p.segments[i-1].d)>=Math.min(a.D,p.segments[i-1].D))throw Error('Disconnected shaft');
 if(!Object.values(p.drive).every(Number.isFinite))throw Error('Check drive inputs');
 if(!(p.rpm>=0&&Number.isFinite(p.rpm)))throw Error('Check rpm');
 const a=Project.drive({...p.drive,rpm:p.rpm||1});
 if(p.rpm)$('#calc').innerHTML=pairs(a)+'<p>ω rad/s · T Nm · F N · v m/s · loss W</p>';
 const b=Beam.solve(p);s=Strength.evaluate(p,b);r=b;
 let warnings=[...r.warnings];
 try{o=Rotor.solve(p);warnings.push(...o.warnings)}catch(e){o=null;warnings.push('Rotor: '+e.message)}
 const stats={'σ VM · MPa':s['Surface von Mises (MPa)'],'δ · mm':s['Deflection (mm)'],'n · Goodman':s['Goodman factor'],'1× · rpm':o?.rpm[0]};
 for(const [k,v,limit] of [['Yield factor',p.design.staticTarget,-1],['Goodman factor',p.design.fatigueTarget,-1],['Deflection (mm)',1000*p.design.maxDeflection,1],['Twist range (rad)',p.design.maxTwist,1]])if((s[k]-v)*limit>0)warnings.push(k+' · '+t('outside target','di luar target')+' '+fmt(v));
 if(p.segments.some((a,i)=>a.d>0&&p.segments.slice(0,i).some(b=>b.d===0)&&p.segments.slice(i+1).some(b=>b.d===0)))warnings.push('Enclosed cavity · check machining access');
 if(p.blocks.length) s['Miner D']=Project.damage(p.blocks);
 if(s['Miner D']>=1)warnings.push('Miner D ≥ 1');
 const card=(name,content)=>'<article><h2>'+name+'</h2>'+content+'</article>';
 $('#results').innerHTML='<div class="row"><a href="#top">'+t('Inputs ↑','Input ↑')+'</a><small>'+esc(p.name)+' / '+p.theory+' · '+r.elements+' FE</small><output>'+fmt(r.length*1000)+' mm &nbsp; / &nbsp; '+fmt(r.mass)+' kg</output></div>'+
 '<div class="metrics">'+Object.entries(stats).map(([k,v])=>'<div><small>'+k+'</small><strong>'+fmt(v)+'</strong></div>').join('')+'</div>'+
 '<p class="warn">'+warnings.map(esc).join('<br>')+'</p>'+
 '<article><div class="row"><h2>02 / '+t('Shaft model','Model poros')+'</h2>'+button('full','⛶ 3D')+'</div><canvas aria-label="3D"></canvas><small class="no">'+t('Drag to orbit · wheel to zoom · S section · W wire · I reset','Geser untuk memutar · gulir untuk zoom · S potongan · W rangka · I reset')+'</small></article>'+
 '<article><div class="row"><h2>03 / '+t('Section forces & motion','Gaya dalam & perpindahan')+'</h2><select id="chart" aria-label="Chart">'+opt(Object.keys(graphs),chart)+'</select></div><div id="graph"></div><output id="cursor"></output><nav>'+button('curve','↓ SVG')+button('csv','↓ CSV')+button('report','↓ '+t('Report','Laporan')+' JSON')+'</nav></article>'+
 '<div class="grid">'+(ref?card(t('Pinned · ','Acuan · ')+esc(ref.name),pairs(ref.stats)):'')+
 card('04 / '+t('Reactions · N, Nm','Reaksi · N, Nm'),r.reactions.map(({x,...a})=>'<p>x = '+fmt(x*1000)+' mm</p>'+pairs(a)).join('')+'<h2><br>Σ residual</h2>'+pairs(r.residual))+
 (o?card('05 / Rotor · 1×',pairs(Object.fromEntries(o.rpm.map((v,i)=>['Mode '+(i+1)+' (rpm)',v])))+pairs({'Δ nearest (%)':o.separationPct,'Rayleigh (rpm)':o.rayleighRpm,'Dunkerley (rpm)':o.dunkerleyRpm,'Δ mesh (%)':o.convergencePct,'Response (m)':o.responseM})+button('sweep','↓ Campbell CSV')):'')+
 card('06 / '+t('Stress & fatigue','Tegangan & lelah'),pairs(Object.fromEntries(Object.entries(s).slice(0,19))))+card('07 / '+t('Design checks','Pemeriksaan desain'),pairs(Object.fromEntries(Object.entries(s).slice(19))))+'</div>'+
 card('08 / '+t('Nominal drawing','Gambar nominal'),Cad.svg(p)+'<nav>'+['svg','dxf','stl','FCMacro','inp'].map(k=>button(k,'↓ '+k)).join('')+'</nav><p>'+t('mm · FreeCAD macro for STEP. CalculiX input only. Validate mesh, restraints and dimensions before use.','mm · Makro FreeCAD untuk STEP. Hanya input CalculiX. Verifikasi mesh, tumpuan dan dimensi sebelum digunakan.')+'</p>')+
 card('09 / '+t('Methods & limits','Metode & batasan'),t('Linear beam FEM, circular sections. Stationary bending loads on a rotating shaft, steady torque. Check bearing factors and material properties against supplier data. Rotor crossings are estimates. No solid solver has run. Preliminary analysis only.','FEM balok linear, penampang lingkaran. Beban lentur diam pada poros berputar, torsi tetap. Verifikasi faktor bantalan dan material dengan data pemasok. Kecepatan kritis berupa estimasi. Solver solid belum dijalankan. Hanya untuk analisis awal.'))+
 '<details id="inputs"><summary>SI / '+t('Input record','Data masukan')+'</summary><pre>'+esc(JSON.stringify(p,null,2))+'</pre></details>';
 plot();Cad.render($('canvas'),p);
 }catch(e){r=null;$('#results').innerHTML='';$('#msg').textContent=e.message}
}
function save(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download='shaft.'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function replace(a){
 if(a?.schemaVersion===1){
 const v=ShaftAdvanced.validate(a.input),m=clone(examples[0]),L=v.L/1000;
 m.segments=[{L,D:v.d/1000,d:0,E:v.E*1e9,rho:v.rho,G:v.E*1e9/2.6,kappa:.9}];m.supports[1].x=L;
 m.loads=[...ShaftAdvanced.loads(v.loads,v.L).map(q=>({x:q.x/1000,Fy:q.fy,Fz:q.fz})),{x:0,T:-v.torque},{x:L,T:v.torque}];
 Object.assign(m.design,{Sy:v.Sy*1e6,Sut:v.Sut*1e6,Se:v.Se*1e6,staticTarget:v.fos,maxDeflection:v.limit?v.limit/1000:.001});m.name=v.name+' (V1 nominal)';
 if(!confirm(t('Nominal only. Assumes ν=0.3. Re-enter notch, limits and fatigue history.','Hanya nominal. Asumsi ν=0,3. Isi ulang takik, batas dan riwayat lelah.')))return;
 a=m;
 }
 if(a?.schema!==2||typeof a.name!=='string'||a.name.length>120||!['Timoshenko','EB'].includes(a.theory)||typeof a.gravity!=='boolean'||!Number.isFinite(a.rpm)||a.rpm<0)throw Error('Invalid project');
 for(const [k,l] of Object.entries(keys)){
 const arr=['design','drive'].includes(k)?[a[k]]:a[k];
 if(!Array.isArray(arr)||arr.length>(k==='blocks'?500:50))throw Error(k);
 for(let row of arr){
 if(!row||typeof row!=='object'||Array.isArray(row))throw Error(k);
 for(const [field,v] of Object.entries(row)){
 if(!l.split(' ').includes(field)||!(field==='type'?['pin','fixed','spring'].includes(v):Number.isFinite(v)))throw Error(k+' / '+field);
 }
 if(['design','drive'].includes(k)&&l.split(' ').some(f=>row[f]==null))throw Error(k);
 }
 }
 const next=Object.fromEntries(Object.keys(examples[0]).map(k=>[k,a[k]]));
 Strength.evaluate(next,Beam.solve(next));Project.damage(next.blocks);Project.drive({...next.drive,rpm:next.rpm||1});
 commit(next)
}
function commit(next,rebuild=true){
 undo.push(p);if(undo.length>60)undo.shift();redo.length=0;p=next;rebuild?edit():run()
}
function guard(fn){return async e=>{try{open=[...document.querySelectorAll('aside details[open]')].map(x=>x.id);await fn(e.target)}catch(err){$('#msg').textContent=err.message;$('#msg').scrollIntoView({block:'nearest'})}}}
document.onchange=guard(async el=>{
 if(el.id==='example'&&el.value!=='')commit(clone(examples[+el.value]));
 if(el.id==='file'&&el.files.length){let f=el.files[0];el.value='';if(f.size>150000)throw Error('150 KB max');replace(JSON.parse(await f.text()))}
 if(el.id==='chart'){chart=el.value;plot()}
 if(el.id==='dist'){dist=el.value;edit()}
 if(el.id==='force'){force=el.value;edit()}
 if(el.dataset.path){
 let a=clone(p),path=el.dataset.path.split('.'),k=path.pop(),v=path.reduce((b,f)=>b[f],a);
 if(el.type==='number'){if(el.value===''){if(path[0]==='design'||path[0]==='drive'||(path[0]==='segments'&&k==='d'))v[k]=NaN;else delete v[k]}else v[k]=el.valueAsNumber*factor(k)}
 else v[k]=el.type==='checkbox'?el.checked:el.value;
 commit(a,false)
 }
});
document.onclick=guard(async el=>{
 if(!el.dataset.action)return;
 const [act,k,i]=el.dataset.action.split(':'),a=clone(p);
 if(act==='undo'||act==='redo'){const [from,to]=act==='undo'?[undo,redo]:[redo,undo];if(from.length){to.push(p);p=from.pop();edit()}return}
 if(act==='lang'){id=!id;edit();return}
 if(act==='import')return $('#file').click();
 if(act==='load'){const j=localStorage.getItem(key);if(!j)throw Error(t('No saved study','Belum ada studi'));return replace(JSON.parse(j))}
 if(k){
 let arr=a[k],j=+i;
 if(act==='add')arr.push(clone({segments:examples[0].segments[0],supports:{x:.5,type:'pin'},loads:{x:0,Fy:0},blocks:{n:0,N:1}}[k]));
 if(act==='up')[arr[j],arr[j-1]]=[arr[j-1],arr[j]];
 if(act==='remove')arr.splice(j,1);
 if(act==='copy')arr.splice(j,0,clone(arr[j]));
 if(arr.length>(k==='blocks'?500:50))throw Error('Row limit');
 return commit(a)
 }
 if(act==='gear'||act==='belt'){
 if(!Object.values(p.drive).every(Number.isFinite))throw Error('Drive inputs');
 const d=Project.drive({...p.drive,rpm:p.rpm}),b=act==='gear'?{T:d.T,Fy:-d.Ft,Fz:d.Fr,Fx:d.Fa}:{T:d.beltT,Fy:d.beltY,Fz:d.beltZ};
 if(a.loads.length>48)throw Error('Load limit');
 a.loads.push({x:a.drive.x,...b},{x:0,T:-b.T});open.push('loads');return commit(a)
 }
 if(!r)throw Error($('#msg').textContent||'Check model');
 if(act==='save'){localStorage.setItem(key,JSON.stringify(p));$('#status').textContent=t('Saved','Tersimpan')}
 if(act==='json')save('json',JSON.stringify(p,null,2));
 if(act==='report')save('report.json',JSON.stringify({version:'2.0 beta',project:p,beam:r,strength:s,rotor:o,limitations:$('section article:last-of-type').innerText},null,2));
 if(act==='print'){let x=$('#inputs');let v=x.open;x.open=true;print();x.open=v}
 if(act==='compare'){ref={name:p.name,stats:{'kg':r.mass,...s}};ref.stats=Object.fromEntries(['kg','Surface von Mises (MPa)','Yield factor','Goodman factor','Deflection (mm)','Twist range (rad)'].map(k=>[k,ref.stats[k]]));run()}
 if(act==='full')await $('canvas').requestFullscreen();
 if(act==='curve')save('plot.svg',$('#graph svg').outerHTML);
 if(act==='csv')save('csv',[Object.keys(r.points[0]),...r.points.map(q=>Object.values(q))].map(q=>q.join(',')).join('\n'));
 if(act==='sweep')save('campbell.csv',['rpm,forward1_Hz,backward1_Hz,response_m',...Rotor.sweep(p,Array.from({length:21},(_,i)=>i*Math.max(p.rpm,o.rpm[0])*1.3/20)).map(q=>[q.speed,q.forwardHz[0],q.backwardHz[0],q.responseM].join(','))].join('\n'));
 if(['dxf','stl','svg','FCMacro','inp'].includes(act))save(act,act==='inp'?Solid.deck(p):Cad[act==='FCMacro'?'macro':act](p));
 if(act==='optimize'){
 const best=Strength.optimize(p,Beam.solve);if(!best)throw Error(t('No feasible candidate','Tidak ada kandidat yang memenuhi batas'));
 if(confirm('OD × '+fmt(best.scale)+' · '+fmt(best.mass)+' kg · '+t('Apply? Recheck rotor, seats and bearings.','Terapkan? Periksa ulang rotor, dudukan dan bantalan.')))commit(best.project)
 }
});
edit()
})();